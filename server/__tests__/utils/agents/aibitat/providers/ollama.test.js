const OllamaProvider = require("../../../../../utils/agents/aibitat/providers/ollama");
const LlmmanProvider = require("../../../../../utils/agents/aibitat/providers/llmman");
const { OllamaAILLM } = require("../../../../../utils/AiProviders/ollama");
const { LlmmanLLM } = require("../../../../../utils/AiProviders/llmman");

/** An Ollama chat stream of these messages, closed by the empty `done` chunk Ollama always sends. */
function streamOf(messages) {
  return {
    async *[Symbol.asyncIterator]() {
      for (const message of messages)
        yield { message: { role: "assistant", ...message }, done: false };
      yield { message: { role: "assistant", content: "" }, done: true };
    },
  };
}

const MESSAGES = [{ role: "user", content: "hello" }];
const FUNCTIONS = [
  {
    name: "lookup",
    description: "Looks something up.",
    parameters: { type: "object", properties: {} },
  },
];

describe.each([
  ["ollama", OllamaProvider, OllamaAILLM],
  ["llmman", LlmmanProvider, LlmmanLLM],
])("%s prompt-based agent stream", (_, AgentProvider, LLM) => {
  /** A provider without native tool calling whose client streams these messages. */
  function provider(messages) {
    const agent = new AgentProvider({ model: "m" });
    agent._supportsToolCalling = false;
    agent.providerLog = () => {};
    agent._client = { chat: jest.fn(async () => streamOf(messages)) };
    return agent;
  }

  /** Runs the stream and returns its result with the content of every event of each type. */
  async function run(agent, functions) {
    const events = {};
    const result = await agent.stream(MESSAGES, functions, (_event, data) => {
      (events[data.type] ??= []).push(data.content);
    });
    return { result, events };
  }

  beforeEach(() => {
    jest.spyOn(LLM.contextWindows, "ensure").mockResolvedValue();
    jest.spyOn(LLM, "promptWindowLimit").mockReturnValue(4096);
    jest.spyOn(LLM, "maxContextWindow").mockReturnValue(4096);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("does not repeat the last token when the stream closes", async () => {
    const agent = provider([
      { content: "Hello" },
      { content: " world" },
      { content: "." },
    ]);
    const { result, events } = await run(agent, []);
    expect(result.textResponse).toBe("Hello world.");
    expect(events.textResponseChunk).toEqual(["Hello", " world", "."]);
  });

  it("does not repeat a token on an empty chunk mid-stream", async () => {
    const agent = provider([
      { content: "", thinking: "hmm" },
      { content: "" },
      { content: "Hi" },
      { content: "" },
      { content: "!" },
    ]);
    const { result, events } = await run(agent, []);
    expect(result.textResponse).toBe("<think>hmm</think>Hi!");
    expect(events.textResponseChunk).toEqual(["<think>hmm", "</think>Hi", "!"]);
  });

  it("does not repeat the last token in the tool selection status", async () => {
    const agent = provider([{ content: "Hello" }, { content: " world" }]);
    const { result, events } = await run(agent, FUNCTIONS);
    expect(result.textResponse).toBe("Hello world");
    expect(events.statusResponse).toEqual([
      "Agent is thinking...",
      "Hello",
      " world",
      "Done thinking.",
    ]);
  });
});
