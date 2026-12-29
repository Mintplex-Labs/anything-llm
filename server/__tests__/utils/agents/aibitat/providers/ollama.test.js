const OllamaProvider = require("../../../../../utils/agents/aibitat/providers/ollama.js");
const { OllamaAILLM } = require("../../../../../utils/AiProviders/ollama");

describe("OllamaProvider native tool result messages", () => {
  let chat;

  function nativeProvider() {
    const provider = new OllamaProvider({ model: "llama3.2" });
    provider._supportsToolCalling = true;
    provider.providerLog = () => {};
    provider._client = { chat };
    return provider;
  }

  beforeEach(() => {
    chat = jest.fn(async () => ({
      message: { content: "done" },
      prompt_eval_count: 1,
      eval_count: 1,
    }));
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest
      .spyOn(OllamaAILLM.contextWindows, "ensure")
      .mockResolvedValue(undefined);
  });

  afterEach(() => jest.restoreAllMocks());

  test("includes tool_name on the tool result when the function has a name", async () => {
    const provider = nativeProvider();
    await provider.complete(
      [
        { role: "user", content: "what is the weather in Toronto?" },
        {
          role: "function",
          name: "get_weather",
          content: "11 degrees celsius",
          originalFunctionCall: {
            name: "get_weather",
            arguments: { city: "Toronto" },
          },
        },
      ],
      []
    );

    const toolMessage = chat.mock.calls[0][0].messages.find(
      (message) => message.role === "tool"
    );
    expect(toolMessage).toEqual({
      role: "tool",
      tool_name: "get_weather",
      content: "11 degrees celsius",
    });
  });

  test("omits tool_name when the function message has no name", async () => {
    const provider = nativeProvider();
    await provider.complete(
      [
        { role: "user", content: "run the tool" },
        { role: "function", content: "ok" },
      ],
      []
    );

    const toolMessage = chat.mock.calls[0][0].messages.find(
      (message) => message.role === "tool"
    );
    expect(toolMessage).toEqual({
      role: "tool",
      content: "ok",
    });
    expect(toolMessage).not.toHaveProperty("tool_name");
  });
});
