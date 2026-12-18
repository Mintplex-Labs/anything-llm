const mockConnect = jest.fn();
const mockCreatedPools = [];
let mockQueryBehavior = null;

jest.mock("mssql", () => {
  const { EventEmitter: MockEventEmitter } = require("node:events");
  return {
    connect: (...args) => mockConnect(...args),
    ConnectionPool: jest.fn((config) => {
      const pool = new MockEventEmitter();
      pool.config = config;
      pool.closed = false;
      pool.connect = jest.fn(async () => pool);
      pool.request = jest.fn(() => ({
        input: jest.fn(),
        query: jest.fn((sql) =>
          mockQueryBehavior
            ? mockQueryBehavior(config, sql, pool)
            : Promise.resolve({
                recordset: [{ db: config.database }],
                rowsAffected: [1],
              })
        ),
      }));
      pool.close = jest.fn(async () => {
        pool.closed = true;
      });
      mockCreatedPools.push(pool);
      return pool;
    }),
  };
});

const mssql = require("mssql");
const {
  MSSQLConnector,
} = require("../../../utils/agents/aibitat/plugins/sql-agent/SQLConnectors/MSSQL");

describe("MSSQLConnector connection pool isolation", () => {
  beforeEach(() => {
    mockCreatedPools.length = 0;
    mockQueryBehavior = null;
    mockConnect.mockReset();
    mssql.ConnectionPool.mockClear();
  });

  test("concurrent connectors use isolated ConnectionPool instances instead of mssql.connect", async () => {
    let releaseB;
    let markBStarted;
    const bStarted = new Promise((resolve) => {
      markBStarted = resolve;
    });

    mockQueryBehavior = (config) => {
      if (config.database === "db_b") {
        return new Promise((done) => {
          markBStarted();
          releaseB = () =>
            done({ recordset: [{ db: "db_b" }], rowsAffected: [1] });
        });
      }
      return Promise.resolve({
        recordset: [{ db: config.database }],
        rowsAffected: [1],
      });
    };

    const connA = new MSSQLConnector({
      connectionString: "mssql://sa:pass@host-a:1433/db_a",
    });
    const connB = new MSSQLConnector({
      connectionString: "mssql://sa:pass@host-b:1433/db_b",
    });

    const pendingA = connA.runQuery("SELECT 1");
    const pendingB = connB.runQuery("SELECT 2");
    const resA = await pendingA;

    expect(mockConnect).not.toHaveBeenCalled();
    expect(mockCreatedPools).toHaveLength(2);
    await bStarted;

    expect(mockCreatedPools[0].config.database).toBe("db_a");
    expect(mockCreatedPools[1].config.database).toBe("db_b");
    expect(mockCreatedPools[0].closed).toBe(true);
    expect(mockCreatedPools[1].closed).toBe(false);

    releaseB();
    const resB = await pendingB;

    expect(resA).toEqual({ rows: [{ db: "db_a" }], count: 1, error: null });
    expect(resB).toEqual({ rows: [{ db: "db_b" }], count: 1, error: null });
    expect(mockCreatedPools[1].closed).toBe(true);
  });

  test("closes and clears the pool after a query error so subsequent queries reconnect cleanly", async () => {
    mockQueryBehavior = (_config, sql) => {
      if (sql === "BAD SQL") return Promise.reject(new Error("syntax error"));
      return Promise.resolve({ recordset: [{ ok: 1 }], rowsAffected: [1] });
    };

    const conn = new MSSQLConnector({
      connectionString: "mssql://sa:pass@localhost:1433/analytics",
    });

    const failed = await conn.runQuery("BAD SQL");
    expect(failed).toEqual({ rows: [], count: 0, error: "syntax error" });
    expect(conn._client).toBeNull();
    expect(mockCreatedPools[0].close).toHaveBeenCalledTimes(1);

    const recovered = await conn.runQuery("SELECT 1");
    expect(recovered).toEqual({ rows: [{ ok: 1 }], count: 1, error: null });
    expect(mockCreatedPools).toHaveLength(2);
    expect(mockCreatedPools[1].close).toHaveBeenCalledTimes(1);
  });

  test("attaches an error listener before connect() and skips close() when connect() rejects", async () => {
    const baseImpl = mssql.ConnectionPool.getMockImplementation();
    mssql.ConnectionPool.mockImplementationOnce((config) => {
      const pool = baseImpl(config);
      pool.connect = jest.fn(async () => {
        pool.emit("error", new Error("handshake failed"));
        throw new Error("login failed");
      });
      return pool;
    });

    const conn = new MSSQLConnector({
      connectionString: "mssql://sa:bad@localhost:1433/analytics",
    });

    const result = await conn.runQuery("SELECT 1");
    expect(result).toEqual({ rows: [], count: 0, error: "login failed" });
    expect(mockCreatedPools[0].close).not.toHaveBeenCalled();
  });
});
