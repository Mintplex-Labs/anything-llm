const { GenericOpenAiLLM } = require("../../../utils/AiProviders/genericOpenAi");
const { DeepSeekLLM } = require("../../../utils/AiProviders/deepseek");
const { GiteeAILLM } = require("../../../utils/AiProviders/giteeai");
const { OpenRouterLLM } = require("../../../utils/AiProviders/openRouter");
const {
  tooledComplete,
} = require("../../../utils/agents/aibitat/providers/helpers/tooled.js");

const ORIGINAL_ENV = process.env;

beforeEach(() => {
  process.env = {
    ...ORIGINAL_ENV,
    GENERIC_OPEN_AI_BASE_PATH: "http://localhost:8080/v1",
    DEEPSEEK_API_KEY: "test-key",
    GITEE_AI_API_KEY: "test-key",
    OPENROUTER_API_KEY: "test-key",
  };
});

afterEach(() => {
  process.env = ORIGINAL_ENV;
});

// A model that hits its token limit while thinking replies with `content: null`.
function clientReplying(message) {
  return {
    chat: {
      completions: {
        create: async () => ({
          choices: [{ finish_reason: "length", message }],
          usage: {},
        }),
      },
    },
  };
}

const chatWith = (LLM) => async (client) => {
  const llm = new LLM({}, "test-model");
  llm.isValidChatCompletionModel = async () => true;
  llm.openai = client;
  return await llm.getChatCompletion([], { temperature: 0.7 });
};

describe.each([
  ["Generic OpenAI", "reasoning_content", chatWith(GenericOpenAiLLM)],
  ["DeepSeek", "reasoning_content", chatWith(DeepSeekLLM)],
  ["GiteeAI", "reasoning_content", chatWith(GiteeAILLM)],
  ["OpenRouter", "reasoning", chatWith(OpenRouterLLM)],
  [
    "tooledComplete",
    "reasoning_content",
    (client) => tooledComplete(client, "test-model", []),
  ],
])("%s non-streamed reasoning", (_name, reasoningKey, complete) => {
  it("does not append the text null when the reply has no content", async () => {
    const { textResponse } = await complete(
      clientReplying({ content: null, [reasoningKey]: "still thinking" })
    );
    expect(textResponse).toBe("<think>still thinking</think>");
  });

  it("keeps the answer after the reasoning", async () => {
    const { textResponse } = await complete(
      clientReplying({ content: "Hello", [reasoningKey]: "done thinking" })
    );
    expect(textResponse).toBe("<think>done thinking</think>Hello");
  });
});
