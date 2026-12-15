const prisma = require("../utils/prisma");

/**
 * @typedef {Object} ChatSummary
 * @property {number} id
 * @property {number} workspaceId
 * @property {number|null} threadId - null is the default thread of the workspace
 * @property {number|null} userId - null in single-user mode
 * @property {string} summary - what the LLM wrote to stand in for the chats
 * @property {number} lastChatId - chats of the conversation up to this id are summarized
 * @property {number|null} markerChatId - the chat the UI shows the compaction below, when that is not lastChatId
 * @property {number} chatCount - how many chats the summary stands in for
 * @property {number} originalTokens - token estimate of those chats
 * @property {number} summaryTokens - token estimate of the summary
 * @property {Date} createdAt
 */

/**
 * A conversation is the chats of one workspace, in one thread (or the default
 * thread), by one user (or no user, in single-user mode).
 * @typedef {Object} Conversation
 * @property {{id: number}} workspace
 * @property {{id: number}|null} [thread]
 * @property {{id: number}|null} [user]
 */

/**
 * Summaries made by the /compact command and by auto compaction. A conversation can be compacted more
 * than once: each summary also covers the one before it, so only the newest one
 * is sent to the LLM. The older ones are kept to show where each was made.
 */
const WorkspaceChatSummary = {
  /**
   * @param {Conversation} conversation
   * @returns {{workspaceId: number, threadId: number|null, userId: number|null}}
   */
  _clause: function ({ workspace, thread = null, user = null }) {
    return {
      workspaceId: Number(workspace.id),
      threadId: thread?.id ? Number(thread.id) : null,
      userId: user?.id ? Number(user.id) : null,
    };
  },

  /**
   * @param {Conversation} conversation
   * @param {Pick<ChatSummary, "summary"|"lastChatId"|"markerChatId"|"chatCount"|"originalTokens"|"summaryTokens">} data
   * @returns {Promise<{summary: ChatSummary|null, message: string|null}>}
   */
  create: async function (conversation, data = {}) {
    try {
      const summary = await prisma.workspace_chat_summaries.create({
        data: {
          ...this._clause(conversation),
          summary: String(data.summary),
          lastChatId: Number(data.lastChatId),
          markerChatId: data.markerChatId ? Number(data.markerChatId) : null,
          chatCount: Number(data.chatCount) || 0,
          originalTokens: Number(data.originalTokens) || 0,
          summaryTokens: Number(data.summaryTokens) || 0,
        },
      });
      return { summary, message: null };
    } catch (error) {
      console.error(error.message);
      return { summary: null, message: error.message };
    }
  },

  /**
   * The summaries of a conversation that still apply, oldest first.
   *
   * A summary applies for as long as the last chat it covers is part of the
   * conversation. When that chat is gone (/reset, an edit of an earlier
   * message, a deleted chat) the summary describes a conversation that no
   * longer exists, so it is deleted here instead of by every place that can
   * remove chats.
   * @param {Conversation} conversation
   * @returns {Promise<ChatSummary[]>}
   */
  forConversation: async function (conversation) {
    try {
      const summaries = await prisma.workspace_chat_summaries.findMany({
        where: this._clause(conversation),
        orderBy: { id: "asc" },
      });
      if (summaries.length === 0) return [];

      const { WorkspaceChats } = require("./workspaceChats");
      const liveChats = await WorkspaceChats.where({
        id: { in: summaries.map((summary) => summary.lastChatId) },
        include: true,
      });
      const liveChatIds = new Set(liveChats.map((chat) => chat.id));
      const stale = summaries.filter(
        (summary) => !liveChatIds.has(summary.lastChatId)
      );
      if (stale.length === 0) return summaries;

      await prisma.workspace_chat_summaries.deleteMany({
        where: { id: { in: stale.map((summary) => summary.id) } },
      });
      return summaries.filter((summary) => liveChatIds.has(summary.lastChatId));
    } catch (error) {
      console.error(error.message);
      return [];
    }
  },

  /**
   * The summary that is sent to the LLM in place of the chats it covers.
   * @param {Conversation} conversation
   * @returns {Promise<ChatSummary|null>} null when the conversation is not compacted
   */
  latest: async function (conversation) {
    const summaries = await this.forConversation(conversation);
    return summaries.at(-1) ?? null;
  },

  /**
   * Gives the summaries made in single-user mode to the admin account, as is
   * done for the chats they cover.
   * @param {number} adminUserId
   * @returns {Promise<boolean>}
   */
  migrateToMultiUser: async function (adminUserId) {
    try {
      await prisma.workspace_chat_summaries.updateMany({
        where: { userId: null },
        data: { userId: Number(adminUserId) },
      });
      return true;
    } catch (error) {
      console.error(error.message);
      return false;
    }
  },
};

module.exports = { WorkspaceChatSummary };
