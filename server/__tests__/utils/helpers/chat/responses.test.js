// `utils/http` reaches the auth stack (and prisma) on require; the stream
// handler only needs safeJsonParse from it.
jest.mock("../../../../utils/http", () => ({
  safeJsonParse: (jsonString, fallback = null) => {
    try {
      return JSON.parse(jsonString);
    } catch {
      return fallback;
    }
  },
}));

const {
  handleDefaultStreamResponseV2,
} = require("../../../../utils/helpers/chat/responses");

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

function parseFrames(written) {
  return written.map((frame) =>
    JSON.parse(String(frame).replace(/^data: /, ""))
  );
}

const chunk = (delta, finish_reason = null) => ({
  choices: [{ delta, finish_reason }],
});

async function runStream(chunks) {
  const written = [];
  const fullText = await handleDefaultStreamResponseV2(
    fakeResponse(written),
    fakeStream(chunks),
    { uuid: "test-uuid", sources: [] }
  );
  const frames = written.map((frame) =>
    JSON.parse(String(frame).replace(/^data: /, ""))
  );
  return { fullText, frames };
}

describe("handleDefaultStreamResponseV2", () => {
  it("wraps reasoning in a think block before the answer", async () => {
    const { fullText } = await runStream([
      chunk({ reasoning_content: "Plan" }),
      chunk({ content: "Answer" }),
      chunk({}, "stop"),
    ]);
    expect(fullText).toBe("<think>Plan</think>Answer");
  });

  it("keeps reasoning in the reply when the stream ends mid-thought", async () => {
    // A reasoning model that hits the token limit while thinking sends only
    // reasoning deltas and then finish_reason "length" - no answer token ever
    // arrives to close the think block. The reasoning was already streamed to
    // the client, so the resolved (and saved) reply must contain it too.
    const { fullText, frames } = await runStream([
      chunk({ reasoning_content: "Thinking hard" }),
      chunk({ reasoning_content: " about it" }),
      chunk({}, "length"),
    ]);
    expect(fullText).toBe("<think>Thinking hard about it</think>");
    expect(frames.at(-1).close).toBe(true);
  });

  it("resolves when the stream ends without a finish_reason chunk", async () => {
    // Some OpenAI-compatible servers simply close the stream after the last
    // content chunk. The handler must resolve with the accumulated text
    // instead of leaving the chat request hanging.
    const { fullText, frames } = await runStream([
      chunk({ content: "Hello" }),
      chunk({ content: " world" }),
    ]);
    expect(fullText).toBe("Hello world");
    expect(frames.at(-1).close).toBe(true);
  });

  it("resolves with reasoning when a finish_reason-less stream ends mid-thought", async () => {
    const { fullText } = await runStream([
      chunk({ reasoning_content: "Still thinking" }),
    ]);
    expect(fullText).toBe("<think>Still thinking</think>");
  });

  it("keeps reasoning in the reply when the client aborts mid-thought", async () => {
    const written = [];
    const response = fakeResponse(written);
    const promise = handleDefaultStreamResponseV2(
      response,
      hangingStream([chunk({ reasoning_content: "Half a thought" })]),
      { uuid: "test-uuid", sources: [] }
    );
    await waitFor(() => written.length > 0);
    response.emitClose();
    await expect(promise).resolves.toBe("<think>Half a thought</think>");
    const frames = parseFrames(written);
    expect(frames.at(-1).textResponse).toBe("</think>");
  });

  it("keeps reasoning in the reply when the stream errors mid-thought", async () => {
    const written = [];
    const fullText = await handleDefaultStreamResponseV2(
      fakeResponse(written),
      throwingStream(
        [chunk({ reasoning_content: "Interrupted thought" })],
        new Error("upstream exploded")
      ),
      { uuid: "test-uuid", sources: [] }
    );
    expect(fullText).toBe("<think>Interrupted thought</think>");
    const frames = parseFrames(written);
    // The think block closes before the abort frame reaches the client.
    expect(frames.at(-2).textResponse).toBe("</think>");
    expect(frames.at(-1).type).toBe("abort");
  });

  it("keeps reasoning in the reply when the upstream request is aborted mid-thought", async () => {
    const abortError = new Error("aborted");
    abortError.name = "AbortError";
    const written = [];
    const fullText = await handleDefaultStreamResponseV2(
      fakeResponse(written),
      throwingStream(
        [chunk({ reasoning_content: "Cut off thought" })],
        abortError
      ),
      { uuid: "test-uuid", sources: [] }
    );
    expect(fullText).toBe("<think>Cut off thought</think>");
  });
});
