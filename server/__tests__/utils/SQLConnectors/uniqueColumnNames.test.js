const {
  uniqueColumnNames,
} = require("../../../utils/agents/aibitat/plugins/sql-agent/SQLConnectors/utils");

describe("uniqueColumnNames", () => {
  it("leaves names that are already unique as they are", () => {
    expect(uniqueColumnNames(["id", "name", "amount"])).toEqual([
      "id",
      "name",
      "amount",
    ]);
  });

  it("numbers every repeat of a name", () => {
    expect(uniqueColumnNames(["sum", "sum", "month", "sum"])).toEqual([
      "sum",
      "sum_2",
      "month",
      "sum_3",
    ]);
  });

  it("does not reuse the name of another column", () => {
    expect(uniqueColumnNames(["sum", "sum", "sum_2"])).toEqual([
      "sum",
      "sum_3",
      "sum_2",
    ]);
  });
});
