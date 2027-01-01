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
 * Fraction of the model's context window the returned key points may use.
 * The result goes back to the agent as a single tool result, so it has to
 * leave room for the system prompt, chat history and the agent's reply.
 * @type {number}
 */
const KEY_POINTS_RATIO = 0.2;

/**
 * Fraction of the model's context window that content (a scraped page or a
 * document) may fill to be returned to the agent whole instead of summarized.
 * The tool result is sent together with the system prompt, the tool
 * definitions, the chat history and the user's question, and the reply needs
 * room too, so content that is merely under the window does not fit.
 * @type {number}
 */
const WHOLE_CONTENT_RATIO = 0.5;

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
 * Summarize content by walking the text one chunk at a time and accumulating
 * the key points. This replaces the LangChain map_reduce chain which would lock
 * up on small context windows. After the first few sections the user is asked
 * whether to continue so a very long document never silently hangs the chat.
 * @param {LCSummarizationConfig} config
 * @returns {Promise<string>} The accumulated key points.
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
  const keyPointsTokenLimit = Math.floor(contextWindow * KEY_POINTS_RATIO);

  const chunks = chunkByTokens(content, tokenManager, chunkTokenLimit);
  introspect(`Content split into ${chunks.length} section(s) to summarize.`);

  let keyPoints = "";
  let reasoningOnlySections = 0;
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

    // Reasoning models (e.g. via Lemonade) can return a <think> block with the
    // answer; only the points themselves belong in the accumulation.
    const sectionPoints = stripThinkingFromText(String(textResponse || ""));
    if (!sectionPoints) {
      reasoningOnlySections++;
      continue;
    }
    keyPoints = keyPoints ? `${keyPoints}\n${sectionPoints}` : sectionPoints;
    introspect(`Captured ${countKeyPoints(keyPoints)} key points so far.`);
  }

  // The model spent every reply on reasoning (common when the context window
  // is too small for it to finish thinking) - fail loudly instead of handing
  // the agent an empty result.
  if (!keyPoints && reasoningOnlySections > 0)
    throw new Error(
      `The model returned only reasoning and no key points for ${pluralize("section", reasoningOnlySections, true)}. Its context window (${contextWindow} tokens) may be too small to summarize this content.`
    );

  const keyPointTokens = tokenManager.tokensFromString(keyPoints);
  if (keyPointTokens.length <= keyPointsTokenLimit) return keyPoints;

  introspect(
    `Key points exceed ${keyPointsTokenLimit} tokens - truncating to fit the context window.`
  );
  return `${tokenManager.bytesFromTokens(keyPointTokens.slice(0, keyPointsTokenLimit))}\n\n[Key points were truncated to fit the context window. Later sections of the document are not fully represented.]`;
}

/**
 * Whether content is small enough to be returned to the agent as a tool result
 * as it is. Larger content should go through `summarizeContent`.
 * @param {string} content
 * @param {string|null} model - The agent's model, to pick the tokenizer
 * @param {number} contextWindow - The model's context window in tokens
 * @returns {boolean}
 */
function fitsWholeInContext(content, model, contextWindow) {
  const tokenLimit = Math.floor(contextWindow * WHOLE_CONTENT_RATIO);
  return new TokenManager(model).countFromString(content) <= tokenLimit;
}

module.exports = { summarizeContent, fitsWholeInContext, WHOLE_CONTENT_RATIO };
