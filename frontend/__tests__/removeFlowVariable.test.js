// Load the frontend ES module with Node since the root Jest setup uses CommonJS.
const nativeRequire = process
  .getBuiltinModule("module")
  .createRequire(__filename);
const { removeFlowVariable } = nativeRequire(
  "../src/pages/Admin/AgentBuilder/removeFlowVariable.js"
);

it("removes the variable and clears all its output bindings in one edit", () => {
  const keep = { name: "keep", value: "original" };
  const blocks = [
    { type: "start", config: { variables: [keep, { name: "receipt" }] } },
    { type: "apiCall", config: { responseVariable: "receipt" } },
    { type: "llmInstruction", config: { resultVariable: "receipt" } },
    {
      type: "apiCall",
      config: { responseVariable: "keep", url: "/orders/${receipt}" },
    },
  ];

  const updated = removeFlowVariable(blocks, 1);

  expect(updated[0].config.variables).toEqual([keep]);
  expect(updated[1].config.responseVariable).toBe("");
  expect(updated[2].config.resultVariable).toBe("");
  expect(updated[3].config).toEqual({
    responseVariable: "keep",
    url: "/orders/${receipt}",
  });
  expect(blocks[1].config.responseVariable).toBe("receipt");
  expect(blocks[2].config.resultVariable).toBe("receipt");
});

it("keeps bindings when another row still defines the same name", () => {
  const other = { name: "receipt", value: "second" };
  const blocks = [
    { type: "start", config: { variables: [{ name: "receipt" }, other] } },
    { type: "apiCall", config: { responseVariable: "receipt" } },
  ];

  const updated = removeFlowVariable(blocks, 0);

  expect(updated[0].config.variables).toEqual([other]);
  expect(updated[1].config.responseVariable).toBe("receipt");
});
