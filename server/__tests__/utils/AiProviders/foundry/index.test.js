const { FoundryLLM } = require("../../../../utils/AiProviders/foundry");

const ORIGINAL_ENV = process.env;

beforeEach(() => {
  process.env = {
    ...ORIGINAL_ENV,
    FOUNDRY_BASE_PATH: "http://localhost:5272/v1",
    FOUNDRY_MODEL_PREF: "test-model",
  };
});

afterEach(() => {
  process.env = ORIGINAL_ENV;
});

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

async function runStream(stream) {
  const written = [];
  const provider = new FoundryLLM();
  const fullText = await provider.handleStream(fakeResponse(written), stream, {
    uuid: "test-uuid",
    sources: [],
  });
  const frames = written.map((frame) =>
    JSON.parse(String(frame).replace(/^data: /, ""))
  );
  return { fullText, frames };
}

describe("FoundryLLM handleStream reasoning flush", () => {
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
    const { fullText, frames } = await runStream(
      fakeStream([chunk({ content: "Hello" }), chunk({ content: " world" })])
    );
    expect(fullText).toBe("Hello world");
    expect(frames.at(-1).close).toBe(true);
  });

  it("resolves with reasoning when a finish_reason-less stream ends mid-thought", async () => {
    const { fullText } = await runStream(
      fakeStream([chunk({ reasoning: "Still thinking" })])
    );
    expect(fullText).toBe("<think>Still thinking</think>");
  });

  it("keeps reasoning in the reply when the stream goes stale mid-thought", async () => {
    // Foundry streams never self-close, so a stale stream is finalized by
    // the timeout check - buffered reasoning must survive that path too.
    const { fullText, frames } = await runStream(
      hangingStream([chunk({ reasoning: "Stale thought" })])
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
    const written = [];
    const response = fakeResponse(written);
    const provider = new FoundryLLM();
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
