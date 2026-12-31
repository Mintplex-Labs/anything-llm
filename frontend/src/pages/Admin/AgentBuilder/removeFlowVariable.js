export function removeFlowVariable(blocks, index) {
  const start = blocks.find((block) => block.type === "start");
  const { variables } = start.config;
  const { name } = variables[index];
  const remaining = variables.filter((_, i) => i !== index);
  const clearOutputs = name && !remaining.some((v) => v.name === name);

  return blocks.map((block) => {
    if (block === start)
      return { ...block, config: { ...block.config, variables: remaining } };

    const { responseVariable, resultVariable } = block.config;
    if (!clearOutputs || (responseVariable !== name && resultVariable !== name))
      return block;

    const config = { ...block.config };
    if (responseVariable === name) config.responseVariable = "";
    if (resultVariable === name) config.resultVariable = "";
    return { ...block, config };
  });
}
