jest.mock("../../../../utils/agents/aibitat/providers", () => ({}));
jest.mock("../../../../utils/agents/aibitat/utils/toolReranker", () => ({}));
jest.mock("../../../../models/telemetry", () => ({
  Telemetry: { sendTelemetry: jest.fn() },
}));

const AIbitat = require("../../../../utils/agents/aibitat");

describe.each([
  ["handleExecution", "complete"],
  ["handleAsyncExecution", "stream"],
])("AIbitat.%s tool call limit", (execute, method) => {
  const tools = [{ name: "lookup" }];

  function setup(maxToolCalls) {
    const agent = new AIbitat({ maxToolCalls });
    const handler = jest.fn(async ({ key }) => `result for ${key}`);
    agent.function({ name: "lookup", handler });
    const request = jest.fn(async (_messages, functions) => {
      if (!functions.length) return { textResponse: "done" };
      const key = request.mock.calls.length;
      if (key > maxToolCalls + 1) throw new Error("Tool loop did not stop");
      return {
        functionCall: { id: `call-${key}`, name: "lookup", arguments: { key } },
      };
    });
    agent.providerInstance = {
      resetCumulativeUsage() {},
      getCumulativeUsage: () => ({}),
      isModelLoaded: async () => true,
      [method]: request,
    };
    return { agent, handler, request };
  }

  test.each([1, 2, 10])(
    "requests a final reply after reaching a limit of %i",
    async (limit) => {
      const { agent, handler, request } = setup(limit);

      await expect(agent[execute]([], tools)).resolves.toBe("done");

      expect(handler).toHaveBeenCalledTimes(limit);
      expect(request).toHaveBeenCalledTimes(limit + 1);
      const [messages, functions] = request.mock.calls.at(-1);
      expect(functions).toEqual([]);
      expect(messages.at(-1)).toEqual({
        role: "function",
        name: "lookup",
        content: `result for ${limit}`,
        originalFunctionCall: {
          id: `call-${limit}`,
          name: "lookup",
          arguments: { key: limit },
        },
      });
    }
  );

  test("returns direct output at the limit without another request", async () => {
    const { agent, handler, request } = setup(1);
    handler.mockImplementationOnce(async () => {
      agent.skipHandleExecution = true;
      return "receipt";
    });

    await expect(agent[execute]([], tools)).resolves.toBe("receipt");
    expect(request).toHaveBeenCalledTimes(1);
    expect(agent.skipHandleExecution).toBe(false);
  });

  test("passes an unknown tool error to the final request without tools", async () => {
    const { agent, handler, request } = setup(1);
    const call = { id: "missing-1", name: "missing", arguments: {} };
    request.mockResolvedValueOnce({ functionCall: call });

    await expect(agent[execute]([], tools)).resolves.toBe("done");
    expect(handler).not.toHaveBeenCalled();
    const [messages, functions] = request.mock.calls[1];
    expect(functions).toEqual([]);
    expect(messages[0]).toMatchObject({
      content: 'Function "missing" not found. Try again.',
      originalFunctionCall: call,
    });
  });
});
