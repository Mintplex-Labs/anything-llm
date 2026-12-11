const { parseDatabaseUrl } = require("../../../utils/prisma/postgres");

const BASE = "postgresql://user:p%40ss@db.example.com:5432/anythingllm";

describe("parseDatabaseUrl", () => {
  it("rejects anything that is not a Postgres connection string", () => {
    expect(() => parseDatabaseUrl("file:../storage/anythingllm.db")).toThrow(
      /PostgreSQL connection string/
    );
    expect(() => parseDatabaseUrl(undefined)).toThrow(
      /PostgreSQL connection string/
    );
  });

  it("defaults to the public schema and TLS-if-available without certificate checks", () => {
    const { config, schema, sslmode } = parseDatabaseUrl(BASE);
    expect(schema).toBe("public");
    expect(sslmode).toBe("prefer");
    expect(config.ssl).toEqual({ rejectUnauthorized: false });
    expect(config.connectionString).toBe(BASE);
  });

  it("strips Prisma-only options from the string handed to node-postgres", () => {
    const { config, schema } = parseDatabaseUrl(
      `${BASE}?schema=tenant_a&sslmode=require&connection_limit=5&connect_timeout=7&pgbouncer=true&application_name=allm`
    );
    expect(schema).toBe("tenant_a");
    expect(config.max).toBe(5);
    expect(config.connectionTimeoutMillis).toBe(7000);
    expect(config.connectionString).toBe(`${BASE}?application_name=allm`);
  });

  it.each([
    ["sslmode=disable", false],
    ["sslmode=require", { rejectUnauthorized: false }],
    ["sslmode=require&sslaccept=strict", { rejectUnauthorized: true }],
    ["sslmode=verify-full", { rejectUnauthorized: true }],
  ])("maps %s", (query, ssl) => {
    expect(parseDatabaseUrl(`${BASE}?${query}`).config.ssl).toEqual(ssl);
  });
});
