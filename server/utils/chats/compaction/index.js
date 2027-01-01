const { EventEmitter } = require("events");
const moment = require("moment");
const { WorkspaceChats } = require("../../../models/workspaceChats");
const {
  WorkspaceChatSummary,
} = require("../../../models/workspaceChatSummary");
const { resolveProviderConnector } = require("../../helpers");
const { TokenManager } = require("../../helpers/tiktoken");
const { safeJsonParse } = require("../../http");
const {
  appendClarifyingQuestions,
  writeResponseChunk,
  convertToPromptHistory,
} = require("../../helpers/chat/responses");
const {
  RESPONSE_TOKEN_RESERVE,
} = require("../../helpers/chat/messageHistoryManager");
const {
  abortConnectorOnClientDisconnect,
} = require("../../helpers/abortSignals");
const {
  summarizeChats,
  CompactionCancelled,
  summaryTokenBudget,
} = require("./summarize");

/**
 * How much of the context window a prompt may fill right after its chat was
 * compacted by itself. Every compaction changes the start of the prompt, which
 * costs the provider's prompt cache (or a local model's KV cache) once, so a
 * compaction frees enough room for many more turns.
 */
const COMPACTED_WINDOW_SHARE = 0.5;
/**
 * How much of the context window a prompt may fill before its chat is
 * compacted. This is well before the window is full: token counts are
 * estimates that run under what the model counts (5-8% for local models), and
 * the reply needs room too. Compacting only at the edge cuts replies short on
 * the turns right before it.
 */
const COMPACTION_TRIGGER_SHARE = 0.85;
/**
 * How much of the context window a compaction has to leave free below that
 * trigger to be worth its request. With less, the chat would be compacted
 * again within a turn or two, each time for a few messages.
 */
const MIN_FREED_WINDOW_SHARE = 0.15;
/**
 * The most chat history one compaction reads, in context windows. A very long
 * conversation that has never been compacted would otherwise be summarized in
 * hundreds of requests before the user gets a reply. The chats before that
 * are covered by the summary without being read.
 */
const MAX_SUMMARIZED_WINDOWS = 2;
/**
 * How many of the most recent chats are loaded as history for a conversation
 * that is never compacted (API sessions, workspaces set to prune). What does
 * not fit the context window is dropped from these when the prompt is built.
 */
const UNCOMPACTED_HISTORY_CHATS = 100;
/** What `TokenManager.statsFrom` adds for each message on top of its content. */
const TOKENS_PER_MESSAGE = 3;

/**
 * @typedef {import("../../../models/workspaceChatSummary").ChatSummary} ChatSummary
 * @typedef {import("../../../models/workspaceChatSummary").Conversation} Conversation
 */

/**
 * Narrows a chat lookup to the chats that are not covered by the summary.
 * Spread it into the where clause of every lookup that builds LLM history.
 * @param {ChatSummary|null} summary
 * @returns {{id?: {gt: number}}}
 */
function afterSummary(summary = null) {
  return summary ? { id: { gt: summary.lastChatId } } : {};
}

/**
 * How many of the most recent chats to load as the history of a conversation.
 * A conversation that is compacted is loaded whole: the summary bounds it.
 * @param {object|null} workspace
 * @param {{compactable?: boolean}} [options] - false for chats that have no summaries (API sessions)
 * @returns {number|null} null is every chat
 */
function historyChatLimit(workspace, { compactable = true } = {}) {
  const { Workspace } = require("../../../models/workspace");
  if (compactable && Workspace.compactsOnOverflow(workspace)) return null;
  return UNCOMPACTED_HISTORY_CHATS;
}

/**
 * The summary as it is given to the LLM in place of the compacted chats.
 * @param {ChatSummary} summary
 * @returns {string}
 */
function chatSummaryBlock(summary) {
  return `<conversation_summary>\nThe earlier part of this conversation was replaced by the summary below to save space. Treat it as what was said before the messages that follow.\n\n${summary.summary}\n</conversation_summary>`;
}

/**
 * Adds the summary of the compacted chats to a system prompt.
 * @param {string} systemPrompt
 * @param {ChatSummary|null} summary
 * @returns {string}
 */
function appendChatSummary(systemPrompt, summary = null) {
  if (!summary?.summary) return systemPrompt;
  return `${systemPrompt}\n\n${chatSummaryBlock(summary)}`;
}

/**
 * The chat the UI shows a compaction below: the last chat there was when it
 * happened. For /compact that is the last chat the summary covers. A
 * compaction that ran by itself keeps the most recent chats out of the
 * summary, and those are above the marker too.
 * @param {ChatSummary} summary
 * @returns {number}
 */
function markerChatId(summary) {
  return summary.markerChatId ?? summary.lastChatId;
}

/**
 * What the chat UI renders where a conversation was compacted.
 * @param {ChatSummary} summary
 */
function summaryMarker(summary) {
  return {
    type: "chatCompaction",
    uuid: `chat-compaction-${summary.id}`,
    role: "system",
    content: summary.summary,
    chatCount: summary.chatCount,
    originalTokens: summary.originalTokens,
    summaryTokens: summary.summaryTokens,
    sentAt: moment(summary.createdAt).unix(),
  };
}

/**
 * Puts a marker into a conversation's chat history (as made by
 * `convertToChatHistory`) where each summary was made, so the UI can show
 * where the conversation was compacted.
 * @param {object[]} history
 * @param {Conversation} conversation
 * @returns {Promise<object[]>}
 */
async function withSummaryMarkers(history = [], conversation) {
  const summaries = await WorkspaceChatSummary.forConversation(conversation);
  if (summaries.length === 0) return history;

  const marked = [];
  for (const message of history) {
    while (summaries.length > 0 && message.chatId > markerChatId(summaries[0]))
      marked.push(summaryMarker(summaries.shift()));
    marked.push(message);
  }
  return [...marked, ...summaries.map(summaryMarker)];
}

/**
 * The chats of a conversation that are not summarized yet, oldest first.
 * @param {Conversation} conversation
 * @param {ChatSummary|null} previous
 * @returns {Promise<{id: number, prompt: string, response: object}[]>}
 */
async function uncompactedChats({ workspace, thread, user }, previous) {
  const chats = await WorkspaceChats.where(
    {
      workspaceId: workspace.id,
      user_id: user?.id || null,
      thread_id: thread?.id || null,
      api_session_id: null,
      include: true,
      ...afterSummary(previous),
    },
    null,
    { id: "asc" }
  );
  return chats.map((chat) => ({
    id: chat.id,
    prompt: chat.prompt,
    response: safeJsonParse(chat.response, {}),
  }));
}

/**
 * A prompt that never got a reply is not sent to the LLM when chatting, so it
 * is not summarized either.
 * @param {{prompt: string, response: object}[]} chats
 */
function answeredChats(chats) {
  return chats.filter(
    (chat) =>
      typeof chat.prompt === "string" &&
      !!chat.response?.text &&
      !chat.response?.error
  );
}

/**
 * Saves the summary that stands in for the chats, on top of the summary they follow.
 * @param {Conversation} conversation
 * @param {Object} params
 * @param {string} params.text - the summary
 * @param {{id: number, prompt: string, response: {text: string}}[]} params.chats - the answered chats it covers
 * @param {number} params.lastChatId - chats up to this id are covered
 * @param {number|null} [params.markerChatId] - the last chat there was, when that is not lastChatId
 * @param {ChatSummary|null} params.previous
 * @param {string} params.model - for the token estimates
 * @returns {Promise<ChatSummary>}
 */
async function saveSummary(
  conversation,
  { text, chats, lastChatId, markerChatId = null, previous, model }
) {
  const tokenManager = new TokenManager(model);
  const { summary, message: error } = await WorkspaceChatSummary.create(
    conversation,
    {
      summary: text,
      lastChatId,
      markerChatId: markerChatId === lastChatId ? null : markerChatId,
      chatCount: (previous?.chatCount ?? 0) + chats.length,
      originalTokens:
        (previous?.originalTokens ?? 0) +
        tokenManager.statsFrom(
          chats.flatMap(({ prompt, response }) => [
            { content: prompt },
            {
              content: appendClarifyingQuestions(
                String(response.text),
                response.clarifyingQuestions
              ),
            },
          ])
        ),
      summaryTokens: tokenManager.countFromString(text),
    }
  );
  if (!summary) throw new Error(error);
  return summary;
}

/**
 * Compacts a conversation without being asked to: the older chats are
 * replaced by a summary and the most recent ones, up to `keepTokens`, stay as
 * they are so the model still has the exact wording of what is being discussed.
 *
 * `onEvent` gets what the chat UI needs to show it: `chatCompactionPending`
 * (again for every step of a long conversation), then `chatCompaction` with the
 * marker, which belongs above the message being answered, or `chatCompactionFailed`.
 * A failure is not thrown, because the chat can still be answered with its
 * oldest messages left out.
 * @param {Object} params
 * @param {Conversation} params.conversation
 * @param {import("../../helpers").BaseLLMProvider} params.LLMConnector
 * @param {number} params.keepTokens - token estimate of the recent chats to leave out of the summary
 * @param {object|null} [params.user]
 * @param {import("express").Response|EventEmitter} [params.response] - compaction stops when it closes
 * @param {(event: object) => void} [params.onEvent]
 * @returns {Promise<ChatSummary|null>} null when nothing was compacted
 * @throws {CompactionCancelled} when the client stopped the request
 */
async function autoCompact({
  conversation,
  LLMConnector,
  keepTokens = 0,
  user = null,
  response = new EventEmitter(),
  onEvent = () => {},
}) {
  const previous = await WorkspaceChatSummary.latest(conversation);
  const chats = answeredChats(await uncompactedChats(conversation, previous));

  const tokenManager = new TokenManager(LLMConnector.model);
  const chatTokens = ({ prompt, response: reply }) =>
    tokenManager.countFromString(prompt) +
    tokenManager.countFromString(
      appendClarifyingQuestions(String(reply.text), reply.clarifyingQuestions)
    ) +
    2 * TOKENS_PER_MESSAGE;
  let kept = 0;
  let keptTokens = 0;
  while (kept < chats.length) {
    keptTokens += chatTokens(chats[chats.length - 1 - kept]);
    if (keptTokens > keepTokens) break;
    kept++;
  }
  const covered = chats.slice(0, chats.length - kept);
  if (covered.length === 0) return null;

  // Read back from the newest covered chat, up to the most one compaction reads.
  const readLimit = LLMConnector.promptWindowLimit() * MAX_SUMMARIZED_WINDOWS;
  let read = 0;
  let readTokens = 0;
  while (read < covered.length) {
    readTokens += chatTokens(covered[covered.length - 1 - read]);
    if (read > 0 && readTokens > readLimit) break;
    read++;
  }
  const summarized = covered.slice(covered.length - read);
  if (summarized.length < covered.length)
    console.log(
      `\x1b[36m[AutoCompaction]\x1b[0m The conversation has ${covered.length} chats to summarize. Only the ${summarized.length} most recent are read; the older ones are left out of the summary.`
    );

  const pending = { type: "chatCompactionPending", auto: true };
  try {
    onEvent(pending);
    const text = await summarizeChats({
      LLMConnector,
      chats: summarized,
      previousSummary: previous?.summary ?? null,
      user,
      response,
      onStep: (step, steps) => {
        if (steps > 1) onEvent({ ...pending, step, steps });
      },
    });
    const summary = await saveSummary(conversation, {
      text,
      chats: summarized,
      lastChatId: summarized.at(-1).id,
      markerChatId: chats.at(-1).id,
      previous,
      model: LLMConnector.model,
    });
    console.log(
      `\x1b[36m[AutoCompaction]\x1b[0m Summarized ${summarized.length} chats (~${summary.originalTokens - (previous?.originalTokens ?? 0)} tokens) into ~${summary.summaryTokens} tokens. ${kept} recent chats were kept as they are.`
    );
    onEvent({
      type: "chatCompaction",
      auto: true,
      summary: summaryMarker(summary),
    });
    return summary;
  } catch (error) {
    if (error instanceof CompactionCancelled) throw error;
    console.error(`[AutoCompaction] ${error.message}`);
    onEvent({ type: "chatCompactionFailed", auto: true });
    return null;
  }
}

/**
 * Whether a prompt should have its chat compacted: it is past
 * `COMPACTION_TRIGGER_SHARE` of the context window, and the chat history is
 * what fills it. When the rest of the prompt (system prompt, documents, the
 * current message, tool definitions and results) takes up most of the window
 * by itself, a summary frees too little (see `MIN_FREED_WINDOW_SHARE`) and
 * compacting would run again on nearly every turn.
 * @param {Object} params
 * @param {number} params.contextWindow
 * @param {number} params.promptTokens - token estimate of the whole prompt
 * @param {number} params.fixedTokens - what is in the prompt besides the chat history
 * @param {import("../../helpers").BaseLLMProvider} params.LLMConnector
 * @returns {boolean}
 */
function shouldCompact({
  contextWindow,
  promptTokens,
  fixedTokens,
  LLMConnector,
}) {
  if (!(contextWindow > 0)) return false;
  const trigger = Math.min(
    contextWindow - RESPONSE_TOKEN_RESERVE,
    Math.floor(contextWindow * COMPACTION_TRIGGER_SHARE)
  );
  if (promptTokens < trigger) return false;
  return (
    fixedTokens + summaryTokenBudget(LLMConnector) <=
    trigger - Math.floor(contextWindow * MIN_FREED_WINDOW_SHARE)
  );
}

/**
 * The token estimate of recent chat history that may stay out of a summary, so
 * that the prompt is at `COMPACTED_WINDOW_SHARE` of the context window after
 * the compaction.
 * @param {number} contextWindow
 * @param {number} fixedTokens - what is in the prompt besides the chat history
 * @param {import("../../helpers").BaseLLMProvider} LLMConnector
 * @returns {number}
 */
function keptHistoryTokens(contextWindow, fixedTokens, LLMConnector) {
  return Math.max(
    0,
    Math.floor(contextWindow * COMPACTED_WINDOW_SHARE) -
      fixedTokens -
      summaryTokenBudget(LLMConnector)
  );
}

/**
 * Compacts the conversation when the prompt for the next chat fills most of
 * the context window (see `shouldCompact`) and the workspace is not set to
 * prune instead. Call it with what `compressMessages` is about to get and use
 * the returned history and summary in its place. `compressMessages` still has
 * to run after it: it drops history when this did nothing or did not free enough.
 * @param {Object} params
 * @param {object} params.workspace
 * @param {object|null} [params.thread]
 * @param {object|null} [params.user]
 * @param {import("../../helpers").BaseLLMProvider} params.LLMConnector
 * @param {Object} params.promptArgs - the arguments for `compressMessages`
 * @param {object[]} params.rawHistory - the chats `promptArgs.chatHistory` was made from
 * @param {import("express").Response} [params.response] - gets the compaction events when given
 * @param {string} [params.uuid] - uuid of the chat's response chunks
 * @returns {Promise<{summary: ChatSummary, rawHistory: object[], chatHistory: object[]}|null>} null when nothing was compacted
 * @throws {CompactionCancelled} when the client stopped the request
 */
async function compactOverflowingChat({
  workspace,
  thread = null,
  user = null,
  LLMConnector,
  promptArgs = {},
  rawHistory = [],
  response = null,
  uuid = null,
}) {
  const { Workspace } = require("../../../models/workspace");
  if (!Workspace.compactsOnOverflow(workspace)) return null;

  // Local providers look up the context window a model is loaded with.
  await LLMConnector.assertModelContextLimits?.();
  const contextWindow = LLMConnector.promptWindowLimit();
  const tokenManager = new TokenManager(LLMConnector.model);
  const fixedTokens = tokenManager.statsFrom(
    LLMConnector.constructPrompt({ ...promptArgs, chatHistory: [] })
  );
  const promptTokens = tokenManager.statsFrom(
    LLMConnector.constructPrompt(promptArgs)
  );
  if (
    !shouldCompact({ contextWindow, promptTokens, fixedTokens, LLMConnector })
  )
    return null;

  const summary = await autoCompact({
    conversation: { workspace, thread, user },
    LLMConnector,
    keepTokens: keptHistoryTokens(contextWindow, fixedTokens, LLMConnector),
    user,
    ...(response
      ? {
          response,
          onEvent: (event) =>
            writeResponseChunk(response, { uuid, close: false, ...event }),
        }
      : {}),
  });
  if (!summary) return null;

  const keptHistory = rawHistory.filter((chat) => chat.id > summary.lastChatId);
  return {
    summary,
    rawHistory: keptHistory,
    chatHistory: convertToPromptHistory(keptHistory),
  };
}

/**
 * Handles the `/compact` slash command: has the workspace's LLM summarize the
 * conversation and saves the summary. From then on the summarized chats are
 * still shown, but only the summary and the chats after it are sent to the LLM.
 *
 * Nothing is saved when the client stops the request, however far it got.
 * @param {object} workspace
 * @param {string} message - the raw user message
 * @param {string} uuid - uuid for the response chunks
 * @param {object|null} user
 * @param {object|null} thread
 * @param {import("express").Response} response
 * @returns {Promise<object>} the response chunk that ends the command
 */
async function compactChat(
  workspace,
  message,
  uuid,
  user = null,
  thread = null,
  response
) {
  const conversation = { workspace, thread, user };
  const previous = await WorkspaceChatSummary.latest(conversation);
  const chats = await uncompactedChats(conversation, previous);
  const answered = answeredChats(chats);
  if (answered.length === 0) {
    return {
      uuid,
      type: "textResponse",
      textResponse: previous
        ? "There are no new messages to summarize since this chat was last compacted."
        : "There is nothing to summarize in this chat yet.",
      sources: [],
      close: true,
      error: false,
    };
  }

  try {
    const { connector: LLMConnector } = await resolveProviderConnector({
      workspace,
      prompt: message,
      user,
      thread,
    });
    abortConnectorOnClientDisconnect(response, LLMConnector);

    const pending = { uuid, type: "chatCompactionPending", close: false };
    writeResponseChunk(response, pending);
    const text = await summarizeChats({
      LLMConnector,
      chats: answered,
      previousSummary: previous?.summary ?? null,
      user,
      response,
      onStep: (step, steps) => {
        if (steps > 1)
          writeResponseChunk(response, { ...pending, step, steps });
      },
    });

    const summary = await saveSummary(conversation, {
      text,
      chats: answered,
      lastChatId: chats.at(-1).id,
      previous,
      model: LLMConnector.model,
    });

    return {
      uuid,
      type: "chatCompaction",
      summary: summaryMarker(summary),
      close: true,
      error: false,
    };
  } catch (error) {
    if (error instanceof CompactionCancelled)
      return { uuid, type: "chatCompactionCancelled", close: true };

    console.error(`[compactChat] ${error.message}`);
    return {
      uuid,
      type: "abort",
      textResponse: null,
      sources: [],
      close: true,
      error: `The chat could not be summarized: ${error.message}`,
    };
  }
}

module.exports = {
  compactChat,
  autoCompact,
  compactOverflowingChat,
  shouldCompact,
  historyChatLimit,
  keptHistoryTokens,
  CompactionCancelled,
  afterSummary,
  chatSummaryBlock,
  appendChatSummary,
  withSummaryMarkers,
};
