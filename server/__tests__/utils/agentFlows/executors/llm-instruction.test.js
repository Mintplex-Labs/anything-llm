const executeLLMInstruction = require("../../../../utils/agentFlows/executors/llm-instruction");
const { FlowExecutor } = require("../../../../utils/agentFlows/executor");

function mockAibitat(provider) {
  return {
    defaultProvider: { provider: "generic-openai", model: "test-model" },
    getProviderForConfig: () => provider,
    introspect: () => {},
    handlerProps: { log: () => {} },
  };
}

describe("executeLLMInstruction", () => {
  const context = () => ({
    introspect: () => {},
    logger: () => {},
    aibitat: mockAibitat({
      supportsAgentStreaming: true,
      truncated: false,
      stream: jest.fn().mockResolvedValue({ textResponse: "Complete reply" }),
    }),
  });

  it("returns a normal completion", async () => {
    await expect(
      executeLLMInstruction(
        { instruction: "Say hi", resultVariable: "greeting" },
        context()
      )
    ).resolves.toBe("Complete reply");
  });

  it("fails a truncated reply that would be stored in a variable", async () => {
    const ctx = context();
    ctx.aibitat = mockAibitat({
      supportsAgentStreaming: true,
      truncated: true,
      stream: jest.fn().mockResolvedValue({
        textResponse: "The renewal is pending because",
      }),
    });

    await expect(
      executeLLMInstruction(
        { instruction: "Summarize", resultVariable: "summary" },
        ctx
      )
    ).rejects.toThrow(/truncated.*summary/);
  });

  it("keeps a truncated reply when the step has no result variable", async () => {
    const ctx = context();
    ctx.aibitat = mockAibitat({
      supportsAgentStreaming: true,
      truncated: true,
      stream: jest.fn().mockResolvedValue({
        textResponse: "The renewal is pending because",
      }),
    });

    await expect(
      executeLLMInstruction({ instruction: "Summarize" }, ctx)
    ).resolves.toBe("The renewal is pending because");
  });

  it("keeps a truncated reply used as direct output", async () => {
    const provider = {
      supportsAgentStreaming: false,
      truncated: true,
      complete: jest.fn().mockResolvedValue({
        textResponse: "The renewal is pending because",
      }),
    };
    const ctx = context();
    ctx.aibitat = mockAibitat(provider);

    await expect(
      executeLLMInstruction(
        { instruction: "Summarize", resultVariable: "summary", directOutput: true },
        ctx
      )
    ).resolves.toBe("The renewal is pending because");
    expect(provider.complete).toHaveBeenCalledTimes(1);
  });
});

describe("FlowExecutor: truncated LLM Instruction step", () => {
  it("stops the flow before saving a truncated result or running later steps", async () => {
    const provider = {
      supportsAgentStreaming: true,
      truncated: true,
      stream: jest.fn().mockResolvedValue({
        textResponse: "The renewal is pending because",
      }),
    };
    const aibitat = mockAibitat(provider);
    const laterStep = jest.fn();
    const executor = new FlowExecutor();
    jest.spyOn(executor, "executeStep").mockImplementation(async (step) => {
      if (step.type !== "llmInstruction") return laterStep(step);
      return FlowExecutor.prototype.executeStep.call(executor, step);
    });

    const flow = {
      config: {
        steps: [
          {
            type: "llmInstruction",
            config: {
              instruction: "Summarize the report",
              resultVariable: "summary",
            },
          },
          {
            type: "apiCall",
            config: { url: "https://example.com/next", method: "POST" },
          },
        ],
      },
    };

    const result = await executor.executeFlow(flow, {}, aibitat);

    expect(result.success).toBe(false);
    expect(result.results).toHaveLength(1);
    expect(result.results[0].success).toBe(false);
    expect(result.results[0].error).toMatch(/truncated/);
    expect(result.variables.summary).toBeUndefined();
    expect(laterStep).not.toHaveBeenCalled();
  });
});
