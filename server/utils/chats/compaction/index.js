const moment = require("moment");
const { WorkspaceChats } = require("../../../models/workspaceChats");
const {
  WorkspaceChatSummary,
} = require("../../../models/workspaceChatSummary");
const { resolveProviderConnector } = require("../../helpers");
const { TokenManager } = require("../../helpers/tiktoken");
const { safeJsonParse } = require("../../http");
const { writeResponseChunk } = require("../../helpers/chat/responses");
const {
  abortConnectorOnClientDisconnect,
} = require("../../helpers/abortSignals");
const { summarizeChats, CompactionCancelled } = require("./summarize");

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
 * `convertToChatHistory`) after the last chat of each summary, so the UI can
 * show where the conversation was compacted.
 * @param {object[]} history
 * @param {Conversation} conversation
 * @returns {Promise<object[]>}
 */
async function withSummaryMarkers(history = [], conversation) {
  const summaries = await WorkspaceChatSummary.forConversation(conversation);
  if (summaries.length === 0) return history;

  const marked = [];
  for (const message of history) {
    while (summaries.length > 0 && message.chatId > summaries[0].lastChatId)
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
  // A prompt that never got a reply is not sent to the LLM when chatting either.
  const answeredChats = chats.filter(
    (chat) => typeof chat.prompt === "string" && !!chat.response?.text
  );
  if (answeredChats.length === 0) {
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
      chats: answeredChats,
      previousSummary: previous?.summary ?? null,
      user,
      response,
      onStep: (step, steps) => {
        if (steps > 1)
          writeResponseChunk(response, { ...pending, step, steps });
      },
    });

    const tokenManager = new TokenManager(LLMConnector.model);
    const { summary, message: error } = await WorkspaceChatSummary.create(
      conversation,
      {
        summary: text,
        lastChatId: chats.at(-1).id,
        chatCount: (previous?.chatCount ?? 0) + answeredChats.length,
        originalTokens:
          (previous?.originalTokens ?? 0) +
          tokenManager.statsFrom(
            answeredChats.flatMap(({ prompt, response }) => [
              { content: prompt },
              { content: String(response.text) },
            ])
          ),
        summaryTokens: tokenManager.countFromString(text),
      }
    );
    if (!summary) throw new Error(error);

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
  afterSummary,
  chatSummaryBlock,
  appendChatSummary,
  withSummaryMarkers,
};
