/* eslint-env jest */
const {
  MSSQLConnector,
} = require("../../../utils/agents/aibitat/plugins/sql-agent/SQLConnectors/MSSQL");

describe("MSSQLConnector", () => {
  const db = new MSSQLConnector({
    connectionString: "mssql://user:password@localhost:1433/crm",
  });

  it("lists tables outside the default schema with their schema", () => {
    const sql = db.getTablesSql();
    expect(sql).toContain("SCHEMA_NAME(schema_id) = SCHEMA_NAME() THEN name");
    expect(sql).toContain("ELSE SCHEMA_NAME(schema_id) + '.' + name");
  });

  it("finds a table by its name or by schema and name", () => {
    const { query, params } = db.getTableSchemaSql("Sales.Orders");
    expect(query).toContain("SELECT TABLE_SCHEMA, COLUMN_NAME");
    expect(query).toContain(
      "@p0 IN (TABLE_NAME, TABLE_SCHEMA + '.' + TABLE_NAME)"
    );
    expect(params).toEqual(["Sales.Orders"]);
  });

  it("accepts a name in brackets", () => {
    expect(db.getTableSchemaSql("[Sales].[Orders]").params).toEqual([
      "Sales.Orders",
    ]);
  });
});
