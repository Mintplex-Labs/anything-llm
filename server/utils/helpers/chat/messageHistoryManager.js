const { TokenManager } = require("../tiktoken");

/**
 * Tokens of the context window that are kept free for the reply. A prompt that
 * leaves less room than this has chat history dropped before it is sent.
 */
const RESPONSE_TOKEN_RESERVE = 600;

/** What `TokenManager.statsFrom` adds for each message on top of its content. */
const TOKENS_PER_MESSAGE = 3;

function log(text) {
  console.log(`\x1b[36m[MessageHistoryManager]\x1b[0m ${text}`);
}

/**
 * Builds the messages for a chat and makes them fit the model's context
 * window by dropping the oldest chat history, the way most chat tools do.
 *
 * - A prompt that already fits is returned as the provider built it.
 * - Otherwise history is dropped from the oldest message on, whole messages
 *   only, until the prompt fits. The history that is kept is always the most
 *   recent part of the conversation and always starts on a user message, so
 *   an exchange is never split.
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
  let messages = llm.constructPrompt(promptArgs);
  const tokenManager = new TokenManager(llm.model);
  const contextWindow = llm.promptWindowLimit();
  const tokenBudget = contextWindow - RESPONSE_TOKEN_RESERVE;
  const promptTokens = tokenManager.statsFrom(messages);
  if (promptTokens < tokenBudget) return messages;

  const chatHistory = promptArgs.chatHistory ?? [];
  let remainingTokens = promptTokens;
  let dropped = 0;
  while (remainingTokens >= tokenBudget && dropped < chatHistory.length) {
    // Estimate how many messages have to go from their stored text, then
    // measure the prompt the provider builds without them. A provider can
    // send less of a message than is stored (eg: Ollama leaves out saved
    // reasoning), and then dropping it frees less than estimated.
    let estimatedTokens = remainingTokens;
    do {
      estimatedTokens -=
        tokenManager.countFromContent(chatHistory[dropped]?.content) +
        TOKENS_PER_MESSAGE;
      dropped++;
    } while (
      dropped < chatHistory.length &&
      (estimatedTokens >= tokenBudget || chatHistory[dropped]?.role !== "user")
    );

    messages = llm.constructPrompt({
      ...promptArgs,
      chatHistory: chatHistory.slice(dropped),
    });
    remainingTokens = tokenManager.statsFrom(messages);
  }

  log(
    `Prompt of ~${promptTokens} tokens is over the ${tokenBudget} token budget of ${llm.model} (${contextWindow} token window, ${RESPONSE_TOKEN_RESERVE} kept for the reply). Dropped the ${dropped} oldest of ${chatHistory.length} history messages -> ~${remainingTokens} tokens.`
  );
  if (remainingTokens >= tokenBudget)
    log(
      `Prompt is still over budget with no history left to drop. The system prompt, context and current message are sent as they are, so the model may reject or cut the prompt.`
    );
  return messages;
}

module.exports = {
  messageHistoryManager,
  RESPONSE_TOKEN_RESERVE,
};
