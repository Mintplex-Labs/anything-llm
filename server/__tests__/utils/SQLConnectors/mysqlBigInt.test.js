const mysql = require("mysql2");
const {
  MySQLConnector,
} = require("../../../utils/agents/aibitat/plugins/sql-agent/SQLConnectors/MySQL");

describe("MySQLConnector BIGINT handling", () => {
  let server;
  let port;

  beforeAll(async () => {
    const col = (name) => ({
      catalog: "def",
      schema: "testdb",
      table: "items",
      orgTable: "items",
      name,
      orgName: name,
      characterSet: 63,
      columnLength: 20,
      columnType: mysql.Types?.LONGLONG ?? 8,
      flags: 0,
      decimals: 0,
    });
    server = mysql.createServer();
    server.on("connection", (conn) => {
      conn.on("error", () => {});
      conn.serverHandshake({
        protocolVersion: 10,
        serverVersion: "8.0.0",
        connectionId: 1,
        statusFlags: 2,
        characterSet: 33,
        capabilityFlags: 0xffffff & ~2048 & ~32,
        authCallback: (_params, cb) => {
          cb(null);
          conn.sequenceId = 0;
        },
      });
      conn.on("query", () => {
        // mysql2 server mode does not reset sequenceId per command.
        conn.sequenceId = 1;
        conn.writeColumns([col("big_id"), col("small_id")]);
        conn.writeTextRow(["1234567890123456789", "42"]);
        conn.writeEof();
        conn.sequenceId = 0;
      });
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    port = (server._server || server).address().port;
  });

  afterAll(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
  });

  test("preserves BIGINT > 2^53 as string and safe BIGINT as number", async () => {
    const connector = new MySQLConnector({
      connectionString: `mysql://root@127.0.0.1:${port}/testdb`,
    });
    const res = await connector.runQuery("SELECT big_id, small_id FROM items");
    expect(res.error).toBeNull();
    expect(res.rows).toEqual([{ big_id: "1234567890123456789", small_id: 42 }]);
  });
});
