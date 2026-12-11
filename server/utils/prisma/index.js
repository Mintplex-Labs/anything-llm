const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { postgresConfig } = require("./postgres");

// npx prisma introspect
// npx prisma generate
// npx prisma migrate dev --name init -> ensures that db is in sync with schema
// npx prisma migrate reset -> resets the db

/**
 * The Postgres driver adapter for DATABASE_URL. The pool config is resolved on first connect because
 * working out whether the server accepts TLS (see ./postgres.js) needs a connection attempt.
 * @returns {import("@prisma/driver-adapter-utils").SqlMigrationAwareDriverAdapterFactory}
 */
function postgresAdapter() {
  let factory = null;
  const resolve = async () => {
    if (!factory) {
      const { config, schema } = await postgresConfig();
      factory = new PrismaPg(config, { schema });
    }
    return factory;
  };
  return {
    provider: "postgres",
    adapterName: "@prisma/adapter-pg",
    connect: async () => (await resolve()).connect(),
    connectToShadowDb: async () => (await resolve()).connectToShadowDb(),
  };
}

const logLevels = ["error", "info", "warn"]; // add "query" to debug query logs
const prisma = new PrismaClient({
  adapter: postgresAdapter(),
  log: logLevels,
});

module.exports = prisma;
