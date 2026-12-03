const prisma = require("../../utils/prisma");
const { safeJsonParse } = require("../../utils/http");

/**
 * Yields every row matching `where`, in id order, one batch at a time.
 *
 * Uses keyset pagination (`id > last id seen`) so each batch is an index
 * seek, where OFFSET pagination re-reads every skipped row and gets slower
 * the further into the table it goes.
 *
 * Unlike the model helpers (`WorkspaceChats.where` etc.), database errors are
 * thrown, not turned into an empty result. The cleanup jobs delete every file
 * they did not see referenced, so a scan that silently stopped early would
 * delete files that are still in use.
 * @param {object} delegate - a Prisma model delegate, e.g. prisma.workspace_chats
 * @param {{where: object, select: object, batchSize?: number}} options
 * @returns {AsyncGenerator<object>}
 */
async function* scanById(delegate, { where = {}, select, batchSize = 200 }) {
  let lastId = 0;
  while (true) {
    const rows = await delegate.findMany({
      where: { ...where, id: { gt: lastId } },
      select: { ...select, id: true },
      orderBy: { id: "asc" },
      take: batchSize,
    });
    yield* rows;
    if (rows.length < batchSize) return;
    lastId = rows[rows.length - 1].id;
  }
}

/**
 * Collects the `outputs[].payload.storageFilename` values referenced by active
 * workspace chats and completed scheduled job runs.
 *
 * Throws if the database cannot be read completely, so callers must not delete
 * anything when this rejects.
 * @param {object} [options]
 * @param {string} [options.contains] - only rows whose JSON contains this text are read. Must be text every matching reference contains.
 * @param {(filename: string) => boolean} [options.accept] - keep only filenames this returns true for
 * @param {number} [options.batchSize]
 * @returns {Promise<Set<string>>}
 */
async function referencedStorageFilenames({
  contains = "storageFilename",
  accept = () => true,
  batchSize,
} = {}) {
  const filenames = new Set();
  const collect = (json) => {
    const { outputs } = safeJsonParse(json, { outputs: [] }) || {};
    if (!Array.isArray(outputs)) return;
    for (const output of outputs) {
      const filename = output?.payload?.storageFilename;
      if (typeof filename === "string" && filename && accept(filename))
        filenames.add(filename);
    }
  };

  for await (const chat of scanById(prisma.workspace_chats, {
    where: { include: true, response: { contains } },
    select: { response: true },
    batchSize,
  }))
    collect(chat.response);

  for await (const run of scanById(prisma.scheduled_job_runs, {
    where: { status: "completed", result: { contains } },
    select: { result: true },
    batchSize,
  }))
    collect(run.result);

  return filenames;
}

module.exports = { scanById, referencedStorageFilenames };
