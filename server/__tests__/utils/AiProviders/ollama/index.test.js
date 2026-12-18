const { OllamaAILLM } = require("../../../../utils/AiProviders/ollama");

const ORIGINAL_ENV = process.env;

beforeEach(() => {
  process.env = {
    ...ORIGINAL_ENV,
    OLLAMA_BASE_PATH: "http://localhost:11434",
    OLLAMA_MODEL_PREF: "test-model",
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

const thinkingChunk = (thinking) => ({
  message: { content: "", thinking },
});
const contentChunk = (content) => ({ message: { content } });
const doneChunk = {
  done: true,
  prompt_eval_count: 3,
  eval_count: 5,
  eval_duration: 1_000_000_000,
  message: { content: "" },
};

async function runStream(stream) {
  const written = [];
  const provider = new OllamaAILLM();
  const fullText = await provider.handleStream(fakeResponse(written), stream, {
    uuid: "test-uuid",
    sources: [],
  });
  const frames = written.map((frame) =>
    JSON.parse(String(frame).replace(/^data: /, ""))
  );
  return { fullText, frames };
}

describe("OllamaAILLM handleStream reasoning flush", () => {
  it("wraps reasoning in a think block before the answer", async () => {
    const { fullText } = await runStream(
      fakeStream([thinkingChunk("Plan"), contentChunk("Answer"), doneChunk])
    );
    expect(fullText).toBe("<think>Plan</think>Answer");
  });

  it("keeps reasoning in the reply when the stream ends mid-thought", async () => {
    // A reasoning model that hits the token limit while thinking sends only
    // thinking chunks and then done - no content chunk ever arrives to close
    // the think block. The reasoning was already streamed to the client, so
    // the resolved (and saved) reply must contain it too.
    const { fullText, frames } = await runStream(
      fakeStream([
        thinkingChunk("Thinking hard"),
        thinkingChunk(" about it"),
        doneChunk,
      ])
    );
    expect(fullText).toBe("<think>Thinking hard about it</think>");
    expect(frames.at(-1).close).toBe(true);
  });

  it("resolves when the stream ends without a done chunk", async () => {
    const { fullText, frames } = await runStream(
      fakeStream([contentChunk("Hello"), contentChunk(" world")])
    );
    expect(fullText).toBe("Hello world");
    expect(frames.at(-1).close).toBe(true);
  });

  it("resolves with reasoning when a done-less stream ends mid-thought", async () => {
    const { fullText } = await runStream(
      fakeStream([thinkingChunk("Still thinking")])
    );
    expect(fullText).toBe("<think>Still thinking</think>");
  });

  it("keeps reasoning in the reply when the stream errors mid-thought", async () => {
    const { fullText, frames } = await runStream(
      throwingStream(
        [thinkingChunk("Interrupted thought")],
        new Error("upstream exploded")
      )
    );
    expect(fullText).toBe("<think>Interrupted thought</think>");
    expect(frames.at(-2).textResponse).toBe("</think>");
    expect(frames.at(-1).close).toBe(true);
    expect(frames.at(-1).error).toContain("could not stream chat");
  });

  it("keeps reasoning in the reply when the client aborts mid-thought", async () => {
    const written = [];
    const response = fakeResponse(written);
    const provider = new OllamaAILLM();
    const promise = provider.handleStream(
      response,
      hangingStream([thinkingChunk("Half a thought")]),
      { uuid: "test-uuid", sources: [] }
    );
    await waitFor(() => written.length > 0);
    response.emitClose();
    await expect(promise).resolves.toBe("<think>Half a thought</think>");
  });
});
