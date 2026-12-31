const { stripThinkingFromText } = require("../../helpers");

/**
 * Execute an LLM instruction flow step
 * @param {Object} config Flow step configuration
 * @param {{introspect: Function, logger: Function}} context Execution context with introspect function
 * @returns {Promise<string>} Processed result
 */
async function executeLLMInstruction(config, context) {
  const { instruction, resultVariable } = config;
  const { introspect, logger, aibitat } = context;
  logger(
    `\x1b[43m[AgentFlowToolExecutor]\x1b[0m - executing LLM Instruction block`
  );
  introspect(`Processing data with LLM instruction...`);

  try {
    logger(
      `Sending request to LLM (${aibitat.defaultProvider.provider}::${aibitat.defaultProvider.model})`
    );
    introspect(`Sending request to LLM...`);

    // Ensure the input is a string since we are sending it to the LLM direct as a message
    let input = instruction;
    if (typeof input === "object") input = JSON.stringify(input);
    if (typeof input !== "string") input = String(input);

    let completion;
    const provider = aibitat.getProviderForConfig(aibitat.defaultProvider);
    if (provider.supportsAgentStreaming) {
      completion = await provider.stream(
        [{ role: "user", content: input }],
        [],
        null
      );
    } else {
      completion = await provider.complete([{ role: "user", content: input }]);
    }

    // A truncated reply saved to a variable would silently feed a partial
    // answer to later steps. Direct output and steps without a variable keep
    // their current behavior.
    if (provider.truncated && resultVariable && !config.directOutput)
      throw new Error(
        `LLM response was truncated at the output token limit; result was not saved to "${resultVariable}"`
      );

    introspect(`Successfully received LLM response`);
    if (resultVariable) config.resultVariable = resultVariable;
    const { textResponse } = completion;
    return typeof textResponse === "string"
      ? stripThinkingFromText(textResponse)
      : textResponse;
  } catch (error) {
    logger(`LLM processing failed: ${error.message}`, error);
    throw new Error(`LLM processing failed: ${error.message}`);
  }
}

module.exports = executeLLMInstruction;
