const { AnthropicLLM } = require("../../../../utils/AiProviders/anthropic");
const {
  anthropicThinkingParams,
} = require("../../../../utils/AiProviders/anthropic/thinking");
const {
  anthropicTooledStream,
} = require("../../../../utils/agents/aibitat/providers/helpers/anthropicTooled.js");
const {
  LLMPerformanceMonitor,
} = require("../../../../utils/helpers/chat/LLMPerformanceMonitor");

const ORIGINAL_ENV = process.env;
const SUMMARIZED = { thinking: { type: "adaptive", display: "summarized" } };

beforeEach(() => {
  process.env = { ...ORIGINAL_ENV, ANTHROPIC_API_KEY: "test-key" };
  delete process.env.ANTHROPIC_SHOW_THINKING;
  // The constructor looks up the model's max tokens - keep the tests offline.
  jest.spyOn(AnthropicLLM, "fetchModelMaxTokens").mockResolvedValue(1024);
});

afterEach(() => {
  process.env = ORIGINAL_ENV;
  jest.restoreAllMocks();
});

const thinkingDelta = (thinking) => ({
  type: "content_block_delta",
  delta: { type: "thinking_delta", thinking },
});
const textDelta = (text) => ({
  type: "content_block_delta",
  delta: { type: "text_delta", text },
});
const messageStop = { type: "message_stop" };

describe("anthropicThinkingParams", () => {
  it("sends nothing unless ANTHROPIC_SHOW_THINKING is true", () => {
    expect(anthropicThinkingParams("claude-opus-5-6")).toEqual({});
    process.env.ANTHROPIC_SHOW_THINKING = "false";
    expect(anthropicThinkingParams("claude-opus-5-6")).toEqual({});
  });

  it.each([
    "claude-opus-5-6",
    "claude-sonnet-5",
    "claude-haiku-5-5",
    "claude-fable-5-2",
  ])("asks %s for a thinking summary", (model) => {
    process.env.ANTHROPIC_SHOW_THINKING = "true";
    expect(anthropicThinkingParams(model)).toEqual(SUMMARIZED);
  });

  it.each([
    "claude-opus-4-8",
    "claude-sonnet-4-6",
    "claude-haiku-4-5",
    "claude-3-7-sonnet-latest",
    "",
  ])("leaves %j alone, where thinking would otherwise change", (model) => {
    process.env.ANTHROPIC_SHOW_THINKING = "true";
    expect(anthropicThinkingParams(model)).toEqual({});
  });
});

describe("AnthropicLLM streaming request body", () => {
  async function streamBody(model) {
    jest
      .spyOn(LLMPerformanceMonitor, "measureStream")
      .mockImplementation(async ({ func }) => func);
    const llm = new AnthropicLLM(null, model);
    const stream = jest.fn(() => ({}));
    llm.anthropic = { messages: { stream } };
    await llm.streamGetChatCompletion(
      [
        { role: "system", content: "You are helpful." },
        { role: "user", content: "hi" },
      ],
      { reasoningEffort: "high" }
    );
    return stream.mock.calls[0][0];
  }

  it("asks for a thinking summary next to the effort when the setting is on", async () => {
    process.env.ANTHROPIC_SHOW_THINKING = "true";
    const body = await streamBody("claude-opus-5-6");
    expect(body.thinking).toEqual(SUMMARIZED.thinking);
    expect(body.output_config).toEqual({ effort: "high" });
  });

  it("sends no thinking field by default", async () => {
    const body = await streamBody("claude-opus-5-6");
    expect(body).not.toHaveProperty("thinking");
  });
});

describe("AnthropicLLM.handleStream thinking summaries", () => {
  /** The SDK's MessageStream, as an event emitter driven by the test. */
  function fakeStream() {
    const listeners = {};
    return {
      endMeasurement: jest.fn(),
      on: (event, listener) => (listeners[event] = listener),
      emit: (event, payload) => listeners[event]?.(payload),
    };
  }

  async function runChatStream(events) {
    const llm = new AnthropicLLM(null, "claude-opus-5-6");
    const written = [];
    const response = {
      write: (data) =>
        written.push(
          JSON.parse(String(data).replace(/^data: /, "")).textResponse
        ),
      on: jest.fn(),
      removeListener: jest.fn(),
    };
    const stream = fakeStream();
    const done = llm.handleStream(response, stream, { uuid: "uuid" });
    for (const event of events) stream.emit("streamEvent", event);
    const fullText = await done;
    return { fullText, streamed: written.join("") };
  }

  it("wraps the thinking summary in a think block before the answer", async () => {
    const { fullText, streamed } = await runChatStream([
      thinkingDelta("Counting "),
      thinkingDelta("letters."),
      textDelta("Three."),
      messageStop,
    ]);
    expect(fullText).toBe("<think>Counting letters.</think>Three.");
    expect(streamed).toBe(fullText);
  });

  it("closes the think block when the reply ends while thinking", async () => {
    const { fullText } = await runChatStream([
      thinkingDelta("Only thinking"),
      messageStop,
    ]);
    expect(fullText).toBe("<think>Only thinking</think>");
  });

  it("streams plain text without a think block when there is no summary", async () => {
    const { fullText } = await runChatStream([
      thinkingDelta(""),
      textDelta("Hello"),
      messageStop,
    ]);
    expect(fullText).toBe("Hello");
  });
});

describe("AnthropicLLM.constructPrompt", () => {
  it("leaves the think block of earlier answers out of the history", async () => {
    const llm = new AnthropicLLM(null, "claude-opus-5-6");
    const messages = llm.constructPrompt({
      systemPrompt: "You are helpful.",
      chatHistory: [
        { role: "user", content: "How many r's in strawberry?" },
        {
          role: "assistant",
          content: "<think>Counting letters.</think>Three.",
        },
      ],
      userPrompt: "And in raspberry?",
    });
    const assistant = messages.find((message) => message.role === "assistant");
    expect(JSON.stringify(assistant.content)).not.toContain("think");
    expect(JSON.stringify(assistant.content)).toContain("Three.");
  });
});

describe("anthropicTooledStream thinking summaries", () => {
  it("streams the summary in a think block and keeps it on the final text", async () => {
    const create = jest.fn(async () =>
      (async function* () {
        yield thinkingDelta("Checking the file.");
        yield textDelta("Done.");
      })()
    );
    const events = [];
    const result = await anthropicTooledStream(
      { messages: { create } },
      "claude-opus-5-6",
      1024,
      [{ role: "user", content: "hi" }],
      [],
      (_, event) => events.push(event.content)
    );
    expect(events.join("")).toBe("<think>Checking the file.</think>Done.");
    expect(result.textResponse).toBe("<think>Checking the file.</think>Done.");
  });
});
