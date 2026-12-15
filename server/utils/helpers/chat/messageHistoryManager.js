const { TokenManager } = require("../tiktoken");

/**
 * Tokens of the context window that are kept free for the reply. A prompt that
 * leaves less room than this has chat history dropped before it is sent.
 */
const RESPONSE_TOKEN_RESERVE = 600;

/**
 * How much of the context window a prompt may fill once history has to be
 * dropped. Dropping only down to the edge of the window leaves a long chat
 * there on every turn, where it depends on the estimate being exact. It is not:
 * the model has its own tokenizer (local models measured 6-8% over the
 * estimate) and images are not counted at all.
 */
const PRUNED_WINDOW_SHARE = 0.75;

/** What `TokenManager.statsFrom` adds for each message on top of its content. */
const TOKENS_PER_MESSAGE = 3;

function log(text) {
  console.log(`\x1b[36m[MessageHistoryManager]\x1b[0m ${text}`);
}

/**
 * Whether the prompt for these arguments leaves too little of the model's
 * context window for a reply, so that history has to be compacted or dropped.
 * @param {import("..").BaseLLMProvider} llm
 * @param {Object} promptArgs - the arguments of the provider's `constructPrompt`
 * @returns {boolean} false when the model did not report a context window
 */
function promptOverflows(llm, promptArgs = {}) {
  const contextWindow = llm.promptWindowLimit();
  if (!(contextWindow > 0)) return false;
  const promptTokens = new TokenManager(llm.model).statsFrom(
    llm.constructPrompt(promptArgs)
  );
  return promptTokens >= contextWindow - RESPONSE_TOKEN_RESERVE;
}

/**
 * Builds the messages for a chat and makes them fit the model's context
 * window by dropping the oldest chat history, the way most chat tools do.
 *
 * A workspace compacts an overflowing chat by default (see
 * `compactOverflowingChat`), which runs before this. History is dropped here
 * when the workspace is set to prune instead, when the chat cannot be
 * compacted (API sessions, embeds) and when compacting failed or was not enough.
 *
 * - A prompt that already fits is returned as the provider built it.
 * - Otherwise history is dropped from the oldest message on, whole messages
 *   only, until the prompt is under `PRUNED_WINDOW_SHARE` of the window. The
 *   history that is kept is always the most recent part of the conversation
 *   and always starts on a user message, so an exchange is never split.
 *   When that share cannot be reached with any history left, the history
 *   that still fits the window is kept.
 * - Nothing else is changed. The system prompt (with its retrieved context,
 *   memories and any `/compact` summary), the current user message and every
 *   attachment of a kept message are sent whole. When they do not fit by
 *   themselves, they are sent anyway and the overflow is logged, because
 *   cutting them would silently change what the user asked.
 *
 * Token counts are estimates from `TokenManager` and count text only, so
 * images do not add to the size of a prompt.
 *
 * The provider builds the messages every time, so every provider keeps its
 * own message shape (content parts, attachments, system prompt emulation),
 * and the prompt that is sent is the one that was measured.
 *
 * @param {import("..").BaseLLMProvider} llm
 * @param {Object} promptArgs - the arguments of the provider's `constructPrompt`
 * @param {string} [promptArgs.systemPrompt]
 * @param {string[]} [promptArgs.contextTexts]
 * @param {{role: string, content: string|object[], attachments?: object[]}[]} [promptArgs.chatHistory] - oldest first
 * @param {string} [promptArgs.userPrompt]
 * @param {import("..").Attachment[]} [promptArgs.attachments]
 * @returns {object[]} the messages to send to the provider
 */
function messageHistoryManager(llm, promptArgs = {}) {
  const messages = llm.constructPrompt(promptArgs);
  const contextWindow = llm.promptWindowLimit();
  // Without a usable window there is nothing to measure against, and guessing
  // would drop history from every chat.
  if (!(contextWindow > 0)) {
    log(
      `${llm.model} did not report a context window (${contextWindow}), so the prompt is sent as it is.`
    );
    return messages;
  }
  const tokenManager = new TokenManager(llm.model);
  const tokenBudget = contextWindow - RESPONSE_TOKEN_RESERVE;
  const promptTokens = tokenManager.statsFrom(messages);
  if (promptTokens < tokenBudget) return messages;

  const chatHistory = promptArgs.chatHistory ?? [];
  const pruneTo = (tokenTarget) => {
    const pruned = { messages, tokens: promptTokens, dropped: 0, tokenTarget };
    while (
      pruned.tokens >= tokenTarget &&
      pruned.dropped < chatHistory.length
    ) {
      // Estimate how many messages have to go from their stored text, then
      // measure the prompt the provider builds without them. A provider can
      // send less of a message than is stored (eg: Ollama leaves out saved
      // reasoning), and then dropping it frees less than estimated.
      let estimatedTokens = pruned.tokens;
      do {
        estimatedTokens -=
          tokenManager.countFromContent(chatHistory[pruned.dropped]?.content) +
          TOKENS_PER_MESSAGE;
        pruned.dropped++;
      } while (
        pruned.dropped < chatHistory.length &&
        (estimatedTokens >= tokenTarget ||
          chatHistory[pruned.dropped]?.role !== "user")
      );

      pruned.messages = llm.constructPrompt({
        ...promptArgs,
        chatHistory: chatHistory.slice(pruned.dropped),
      });
      pruned.tokens = tokenManager.statsFrom(pruned.messages);
    }
    return pruned;
  };

  let pruned = pruneTo(
    Math.min(tokenBudget, Math.floor(contextWindow * PRUNED_WINDOW_SHARE))
  );
  // That share can be out of reach with any history left: the system prompt
  // and current message are over it by themselves (eg: a large pinned
  // document), or the last exchange is very long. Keeping the headroom would
  // then cost the whole history, so keep the history that still fits the window.
  if (pruned.dropped === chatHistory.length && pruned.tokenTarget < tokenBudget)
    pruned = pruneTo(tokenBudget);

  log(
    `Prompt of ~${promptTokens} tokens is over the ${tokenBudget} token budget of ${llm.model} (${contextWindow} token window, ${RESPONSE_TOKEN_RESERVE} kept for the reply). Dropped the ${pruned.dropped} oldest of ${chatHistory.length} history messages to get under ${pruned.tokenTarget} tokens -> ~${pruned.tokens} tokens.`
  );
  if (pruned.tokens >= tokenBudget)
    log(
      `Prompt is still over budget with no history left to drop. The system prompt, context and current message are sent as they are, so the model may reject or cut the prompt.`
    );
  return pruned.messages;
}

module.exports = {
  messageHistoryManager,
  promptOverflows,
  RESPONSE_TOKEN_RESERVE,
  PRUNED_WINDOW_SHARE,
};
