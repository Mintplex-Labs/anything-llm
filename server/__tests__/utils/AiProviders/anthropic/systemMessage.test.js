const mockStream = jest.fn();

jest.mock("@anthropic-ai/sdk", () =>
  jest.fn().mockImplementation(() => ({
    models: { retrieve: jest.fn().mockResolvedValue({ max_tokens: 1024 }) },
    messages: { stream: mockStream },
  }))
);

const { AnthropicLLM } = require("../../../../utils/AiProviders/anthropic");

const ORIGINAL_ENV = process.env;

function finalMessage(text = "ok") {
  return {
    finalMessage: () =>
      Promise.resolve({
        content: [{ type: "text", text }],
        usage: { input_tokens: 10, output_tokens: 2 },
      }),
  };
}

beforeEach(() => {
  process.env = {
    ...ORIGINAL_ENV,
    ANTHROPIC_API_KEY: "test-key",
    ANTHROPIC_MODEL_PREF: "claude-sonnet-4-6",
  };
  mockStream.mockReset();
  mockStream.mockImplementation(() => finalMessage());
});

afterEach(() => {
  process.env = ORIGINAL_ENV;
});

describe("AnthropicLLM system message handling", () => {
  it("sends a user-only message list as messages, not as the system prompt", async () => {
    const llm = new AnthropicLLM();
    const { textResponse } = await llm.getChatCompletion([
      { role: "user", content: "Summarize this section." },
    ]);

    expect(textResponse).toBe("ok");
    const request = mockStream.mock.calls[0][0];
    expect(request.messages).toEqual([
      { role: "user", content: "Summarize this section." },
    ]);
    expect(request.system).toBeUndefined();
  });

  it("still splits off a leading system message", async () => {
    const llm = new AnthropicLLM();
    const messages = llm.constructPrompt({
      systemPrompt: "Be brief.",
      chatHistory: [
        { role: "user", content: "hi" },
        { role: "assistant", content: "hello" },
      ],
      userPrompt: "What is 2+2?",
    });
    await llm.getChatCompletion(messages);

    const request = mockStream.mock.calls[0][0];
    expect(request.system).toBe("Be brief.");
    expect(request.messages).toEqual([
      { role: "user", content: "hi" },
      { role: "assistant", content: "hello" },
      { role: "user", content: "What is 2+2?" },
    ]);
  });

  it("keeps prompt caching on the system prompt", async () => {
    process.env.ANTHROPIC_CACHE_CONTROL = "5m";
    const llm = new AnthropicLLM();
    await llm.getChatCompletion(
      llm.constructPrompt({ systemPrompt: "Be brief.", userPrompt: "Hi" })
    );

    const request = mockStream.mock.calls[0][0];
    expect(request.system).toEqual([
      {
        type: "text",
        text: "Be brief.",
        cache_control: { type: "ephemeral", ttl: "5m" },
      },
    ]);
    expect(request.messages).toEqual([{ role: "user", content: "Hi" }]);
  });

  it("streams a user-only message list as messages, not as the system prompt", async () => {
    mockStream.mockImplementation(() => ({ on: jest.fn() }));
    const llm = new AnthropicLLM();
    await llm.streamGetChatCompletion([
      { role: "user", content: "Summarize this section." },
    ]);

    const request = mockStream.mock.calls[0][0];
    expect(request.messages).toEqual([
      { role: "user", content: "Summarize this section." },
    ]);
    expect(request.system).toBeUndefined();
  });
});
