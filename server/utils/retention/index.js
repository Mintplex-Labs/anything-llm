/**
 * Enforcement of the admin retention policy: chats and event logs older than
 * the configured number of days are removed by the daily `retention-policy`
 * job. Chats are either hard deleted or truncated - the row and its metrics
 * stay for usage reporting while everything a user or the LLM wrote is wiped.
 */
const prisma = require("../prisma");
const { safeJsonParse } = require("../http");

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Rows handled per query, so a run never holds the SQLite write lock for long.
 * Truncation reads every response (which can hold base64 attachments) into
 * memory, so its batches are smaller.
 */
const DELETE_BATCH_SIZE = 500;
const TRUNCATE_BATCH_SIZE = 100;

/**
 * @typedef {Object} RetentionPolicy
 * @property {{enabled: boolean, days: number, mode: "truncate"|"delete"}} chats
 * @property {{enabled: boolean, days: number}} eventLogs
 */

/**
 * @typedef {Object} RetentionRunSummary
 * @property {{truncated: number, deleted: number}} workspaceChats
 * @property {{truncated: number, deleted: number}} embedChats
 * @property {{deleted: number}} eventLogs
 * @property {string[]} errors - one message per table that could not be fully processed
 */

/**
 * Rows created before this moment have expired.
 * @param {number} days
 * @param {Date} [now]
 * @returns {Date}
 */
function cutoffDate(days, now = new Date()) {
  return new Date(now.getTime() - Number(days) * DAY_MS);
}

/**
 * The stored response of a truncated chat: only the fields that hold no
 * content. Sources are dropped because they can hold document excerpts.
 * @param {string} response - the stored JSON response of the chat
 * @returns {string}
 */
function truncatedResponse(response) {
  const { type, metrics } = safeJsonParse(response, {}) || {};
  return JSON.stringify({ text: "", type, metrics: metrics ?? {} });
}

/**
 * Calls `handle` with every row matching `where`, one batch at a time in id
 * order. Paging by id keeps the loop moving even when `handle` leaves rows in
 * place.
 * @param {object} delegate - a Prisma model delegate, e.g. prisma.event_logs
 * @param {{where: object, select?: object, batchSize: number}} options
 * @param {(rows: object[]) => Promise<void>} handle
 */
async function eachBatch(delegate, { where, select = {}, batchSize }, handle) {
  let lastId = 0;
  while (true) {
    const rows = await delegate.findMany({
      where: { ...where, id: { gt: lastId } },
      select: { ...select, id: true },
      orderBy: { id: "asc" },
      take: batchSize,
    });
    if (rows.length === 0) return;
    await handle(rows);
    if (rows.length < batchSize) return;
    lastId = rows[rows.length - 1].id;
  }
}

/**
 * @param {object} delegate - a Prisma model delegate
 * @param {object} where
 * @param {(rows: object[]) => Promise<void>} [beforeDelete] - runs on each batch before it is deleted
 * @param {object} [select] - extra columns `beforeDelete` needs
 * @returns {Promise<number>} how many rows were deleted
 */
async function deleteInBatches(
  delegate,
  where,
  beforeDelete = null,
  select = {}
) {
  let deleted = 0;
  await eachBatch(
    delegate,
    { where, select, batchSize: DELETE_BATCH_SIZE },
    async (rows) => {
      if (beforeDelete) await beforeDelete(rows);
      const { count } = await delegate.deleteMany({
        where: { id: { in: rows.map((row) => row.id) } },
      });
      deleted += count;
    }
  );
  return deleted;
}

const CONVERSATION_COLUMNS = {
  workspaceId: true,
  thread_id: true,
  user_id: true,
  api_session_id: true,
};

/**
 * Deletes the /compact summaries that cover any of the given chats, since a
 * summary holds a condensed copy of their content. A summary covers every chat
 * of its conversation up to `lastChatId`.
 * @param {{id: number, workspaceId: number, thread_id: number|null, user_id: number|null, api_session_id: string|null}[]} chats
 */
async function deleteCoveringSummaries(chats) {
  const firstChatByConversation = new Map();
  for (const chat of chats) {
    // API sessions are never compacted.
    if (chat.api_session_id !== null) continue;
    const key = `${chat.workspaceId}:${chat.thread_id}:${chat.user_id}`;
    if (firstChatByConversation.has(key)) continue;
    firstChatByConversation.set(key, chat);
  }
  if (firstChatByConversation.size === 0) return;

  await prisma.workspace_chat_summaries.deleteMany({
    where: {
      OR: [...firstChatByConversation.values()].map((chat) => ({
        workspaceId: chat.workspaceId,
        threadId: chat.thread_id,
        userId: chat.user_id,
        lastChatId: { gte: chat.id },
      })),
    },
  });
}

/**
 * @param {Date} cutoff
 * @param {Date} now
 * @returns {Promise<number>} how many workspace chats were truncated
 */
async function truncateWorkspaceChats(cutoff, now) {
  let truncated = 0;
  await eachBatch(
    prisma.workspace_chats,
    {
      where: { createdAt: { lt: cutoff }, truncatedAt: null },
      select: { ...CONVERSATION_COLUMNS, response: true },
      batchSize: TRUNCATE_BATCH_SIZE,
    },
    async (chats) => {
      await deleteCoveringSummaries(chats);
      const results = await prisma.$transaction(
        chats.map((chat) =>
          prisma.workspace_chats.updateMany({
            where: { id: chat.id },
            data: {
              prompt: "",
              response: truncatedResponse(chat.response),
              truncatedAt: now,
              // There is nothing left to extract a memory from.
              memoryProcessed: true,
            },
          })
        )
      );
      truncated += results.reduce((sum, { count }) => sum + count, 0);
    }
  );
  return truncated;
}

/**
 * @param {Date} cutoff
 * @param {Date} now
 * @returns {Promise<number>} how many embed chats were truncated
 */
async function truncateEmbedChats(cutoff, now) {
  let truncated = 0;
  await eachBatch(
    prisma.embed_chats,
    {
      where: { createdAt: { lt: cutoff }, truncatedAt: null },
      select: { response: true },
      batchSize: TRUNCATE_BATCH_SIZE,
    },
    async (chats) => {
      const results = await prisma.$transaction(
        chats.map((chat) =>
          prisma.embed_chats.updateMany({
            where: { id: chat.id },
            data: {
              prompt: "",
              response: truncatedResponse(chat.response),
              connection_information: null,
              truncatedAt: now,
            },
          })
        )
      );
      truncated += results.reduce((sum, { count }) => sum + count, 0);
    }
  );
  return truncated;
}

/**
 * Applies the policy to everything that has expired. Chats hidden from the UI
 * (`include: false`) still hold their content, so they are covered too. A
 * table that fails is reported in `errors` and does not stop the others.
 * @param {RetentionPolicy} policy
 * @param {Date} [now]
 * @returns {Promise<RetentionRunSummary>}
 */
async function enforceRetentionPolicy(policy, now = new Date()) {
  const summary = {
    workspaceChats: { truncated: 0, deleted: 0 },
    embedChats: { truncated: 0, deleted: 0 },
    eventLogs: { deleted: 0 },
    errors: [],
  };
  const attempt = async (table, run) => {
    try {
      await run();
    } catch (error) {
      summary.errors.push(`${table}: ${error.message}`);
    }
  };

  if (policy.chats.enabled) {
    const cutoff = cutoffDate(policy.chats.days, now);
    const expired = { createdAt: { lt: cutoff } };
    if (policy.chats.mode === "delete") {
      await attempt("workspace_chats", async () => {
        summary.workspaceChats.deleted = await deleteInBatches(
          prisma.workspace_chats,
          expired,
          deleteCoveringSummaries,
          CONVERSATION_COLUMNS
        );
      });
      await attempt("embed_chats", async () => {
        summary.embedChats.deleted = await deleteInBatches(
          prisma.embed_chats,
          expired
        );
      });
    } else {
      await attempt("workspace_chats", async () => {
        summary.workspaceChats.truncated = await truncateWorkspaceChats(
          cutoff,
          now
        );
      });
      await attempt("embed_chats", async () => {
        summary.embedChats.truncated = await truncateEmbedChats(cutoff, now);
      });
    }
  }

  if (policy.eventLogs.enabled) {
    await attempt("event_logs", async () => {
      summary.eventLogs.deleted = await deleteInBatches(prisma.event_logs, {
        occurredAt: { lt: cutoffDate(policy.eventLogs.days, now) },
      });
    });
  }

  return summary;
}

/**
 * How many rows the next run would remove under the given policy.
 * @param {RetentionPolicy} policy
 * @param {Date} [now]
 * @returns {Promise<{workspaceChats: number, embedChats: number, eventLogs: number}>}
 */
async function previewRetentionPolicy(policy, now = new Date()) {
  const expiredChats = {
    createdAt: { lt: cutoffDate(policy.chats.days, now) },
    // Chats that are already truncated are only touched again when deleting.
    ...(policy.chats.mode === "delete" ? {} : { truncatedAt: null }),
  };
  const [workspaceChats, embedChats, eventLogs] = await Promise.all([
    policy.chats.enabled
      ? prisma.workspace_chats.count({ where: expiredChats })
      : 0,
    policy.chats.enabled
      ? prisma.embed_chats.count({ where: expiredChats })
      : 0,
    policy.eventLogs.enabled
      ? prisma.event_logs.count({
          where: {
            occurredAt: { lt: cutoffDate(policy.eventLogs.days, now) },
          },
        })
      : 0,
  ]);
  return { workspaceChats, embedChats, eventLogs };
}

module.exports = {
  cutoffDate,
  truncatedResponse,
  enforceRetentionPolicy,
  previewRetentionPolicy,
};
