const mockPrisma = {
  system_settings: {
    findFirst: jest.fn(),
  },
};
jest.mock("../../utils/prisma", () => mockPrisma);

const { SystemSettings } = require("../../models/systemSettings");

function storeConnections(connections) {
  mockPrisma.system_settings.findFirst.mockResolvedValue({
    label: "agent_sql_connections",
    value: JSON.stringify(connections),
  });
}

describe("SystemSettings.agent_sql_connections", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns an empty list when nothing is saved", async () => {
    mockPrisma.system_settings.findFirst.mockResolvedValue(null);
    expect(await SystemSettings.agent_sql_connections()).toEqual([]);
  });

  it("returns the encrypt option of a SQL Server connection", async () => {
    storeConnections([
      {
        engine: "sql-server",
        database_id: "mssql-encrypted",
        connectionString:
          "mssql://sa:p%40ss@db.example.com:1433/sales?encrypt=true",
      },
      {
        engine: "sql-server",
        database_id: "mssql-plain",
        connectionString:
          "mssql://sa:pass@db.example.com:1433/sales?encrypt=false",
      },
    ]);

    const [encrypted, plain] = await SystemSettings.agent_sql_connections();
    expect(encrypted).toMatchObject({
      username: "sa",
      password: "p@ss",
      host: "db.example.com",
      port: 1433,
      database: "sales",
      encrypt: true,
    });
    expect(plain.encrypt).toBe(false);
  });

  it("returns the SSL option of a PostgreSQL connection", async () => {
    storeConnections([
      {
        engine: "postgresql",
        database_id: "pg-ssl",
        connectionString:
          "postgres://admin:secret@pg.example.com:5432/app?sslmode=no-verify",
      },
      {
        engine: "postgresql",
        database_id: "pg-plain",
        connectionString: "postgres://admin:secret@pg.example.com:5432/app",
      },
    ]);

    const [withSsl, withoutSsl] = await SystemSettings.agent_sql_connections();
    expect(withSsl).toMatchObject({ database: "app", ssl: true });
    expect(withoutSsl).toMatchObject({ database: "app", ssl: false });
  });
});
