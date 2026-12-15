const { TokenManager } = require("../helpers/tiktoken");
const { getLLMProvider } = require("../helpers");
const {
  RESPONSE_TOKEN_RESERVE,
  PRUNED_WINDOW_SHARE,
} = require("../helpers/chat/messageHistoryManager");
const {
  autoCompact,
  shouldCompact,
  keptHistoryTokens,
} = require("../chats/compaction");
const { Workspace } = require("../../models/workspace");

/** What `TokenManager.statsFrom` adds for each message on top of its content. */
const TOKENS_PER_MESSAGE = 3;

function log(text) {
  console.log(`\x1b[36m[AgentHistoryOverflow]\x1b[0m ${text}`);
}

/**
 * Token estimate of the tool definitions as the provider sends them.
 * @param {TokenManager} tokenManager
 * @param {object[]} functions
 * @returns {number}
 */
function toolTokens(tokenManager, functions = []) {
  if (!functions?.length) return 0;
  return tokenManager.countFromString(
    JSON.stringify(
      functions.map(({ name, description, parameters }) => ({
        name,
        description,
        parameters,
      }))
    )
  );
}

/**
 * Drops the oldest chats the agent holds until the prompt is under
 * `PRUNED_WINDOW_SHARE` of the context window. The last chat is the message
 * being answered and always stays, and what is kept starts on a user message.
 * The chats stay dropped for the rest of the session, so the start of the
 * prompt only changes when this runs again.
 * @returns {boolean} whether any chat was dropped
 */
function pruneAgentChats({
  aibitat,
  model,
  tokenManager,
  promptTokens,
  tokenTarget,
}) {
  const chats = aibitat._chats;
  const userName = chats.at(-1)?.from;
  let tokens = promptTokens;
  let dropped = 0;
  while (
    dropped < chats.length - 1 &&
    (tokens >= tokenTarget || chats[dropped].from !== userName)
  ) {
    tokens -=
      tokenManager.countFromContent(chats[dropped].content) +
      TOKENS_PER_MESSAGE;
    dropped++;
  }
  if (dropped === 0) return false;

  aibitat._chats = chats.slice(dropped);
  log(
    `Prompt of ~${promptTokens} tokens does not fit ${model}. Dropped the ${dropped} oldest of ${chats.length - 1} history messages -> ~${tokens} tokens.`
  );
  return true;
}

/**
 * The chat connector of the agent's provider and model. It knows the model's
 * context window and writes the summaries. It is kept for the session, since
 * this runs before every completion, and replaced when a routed workspace
 * switches model.
 * @returns {Promise<import("../helpers").BaseLLMProvider|null>} null when the provider has no chat connector
 */
async function chatConnector(aibitat) {
  // A routed workspace changes the provider and model from turn to turn.
  const provider = aibitat.defaultProvider?.provider ?? aibitat.provider;
  const model = aibitat.defaultProvider?.model ?? aibitat.model;
  const key = `${provider}:${model}`;
  try {
    if (aibitat._historyConnector?.key !== key)
      aibitat._historyConnector = {
        key,
        connector: getLLMProvider({ provider, model }),
      };
    const { connector } = aibitat._historyConnector;
    // Local providers look up the context window a model is loaded with.
    await connector.assertModelContextLimits?.();
    return connector;
  } catch {
    return null;
  }
}

/**
 * Makes the chat history an agent is about to send fit the model's context
 * window. An agent has no other handling of this: without it a long
 * conversation is rejected by the provider.
 *
 * The conversation is compacted like a regular chat (see `autoCompact`): the
 * summary is saved for the conversation, so later chats and agent sessions
 * start from it, and the chat UI is told over the agent's socket. When the
 * workspace is set to prune, the conversation has no summaries (API
 * sessions), or compacting did nothing, the oldest chats are dropped instead.
 *
 * Only the history is compacted or dropped. It runs again before every step
 * of a turn, because the results of tool calls can fill the window by
 * themselves. Those, and the message being answered, are always sent whole.
 * @param {Object} params
 * @param {import("./aibitat")} params.aibitat
 * @param {object[]} params.messages - the system prompt, the history, the message being answered and the tool calls and results of the turn so far
 * @param {object[]} [params.functions] - the tools that are sent with them
 * @param {number} [params.turnStart] - index of the message being answered. It is the last message unless tool calls follow it.
 * @param {import("../../models/workspaceChatSummary").Conversation|null} params.conversation - null when the conversation has no summaries
 * @param {() => Promise<void>} params.reloadChats - reloads the agent's chats from storage after a compaction
 * @returns {Promise<boolean>} whether the agent's chats changed, so the messages have to be built again
 */
async function fitAgentChatHistory({
  aibitat,
  messages = [],
  functions = [],
  turnStart = messages.length - 1,
  conversation = null,
  reloadChats,
}) {
  if (turnStart < 2) return false; // no history to compact or drop

  const LLMConnector = await chatConnector(aibitat);
  const contextWindow = LLMConnector?.promptWindowLimit?.();
  if (!(contextWindow > 0)) return false;
  const model = LLMConnector.model;

  const tokenManager = new TokenManager(model);
  const tokensOfTools = toolTokens(tokenManager, functions);
  const promptTokens = tokenManager.statsFrom(messages) + tokensOfTools;
  const fixedTokens =
    tokenManager.statsFrom([messages[0], ...messages.slice(turnStart)]) +
    tokensOfTools;

  if (
    conversation &&
    Workspace.compactsOnOverflow(conversation.workspace) &&
    shouldCompact({ contextWindow, promptTokens, fixedTokens, LLMConnector })
  ) {
    const summary = await autoCompact({
      conversation,
      LLMConnector,
      keepTokens: keptHistoryTokens(contextWindow, fixedTokens, LLMConnector),
      user: conversation.user ?? null,
      onEvent: (event) => aibitat.socket?.send?.(event.type, event),
    });
    if (summary) {
      await reloadChats();
      return true;
    }
  }

  const tokenBudget = contextWindow - RESPONSE_TOKEN_RESERVE;
  if (promptTokens < tokenBudget) return false;
  return pruneAgentChats({
    aibitat,
    model,
    tokenManager,
    promptTokens,
    tokenTarget: Math.min(
      tokenBudget,
      Math.floor(contextWindow * PRUNED_WINDOW_SHARE)
    ),
  });
}

module.exports = { fitAgentChatHistory };
