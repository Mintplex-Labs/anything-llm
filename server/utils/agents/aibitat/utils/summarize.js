const pluralize = require("pluralize");
const { getLLMProvider, stripThinkingFromText } = require("../../../helpers");
const { TokenManager } = require("../../../helpers/tiktoken");
const {
  combineAbortSignals,
  attachAbortSignal,
} = require("../../../helpers/abortSignals");

/**
 * Fraction of the model's context window used for each text chunk.
 * Sized so that the chunk + running key-points + prompt always fit in a
 * single request, preventing small/local models from looping forever.
 * @type {number}
 */
const CHUNK_CONTEXT_RATIO = 0.45;

/**
 * Fraction of the model's context window reserved for the running
 * key-points carried forward between chunks. Kept small so prior
 * summaries never crowd out the section being summarized.
 * @type {number}
 */
const RUNNING_SUMMARY_RATIO = 0.05;

/**
 * Fraction of the model's context window the accumulated key points may
 * fill when they are handed back to the agent. They return as one tool
 * result inside the agent's own conversation, so an uncapped accumulation
 * can overflow the window on the very next agent turn and fail the whole
 * summary - even though every section request itself fit comfortably.
 * @type {number}
 */
const KEY_POINTS_WINDOW_RATIO = 0.2;

/**
 * Floor for the key-point budget so summarization stays usable on very
 * small context windows.
 * @type {number}
 */
const MIN_KEY_POINTS_TOKENS = 256;

/**
 * Share of the key-point budget a condensing pass aims for, leaving room
 * for more sections to be appended before the budget fills again.
 * @type {number}
 */
const CONDENSE_TARGET_RATIO = 0.5;

/**
 * Words to ask the model for per token of budget, leaving a margin.
 * @type {number}
 */
const WORDS_PER_TOKEN = 0.6;

/**
 * Number of sections to summarize before pausing to check in with the
 * user. Prevents long documents from tying up the chat with no way to
 * bail out.
 *
 * This number is zero-index based.
 * @type {number}
 */
const CHUNKS_BEFORE_APPROVAL = 3;

/**
 * @typedef {Object} LCSummarizationConfig
 * @property {string} provider The LLM to use for summarization (inherited)
 * @property {string} model The LLM Model to use for summarization (inherited)
 * @property {AbortController['signal']} [controllerSignal] Additional abort signal to stop summarization early. The session signal from `aibitat` is always honored, so this is only needed by callers with their own controller.
 * @property {string} content The text content of the text to summarize
 * @property {import("../index")|null} [aibitat] The aibitat instance used to report progress and request approval to continue (optional)
 * @property {string|null} [skillName] The skill requesting summarization, used for the tool approval request (optional)
 */

/**
 * Split text into chunks no larger than `maxTokens` each, using the model
 * tokenizer so the chunk sizes are accurate against the context window.
 * @param {string} content
 * @param {TokenManager} tokenManager
 * @param {number} maxTokens
 * @returns {string[]}
 */
function chunkByTokens(content, tokenManager, maxTokens) {
  const tokens = tokenManager.tokensFromString(content);
  const chunks = [];
  for (let i = 0; i < tokens.length; i += maxTokens)
    chunks.push(tokenManager.bytesFromTokens(tokens.slice(i, i + maxTokens)));
  return chunks;
}

/**
 * Keep only the most recent `maxTokens` tokens of text, truncating from the
 * start. Used to cap the running key points so the latest section's details are
 * always preserved even when we split in the middle of a piece of content.
 * @param {string} text
 * @param {TokenManager} tokenManager
 * @param {number} maxTokens
 * @returns {string}
 */
function truncateToTokenLimit(text, tokenManager, maxTokens) {
  const tokens = tokenManager.tokensFromString(text);
  if (tokens.length <= maxTokens) return text;
  return tokenManager.bytesFromTokens(tokens.slice(tokens.length - maxTokens));
}

/**
 * Keep only the first `maxTokens` tokens of text, truncating from the end.
 * Used to cap the returned key points when condensing is not possible:
 * keeping the start preserves coverage of every section read rather than
 * only the ones read last.
 * @param {string} text
 * @param {TokenManager} tokenManager
 * @param {number} maxTokens
 * @returns {string}
 */
function keepFirstTokens(text, tokenManager, maxTokens) {
  const tokens = tokenManager.tokensFromString(text);
  if (tokens.length <= maxTokens) return text;
  return tokenManager.bytesFromTokens(tokens.slice(0, maxTokens));
}

/**
 * Count the key points/concepts captured so far (non-empty lines).
 * @param {string} text - The text to count the key points of
 * @returns {number} The number of key points/concepts captured
 */
function countKeyPoints(text) {
  return text.split("\n").filter((line) => line.trim().length > 0).length;
}

/**
 * Generate the prompt for summarizing a section of text.
 * @param {string} section - The section of text to summarize
 * @param {string} priorPoints - Key points from earlier sections for context only
 * @returns {string}
 */
function summaryPrompt(section, priorPoints) {
  let prompt =
    "You are extracting the key points from a long document that was split into sections. Read the section below and list its key points, facts, and concepts as concise bullet points. Output ONLY the bullet points for THIS section - do not repeat earlier points and do not add commentary.";
  if (priorPoints)
    prompt += `Key points from earlier sections (for context only, do not repeat):\n${priorPoints}\n`;
  prompt += `\nSection: \n${section}\n`;
  return prompt;
}

/**
 * Generate the prompt for condensing accumulated key points once they
 * outgrow their budget. The points span every section read so far, so the
 * condensed output has to keep all sections represented instead of only
 * the most recent ones.
 * @param {string} points - The accumulated key points
 * @param {number} maxWords - The word budget for the condensed points
 * @returns {string}
 */
function condensePrompt(points, maxWords) {
  return `The key points below were gathered from the sections of a long document that is still being read. Condense them: merge duplicates and near-duplicates, and keep the most important facts, concepts and recommendations from every section - do not drop a section entirely. Output ONLY the condensed bullet points, no commentary.\nThe condensed points must be under ${maxWords} words.\n\nKey points:\n${points}\n`;
}

/**
 * Bring accumulated key points back within `tokenLimit` tokens. Condensing
 * with the model is preferred: one call that keeps every section
 * represented. When it fails or the session was aborted mid-call, fall
 * back to keeping the oldest points so the whole document stays covered
 * rather than only the last section read.
 * @param {object} config
 * @param {import("../../../AiProviders").default} config.llm - The abort-bound LLM connector used for the section prompts.
 * @param {TokenManager} config.tokenManager
 * @param {string} config.keyPoints - The accumulated key points
 * @param {number} config.tokenLimit - The budget the key points must fit
 * @param {number} config.maxInputTokens - The largest input the condensing request itself may carry
 * @param {AbortSignal} [config.abortSignal]
 * @returns {Promise<string>} Key points within the token limit.
 */
async function condenseKeyPoints({
  llm,
  tokenManager,
  keyPoints,
  tokenLimit,
  maxInputTokens,
  abortSignal,
}) {
  const targetTokens = Math.max(
    1,
    Math.floor(tokenLimit * CONDENSE_TARGET_RATIO)
  );
  const maxWords = Math.floor(targetTokens * WORDS_PER_TOKEN);
  // The condensing request must fit in one call: bound its input by the same
  // per-request limit the section prompts use.
  const points = truncateToTokenLimit(keyPoints, tokenManager, maxInputTokens);
  try {
    const { textResponse } = await llm.getChatCompletion([
      { role: "user", content: condensePrompt(points, maxWords) },
    ]);
    if (!abortSignal?.aborted) {
      const condensed = stripThinkingFromText(String(textResponse || ""));
      if (condensed)
        return keepFirstTokens(condensed, tokenManager, tokenLimit);
    }
  } catch {
    // Condensing failed or was aborted mid-call - keep the gathered points
    // within the budget instead of failing the whole summary.
  }
  return keepFirstTokens(keyPoints, tokenManager, tokenLimit);
}

/**
 * Summarize content by walking the text one chunk at a time and accumulating
 * the key points. This replaces the LangChain map_reduce chain which would lock
 * up on small context windows. After the first few sections the user is asked
 * whether to continue so a very long document never silently hangs the chat.
 * @param {LCSummarizationConfig} config
 * @returns {Promise<string>} The accumulated key points, capped to a fraction of the context window.
 */
async function summarizeContent({
  provider = "openai",
  model = null,
  controllerSignal,
  content,
  aibitat = null,
}) {
  const introspect = (message) => aibitat?.introspect?.(message);

  // Always honor the session signal so no caller can forget to pass one, and bind
  // it to the connector's SDK client - checking between sections alone leaves the
  // section already in flight generating tokens nobody is waiting for.
  const abortSignal = combineAbortSignals([
    controllerSignal,
    aibitat?.abortController?.signal,
  ]);
  const llm = attachAbortSignal(
    getLLMProvider({ provider, model }),
    abortSignal
  );
  const tokenManager = new TokenManager(model);
  const contextWindow = llm.promptWindowLimit();
  const chunkTokenLimit = Math.floor(contextWindow * CHUNK_CONTEXT_RATIO);
  const priorPointsTokenLimit = Math.floor(
    contextWindow * RUNNING_SUMMARY_RATIO
  );
  const keyPointsTokenLimit = Math.max(
    MIN_KEY_POINTS_TOKENS,
    Math.floor(contextWindow * KEY_POINTS_WINDOW_RATIO)
  );

  const chunks = chunkByTokens(content, tokenManager, chunkTokenLimit);
  introspect(`Content split into ${chunks.length} section(s) to summarize.`);

  let keyPoints = "";
  for (let i = 0; i < chunks.length; i++) {
    if (abortSignal?.aborted) break;

    // After the first few sections, check in with the user before continuing
    // through the rest of the document. Approving here continues to the end
    // without asking again.
    if (i === CHUNKS_BEFORE_APPROVAL && aibitat?.requestToolApproval) {
      const remaining = chunks.length - i;
      const approval = await aibitat.requestToolApproval({
        skillName: "content-summarization",
        description: `There ${pluralize("is", remaining)} ${pluralize(
          "section",
          remaining,
          true
        )} of content left to summarize. Continue?`,
      });
      if (!approval.approved) {
        introspect(`User stopped continuing with summarization.`);
        break;
      }
      // The approval can be waiting long enough for the session to be aborted
      // out from under it - don't start another section in that case.
      if (abortSignal?.aborted) break;
    }

    introspect(
      `Summarizing section ${i + 1} of ${chunks.length} (~${tokenManager.countFromString(chunks[i])} tokens)...`
    );
    const priorPoints = truncateToTokenLimit(
      keyPoints,
      tokenManager,
      priorPointsTokenLimit
    );
    let textResponse;
    try {
      ({ textResponse } = await llm.getChatCompletion([
        { role: "user", content: summaryPrompt(chunks[i], priorPoints) },
      ]));
    } catch (error) {
      // An aborted request rejects - return the points gathered so far rather than
      // failing the whole tool call, and never start another section.
      if (abortSignal?.aborted) break;
      throw error;
    }

    // Reasoning models can return their chain-of-thought with the answer,
    // either as a <think> block the connector passes through or inline in
    // the content. Reasoning must not reach the accumulation: it can be
    // several times longer than the points themselves, which inflates the
    // result toward the context limit and buries the early sections'
    // points under noise.
    const sectionPoints = stripThinkingFromText(String(textResponse || ""));
    if (!sectionPoints) {
      introspect(
        `Section ${i + 1} returned reasoning only - no key points to record.`
      );
      continue;
    }
    keyPoints = keyPoints ? `${keyPoints}\n${sectionPoints}` : sectionPoints;

    // Keep the accumulation within its budget so the result fits back into
    // the agent's conversation once the tool call ends.
    if (tokenManager.countFromString(keyPoints) > keyPointsTokenLimit) {
      introspect(
        `Accumulated key points passed the ${keyPointsTokenLimit} token budget - condensing before reading on.`
      );
      keyPoints = await condenseKeyPoints({
        llm,
        tokenManager,
        keyPoints,
        tokenLimit: keyPointsTokenLimit,
        maxInputTokens: chunkTokenLimit,
        abortSignal,
      });
      // The condensing call can have been the one the abort landed on -
      // don't start another section in that case.
      if (abortSignal?.aborted) break;
    }
    introspect(`Captured ${countKeyPoints(keyPoints)} key points so far.`);
  }

  return keyPoints;
}

module.exports = { summarizeContent };
