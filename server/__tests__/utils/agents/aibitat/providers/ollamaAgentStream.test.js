const OllamaProvider = require("../../../../../utils/agents/aibitat/providers/ollama.js");
const LlmmanProvider = require("../../../../../utils/agents/aibitat/providers/llmman.js");
const { OllamaAILLM } = require("../../../../../utils/AiProviders/ollama");
const { LlmmanLLM } = require("../../../../../utils/AiProviders/llmman");

async function* chunks(list) {
  for (const chunk of list) yield chunk;
}

function setup(ProviderClass, LLMClass, streamChunks) {
  jest.spyOn(LLMClass.contextWindows, "ensure").mockResolvedValue();
  jest.spyOn(LLMClass, "promptWindowLimit").mockReturnValue(4096);
  jest.spyOn(LLMClass, "maxContextWindow").mockReturnValue(4096);
  const provider = new ProviderClass({ model: "test-model" });
  provider.verbose = false;
  provider._supportsToolCalling = false;
  provider._client = { chat: jest.fn(async () => chunks(streamChunks)) };
  const events = [];
  const eventHandler = (_, event) => events.push(event);
  return { provider, events, eventHandler };
}

const messages = [{ role: "user", content: "hello" }];

describe.each([
  ["OllamaProvider", OllamaProvider, OllamaAILLM],
  ["LlmmanProvider", LlmmanProvider, LlmmanLLM],
])("%s.stream (UnTooled fallback) reasoning", (_, ProviderClass, LLMClass) => {
  afterEach(() => jest.restoreAllMocks());

  test("closes the <think> block when the stream ends while still thinking", async () => {
    const { provider, events, eventHandler } = setup(ProviderClass, LLMClass, [
      { message: { role: "assistant", content: "", thinking: "Let me " } },
      { message: { role: "assistant", content: "", thinking: "think" } },
      { message: { role: "assistant", content: "" }, done: true },
    ]);

    const result = await provider.stream(messages, [], eventHandler);
    expect(result.textResponse).toBe("<think>Let me think</think>");
    const streamed = events
      .filter((e) => e.type === "textResponseChunk")
      .map((e) => e.content)
      .join("");
    expect(streamed).toBe("<think>Let me think</think>");
  });

  test("keeps reasoning followed by an answer unchanged", async () => {
    const { provider, eventHandler } = setup(ProviderClass, LLMClass, [
      { message: { role: "assistant", content: "", thinking: "hmm" } },
      { message: { role: "assistant", content: "Hi!" } },
      { message: { role: "assistant", content: "" }, done: true },
    ]);

    const result = await provider.stream(messages, [], eventHandler);
    expect(result.textResponse).toBe("<think>hmm</think>Hi!");
  });
});
