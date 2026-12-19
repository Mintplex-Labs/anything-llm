jest.mock("../../../../models/telemetry", () => ({ Telemetry: {} }));
jest.mock("../../../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn() },
}));
jest.mock("../../../../utils/vectorStore/resetAllVectorStores", () => ({
  resetAllVectorStores: jest.fn(),
}));

const { EventEmitter } = require("node:events");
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

describe("OpenRouterLLM.handleStream", () => {
  function mockResponse() {
    const res = new EventEmitter();
    res.chunks = [];
    res.write = jest.fn((frame) => {
      res.chunks.push(JSON.parse(frame.replace(/^data:\s*/, "")));
    });
    return res;
  }

  function makeStream(generator) {
    const stream = generator();
    stream.endMeasurement = jest.fn();
    return stream;
  }

  afterEach(() => {
    jest.useRealTimers();
  });

  it("ignores usage: null, records trailing usage, and emits a single close frame", async () => {
    const llm = new OpenRouterLLM(null, "openai/gpt-5");
    const response = mockResponse();
    const stream = makeStream(async function* () {
      yield {
        choices: [{ delta: { content: "hello" }, finish_reason: null }],
        usage: null,
      };
      yield {
        choices: [{ delta: {}, finish_reason: "stop" }],
        usage: null,
      };
      yield {
        choices: [{ delta: {}, finish_reason: "stop" }],
        usage: { prompt_tokens: 12, completion_tokens: 3, total_tokens: 15 },
      };
    });

    const text = await llm.handleStream(response, stream, { uuid: "u1" });
    expect(text).toBe("hello");
    expect(response.chunks.some((c) => c.type === "abort")).toBe(false);
    expect(response.chunks.filter((c) => c.close)).toHaveLength(1);
    expect(stream.endMeasurement).toHaveBeenCalledTimes(1);
    expect(stream.endMeasurement).toHaveBeenCalledWith({
      prompt_tokens: 12,
      completion_tokens: 3,
      total_tokens: 15,
    });
  });

  it("clears timeoutCheck interval when client aborts before the first chunk", async () => {
    jest.useFakeTimers();
    const llm = new OpenRouterLLM(null, "openai/gpt-5");
    const response = mockResponse();
    let releaseStream;
    const stream = makeStream(async function* () {
      await new Promise((resolve) => {
        releaseStream = resolve;
      });
    });

    const pending = llm.handleStream(response, stream, { uuid: "u2" });
    expect(jest.getTimerCount()).toBe(1);

    response.emit("close");
    const text = await pending;
    expect(text).toBe("");
    expect(jest.getTimerCount()).toBe(0);
    expect(stream.endMeasurement).toHaveBeenCalledTimes(1);

    releaseStream();
  });

  it("treats SDK abort errors as clean cancellations without emitting an error chunk", async () => {
    jest.useFakeTimers();
    const llm = new OpenRouterLLM(null, "openai/gpt-5");
    const response = mockResponse();
    class APIUserAbortError extends Error {}
    const stream = makeStream(async function* () {
      yield { choices: [{ delta: { content: "partial" } }] };
      throw new APIUserAbortError("Request was aborted.");
    });

    const text = await llm.handleStream(response, stream, { uuid: "u3" });
    expect(text).toBe("partial");
    expect(response.chunks.some((c) => c.type === "abort")).toBe(false);
    expect(jest.getTimerCount()).toBe(0);
    expect(stream.endMeasurement).toHaveBeenCalledTimes(1);

    response.emit("close");
    expect(stream.endMeasurement).toHaveBeenCalledTimes(1);
  });

  it("does not emit an error chunk or double-finalize when client close triggers an abort error", async () => {
    jest.useFakeTimers();
    const llm = new OpenRouterLLM(null, "openai/gpt-5");
    const response = mockResponse();
    class APIUserAbortError extends Error {}
    let rejectChunk;
    let markReady;
    const ready = new Promise((resolve) => {
      markReady = resolve;
    });
    const stream = makeStream(async function* () {
      yield { choices: [{ delta: { content: "part" } }] };
      await new Promise((_, reject) => {
        rejectChunk = reject;
        markReady();
      });
    });

    const pending = llm.handleStream(response, stream, { uuid: "u4" });
    await ready;

    response.emit("close");
    rejectChunk(new APIUserAbortError("Request was aborted."));

    const text = await pending;
    await Promise.resolve();

    expect(text).toBe("part");
    expect(response.chunks.some((c) => c.type === "abort")).toBe(false);
    expect(jest.getTimerCount()).toBe(0);
    expect(stream.endMeasurement).toHaveBeenCalledTimes(1);
  });

  it("settles once on stale timeout and ignores subsequent chunks or close events", async () => {
    jest.useFakeTimers();
    const llm = new OpenRouterLLM(null, "openai/gpt-5");
    const response = mockResponse();
    let releaseLateChunk;
    let markReady;
    const ready = new Promise((resolve) => {
      markReady = resolve;
    });
    const stream = makeStream(async function* () {
      yield { choices: [{ delta: { content: "first" } }] };
      await new Promise((resolve) => {
        releaseLateChunk = resolve;
        markReady();
      });
      yield { choices: [{ delta: { content: "late" }, finish_reason: "stop" }] };
    });

    const pending = llm.handleStream(response, stream, { uuid: "u5" });
    await ready;

    jest.advanceTimersByTime(3500);
    const text = await pending;

    releaseLateChunk();
    await Promise.resolve();
    response.emit("close");

    expect(text).toBe("first");
    expect(response.chunks.filter((c) => c.close)).toHaveLength(1);
    expect(response.chunks.some((c) => c.textResponse === "late")).toBe(false);
    expect(jest.getTimerCount()).toBe(0);
    expect(stream.endMeasurement).toHaveBeenCalledTimes(1);
  });
});
