jest.mock("../../../../models/telemetry", () => ({ Telemetry: {} }));
jest.mock("../../../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn() },
}));
jest.mock("../../../../utils/vectorStore/resetAllVectorStores", () => ({
  resetAllVectorStores: jest.fn(),
}));

const { OpenRouterLLM } = require("../../../../utils/AiProviders/openRouter");
const OpenRouterProvider = require("../../../../utils/agents/aibitat/providers/openrouter.js");
const { updateENV } = require("../../../../utils/helpers/updateENV");

const ORIGINAL_ENV = process.env;

beforeEach(() => {
  process.env = { ...ORIGINAL_ENV, OPENROUTER_API_KEY: "test-key" };
});

afterEach(() => {
  process.env = ORIGINAL_ENV;
  jest.restoreAllMocks();
});

describe("OPENROUTER_SERVICE_TIER validation on save", () => {
  it.each(["auto", "default", "fast", "flex", "priority", "scale"])(
    "accepts the documented tier %s",
    async (tier) => {
      const { error } = await updateENV({ OpenRouterServiceTier: tier });
      expect(error).toBe(false);
      expect(process.env.OPENROUTER_SERVICE_TIER).toBe(tier);
    }
  );

  it("rejects an undocumented tier without touching the env", async () => {
    process.env.OPENROUTER_SERVICE_TIER = "flex";
    const { error } = await updateENV({ OpenRouterServiceTier: "bogus" });
    expect(error).toContain("Invalid service tier");
    expect(process.env.OPENROUTER_SERVICE_TIER).toBe("flex");
  });
});

describe("service_tier on every OpenRouter chat completion call site", () => {
  const messages = [{ role: "user", content: "hi" }];

  function fakeCreate() {
    return jest.fn(async ({ stream }) => {
      if (!stream)
        return {
          choices: [{ message: { role: "assistant", content: "ok" } }],
          usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
        };
      return (async function* () {
        yield { choices: [{ delta: { content: "ok" }, finish_reason: "stop" }] };
      })();
    });
  }

  function chatLLM(create) {
    const llm = new OpenRouterLLM(null, "openai/gpt-5");
    llm.isValidChatCompletionModel = async () => true;
    llm.openai = { chat: { completions: { create } } };
    return llm;
  }

  function agent(create, native) {
    const provider = new OpenRouterProvider({ model: "openai/gpt-5" });
    provider.supportsNativeToolCalling = async () => native;
    provider._client = { chat: { completions: { create } } };
    return provider;
  }

  const callSites = [
    ["chat", (c) => chatLLM(c).getChatCompletion(messages, { temperature: 0.7 })],
    ["chat stream", (c) => chatLLM(c).streamGetChatCompletion(messages, { temperature: 0.7 })],
    ["agent native complete", (c) => agent(c, true).complete(messages, [])],
    ["agent native stream", (c) => agent(c, true).stream(messages, [], () => {})],
    ["agent untooled complete", (c) => agent(c, false).complete(messages, [])],
    ["agent untooled stream", (c) => agent(c, false).stream(messages, [], () => {})],
  ];

  describe.each(["flex", "priority", "scale"])("with the tier set to %s", (tier) => {
    it.each(callSites)("%s sends it", async (_label, run) => {
      process.env.OPENROUTER_SERVICE_TIER = tier;
      const create = fakeCreate();
      await run(create);
      expect(create).toHaveBeenCalledTimes(1);
      expect(create.mock.calls[0][0].service_tier).toBe(tier);
    });
  });

  it.each(callSites)(
    "%s omits the key entirely when no tier is configured",
    async (_label, run) => {
      delete process.env.OPENROUTER_SERVICE_TIER;
      const create = fakeCreate();
      await run(create);
      expect(create.mock.calls[0][0]).not.toHaveProperty("service_tier");
    }
  );
});

describe("OpenRouterLLM handleStream reasoning flush", () => {
  function fakeResponse(written) {
    const handlers = {};
    return {
      writableEnded: false,
      destroyed: false,
      write: (data) => written.push(data),
      on: (event, fn) => {
        handlers[event] = fn;
      },
      removeListener: jest.fn(),
      emitClose: () => handlers.close?.(),
    };
  }

  function fakeStream(chunks) {
    return {
      endMeasurement: jest.fn(),
      async *[Symbol.asyncIterator]() {
        yield* chunks;
      },
    };
  }

  function hangingStream(chunks) {
    return {
      endMeasurement: jest.fn(),
      async *[Symbol.asyncIterator]() {
        yield* chunks;
        await new Promise(() => {}); // stream stays open, no more chunks
      },
    };
  }

  function throwingStream(chunks, error) {
    return {
      endMeasurement: jest.fn(),
      async *[Symbol.asyncIterator]() {
        yield* chunks;
        throw error;
      },
    };
  }

  async function waitFor(condition) {
    for (let i = 0; i < 100 && !condition(); i++)
      await new Promise((resolve) => setImmediate(resolve));
    if (!condition()) throw new Error("waitFor: condition never became true");
  }

  const chunk = (delta, finish_reason = null) => ({
    choices: [{ delta, finish_reason }],
  });

  async function runStream(stream, { timeoutMs = null } = {}) {
    if (timeoutMs !== null)
      process.env.OPENROUTER_TIMEOUT_MS = String(timeoutMs);
    const written = [];
    const provider = new OpenRouterLLM(null, "openai/gpt-5");
    const fullText = await provider.handleStream(
      fakeResponse(written),
      stream,
      { uuid: "test-uuid", sources: [] }
    );
    const frames = written.map((frame) =>
      JSON.parse(String(frame).replace(/^data: /, ""))
    );
    return { fullText, frames };
  }

  it("wraps reasoning in a think block before the answer", async () => {
    const { fullText } = await runStream(
      fakeStream([
        chunk({ reasoning: "Plan" }),
        chunk({ content: "Answer" }),
        chunk({}, "stop"),
      ])
    );
    expect(fullText).toBe("<think>Plan</think>Answer");
  });

  it("keeps reasoning in the reply when the stream ends mid-thought", async () => {
    const { fullText, frames } = await runStream(
      fakeStream([
        chunk({ reasoning: "Thinking hard" }),
        chunk({ reasoning: " about it" }),
        chunk({}, "length"),
      ])
    );
    expect(fullText).toBe("<think>Thinking hard about it</think>");
    expect(frames.at(-1).close).toBe(true);
  });

  it("resolves when the stream ends without a finish_reason chunk", async () => {
    const { fullText } = await runStream(
      fakeStream([chunk({ content: "Hello" }), chunk({ content: " world" })])
    );
    expect(fullText).toBe("Hello world");
  });

  it("resolves with reasoning when a finish_reason-less stream ends mid-thought", async () => {
    const { fullText } = await runStream(
      fakeStream([chunk({ reasoning: "Still thinking" })])
    );
    expect(fullText).toBe("<think>Still thinking</think>");
  });

  it("keeps reasoning in the reply when the stream goes stale mid-thought", async () => {
    // Some OpenRouter models never send a finish_reason, so a stale stream
    // is finalized by the timeout check - buffered reasoning must survive
    // that path too.
    const { fullText, frames } = await runStream(
      hangingStream([chunk({ reasoning: "Stale thought" })]),
      { timeoutMs: 500 }
    );
    expect(fullText).toBe("<think>Stale thought</think>");
    expect(frames.at(-1).close).toBe(true);
  });

  it("keeps reasoning in the reply when the stream errors mid-thought", async () => {
    const { fullText, frames } = await runStream(
      throwingStream(
        [chunk({ reasoning: "Interrupted thought" })],
        new Error("upstream exploded")
      )
    );
    expect(fullText).toBe("<think>Interrupted thought</think>");
    expect(frames.at(-2).textResponse).toBe("</think>");
    expect(frames.at(-1).type).toBe("abort");
  });

  it("keeps reasoning in the reply when the client aborts mid-thought", async () => {
    process.env.OPENROUTER_TIMEOUT_MS = "500";
    const written = [];
    const response = fakeResponse(written);
    const provider = new OpenRouterLLM(null, "openai/gpt-5");
    const promise = provider.handleStream(
      response,
      hangingStream([chunk({ reasoning: "Half a thought" })]),
      { uuid: "test-uuid", sources: [] }
    );
    await waitFor(() => written.length > 0);
    response.emitClose();
    await expect(promise).resolves.toBe("<think>Half a thought</think>");
  });
});
