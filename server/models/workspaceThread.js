const prisma = require("../utils/prisma");
const slugifyModule = require("slugify");
const { v4: uuidv4 } = require("uuid");
const truncate = require("truncate");

const WorkspaceThread = {
  defaultName: "Thread",
  writable: ["name"],

  /**
   * The default Slugify module requires some additional mapping to prevent downstream issues
   * if the user is able to define a slug externally. We have to block non-escapable URL chars
   * so that is the slug is rendered it doesn't break the URL or UI when visited.
   * @param  {...any} args - slugify args for npm package.
   * @returns {string}
   */
  slugify: function (...args) {
    slugifyModule.extend({
      "+": " plus ",
      "!": " bang ",
      "@": " at ",
      "*": " splat ",
      ".": " dot ",
      ":": "",
      "~": "",
      "(": "",
      ")": "",
      "'": "",
      '"': "",
      "|": "",
    });
    return slugifyModule(...args);
  },

  new: async function (workspace, userId = null, data = {}) {
    try {
      const thread = await prisma.workspace_threads.create({
        data: {
          name: data.name ? String(data.name) : this.defaultName,
          // Custom slugs keep the caller's casing on purpose. Thread lookups are
          // exact, case-sensitive matches, so API clients that address a thread
          // by the slug they supplied would fail to find it if we lowercased it.
          slug: (data.slug && this.slugify(data.slug)) || uuidv4(),
          user_id: userId ? Number(userId) : null,
          workspace_id: workspace.id,
        },
      });

      return { thread, message: null };
    } catch (error) {
      console.error(error.message);
      return { thread: null, message: error.message };
    }
  },

  fork: async function ({ workspaceId, userId, name, chats }) {
    if (!chats.length) throw new Error("No chats found to fork.");

    return prisma.$transaction(async (tx) => {
      const thread = await tx.workspace_threads.create({
        data: {
          name,
          slug: uuidv4(),
          workspace_id: workspaceId,
          user_id: userId,
        },
      });
      const { count } = await tx.workspace_chats.createMany({
        data: chats.map((chat) => ({
          ...chat,
          workspaceId,
          user_id: userId,
          thread_id: thread.id,
        })),
      });
      if (count !== chats.length) throw new Error("Incomplete thread fork.");
      return thread;
    });
  },

  update: async function (prevThread = null, data = {}) {
    if (!prevThread) throw new Error("No thread id provided for update");

    const validData = {};
    Object.entries(data).forEach(([key, value]) => {
      if (!this.writable.includes(key)) return;
      validData[key] = value;
    });

    if (Object.keys(validData).length === 0)
      return { thread: prevThread, message: "No valid fields to update!" };

    try {
      const thread = await prisma.workspace_threads.update({
        where: { id: prevThread.id },
        data: validData,
      });
      return { thread, message: null };
    } catch (error) {
      console.error(error.message);
      return { thread: null, message: error.message };
    }
  },

  get: async function (clause = {}) {
    try {
      const thread = await prisma.workspace_threads.findFirst({
        where: clause,
      });

      return thread || null;
    } catch (error) {
      console.error(error.message);
      return null;
    }
  },

  delete: async function (clause = {}) {
    try {
      const { WorkspaceChats } = require("./workspaceChats");
      // Hide chats without deleting rows so daily message usage is preserved.
      const threads = await prisma.workspace_threads.findMany({
        where: clause,
        select: { id: true },
      });
      if (threads.length > 0)
        await WorkspaceChats.markThreadHistoryInvalidV2({
          thread_id: { in: threads.map((thread) => thread.id) },
        });

      await prisma.workspace_threads.deleteMany({
        where: clause,
      });
      return true;
    } catch (error) {
      console.error(error.message);
      return false;
    }
  },

  where: async function (
    clause = {},
    limit = null,
    orderBy = null,
    include = null
  ) {
    try {
      const results = await prisma.workspace_threads.findMany({
        where: clause,
        ...(limit !== null ? { take: limit } : {}),
        ...(orderBy !== null ? { orderBy } : {}),
        ...(include !== null ? { include } : {}),
      });
      return results;
    } catch (error) {
      console.error(error.message);
      return [];
    }
  },

  migrateToMultiUser: async function (adminUserId) {
    try {
      await prisma.workspace_threads.updateMany({
        where: { user_id: null },
        data: { user_id: adminUserId },
      });
      return true;
    } catch (error) {
      console.error(error.message);
      return false;
    }
  },

  // Will fire on first message (included or not) for a thread and rename the thread based on the prompt.
  autoRenameThread: async function ({
    workspace = null,
    thread = null,
    user = null,
    prompt = null,
    onRename = null,
  }) {
    if (!workspace || !thread || !prompt) return false;
    if (thread.name !== this.defaultName) return false; // don't rename if already named.

    const { WorkspaceChats } = require("./workspaceChats");
    const chatCount = await WorkspaceChats.count({
      workspaceId: workspace.id,
      user_id: user?.id || null,
      thread_id: thread.id,
    });
    if (chatCount !== 1) return { renamed: false, thread };
    const { thread: updatedThread } = await this.update(thread, {
      name: truncate(prompt, 22),
    });

    onRename?.(updatedThread);
    return true;
  },
};

module.exports = { WorkspaceThread };
