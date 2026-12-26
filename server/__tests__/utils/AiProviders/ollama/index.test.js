/* eslint-env jest */
const { OllamaAILLM } = require("../../../../utils/AiProviders/ollama");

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

const thinking = (text) => ({
  message: { role: "assistant", content: "", thinking: text },
  done: false,
});
const content = (text) => ({
  message: { role: "assistant", content: text },
  done: false,
});
const done = (reason) => ({
  message: { role: "assistant", content: "" },
  done: true,
  done_reason: reason,
  prompt_eval_count: 1,
  eval_count: 1,
  eval_duration: 1e9,
});

describe("OllamaAILLM.handleStream", () => {
  const ORIGINAL_ENV = process.env;
  beforeEach(() => {
    process.env = {
      ...ORIGINAL_ENV,
      OLLAMA_BASE_PATH: "http://127.0.0.1:11434",
    };
    // Skip the context window lookup, there is no Ollama server in tests.
    jest
      .spyOn(OllamaAILLM.contextWindows, "ensure")
      .mockImplementation(() => {});
  });
  afterEach(() => {
    process.env = ORIGINAL_ENV;
    jest.restoreAllMocks();
  });

  it("returns the thinking followed by the answer", async () => {
    const llm = new OllamaAILLM(null, "qwen3");
    const response = mockResponse();
    const stream = mockStream([
      thinking("Let me "),
      thinking("think."),
      content("Hello"),
      done("stop"),
    ]);

    const text = await llm.handleStream(response, stream, {});
    expect(text).toBe("<think>Let me think.</think>Hello");
  });

  it("keeps the thinking when the stream ends before any answer token", async () => {
    const llm = new OllamaAILLM(null, "qwen3");
    const response = mockResponse();
    const stream = mockStream([
      thinking("Let me "),
      thinking("think."),
      done("length"),
    ]);

    const text = await llm.handleStream(response, stream, {});
    expect(text).toBe("<think>Let me think.</think>");

    const streamed = response.chunks.map((c) => c.textResponse ?? "").join("");
    expect(streamed).toBe("<think>Let me think.</think>");
    expect(response.chunks.at(-1).close).toBe(true);
  });
});
