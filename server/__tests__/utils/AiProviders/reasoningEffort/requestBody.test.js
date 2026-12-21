const { OpenAiLLM } = require("../../../../utils/AiProviders/openAi");
const { AnthropicLLM } = require("../../../../utils/AiProviders/anthropic");
const { AWSBedrockLLM } = require("../../../../utils/AiProviders/bedrock");
const { MODEL_PRICING } = require("../../../../utils/helpers/modelPricing");
const {
  LLMPerformanceMonitor,
} = require("../../../../utils/helpers/chat/LLMPerformanceMonitor");

const ORIGINAL_ENV = process.env;
const messages = [
  { role: "system", content: "You are helpful." },
  { role: "user", content: "hi" },
];

beforeEach(() => {
  process.env = {
    ...ORIGINAL_ENV,
    OPEN_AI_KEY: "test-key",
    ANTHROPIC_API_KEY: "test-key",
  };
  // The constructor looks up the model's max tokens - keep the tests offline.
  jest.spyOn(AnthropicLLM, "fetchModelMaxTokens").mockResolvedValue(1024);
});

afterEach(() => {
  process.env = ORIGINAL_ENV;
  jest.restoreAllMocks();
});

function openAiWithCapturedBody(model) {
  const llm = new OpenAiLLM(null, model);
  const create = jest.fn(async () => ({
    output_text: "hello",
    usage: { input_tokens: 1, output_tokens: 1, total_tokens: 2 },
  }));
  llm.openai = { responses: { create } };
  return { llm, body: () => create.mock.calls[0][0] };
}

function anthropicWithCapturedBody(model) {
  const llm = new AnthropicLLM(null, model);
  const stream = jest.fn(() => ({
    finalMessage: async () => ({
      content: [{ text: "hello" }],
      usage: { input_tokens: 1, output_tokens: 1 },
    }),
  }));
  llm.anthropic = { messages: { stream } };
  return { llm, body: () => stream.mock.calls[0][0] };
}

describe("OpenAiLLM reasoning request body", () => {
  it("sends the effort in the Responses API format", async () => {
    const { llm, body } = openAiWithCapturedBody("gpt-5.1");
    await llm.getChatCompletion(messages, { reasoningEffort: "off" });
    expect(body().reasoning).toEqual({ effort: "none" });
  });

  it.each([null, undefined])(
    "omits the reasoning key when the effort is %j",
    async (reasoningEffort) => {
      const { llm, body } = openAiWithCapturedBody("gpt-5.1");
      await llm.getChatCompletion(messages, { reasoningEffort });
      expect(body()).not.toHaveProperty("reasoning");
    }
  );
});

describe("AnthropicLLM reasoning request body", () => {
  it("sends the effort as output_config", async () => {
    const { llm, body } = anthropicWithCapturedBody("claude-sonnet-5");
    await llm.getChatCompletion(messages, { reasoningEffort: "max" });
    expect(body().output_config).toEqual({ effort: "max" });
    expect(body()).not.toHaveProperty("temperature");
  });

  it("omits output_config without an effort", async () => {
    const { llm, body } = anthropicWithCapturedBody("claude-haiku-4-5");
    await llm.getChatCompletion(messages, {});
    expect(body()).not.toHaveProperty("output_config");
  });

  it("omits output_config when called without options", async () => {
    const { llm, body } = anthropicWithCapturedBody("claude-haiku-4-5");
    await llm.getChatCompletion(messages);
    expect(body()).not.toHaveProperty("output_config");
  });
});

/**
 * Bedrock connector whose three clients (Messages, Responses, Chat
 * Completions) capture the request body instead of calling AWS.
 */
function bedrockWithCapturedBody(model) {
  process.env.AWS_BEDROCK_LLM_API_KEY = "test-key";
  process.env.AWS_BEDROCK_LLM_REGION = "eu-central-1";
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest
    .spyOn(LLMPerformanceMonitor, "measureStream")
    .mockImplementation(async ({ func }) => func);
  const llm = new AWSBedrockLLM({}, model);
  const calls = [];
  const capture = (result) =>
    jest.fn((body) => {
      calls.push(body);
      return result;
    });
  llm.anthropic = {
    messages: {
      stream: capture({
        finalMessage: async () => ({
          content: [{ type: "text", text: "hello" }],
          usage: { input_tokens: 1, output_tokens: 1 },
        }),
      }),
    },
  };
  llm.openai = {
    responses: {
      create: capture(
        Promise.resolve({
          output_text: "hello",
          usage: { input_tokens: 1, output_tokens: 1, total_tokens: 2 },
        })
      ),
    },
    chat: {
      completions: {
        create: capture(
          Promise.resolve({
            choices: [{ message: { content: "hello" } }],
            usage: {},
          })
        ),
      },
    },
  };
  return { llm, body: () => calls[0] };
}

describe("AWSBedrockLLM reasoning request body", () => {
  it.each([
    [
      "eu.anthropic.claude-haiku-5-5",
      "low",
      { output_config: { effort: "low" } },
    ],
    ["us.openai.gpt-6-sol", "high", { reasoning: { effort: "high" } }],
    ["openai.gpt-oss-120b", "low", { reasoning_effort: "low" }],
    ["google.gemma-4-31b", "off", { reasoning_effort: "none" }],
  ])(
    "%s sends %s as %j in the format of the API it is served on",
    async (model, reasoningEffort, expected) => {
      for (const method of ["getChatCompletion", "streamGetChatCompletion"]) {
        const { llm, body } = bedrockWithCapturedBody(model);
        await llm[method](messages, { reasoningEffort });
        expect(body()).toMatchObject(expected);
      }
    }
  );

  it.each([
    "eu.anthropic.claude-haiku-4-5-20251001-v1:0",
    "us.openai.gpt-6-sol",
    "openai.gpt-oss-120b",
  ])("%s sends no reasoning fields without an effort", async (model) => {
    for (const method of ["getChatCompletion", "streamGetChatCompletion"]) {
      const { llm, body } = bedrockWithCapturedBody(model);
      await llm[method](messages);
      expect(body()).not.toHaveProperty("output_config");
      expect(body()).not.toHaveProperty("reasoning");
      expect(body()).not.toHaveProperty("reasoning_effort");
    }
  });
});

describe("AWSBedrockLLM.getModelCapabilities", () => {
  beforeEach(() => {
    jest
      .spyOn(MODEL_PRICING, "getReasoningOptions")
      .mockImplementation((provider, model) =>
        provider === "bedrock" && model === "eu.anthropic.claude-haiku-5-5"
          ? [
              { type: "toggle" },
              {
                type: "effort",
                values: ["low", "medium", "high", "xhigh", "max"],
              },
            ]
          : []
      );
  });

  it("offers the levels models.dev lists for the model", async () => {
    const { llm } = bedrockWithCapturedBody("eu.anthropic.claude-haiku-5-5");
    expect(await llm.getModelCapabilities()).toEqual({
      reasoning: true,
      reasoningOptions: ["low", "medium", "high", "xhigh", "max"],
    });
  });

  it("offers nothing for a model without levels", async () => {
    const { llm } = bedrockWithCapturedBody(
      "eu.anthropic.claude-haiku-4-5-20251001-v1:0"
    );
    expect(await llm.getModelCapabilities()).toEqual({
      reasoning: false,
      reasoningOptions: [],
    });
  });
});
