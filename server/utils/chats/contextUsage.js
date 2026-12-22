const { TokenManager } = require("../helpers/tiktoken");
const { Document } = require("../../models/documents");
const { WorkspaceChats } = require("../../models/workspaceChats");
const { WorkspaceParsedFiles } = require("../../models/workspaceParsedFiles");
const { safeJsonParse } = require("../http");
const { chatPrompt } = require("./index");
const { afterSummary, historyChatLimit } = require("./compaction");
const { WorkspaceChatSummary } = require("../../models/workspaceChatSummary");

/**
 * @typedef {Object} ContextUsage
 * @property {number} total - estimated tokens in the context window
 * @property {Object} breakdown - the parts of the total, which always add up to it
 * @property {number} breakdown.system - the system prompt
 * @property {number} breakdown.tools - tool definitions of the last agent chat
 * @property {number} breakdown.chat - the chat messages
 * @property {number} breakdown.files - attached files and pinned documents
 * @property {number} breakdown.other - what was sent but cannot be told apart:
 * tool results, search results, memories, images
 */

/**
 * The chats that are sent as history with the next message, oldest first,
 * with their stored response parsed.
 * This reads the same chats as `recentChatHistory`, but does not build prompt
 * messages from them: that re-reads every generated image off disk, and only
 * the text and the recorded usage are needed here.
 * @returns {Promise<{prompt: string, createdAt: Date, response: object}[]>}
 */
async function recentChats({ workspace, thread, user, summary = null }) {
  const chats = await WorkspaceChats.where(
    {
      workspaceId: workspace.id,
      user_id: user?.id || null,
      thread_id: thread?.id || null,
      api_session_id: null,
      include: true,
      ...afterSummary(summary),
    },
    historyChatLimit(workspace),
    { id: "desc" }
  );
  return chats.reverse().map((chat) => ({
    prompt: chat.prompt,
    createdAt: chat.createdAt,
    response: safeJsonParse(chat.response, {}),
  }));
}

/**
 * The messages of the chats as they count towards the context window. A chat
 * that never got a reply is left out, as it is when chatting.
 * @param {{prompt: string, response: object}[]} chats
 * @returns {{content: string}[]}
 */
function historyMessages(chats) {
  return chats.flatMap(({ prompt, response }) => {
    if (typeof prompt !== "string" || !response?.text) return [];
    return [{ content: prompt }, { content: String(response.text) }];
  });
}

/**
 * The usage that was recorded for a saved chat.
 * `contextTokens` is the size of the context window after the chat: everything
 * that was sent (system prompt, history, tool calls, documents, images) plus
 * the reply. Agent chats make several completions, so they store the size of
 * the last one as `context_tokens`. Their `prompt_tokens` is a sum over all.
 * @param {{response: object}} chat
 * @returns {{contextTokens: number, toolTokens: number}} zeros when nothing was recorded
 */
function reportedUsage(chat) {
  const metrics = chat?.response?.metrics ?? {};
  const toolTokens = Number(metrics.tool_tokens) || 0;
  const contextTokens = Number(metrics.context_tokens) || 0;
  if (contextTokens > 0) return { contextTokens, toolTokens };

  const promptTokens = Number(metrics.prompt_tokens) || 0;
  if (promptTokens <= 0) return { contextTokens: 0, toolTokens };
  return {
    contextTokens: promptTokens + (Number(metrics.completion_tokens) || 0),
    toolTokens,
  };
}

/**
 * Estimates how many tokens of the context window this workspace/thread is
 * using, and what they are used for.
 *
 * The parts are counted with tiktoken no matter which model is in use. When
 * the last chat recorded its usage, that is the total, plus any file attached
 * since: the counted parts are fit into it and the rest is `other`. Without
 * recorded usage (new chat, or the provider reported nothing) the total is the
 * sum of the counted parts.
 * @param {Object} params
 * @param {import("@prisma/client").workspaces} params.workspace
 * @param {import("@prisma/client").workspace_threads|null} [params.thread]
 * @param {import("@prisma/client").users|null} [params.user] - null in single-user mode
 * @param {number} [params.fileTokens] - token estimate of all files attached to the chat
 * @returns {Promise<ContextUsage|null>} null when the estimate could not be made
 */
async function estimateContextUsage({
  workspace,
  thread = null,
  user = null,
  fileTokens = 0,
}) {
  try {
    // A compacted conversation is sent as its summary, in the system prompt,
    // and the chats after it. The usage recorded for chats before the summary
    // no longer says anything about the context window.
    const summary = await WorkspaceChatSummary.latest({
      workspace,
      thread,
      user,
    });
    const [chats, systemPrompt, pinnedDocuments] = await Promise.all([
      recentChats({ workspace, thread, user, summary }),
      // Memories are skipped: looking them up marks them as used.
      chatPrompt(workspace, user, { skipMemories: true, summary }),
      Document.where({ workspaceId: Number(workspace.id), pinned: true }),
    ]);

    const tokenManager = new TokenManager(workspace.chatModel || undefined);
    const pinnedTokens = pinnedDocuments.reduce(
      (sum, doc) =>
        sum +
        (Number(safeJsonParse(doc.metadata, {})?.token_count_estimate) || 0),
      0
    );
    const messages = historyMessages(chats);
    const counted = {
      system: tokenManager.countFromString(systemPrompt),
      chat: messages.length > 0 ? tokenManager.statsFrom(messages) : 0,
      files: pinnedTokens + (Number(fileTokens) || 0),
    };

    // A chat that was abandoned has no usage, so look back for one that has.
    const lastChat = chats.findLast(
      (chat) => reportedUsage(chat).contextTokens > 0
    );
    const { contextTokens, toolTokens } = reportedUsage(lastChat);
    if (contextTokens <= 0) {
      return {
        total: counted.system + counted.chat + counted.files,
        breakdown: { ...counted, tools: 0, other: 0 },
      };
    }

    const newFileTokens = await WorkspaceParsedFiles.totalTokenCount({
      workspaceId: Number(workspace.id),
      threadId: thread?.id || null,
      ...(user ? { userId: user.id } : {}),
      createdAt: { gt: lastChat.createdAt },
    });

    // The counts are estimates and the real prompt may have been trimmed to
    // fit, so no part may take more than what is left of the recorded total.
    const total = contextTokens + newFileTokens;
    let remaining = total;
    const take = (tokens) => {
      const taken = Math.min(tokens, remaining);
      remaining -= taken;
      return taken;
    };
    return {
      total,
      breakdown: {
        system: take(counted.system),
        tools: take(toolTokens),
        chat: take(counted.chat),
        files: take(counted.files),
        other: remaining,
      },
    };
  } catch (error) {
    console.error("Failed to estimate context usage:", error.message);
    return null;
  }
}

module.exports = { estimateContextUsage };
