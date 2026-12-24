const net = require("net");
const mysql = require("mysql2");
const {
  PostgresSQLConnector,
} = require("../../../utils/agents/aibitat/plugins/sql-agent/SQLConnectors/Postgresql");
const {
  MySQLConnector,
} = require("../../../utils/agents/aibitat/plugins/sql-agent/SQLConnectors/MySQL");

// Each stand-in server answers any query with one row over the real wire
// protocol, so the connector's own driver settings do the parsing.
// Columns are { name: [type id, text value or null] }.

const listen = (server) =>
  new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

async function queryPostgres(columns) {
  const int16 = (n) => Buffer.from([n >> 8, n & 255]);
  const int32 = (n) => {
    const buffer = Buffer.alloc(4);
    buffer.writeInt32BE(n);
    return buffer;
  };
  const message = (type, ...parts) => {
    const body = Buffer.concat(parts);
    return Buffer.concat([Buffer.from(type), int32(body.length + 4), body]);
  };
  const ready = message("Z", Buffer.from("I"));
  const fields = Object.entries(columns);
  const reply = Buffer.concat([
    message(
      "T",
      int16(fields.length),
      ...fields.flatMap(([name, [oid]]) => [
        Buffer.from(`${name}\0`),
        int32(0),
        int16(0),
        int32(oid),
        int16(0),
        int32(0),
        int16(0),
      ])
    ),
    message(
      "D",
      int16(fields.length),
      ...fields.flatMap(([, [, value]]) =>
        value === null ? [int32(-1)] : [int32(value.length), Buffer.from(value)]
      )
    ),
    message("C", Buffer.from("SELECT 1\0")),
    ready,
  ]);

  const server = net.createServer((socket) => {
    socket.once("data", () => {
      socket.write(Buffer.concat([message("R", int32(0)), ready]));
      socket.on("data", (data) => {
        if (data[0] === "Q".charCodeAt(0)) socket.write(reply);
      });
    });
  });
  await listen(server);
  const result = await new PostgresSQLConnector({
    connectionString: `postgres://user@127.0.0.1:${server.address().port}/db`,
  }).runQuery("SELECT 1");
  server.close();
  return result;
}

async function queryMySQL(columns) {
  const server = mysql.createServer();
  server.on("connection", (connection) => {
    connection.serverHandshake({
      protocolVersion: 10,
      serverVersion: "8.0.0",
      connectionId: 1,
      statusFlags: 2,
      characterSet: 33,
      capabilityFlags: 0xffffff ^ 0x800, // everything except TLS
      authCallback: (_, done) => {
        done(null);
        connection.sequenceId = 0; // every command starts a new packet sequence
      },
    });
    connection.on("error", () => {});
    connection.on("query", () => {
      connection.sequenceId = 1;
      connection.writeTextResult(
        [
          Object.fromEntries(
            Object.entries(columns).map(([name, [, value]]) => [name, value])
          ),
        ],
        Object.entries(columns).map(([name, [columnType]]) => ({
          catalog: "def",
          schema: "db",
          table: "t",
          orgTable: "t",
          name,
          orgName: name,
          characterSet: 33,
          columnLength: 255,
          columnType,
          flags: 0,
          decimals: 0,
        }))
      );
      connection.sequenceId = 0;
    });
  });
  await listen(server);
  const result = await new MySQLConnector({
    connectionString: `mysql://user:pass@127.0.0.1:${server._server.address().port}/db`,
  }).runQuery("SELECT 1");
  await new Promise((resolve) => server.close(resolve));
  return result;
}

// What the agent is given: the sql-query tool returns JSON.stringify(result).
const asAgentSees = ({ rows, error }) => {
  expect(error).toBeNull();
  return JSON.parse(JSON.stringify(rows[0]));
};

describe("SQL connector dates", () => {
  test("Postgres dates and timestamps without a time zone are returned as stored", async () => {
    const result = await queryPostgres({
      sale_date: [1082, "2026-03-01"],
      booked_at: [1114, "2026-03-01 22:30:00"],
      days: [1182, "{2026-03-01,NULL}"],
      times: [1115, '{"2026-03-01 22:30:00"}'],
      no_date: [1082, null],
      no_time: [1114, null],
    });
    expect(asAgentSees(result)).toEqual({
      sale_date: "2026-03-01",
      booked_at: "2026-03-01 22:30:00",
      days: ["2026-03-01", null],
      times: ["2026-03-01 22:30:00"],
      no_date: null,
      no_time: null,
    });
  });

  test("Postgres timestamps with a time zone and other types are parsed as before", async () => {
    const result = await queryPostgres({
      paid_at: [1184, "2026-03-01 22:30:00-05"],
      no_time: [1184, null],
      amount: [23, "200"],
      paid: [16, "t"],
      meta: [3802, '{"a": 1}'],
    });
    expect(asAgentSees(result)).toEqual({
      paid_at: "2026-03-02T03:30:00.000Z",
      no_time: null,
      amount: 200,
      paid: true,
      meta: { a: 1 },
    });
  });

  test("MySQL DATE and DATETIME are returned as stored", async () => {
    const { DATE, DATETIME, LONG } = mysql.Types;
    const result = await queryMySQL({
      sale_date: [DATE, "2026-03-01"],
      booked_at: [DATETIME, "2026-03-01 22:30:00"],
      no_date: [DATE, null],
      no_time: [DATETIME, null],
      amount: [LONG, "200"],
    });
    expect(asAgentSees(result)).toEqual({
      sale_date: "2026-03-01",
      booked_at: "2026-03-01 22:30:00",
      no_date: null,
      no_time: null,
      amount: 200,
    });
  });
});
