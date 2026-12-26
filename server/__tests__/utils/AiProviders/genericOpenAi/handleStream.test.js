/* eslint-env jest */
const {
  GenericOpenAiLLM,
} = require("../../../../utils/AiProviders/genericOpenAi");

const ORIGINAL_ENV = process.env;

beforeEach(() => {
  process.env = {
    ...ORIGINAL_ENV,
    GENERIC_OPEN_AI_BASE_PATH: "http://localhost:8080/v1",
    GENERIC_OPEN_AI_MODEL_PREF: "test-model",
  };
});

afterEach(() => {
  process.env = ORIGINAL_ENV;
});

describe("GenericOpenAiLLM.handleStream", () => {
  function mockResponse() {
    const chunks = [];
    return {
      chunks,
      on: jest.fn(),
      removeListener: jest.fn(),
      write: (data) => chunks.push(JSON.parse(data.replace(/^data: /, ""))),
    };
  }

  function mockStream(chunks) {
    async function* generate() {
      for (const chunk of chunks) yield chunk;
    }
    const stream = generate();
    stream.endMeasurement = jest.fn();
    return stream;
  }

  const reasoning = (text) => ({
    choices: [{ delta: { reasoning_content: text }, finish_reason: null }],
  });
  const content = (text) => ({
    choices: [{ delta: { content: text }, finish_reason: null }],
  });
  const finish = (reason) => ({
    choices: [{ delta: {}, finish_reason: reason }],
  });

  it("returns the reasoning followed by the answer", async () => {
    const llm = new GenericOpenAiLLM();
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
    const llm = new GenericOpenAiLLM();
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
});
