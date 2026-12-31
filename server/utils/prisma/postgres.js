const fs = require("fs");
const path = require("path");

const PRISMA_DIR = path.resolve(__dirname, "../../prisma");

/**
 * Prisma 7 talks to Postgres through node-postgres (`pg`) instead of Prisma's own engine, and `pg` does not
 * understand the Prisma-only parts of a connection string. This turns DATABASE_URL into a `pg` pool config that
 * behaves the way the same URL did before:
 * - `schema` selects the Postgres schema (default `public`).
 * - `sslmode` is `prefer` when missing: use TLS if the server offers it, otherwise connect without it.
 *   `require` always uses TLS. `disable` never does.
 * - Certificates are not verified unless `sslaccept=strict` (or libpq's `verify-ca` / `verify-full`) is set,
 *   so managed databases with a private CA keep connecting.
 * - `connection_limit` and `connect_timeout` (seconds) map to the pool size and connection timeout.
 * @returns {{config: import("pg").PoolConfig, schema: string, sslmode: string}}
 */
function parseDatabaseUrl(databaseUrl = process.env.DATABASE_URL) {
  if (!/^postgres(ql)?:\/\//i.test(databaseUrl || ""))
    throw new Error(
      "DATABASE_URL must be a PostgreSQL connection string (postgresql://user:password@host:5432/database)."
    );

  const url = new URL(databaseUrl);
  const take = (key) => {
    const value = url.searchParams.get(key);
    url.searchParams.delete(key);
    return value;
  };

  const schema = take("schema") || "public";
  const sslmode = (take("sslmode") || "prefer").toLowerCase();
  const sslaccept = (take("sslaccept") || "").toLowerCase();
  const sslcert = take("sslcert");
  const sslidentity = take("sslidentity");
  const sslpassword = take("sslpassword");
  const connectionLimit = Number(take("connection_limit"));
  const connectTimeout = Number(take("connect_timeout"));
  // Prisma engine options with no node-postgres equivalent.
  [
    "pool_timeout",
    "pgbouncer",
    "socket_timeout",
    "statement_cache_size",
  ].forEach(take);

  /** @type {import("pg").PoolConfig} */
  const config = { connectionString: url.toString() };
  if (connectionLimit > 0) config.max = connectionLimit;
  if (connectTimeout > 0)
    config.connectionTimeoutMillis = connectTimeout * 1000;

  if (sslmode === "disable") {
    config.ssl = false;
  } else {
    const strict =
      sslaccept === "strict" || ["verify-ca", "verify-full"].includes(sslmode);
    config.ssl = { rejectUnauthorized: strict };
    // Relative certificate paths are resolved from the prisma folder, as Prisma resolved them.
    if (sslcert)
      config.ssl.ca = fs.readFileSync(path.resolve(PRISMA_DIR, sslcert));
    if (sslidentity) {
      config.ssl.pfx = fs.readFileSync(path.resolve(PRISMA_DIR, sslidentity));
      if (sslpassword) config.ssl.passphrase = sslpassword;
    }
  }
  return { config, schema, sslmode };
}

let resolved = null;

/**
 * The pool config for DATABASE_URL, resolved once per process. With `sslmode=prefer` (the default) this
 * connects once to find out whether the server accepts TLS, since node-postgres has no such fallback.
 * @param {number} [connectTimeoutMs] - connection timeout if DATABASE_URL sets no `connect_timeout`.
 * @returns {Promise<{config: import("pg").PoolConfig, schema: string}>}
 */
function postgresConfig(connectTimeoutMs) {
  if (!resolved)
    resolved = (async () => {
      const { config, schema, sslmode } = parseDatabaseUrl();
      if (connectTimeoutMs) config.connectionTimeoutMillis ??= connectTimeoutMs;
      if (sslmode !== "prefer") return { config, schema };

      const { Client } = require("pg");
      const probe = new Client(config);
      try {
        await probe.connect();
      } catch (error) {
        if (!/does not support SSL/i.test(error.message)) throw error;
        config.ssl = false;
      } finally {
        await probe.end().catch(() => {});
      }
      return { config, schema };
    })().catch((error) => {
      resolved = null;
      throw error;
    });
  return resolved;
}

module.exports = { parseDatabaseUrl, postgresConfig };
