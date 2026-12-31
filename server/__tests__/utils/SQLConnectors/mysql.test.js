/* eslint-env jest, node */
const mysql = require("mysql2");
const {
  MySQLConnector,
} = require("../../../utils/agents/aibitat/plugins/sql-agent/SQLConnectors/MySQL");

const VARCHAR = 253;
const column = (name, table) => ({
  catalog: "def",
  schema: "crm",
  name,
  orgName: name,
  table,
  orgTable: table,
  characterSet: 45,
  columnLength: 80,
  columnType: VARCHAR,
  flags: 0,
  decimals: 0,
});

// writeTextResult takes objects, which cannot hold two columns with one name.
function writeRows(conn, rows, columns) {
  conn.writeColumns(columns);
  rows.forEach((row) => conn.writeTextRow(row));
  conn.writeEof();
}

// A local server that speaks the MySQL protocol, so the real driver is used.
let server;
let reply;
let connector;
beforeAll((done) => {
  server = mysql.createServer();
  server.on("connection", (conn) => {
    conn.on("error", () => {});
    conn.serverHandshake({
      protocolVersion: 10,
      serverVersion: "8.0.0",
      connectionId: 1,
      statusFlags: 2,
      characterSet: 45,
      capabilityFlags: 0xffffff ^ 0x800,
    });
    conn.on("query", () => reply(conn));
  });
  server.listen(0, "127.0.0.1", done);
});
afterAll((done) => {
  server.close(done);
});
beforeEach(() => {
  const { port } = server._server.address();
  connector = new MySQLConnector({
    connectionString: `mysql://user:pass@127.0.0.1:${port}/crm`,
  });
});

describe("MySQLConnector.runQuery", () => {
  test("keeps every column of a join when two share a name", async () => {
    reply = (conn) =>
      writeRows(
        conn,
        [
          ["Acme", "Dana", "1200.50"],
          ["Globex", "Lee", "900.00"],
        ],
        [column("name", "c"), column("name", "r"), column("amount", "d")]
      );
    expect(await connector.runQuery("SELECT c.name, r.name, d.amount")).toEqual(
      {
        rows: [
          { name: "Acme", name_2: "Dana", amount: "1200.50" },
          { name: "Globex", name_2: "Lee", amount: "900.00" },
        ],
        count: 2,
        error: null,
      }
    );
  });

  test("returns no rows for an empty result", async () => {
    reply = (conn) => writeRows(conn, [], [column("name", "r")]);
    expect(await connector.runQuery("SELECT name")).toEqual({
      rows: [],
      count: 0,
      error: null,
    });
  });

  test("returns the server's reply to a statement without rows", async () => {
    reply = (conn) => conn.writeOk({ affectedRows: 1 });
    const { rows, error } = await connector.runQuery("UPDATE reps");
    expect(rows.affectedRows).toBe(1);
    expect(error).toBeNull();
  });

  test("reports a failed query", async () => {
    jest.spyOn(console, "log").mockImplementationOnce(() => {});
    reply = (conn) => conn.writeError({ code: 1146, message: "No such table" });
    const { rows, error } = await connector.runQuery("SELECT 1 FROM nope");
    expect(rows).toEqual([]);
    expect(error).toContain("No such table");
  });
});
