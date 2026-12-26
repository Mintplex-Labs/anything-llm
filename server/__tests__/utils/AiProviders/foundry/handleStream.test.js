/* eslint-env jest */
const { FoundryLLM } = require("../../../../utils/AiProviders/foundry");

const ORIGINAL_ENV = process.env;

beforeEach(() => {
  process.env = {
    ...ORIGINAL_ENV,
    FOUNDRY_BASE_PATH: "http://localhost:8080",
    FOUNDRY_MODEL_PREF: "test-model",
  };
  // Skip the context window lookup, there is no Foundry server in tests.
  jest.spyOn(FoundryLLM.contextWindows, "ensure").mockImplementation(() => {});
});

afterEach(() => {
  process.env = ORIGINAL_ENV;
  jest.restoreAllMocks();
});

describe("FoundryLLM.handleStream", () => {
  function mockResponse() {
    const chunks = [];
    return {
      chunks,
      on: jest.fn(),
      removeListener: jest.fn(),
      write: (data) => chunks.push(JSON.parse(data.replace(/^data: /, ""))),
    };
  }

  function mockStream(chunks, { hang = false } = {}) {
    async function* generate() {
      for (const chunk of chunks) yield chunk;
      // Foundry may never send a finish_reason nor close the stream.
      if (hang) await new Promise(() => {});
    }
    const stream = generate();
    stream.endMeasurement = jest.fn();
    return stream;
  }

  const reasoning = (text) => ({
    choices: [{ delta: { reasoning: text }, finish_reason: null }],
  });
  const content = (text) => ({
    choices: [{ delta: { content: text }, finish_reason: null }],
  });
  const finish = (reason) => ({
    choices: [{ delta: {}, finish_reason: reason }],
  });

  it("returns the reasoning followed by the answer", async () => {
    const llm = new FoundryLLM(null, "test-model");
    const response = mockResponse();
    const stream = mockStream([
      reasoning("Let me "),
      reasoning("think."),
      content("Hello"),
      finish("stop"),
    ]);

    const text = await llm.handleStream(response, stream, {});
    expect(text).toBe("<think>Let me think.</think>Hello");
  });

  it("keeps the reasoning when the stream ends before any answer token", async () => {
    const llm = new FoundryLLM(null, "test-model");
    const response = mockResponse();
    const stream = mockStream([
      reasoning("Let me "),
      reasoning("think."),
      finish("length"),
    ]);

    const text = await llm.handleStream(response, stream, {});
    expect(text).toBe("<think>Let me think.</think>");

    const streamed = response.chunks.map((c) => c.textResponse ?? "").join("");
    expect(streamed).toBe("<think>Let me think.</think>");
    expect(response.chunks.at(-1).close).toBe(true);
  });

  it("keeps the reasoning when the stale stream timeout closes it", async () => {
    const llm = new FoundryLLM(null, "test-model");
    const response = mockResponse();
    const stream = mockStream([reasoning("Let me "), reasoning("think.")], {
      hang: true,
    });

    const text = await llm.handleStream(response, stream, {});
    expect(text).toBe("<think>Let me think.</think>");

    const streamed = response.chunks.map((c) => c.textResponse ?? "").join("");
    expect(streamed).toBe("<think>Let me think.</think>");
    expect(response.chunks.at(-1).close).toBe(true);
  });
});
