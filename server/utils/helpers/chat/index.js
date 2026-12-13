const { sourceIdentifier } = require("../../chats");
const { safeJsonParse } = require("../../http");
const { TokenManager } = require("../tiktoken");
const { convertToPromptHistory } = require("./responses");

// Reserve room for a reply before deciding whether to discard history.
const REPLY_TOKENS = 600;

/**
 * Drop whole turns before truncating any content. The system message holds
 * the workspace instructions, compaction summary and retrieved documents.
 * Return null if even the current turn and system prompt need compression.
 */
function pruneHistory(llm, tokenManager, prompt, promptArgs) {
  const budget = llm.promptWindowLimit() - REPLY_TOKENS;
  let tokens = tokenManager.statsFrom(prompt);
  if (tokens <= budget) return prompt;
  if (budget <= 0) return null;

  // A string template can add separators and role labels. Measure the rendered
  // prompt, keeping the longest suffix of complete turns that fits.
  if (typeof prompt === "string") {
    const history = promptArgs?.chatHistory ?? [];
    if (
      history.some(
        (message, i) => message.role !== (i % 2 === 0 ? "user" : "assistant")
      ) ||
      history.length % 2 !== 0
    )
      return null;
    let low = 1;
    let high = history.length / 2;
    let best = null;
    while (low <= high) {
      const drop = Math.floor((low + high) / 2);
      const candidate = llm.constructPrompt({
        ...promptArgs,
        chatHistory: history.slice(drop * 2),
      });
      if (tokenManager.statsFrom(candidate) <= budget) {
        best = candidate;
        high = drop - 1;
      } else low = drop + 1;
    }
    return best;
  }

  // Gemini and Bedrock can emulate a system message with a user/assistant
  // pair. Bedrock can also omit an empty system prompt entirely.
  const start = promptArgs
    ? prompt.length - (promptArgs.chatHistory?.length ?? 0) - 1
    : 1;
  if (start < 0) return null;
  const overhead = tokenManager.statsFrom([]);
  for (let i = start; i + 2 < prompt.length; i += 2) {
    if (
      prompt[i].role !== "user" ||
      prompt[i + 1].role !== "assistant" ||
      prompt[i + 2].role !== "user"
    )
      return null;
    // statsFrom adds a fixed overhead once per array, not once per turn.
    tokens -= tokenManager.statsFrom(prompt.slice(i, i + 2)) - overhead;
    if (tokens <= budget)
      return [...prompt.slice(0, start), ...prompt.slice(i + 2)];
  }
  return null;
}

async function messageArrayCompressor(
  llm,
  messages = [],
  rawHistory = [],
  promptArgs
) {
  const tokenManager = new TokenManager(llm.model);
  const pruned = pruneHistory(llm, tokenManager, messages, promptArgs);
  if (pruned !== null) return pruned;

  const system = messages.shift();
  const user = messages.pop();
  const userPromptSize = tokenManager.countFromContent(user.content);

  // User prompt is the main focus here - we we prioritize it and allow
  // it to highjack the entire conversation thread. We are going to
  // cannonball the prompt through to ensure the reply has at least 20% of
  // the token supply to reply with.
  if (userPromptSize > llm.limits.user) {
    return [
      {
        ...user,
        content: cannonball({
          input: user.content,
          targetTokenSize: llm.promptWindowLimit() * 0.8,
          tiktokenInstance: tokenManager,
        }),
      },
    ];
  }

  const compressedSystem = new Promise(async (resolve) => {
    const count = tokenManager.countFromString(system.content);
    if (count < llm.limits.system) {
      resolve(system);
      return;
    }

    // Split context from system prompt - cannonball since its over the window.
    // We assume the context + user prompt is enough tokens to fit.
    // Split at the "Context:" header providers append before [CONTEXT 0], since
    // the workspace prompt or a document chunk can also contain "Context:".
    const { prompt, context } = splitSystemContext(system.content);
    let compressedPrompt;
    let compressedContext;

    // If the user system prompt contribution's to the system prompt is more than
    // 25% of the system limit, we will cannonball it - this favors the context
    // over the instruction from the user.
    if (tokenManager.countFromString(prompt) >= llm.limits.system * 0.25) {
      compressedPrompt = cannonball({
        input: prompt,
        targetTokenSize: llm.limits.system * 0.25,
        tiktokenInstance: tokenManager,
      });
    } else {
      compressedPrompt = prompt;
    }

    if (tokenManager.countFromString(context) >= llm.limits.system * 0.75) {
      compressedContext = cannonball({
        input: context,
        targetTokenSize: llm.limits.system * 0.75,
        tiktokenInstance: tokenManager,
      });
    } else {
      compressedContext = context;
    }

    system.content = `${compressedPrompt}${
      compressedContext ? `\nContext: ${compressedContext}` : ""
    }`;
    resolve(system);
  });

  // Prompt is allowed to take up to 70% of window - we know its under
  // if we are here, so passthrough.
  const compressedPrompt = new Promise(async (resolve) => resolve(user));

  // We always aggressively compress history because it is the least
  // important data to retain in full-fidelity.
  const compressedHistory = new Promise((resolve) => {
    const eligibleHistoryItems = [];
    var historyTokenCount = 0;
    var pairIndex = 0;

    for (const history of rawHistory.reverse()) {
      const converted = convertToPromptHistory([history]);
      // convertToPromptHistory skips records with a non-string prompt or text.
      if (converted.length !== 2) continue;
      const [user, assistant] = converted;
      // Count only usable pairs so a skipped record can't take a "most recent 3" slot.
      const i = pairIndex++;
      const [userTokens, assistantTokens] = [
        tokenManager.countFromString(user.content),
        tokenManager.countFromString(assistant.content),
      ];
      const total = userTokens + assistantTokens;

      // If during the loop the token cost of adding this history
      // is small, we can add it to history and move onto next.
      if (historyTokenCount + total < llm.limits.history) {
        eligibleHistoryItems.unshift(user, assistant);
        historyTokenCount += total;
        continue;
      }

      // If we reach here the overhead of adding this history item will
      // be too much of the limit. So now, we are prioritizing
      // the most recent 3 message pairs - if we are already past those - exit loop and stop
      // trying to make history work.
      if (i > 2) break;

      // We are over the limit and we are within the first 3 most recent chats.
      // so now we cannonball them to make them fit into the window.
      // max size = llm.limit.history; Each component of the message, can at most
      // be 50% of the history. We cannonball whichever is the problem.
      // The math isnt perfect for tokens, so we have to add a fudge factor for safety.
      const maxTargetSize = Math.floor(llm.limits.history / 2.2);
      if (userTokens > maxTargetSize) {
        user.content = cannonball({
          input: user.content,
          targetTokenSize: maxTargetSize,
          tiktokenInstance: tokenManager,
        });
      }

      if (assistantTokens > maxTargetSize) {
        assistant.content = cannonball({
          input: assistant.content,
          targetTokenSize: maxTargetSize,
          tiktokenInstance: tokenManager,
        });
      }

      const newTotal = tokenManager.statsFrom([user, assistant]);
      if (historyTokenCount + newTotal > llm.limits.history) continue;
      eligibleHistoryItems.unshift(user, assistant);
      historyTokenCount += newTotal;
    }
    resolve(eligibleHistoryItems);
  });

  const [cSystem, cHistory, cPrompt] = await Promise.all([
    compressedSystem,
    compressedHistory,
    compressedPrompt,
  ]);
  const formattedHistory = cHistory.some(
    (message) => message.attachments?.length
  )
    ? llm
        .constructPrompt({ chatHistory: cHistory })
        .slice(-cHistory.length - 1, -1)
    : cHistory;
  return [cSystem, ...formattedHistory, cPrompt];
}

/**
 * Splits a system prompt into the instruction and the appended context block.
 * Providers append retrieved chunks as "\nContext:\n[CONTEXT 0]:..." after the
 * workspace prompt, so the first occurrence of that header marks the split.
 * Without it no context was appended and the whole content is the prompt,
 * even if the prompt itself says "Context:".
 * @param {string} content - The system prompt content.
 * @returns {{prompt: string, context: string}}
 */
function splitSystemContext(content = "") {
  const header = "Context:";
  const idx = content.indexOf(`${header}\n[CONTEXT 0]:`);
  if (idx === -1) return { prompt: content, context: "" };
  return {
    prompt: content.slice(0, idx),
    context: content.slice(idx + header.length),
  };
}

// Implementation of messageArrayCompressor, but for string only completion models
async function messageStringCompressor(llm, promptArgs = {}, rawHistory = []) {
  const tokenManager = new TokenManager(llm.model);
  const initialPrompt = llm.constructPrompt(promptArgs);
  const pruned = pruneHistory(llm, tokenManager, initialPrompt, promptArgs);
  if (pruned !== null) return pruned;

  const system = promptArgs.systemPrompt;
  const user = promptArgs.userPrompt;
  const userPromptSize = tokenManager.countFromString(user);

  // User prompt is the main focus here - we we prioritize it and allow
  // it to highjack the entire conversation thread. We are going to
  // cannonball the prompt through to ensure the reply has at least 20% of
  // the token supply to reply with.
  if (userPromptSize > llm.limits.user) {
    return llm.constructPrompt({
      userPrompt: cannonball({
        input: user,
        targetTokenSize: llm.promptWindowLimit() * 0.8,
        tiktokenInstance: tokenManager,
      }),
      attachments: promptArgs.attachments,
    });
  }

  const compressedSystem = new Promise(async (resolve) => {
    const count = tokenManager.countFromString(system);
    if (count < llm.limits.system) {
      resolve(system);
      return;
    }
    resolve(
      cannonball({
        input: system,
        targetTokenSize: llm.limits.system,
        tiktokenInstance: tokenManager,
      })
    );
  });

  // Prompt is allowed to take up to 70% of window - we know its under
  // if we are here, so passthrough.
  const compressedPrompt = new Promise(async (resolve) => resolve(user));

  // We always aggressively compress history because it is the least
  // important data to retain in full-fidelity.
  const compressedHistory = new Promise((resolve) => {
    const eligibleHistoryItems = [];
    var historyTokenCount = 0;
    var pairIndex = 0;

    for (const history of rawHistory.reverse()) {
      const converted = convertToPromptHistory([history]);
      // convertToPromptHistory skips records with a non-string prompt or text.
      if (converted.length !== 2) continue;
      const [user, assistant] = converted;
      // Count only usable pairs so a skipped record can't take a "most recent 3" slot.
      const i = pairIndex++;
      const [userTokens, assistantTokens] = [
        tokenManager.countFromString(user.content),
        tokenManager.countFromString(assistant.content),
      ];
      const total = userTokens + assistantTokens;

      // If during the loop the token cost of adding this history
      // is small, we can add it to history and move onto next.
      if (historyTokenCount + total < llm.limits.history) {
        eligibleHistoryItems.unshift(user, assistant);
        historyTokenCount += total;
        continue;
      }

      // If we reach here the overhead of adding this history item will
      // be too much of the limit. So now, we are prioritizing
      // the most recent 3 message pairs - if we are already past those - exit loop and stop
      // trying to make history work.
      if (i > 2) break;

      // We are over the limit and we are within the first 3 most recent chats.
      // so now we cannonball them to make them fit into the window.
      // max size = llm.limit.history; Each component of the message, can at most
      // be 50% of the history. We cannonball whichever is the problem.
      // The math isnt perfect for tokens, so we have to add a fudge factor for safety.
      const maxTargetSize = Math.floor(llm.limits.history / 2.2);
      if (userTokens > maxTargetSize) {
        user.content = cannonball({
          input: user.content,
          targetTokenSize: maxTargetSize,
          tiktokenInstance: tokenManager,
        });
      }

      if (assistantTokens > maxTargetSize) {
        assistant.content = cannonball({
          input: assistant.content,
          targetTokenSize: maxTargetSize,
          tiktokenInstance: tokenManager,
        });
      }

      const newTotal = tokenManager.statsFrom([user, assistant]);
      if (historyTokenCount + newTotal > llm.limits.history) continue;
      eligibleHistoryItems.unshift(user, assistant);
      historyTokenCount += newTotal;
    }
    resolve(eligibleHistoryItems);
  });

  const [cSystem, cHistory, cPrompt] = await Promise.all([
    compressedSystem,
    compressedHistory,
    compressedPrompt,
  ]);

  return llm.constructPrompt({
    systemPrompt: cSystem,
    contextTexts: promptArgs?.contextTexts || [],
    chatHistory: cHistory,
    userPrompt: cPrompt,
    attachments: promptArgs.attachments,
  });
}

// Cannonball prompting: aka where we shoot a proportionally big cannonball through a proportional large prompt
// Nobody should be sending prompts this big, but there is no reason we shouldn't allow it if results are good even by doing it.
function cannonball({
  input = "",
  targetTokenSize = 0,
  tiktokenInstance = null,
  ellipsesStr = null,
}) {
  if (!input || !targetTokenSize) return input;
  const tokenManager = tiktokenInstance || new TokenManager();

  // Messages with attachments carry an array of content parts. Truncate the
  // text parts and keep every other part, such as images, as is.
  if (Array.isArray(input)) {
    return input.map((part) =>
      typeof part?.text === "string"
        ? {
            ...part,
            text: cannonball({
              input: part.text,
              targetTokenSize,
              tiktokenInstance: tokenManager,
              ellipsesStr,
            }),
          }
        : part
    );
  }

  const truncText = ellipsesStr || "\n\n--prompt truncated for brevity--\n\n";
  const initialInputSize = tokenManager.countFromString(input);
  if (initialInputSize < targetTokenSize) return input;

  // if the delta is the token difference between where our prompt is in size
  // and where we ideally need to land.
  const delta = initialInputSize - targetTokenSize;
  const tokenChunks = tokenManager.tokensFromString(input);
  const middleIdx = Math.floor(tokenChunks.length / 2);

  // middle truncate the text going left and right of midpoint
  const leftChunks = tokenChunks.slice(0, middleIdx - Math.round(delta / 2));
  const rightChunks = tokenChunks.slice(middleIdx + Math.round(delta / 2));
  const truncatedText =
    tokenManager.bytesFromTokens(leftChunks) +
    truncText +
    tokenManager.bytesFromTokens(rightChunks);

  console.log(
    `Cannonball results ${initialInputSize} -> ${tokenManager.countFromString(
      truncatedText
    )} tokens.`
  );
  return truncatedText;
}

/**
 * Fill the sources window with the priority of
 * 1. Pinned documents (handled prior to function)
 * 2. VectorSearch results
 * 3. prevSources in chat history - starting from most recent.
 *
 * Ensuring the window always has the desired amount of sources so that followup questions
 * in any chat mode have relevant sources, but not infinite sources. This function is used during chatting
 * and allows follow-up questions within a query chat that otherwise would have zero sources and would fail.
 * The added benefit is that during regular RAG chat, we have better coherence of citations that otherwise would
 * also yield no results with no need for a ReRanker to run and take much longer to return a response.
 *
 * The side effect of this is follow-up unrelated questions now have citations that would look totally irrelevant, however
 * we would rather optimize on the correctness of a response vs showing extraneous sources during a response. Given search
 * results always take a priority a good unrelated question that produces RAG results will still function as desired and due to previous
 * history backfill sources "changing context" mid-chat is handled appropriately.
 * example:
 * ---previous implementation---
 * prompt 1: "What is anythingllm?" -> possibly get 4 good sources
 * prompt 2: "Tell me some features" -> possible get 0 - 1 maybe relevant source + previous answer response -> bad response due to bad context mgmt
 * ---next implementation---
 * prompt 1: "What is anythingllm?" -> possibly get 4 good sources
 * prompt 2: "Tell me some features" -> possible get 0 - 1 maybe relevant source + previous answer response -> backfill with 3 good sources from previous -> much better response
 *
 * @param {Object} config - params to call
 * @param {object} config.nDocs = fill size of the window
 * @param {object} config.searchResults = vector `similarityResponse` results for .sources
 * @param {object[]} config.history - rawHistory of chat containing sources
 * @param {string[]} config.filterIdentifiers - Pinned document identifiers to prevent duplicate context
 * @returns {{
 *   contextTexts: string[],
 *   sources: object[],
 * }} - Array of sources that should be added to window
 */
function fillSourceWindow({
  nDocs = 4, // Number of documents
  searchResults = [], // Sources from similarity search
  history = [], // Raw history
  filterIdentifiers = [], // pinned document sources
} = {}) {
  const sources = [...searchResults];

  if (sources.length >= nDocs || history.length === 0) {
    return {
      sources,
      contextTexts: sources.map((src) => src.text),
    };
  }

  const log = (text, ...args) => {
    console.log(`\x1b[36m[fillSourceWindow]\x1b[0m ${text}`, ...args);
  };

  log(
    `Need to backfill ${nDocs - searchResults.length} chunks to fill in the source window for RAG!`
  );
  // Dedupe on the chunk text rather than `id`: several vector DB providers spread the
  // document metadata into each source, so their `id` is the parent document's id
  // (or missing) and would mark every other chunk of that document as already seen.
  const seenChunks = new Set(searchResults.map((source) => source.text));

  // We need to reverse again because we need to iterate from bottom of array (most recent chats)
  // Looking at this function by itself you may think that this loop could be extreme for long history chats,
  // but this was already handled where `history` we derived. This comes from `recentChatHistory` which
  // includes a limit for history (default: 20). So this loop does not look as extreme as on first glance.
  for (const chat of [...history].reverse()) {
    if (sources.length >= nDocs) {
      log(
        `Citations backfilled to ${nDocs} references from ${searchResults.length} original citations.`
      );
      break;
    }

    const chatSources =
      safeJsonParse(chat.response, { sources: [] })?.sources || [];
    if (!chatSources?.length || !Array.isArray(chatSources)) continue;

    const validSources = chatSources.filter((source) => {
      return (
        filterIdentifiers.includes(sourceIdentifier(source)) == false && // source cannot be in current pins
        source.hasOwnProperty("score") && // source cannot have come from a pinned document that was previously pinned
        source.hasOwnProperty("text") // source has a valid text property we can use
      );
    });

    for (const validSource of validSources) {
      if (sources.length >= nDocs) break;
      if (seenChunks.has(validSource.text)) continue; // is unique
      sources.push(validSource);
      seenChunks.add(validSource.text);
    }
  }

  return {
    sources,
    contextTexts: sources.map((src) => src.text),
  };
}

module.exports = {
  messageArrayCompressor,
  messageStringCompressor,
  fillSourceWindow,
};
