const AIbitat = require("../../../../utils/agents/aibitat");
const { MODEL_PRICING } = require("../../../../utils/helpers/modelPricing");

describe("AIbitat.getProviderForConfig providerSlug wiring", () => {
  const originalOpenAiKey = process.env.OPEN_AI_KEY;

  beforeAll(() => {
    // The OpenAI SDK refuses to construct without an api key - the tests
    // never make a request, so any value works.
    process.env.OPEN_AI_KEY = "test-key";
  });

  afterAll(() => {
    if (originalOpenAiKey === undefined) delete process.env.OPEN_AI_KEY;
    else process.env.OPEN_AI_KEY = originalOpenAiKey;
  });

  afterEach(() => jest.restoreAllMocks());

  test("stamps the instance with the AnythingLLM slug it was built from", () => {
    const aibitat = new AIbitat({ provider: "openai", model: "gpt-4o" });
    const provider = aibitat.getProviderForConfig({
      provider: "openai",
      model: "gpt-4o",
    });

    // The slug must be the pricing-map key ("openai"), not the class name
    // ("OpenAIProvider") that goes into the metrics `provider` field.
    expect(provider.providerSlug).toBe("openai");
    expect(provider.constructor.name).not.toBe(provider.providerSlug);
  });

  test("re-routing to a different slug stamps the new delegate's slug", () => {
    // Mirrors a model router re-route: same aibitat, a new per-turn provider
    // instance built from the resolved delegate's slug.
    const aibitat = new AIbitat({ provider: "openai", model: "gpt-4o" });
    const first = aibitat.getProviderForConfig({
      provider: "openai",
      model: "gpt-4o",
    });
    const second = aibitat.getProviderForConfig({
      provider: "ollama",
      model: "llama3:latest",
    });

    expect(first.providerSlug).toBe("openai");
    expect(second.providerSlug).toBe("ollama");
  });

  test("a pre-built provider instance keeps its own slug", () => {
    const aibitat = new AIbitat({ provider: "openai", model: "gpt-4o" });
    const prebuilt = aibitat.getProviderForConfig({
      provider: "openai",
      model: "gpt-4o",
    });
    prebuilt.providerSlug = "custom-slug";

    // config.provider as an object bypasses construction entirely - the
    // stamp must not overwrite the slug the instance already carries.
    const returned = aibitat.getProviderForConfig({ provider: prebuilt });
    expect(returned).toBe(prebuilt);
    expect(returned.providerSlug).toBe("custom-slug");
  });

  test("the stamped slug is what reaches the pricing lookup", () => {
    const getCostBreakdown = jest
      .spyOn(MODEL_PRICING, "getCostBreakdown")
      .mockReturnValue({ inputCost: 1, outputCost: 2, totalCost: 3 });

    const aibitat = new AIbitat({ provider: "openai", model: "gpt-4o" });
    const provider = aibitat.getProviderForConfig({
      provider: "openai",
      model: "gpt-4o",
    });

    provider.resetUsage();
    provider.recordUsage({ prompt_tokens: 100, completion_tokens: 10 });

    expect(getCostBreakdown).toHaveBeenCalledWith(
      "openai",
      "gpt-4o",
      expect.objectContaining({ prompt_tokens: 100, completion_tokens: 10 })
    );
    expect(provider.getCumulativeUsage().totalCost).toBe(3);
  });
});

describe("AIbitat model loading status", () => {
  const makeProvider = (isModelLoaded) => ({
    model: "llama3:latest",
    isModelLoaded: jest.fn().mockResolvedValue(isModelLoaded),
    stream: jest.fn().mockResolvedValue({ textResponse: "ok" }),
    resetCumulativeUsage: jest.fn(),
    getCumulativeUsage: jest.fn().mockReturnValue({}),
  });

  const makeAibitat = (provider) => {
    const aibitat = new AIbitat({ provider: "openai", model: "gpt-4o" });
    aibitat.providerInstance = provider;
    aibitat.introspect = jest.fn();
    return aibitat;
  };

  test("reports a loading status before the first completion when the model is not loaded", async () => {
    const provider = makeProvider(false);
    const aibitat = makeAibitat(provider);

    await aibitat.handleAsyncExecution([], []);

    expect(aibitat.introspect).toHaveBeenCalledTimes(1);
    expect(aibitat.introspect.mock.calls[0][0]).toContain(
      "Loading llama3:latest into memory"
    );
    expect(provider.isModelLoaded.mock.invocationCallOrder[0]).toBeLessThan(
      provider.stream.mock.invocationCallOrder[0]
    );
  });

  test("reports nothing when the model is already loaded", async () => {
    const aibitat = makeAibitat(makeProvider(true));

    await aibitat.handleAsyncExecution([], []);

    expect(aibitat.introspect).not.toHaveBeenCalled();
  });

  test("only checks at the start of a turn, not on tool follow-up completions", async () => {
    const provider = makeProvider(false);
    const aibitat = makeAibitat(provider);

    await aibitat.handleAsyncExecution([], [], null, 1);

    expect(provider.isModelLoaded).not.toHaveBeenCalled();
    expect(aibitat.introspect).not.toHaveBeenCalled();
  });
});

describe("AIbitat.getProviderForConfig temperature wiring", () => {
  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    process.env = {
      ...ORIGINAL_ENV,
      OPEN_AI_KEY: "test-key",
      ANTHROPIC_API_KEY: "test-key",
      GENERIC_OPEN_AI_BASE_PATH: "http://localhost:8080/v1",
    };
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
  });

  function providerTemperature(provider, model, temperature) {
    const aibitat = new AIbitat({ provider, model, temperature });
    return aibitat.getProviderForConfig({ ...aibitat.defaultProvider })
      .temperature;
  }

  test("applies the workspace temperature to the agent provider", () => {
    expect(providerTemperature("generic-openai", "gemma4", 0.3)).toBe(0.3);
    expect(providerTemperature("openai", "gpt-4o", "0.3")).toBe(0.3);
    expect(providerTemperature("openai", "gpt-4o", 0)).toBe(0);
  });

  test.each([null, undefined, "", "abc", -1])(
    "leaves temperature unset for %p",
    (value) => {
      expect(
        providerTemperature("generic-openai", "gemma4", value)
      ).toBeUndefined();
    }
  );

  test("leaves temperature unset for models that reject it", () => {
    expect(providerTemperature("openai", "gpt-5", 0.3)).toBeUndefined();
    expect(
      providerTemperature("anthropic", "claude-3-5-haiku-latest", 0.3)
    ).toBeUndefined();
  });
});

describe("AIbitat reasoning effort per route", () => {
  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    process.env = {
      ...ORIGINAL_ENV,
      OPEN_AI_KEY: "test-key",
      ANTHROPIC_API_KEY: "test-key",
      OLLAMA_BASE_PATH: "http://localhost:11434",
    };
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
  });

  test("applies the effort to the provider + model it was validated for", () => {
    const aibitat = new AIbitat({
      provider: "anthropic",
      model: "claude-sonnet-5",
      reasoningEffort: "max",
    });
    const provider = aibitat.getProviderForConfig({
      ...aibitat.defaultProvider,
    });
    expect(provider.reasoningConfig).toEqual({
      output_config: { effort: "max" },
    });
  });

  test.each([
    ["a different model", { provider: "anthropic", model: "claude-haiku-4-5" }],
    ["a different provider", { provider: "openai", model: "claude-sonnet-5" }],
  ])("sends no reasoning params for an agent config on %s", (_, override) => {
    const aibitat = new AIbitat({
      provider: "anthropic",
      model: "claude-sonnet-5",
      reasoningEffort: "max",
    });
    const provider = aibitat.getProviderForConfig({
      ...aibitat.defaultProvider,
      ...override,
    });
    expect(provider.reasoningEffort).toBeNull();
    expect(provider.reasoningConfig).toEqual({});
  });

  test("passes the effort to the OpenRouter agent provider", () => {
    process.env.OPENROUTER_API_KEY = "test-key";
    const aibitat = new AIbitat({
      provider: "openrouter",
      model: "qwen/qwen3-30b-a3b",
      reasoningEffort: "off",
    });
    const provider = aibitat.getProviderForConfig({
      ...aibitat.defaultProvider,
    });
    expect(provider.reasoningConfig).toEqual({ reasoning: { enabled: false } });
  });

  test("a route switch replaces the effort with the one resolved for the new route", () => {
    const aibitat = new AIbitat({
      provider: "anthropic",
      model: "claude-sonnet-5",
      reasoningEffort: "max",
    });
    aibitat.applyResolvedRoute({
      provider: "ollama",
      model: "qwen3:8b",
      reasoningEffort: "on",
    });
    const provider = aibitat.getProviderForConfig({
      ...aibitat.defaultProvider,
    });
    expect(provider.reasoningConfig).toEqual({ think: true });
  });

  test("a route switch without a resolved effort drops the previous one", () => {
    const aibitat = new AIbitat({
      provider: "anthropic",
      model: "claude-sonnet-5",
      reasoningEffort: "max",
    });
    aibitat.applyResolvedRoute({
      provider: "anthropic",
      model: "claude-haiku-4-5",
    });
    expect(aibitat.defaultProvider.reasoningEffort).toBeNull();
    const provider = aibitat.getProviderForConfig({
      ...aibitat.defaultProvider,
    });
    expect(provider.reasoningConfig).toEqual({});
  });

  test("a failed route resolution keeps the current route and effort", () => {
    const aibitat = new AIbitat({
      provider: "openai",
      model: "gpt-5.1",
      reasoningEffort: "off",
    });
    aibitat.applyResolvedRoute(null);
    expect(aibitat.defaultProvider).toMatchObject({
      provider: "openai",
      model: "gpt-5.1",
      reasoningEffort: "off",
    });
  });
});

describe("AIbitat non-streaming final reply", () => {
  function setup({ complete }) {
    const agent = new AIbitat();
    agent.socket = { send: jest.fn() };
    agent.providerInstance = {
      resetCumulativeUsage() {},
      getCumulativeUsage: () => ({}),
      isModelLoaded: async () => true,
      complete: jest.fn(complete),
    };
    agent.function({
      name: "digest",
      handler: async () => {
        agent.skipHandleExecution = true;
        return "receipt";
      },
    });
    const streamEvents = (type) =>
      agent.socket.send.mock.calls.filter(
        ([event, data]) => event === "reportStreamEvent" && data.type === type
      );
    return { agent, streamEvents };
  }

  test("sends the result once, before usage metrics, and stops calling the model", async () => {
    const { agent, streamEvents } = setup({
      complete: async () => ({
        functionCall: { name: "digest", arguments: {} },
      }),
    });

    await expect(agent.handleExecution([], [], null, 0, "turn")).resolves.toBe(
      "receipt"
    );

    // The chat UI appends every fullTextResponse, so it must arrive exactly once.
    expect(streamEvents("fullTextResponse")).toEqual([
      [
        "reportStreamEvent",
        { type: "fullTextResponse", uuid: "turn", content: "receipt" },
      ],
    ]);
    const types = agent.socket.send.mock.calls.map(([, data]) => data?.type);
    expect(types.indexOf("fullTextResponse")).toBeLessThan(
      types.indexOf("usageMetrics")
    );
    expect(agent.providerInstance.complete).toHaveBeenCalledTimes(1);
    expect(agent.skipHandleExecution).toBe(false);
  });

  function expectSingleReplyBeforeMetrics(agent, streamEvents, content) {
    expect(streamEvents("fullTextResponse")).toEqual([
      [
        "reportStreamEvent",
        { type: "fullTextResponse", uuid: "turn", content },
      ],
    ]);
    expect(streamEvents("usageMetrics")).toHaveLength(1);
    const types = agent.socket.send.mock.calls.map(([, data]) => data?.type);
    expect(types.indexOf("fullTextResponse")).toBeLessThan(
      types.indexOf("usageMetrics")
    );
  }

  test("a plain model reply is sent once, before usage metrics", async () => {
    const { agent, streamEvents } = setup({
      complete: async () => ({ textResponse: "Hello!" }),
    });

    await expect(agent.handleExecution([], [], null, 0, "turn")).resolves.toBe(
      "Hello!"
    );
    expectSingleReplyBeforeMetrics(agent, streamEvents, "Hello!");
  });

  test("after tool rounds only the final reply is sent, once", async () => {
    const { agent, streamEvents } = setup({});
    agent.function({ name: "lookup", handler: async () => "data" });
    agent.providerInstance.complete
      .mockResolvedValueOnce({
        functionCall: { name: "lookup", arguments: {} },
      })
      .mockResolvedValueOnce({
        functionCall: { name: "lookup", arguments: {} },
      })
      .mockResolvedValueOnce({ textResponse: "model text" });

    await expect(agent.handleExecution([], [], null, 0, "turn")).resolves.toBe(
      "model text"
    );
    expect(agent.providerInstance.complete).toHaveBeenCalledTimes(3);
    expectSingleReplyBeforeMetrics(agent, streamEvents, "model text");
  });
});

describe("AIbitat reply with a chat history that does not fit", () => {
  const makeAibitat = () => {
    const aibitat = new AIbitat({
      provider: "openai",
      model: "gpt-4o",
      chats: [
        ["USER", "@agent", "old question"],
        ["@agent", "USER", "old answer"],
        ["USER", "@agent", "new question"],
      ].map(([from, to, content]) => ({ from, to, content, state: "success" })),
    });
    aibitat.getAgentConfig = () => ({
      role: "You are an agent.",
      functions: [],
    });
    aibitat.getProviderForConfig = () => ({
      supportsAgentStreaming: false,
      attachHandlerProps: jest.fn(),
    });
    aibitat.handleExecution = jest.fn().mockResolvedValue("done");
    aibitat.fetchParsedFileContext = jest
      .fn()
      .mockResolvedValue("\n<document>pinned</document>");
    return aibitat;
  };
  const sentMessages = (aibitat) => aibitat.handleExecution.mock.calls[0][0];

  test("sends the history that is left after it was made to fit", async () => {
    const aibitat = makeAibitat();
    aibitat.fitChatHistory = jest.fn(async () => {
      aibitat._chats = aibitat._chats.slice(2);
      return true;
    });

    await aibitat.reply({ from: "@agent", to: "USER" });

    // It is given the messages as they would be sent, documents included.
    expect(aibitat.fitChatHistory.mock.calls[0][0].messages).toHaveLength(4);
    expect(sentMessages(aibitat)).toEqual([
      { role: "system", content: "You are an agent." },
      {
        role: "user",
        content: "new question\n<document>pinned</document>",
      },
    ]);
    expect(aibitat.fetchParsedFileContext).toHaveBeenCalledTimes(1);
  });

  test("sends the whole history when fitting it fails", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const aibitat = makeAibitat();
    aibitat.fitChatHistory = jest.fn().mockRejectedValue(new Error("no db"));

    await aibitat.reply({ from: "@agent", to: "USER" });

    expect(sentMessages(aibitat)).toHaveLength(4);
    jest.restoreAllMocks();
  });
});

describe("AIbitat tool loop with results that fill the context window", () => {
  test("fits the history again before the next step and keeps the tool results", async () => {
    const aibitat = new AIbitat({
      provider: "openai",
      model: "gpt-4o",
      chats: [
        ["USER", "@agent", "old question"],
        ["@agent", "USER", "old answer"],
        ["USER", "@agent", "search the web"],
      ].map(([from, to, content]) => ({ from, to, content, state: "success" })),
    });
    aibitat.getAgentConfig = () => ({
      role: "You are an agent.",
      functions: ["web-search"],
    });
    aibitat.functions.set("web-search", {
      name: "web-search",
      description: "Searches the web.",
      parameters: {},
      handler: jest.fn().mockResolvedValue("a very long search result"),
    });
    const stream = jest
      .fn()
      .mockResolvedValueOnce({
        functionCall: { name: "web-search", arguments: {} },
      })
      .mockResolvedValueOnce({ textResponse: "Here is what I found." });
    aibitat.getProviderForConfig = () => ({
      model: "gpt-4o",
      supportsAgentStreaming: true,
      attachHandlerProps: jest.fn(),
      isModelLoaded: jest.fn().mockResolvedValue(true),
      resetCumulativeUsage: jest.fn(),
      getCumulativeUsage: jest.fn().mockReturnValue({}),
      stream,
    });
    aibitat.introspect = jest.fn();
    // Nothing to do at the start of the turn. Once the tool result is in, the
    // old exchange is taken out of the agent's chats.
    aibitat.fitChatHistory = jest
      .fn()
      .mockResolvedValueOnce(false)
      .mockImplementationOnce(async () => {
        aibitat._chats = aibitat._chats.slice(2);
        return true;
      });
    const toolRerankerEnv = process.env.AGENT_SKILL_RERANKER_ENABLED;
    process.env.AGENT_SKILL_RERANKER_ENABLED = "false";

    try {
      await aibitat.reply({ from: "@agent", to: "USER" });
    } finally {
      process.env.AGENT_SKILL_RERANKER_ENABLED = toolRerankerEnv;
    }

    // The second check is told where the turn starts: tool messages follow it.
    const secondCheck = aibitat.fitChatHistory.mock.calls[1][0];
    expect(secondCheck.turnStart).toBe(3);
    expect(secondCheck.messages).toHaveLength(5);

    const sent = stream.mock.calls[1][0];
    expect(sent.map((message) => message.role)).toEqual([
      "system",
      "user",
      "function",
    ]);
    expect(sent[1].content).toBe("search the web");
    expect(sent[2].content).toContain("a very long search result");
  });
});

describe("AIbitat maxToolCalls limit", () => {
  const lookup = { name: "lookup" };

  function setup({ maxToolCalls }) {
    const handler = jest.fn(async () => "tool-result");
    const agent = new AIbitat({ maxToolCalls });
    agent.socket = { send: jest.fn() };
    agent.introspect = jest.fn();
    agent.handlerProps = { log: jest.fn() };
    const completeOrStream = jest.fn(async (_messages, functions) => {
      if (functions?.length) {
        return { functionCall: { name: "lookup", arguments: {} } };
      }
      return { textResponse: "final answer" };
    });
    agent.providerInstance = {
      resetCumulativeUsage() {},
      getCumulativeUsage: () => ({}),
      isModelLoaded: async () => true,
      complete: completeOrStream,
      stream: completeOrStream,
    };
    agent.function({ name: "lookup", handler });
    return { agent, handler };
  }

  function limitLogs(agent) {
    return [
      ...agent.handlerProps.log.mock.calls.map(([msg]) => String(msg)),
      ...agent.introspect.mock.calls.map(([msg]) => String(msg)),
    ];
  }

  describe.each([
    ["handleExecution", "complete"],
    ["handleAsyncExecution", "stream"],
  ])("%s", (method, providerMethod) => {
    test.each([1, 2])(
      "executes at most %i tool calls when the model keeps requesting tools",
      async (maxToolCalls) => {
        const { agent, handler } = setup({ maxToolCalls });

        await expect(agent[method]([], [lookup])).resolves.toBe("final answer");

        expect(handler).toHaveBeenCalledTimes(maxToolCalls);
        const lastCall =
          agent.providerInstance[providerMethod].mock.calls.at(-1);
        expect(lastCall[1]).toEqual([]);

        const logs = limitLogs(agent);
        expect(
          logs.some((msg) =>
            msg.includes(`Maximum tool call limit (${maxToolCalls}) reached`)
          )
        ).toBe(true);
        expect(logs.some((msg) => /Executing final tool call/i.test(msg))).toBe(
          false
        );
        expect(logs.some((msg) => /After this tool/i.test(msg))).toBe(false);
      }
    );

    test("does not execute a tool when maxToolCalls is 0", async () => {
      const { agent, handler } = setup({ maxToolCalls: 0 });

      await expect(agent[method]([], [lookup])).resolves.toBe("final answer");

      expect(handler).not.toHaveBeenCalled();
      const lastCall = agent.providerInstance[providerMethod].mock.calls.at(-1);
      expect(lastCall[1]).toEqual([]);
    });

    test("stops early when the model returns text before the limit", async () => {
      const { agent, handler } = setup({ maxToolCalls: 2 });
      agent.providerInstance[providerMethod]
        .mockResolvedValueOnce({
          functionCall: { name: "lookup", arguments: {} },
        })
        .mockResolvedValueOnce({ textResponse: "already done" });

      await expect(agent[method]([], [lookup])).resolves.toBe("already done");
      expect(handler).toHaveBeenCalledTimes(1);
    });
  });
});
