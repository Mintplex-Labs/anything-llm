jest.mock("../../utils/prisma", () => ({
  system_settings: { findFirst: jest.fn() },
}));

const prisma = require("../../utils/prisma");
const { SystemSettings } = require("../../models/systemSettings");

// Save connection changes the way the agent settings page does.
async function saveConnections(updates, existing = []) {
  prisma.system_settings.findFirst.mockResolvedValue({
    label: "agent_sql_connections",
    value: JSON.stringify(existing),
  });
  return JSON.parse(
    await SystemSettings.validations.agent_sql_connections(
      JSON.stringify(updates)
    )
  );
}

function add(database_id) {
  return {
    action: "add",
    engine: "mysql",
    database_id,
    connectionString: `mysql://user:pass@localhost:3306/${encodeURIComponent(database_id)}`,
  };
}

const ids = (connections) => connections.map((conn) => conn.database_id);

describe("agent_sql_connections names", () => {
  it.each([
    ["Persian", "فروش", "انبار"],
    ["Chinese", "销售", "库存"],
    ["Cyrillic", "продажи", "склад"],
    ["Hindi, which needs its vowel signs", "बिक्री", "बकर"],
    ["names with the same Latin part", "销售-1", "库存-1"],
  ])("keeps two connections with different names: %s", async (_, a, b) => {
    const saved = await saveConnections([add(a), add(b)]);
    expect(ids(saved)).toEqual([a, b]);
  });

  it("makes the same ids as before for plain ASCII names", async () => {
    const saved = await saveConnections([add("sales-db"), add("mysql-2")]);
    expect(ids(saved)).toEqual(["sales-db", "mysql-2"]);
  });

  it("skips a connection whose name is already used", async () => {
    const existing = await saveConnections([add("销售")]);
    const saved = await saveConnections([add("销售")], existing);
    expect(ids(saved)).toEqual(["销售"]);
  });

  it("renames a connection that was saved without a name", async () => {
    const existing = [{ ...add("old"), database_id: "" }];
    const saved = await saveConnections(
      [{ ...add("فروش"), action: "update", originalDatabaseId: "" }],
      existing
    );
    expect(ids(saved)).toEqual(["فروش"]);
  });
});
