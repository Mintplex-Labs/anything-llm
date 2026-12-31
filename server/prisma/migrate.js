/**
 * Applies pending Prisma migrations to the Postgres database without the Prisma CLI.
 *
 * The PG image ships only the pre-generated client, not the Prisma CLI and its native schema engine, so this
 * applies each pending migration.sql itself. It keeps the same bookkeeping as `prisma migrate deploy` (one
 * _prisma_migrations row per migration, sha256 checksum of migration.sql, the same advisory lock), so the
 * Prisma CLI still sees the database as fully migrated, and like Prisma, a failed migration blocks every later
 * run until it is resolved.
 *
 * Usage: node prisma/migrate.js [migrationsDir]
 * The database comes from DATABASE_URL. DATABASE_CONNECT_WAIT_MS sets how long to wait for it to be reachable.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { Client } = require("pg");

// The advisory lock id `prisma migrate` holds while it runs, so the two never migrate at the same time.
const MIGRATE_LOCK_ID = 72707369;
const CONNECT_RETRY_DELAY_MS = 2_000;
const CONNECT_TIMEOUT_MS = 5_000;

/**
 * If the database can't be reached right now (network error, still starting up, no free connection slot).
 * Errors that waiting won't fix, such as a wrong password, are not included.
 * @param {{code?: string, message?: string}} error - The error from connecting
 * @returns {boolean} Whether retrying could succeed
 */
function isUnreachable({ code, message }) {
  return (
    /^(ECONNREFUSED|ECONNRESET|EPIPE|ETIMEDOUT|EHOSTUNREACH|ENETUNREACH|ENOTFOUND|EAI_AGAIN|57P03|53300)$/.test(
      code
    ) || /timeout expired|connection terminated/i.test(message)
  );
}

/**
 * Connects to the database, retrying for up to DATABASE_CONNECT_WAIT_MS while it can't be reached.
 * Without it, the first failed attempt throws.
 * @returns {Promise<{db: import("pg").Client, schema: string}>} The connected client and its schema
 */
async function connect() {
  // Required lazily so this file can be loaded for its export without DATABASE_URL set.
  const { postgresConfig } = require("../utils/prisma/postgres");
  const waitMs = Number(process.env.DATABASE_CONNECT_WAIT_MS) || 0;
  const deadline = Date.now() + waitMs;

  while (true) {
    try {
      // Without a timeout, a server that accepts the connection but never answers would block the retry.
      const { config, schema } = await postgresConfig(
        waitMs > 0 ? CONNECT_TIMEOUT_MS : undefined
      );
      const db = new Client(config);
      await db.connect();
      return { db, schema };
    } catch (error) {
      const remaining = deadline - Date.now();
      if (remaining <= 0 || !isUnreachable(error)) throw error;
      console.log(
        `Database is not reachable (${error.message || error.code}), retrying for ${Math.ceil(remaining / 1000)}s.`
      );
      await new Promise((resolve) =>
        setTimeout(resolve, Math.min(CONNECT_RETRY_DELAY_MS, remaining))
      );
    }
  }
}

async function migrate(migrationsDir) {
  const { db, schema } = await connect();
  const quotedSchema = `"${schema.replace(/"/g, '""')}"`;

  try {
    await db.query(`CREATE SCHEMA IF NOT EXISTS ${quotedSchema}`);
    await db.query(`SET search_path TO ${quotedSchema}`);
    await db.query(`SELECT pg_advisory_lock($1)`, [MIGRATE_LOCK_ID]);
    await db.query(`CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
    "id"                    VARCHAR(36) PRIMARY KEY NOT NULL,
    "checksum"              VARCHAR(64) NOT NULL,
    "finished_at"           TIMESTAMPTZ,
    "migration_name"        VARCHAR(255) NOT NULL,
    "logs"                  TEXT,
    "rolled_back_at"        TIMESTAMPTZ,
    "started_at"            TIMESTAMPTZ NOT NULL DEFAULT now(),
    "applied_steps_count"   INTEGER NOT NULL DEFAULT 0
)`);

    const { rows: failed } = await db.query(
      `SELECT migration_name FROM "_prisma_migrations" WHERE finished_at IS NULL AND rolled_back_at IS NULL`
    );
    if (failed.length)
      throw new Error(
        `Failed migration(s) must be resolved first: ${failed.map((r) => r.migration_name).join(", ")}`
      );

    const { rows: done } = await db.query(
      `SELECT migration_name FROM "_prisma_migrations" WHERE rolled_back_at IS NULL`
    );
    const applied = new Set(done.map((r) => r.migration_name));
    const pending = fs
      .readdirSync(migrationsDir, { withFileTypes: true })
      .filter(
        (entry) =>
          entry.isDirectory() &&
          fs.existsSync(path.join(migrationsDir, entry.name, "migration.sql"))
      )
      .map((entry) => entry.name)
      .sort()
      .filter((name) => !applied.has(name));

    for (const name of pending) {
      const sql = fs.readFileSync(
        path.join(migrationsDir, name, "migration.sql")
      );
      const id = crypto.randomUUID();
      const checksum = crypto.createHash("sha256").update(sql).digest("hex");
      await db.query(
        `INSERT INTO "_prisma_migrations" (id, checksum, migration_name, started_at, applied_steps_count) VALUES ($1, $2, $3, now(), 0)`,
        [id, checksum, name]
      );
      try {
        // Sent without parameters, so Postgres runs the whole file as one implicit transaction, as Prisma does.
        await db.query(sql.toString("utf8"));
      } catch (error) {
        await db.query(
          `UPDATE "_prisma_migrations" SET logs = $1 WHERE id = $2`,
          [String(error.stack || error), id]
        );
        throw new Error(`Migration ${name} failed: ${error.message}`);
      }
      await db.query(
        `UPDATE "_prisma_migrations" SET finished_at = now(), applied_steps_count = 1 WHERE id = $1`,
        [id]
      );
    }
    return pending;
  } finally {
    await db.end().catch(() => {});
  }
}

if (require.main === module) {
  migrate(process.argv[2] || path.join(__dirname, "migrations"))
    .then((applied) =>
      console.log(
        applied.length
          ? `Applied ${applied.length} migration(s): ${applied.join(", ")}`
          : "No pending migrations."
      )
    )
    .catch((error) => {
      console.error(error.message || error.code);
      process.exit(1);
    });
}

module.exports = { migrate };
