const os = require("os");
const path = require("path");

if (!process.env.STORAGE_DIR) {
  process.env.STORAGE_DIR = path.join(os.tmpdir(), "anythingllm-test-storage");
}

jest.mock("../../../../models/telemetry", () => ({ Telemetry: {} }));
jest.mock("../../../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn() },
}));
jest.mock("../../../../utils/vectorStore/resetAllVectorStores", () => ({
  resetAllVectorStores: jest.fn(),
}));

const {
  UncensoredLabsLLM,
  fetchUncensoredLabsModels,
  parseReasoningEfforts,
  UNCENSOREDLABS_BASE_URL,
  DEFAULT_MODEL,
  DEFAULT_CONTEXT_WINDOW,
  DEFAULT_MODELS,
} = require("../../../../utils/AiProviders/uncensoredlabs");
const UncensoredLabsProvider = require("../../../../utils/agents/aibitat/providers/uncensoredlabs");
const Provider = require("../../../../utils/agents/aibitat/providers/ai-provider");
const AIbitat = require("../../../../utils/agents/aibitat");
const { AgentHandler } = require("../../../../utils/agents");
const {
  getLLMProvider,
  getLLMProviderClass,
  getBaseLLMProviderModel,
} = require("../../../../utils/helpers");
const { getCustomModels } = require("../../../../utils/helpers/customModels");
const { updateENV } = require("../../../../utils/helpers/updateENV");
const { SystemSettings } = require("../../../../models/systemSettings");
const { getModelTag } = require("../../../../endpoints/utils");
const {
  reasoningParams,
  capabilityCache,
} = require("../../../../utils/helpers/reasoningEffort");

const LIVE_MODELS_FIXTURE = [
  {
    id: "deepseek-v4.1-flash-1017-abliterated",
    object: "model",
    owned_by: "DeepSeek",
    name: "DeepSeek V4.1 Flash 1017 Abliterated",
    context_length: 1048576,
    max_output_tokens: 131072,
    capabilities: ["text", "streaming", "tools", "images"],
    reasoning_efforts: ["none", "low", "high", "max"],
    status: "available",
  },
  {
    id: "glm-5.3-abliterated",
    object: "model",
    owned_by: "Zhipu AI",
    name: "GLM-5.3 Abliterated",
    context_length: 1048576,
    max_output_tokens: 131072,
    capabilities: ["text", "streaming", "tools"],
    reasoning_efforts: ["low", "high", "max"],
    status: "available",
  },
  {
    id: "custom-next-model",
    object: "model",
    owned_by: "UncensoredLabs",
    name: "Custom Next Model",
    context_length: 524288,
    capabilities: ["text", "streaming"],
    reasoning_efforts: [],
    status: "available",
  },
];

describe("UncensoredLabsLLM", () => {
  const originalEnv = process.env;
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.UNCENSOREDLABS_API_KEY;
    delete process.env.UNCENSOREDLABS_MODEL_PREF;
    delete process.env.PROVIDER_DISABLE_NATIVE_TOOL_CALLING;
    capabilityCache.clear();
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  function mockModelsFetch(
    models = LIVE_MODELS_FIXTURE,
    ok = true,
    status = 200
  ) {
    global.fetch = jest.fn().mockResolvedValue({
      ok,
      status,
      statusText: ok ? "OK" : "Internal Server Error",
      json: async () => ({ object: "list", data: models }),
    });
  }

  describe("constructor & defaults", () => {
    it("throws a clear error when UNCENSOREDLABS_API_KEY is missing", () => {
      expect(() => new UncensoredLabsLLM()).toThrow(
        "No UncensoredLabs API key was set."
      );
    });

    it("uses the default model, env override, and explicit modelPreference in priority order", () => {
      mockModelsFetch();
      process.env.UNCENSOREDLABS_API_KEY = "ul-test-key";

      const defaultInstance = new UncensoredLabsLLM();
      expect(defaultInstance.model).toBe(DEFAULT_MODEL);
      expect(defaultInstance.basePath).toBe(UNCENSOREDLABS_BASE_URL);
      expect(defaultInstance.openai.baseURL).toBe(UNCENSOREDLABS_BASE_URL);
      expect(defaultInstance.streamingEnabled()).toBe(true);

      process.env.UNCENSOREDLABS_MODEL_PREF = "kimi-k3.1-pro-abliterated";
      const envInstance = new UncensoredLabsLLM();
      expect(envInstance.model).toBe("kimi-k3.1-pro-abliterated");

      const explicitInstance = new UncensoredLabsLLM(
        null,
        "qwen4-35b-a3b-abliterated"
      );
      expect(explicitInstance.model).toBe("qwen4-35b-a3b-abliterated");
    });
  });

  describe("parseReasoningEfforts", () => {
    it("maps none to off and preserves canonical ordering", () => {
      expect(parseReasoningEfforts(["max", "none", "low", "high"])).toEqual([
        "off",
        "low",
        "high",
        "max",
      ]);
      expect(parseReasoningEfforts(["low", "high", "max"])).toEqual([
        "low",
        "high",
        "max",
      ]);
    });

    it("drops unsupported values and handles empty or invalid inputs", () => {
      expect(parseReasoningEfforts(["low", "turbo", null])).toEqual(["low"]);
      expect(parseReasoningEfforts([])).toEqual([]);
      expect(parseReasoningEfforts(null)).toEqual([]);
      expect(parseReasoningEfforts(undefined)).toEqual([]);
    });
  });

  describe("context windows & assertModelContextLimits", () => {
    it("returns known fallback context window and refreshes dynamically from /v1/models", async () => {
      mockModelsFetch();
      process.env.UNCENSOREDLABS_API_KEY = "ul-test-key";

      expect(UncensoredLabsLLM.promptWindowLimit(DEFAULT_MODEL)).toBe(
        DEFAULT_CONTEXT_WINDOW
      );

      await UncensoredLabsLLM.cacheContextWindows(true);
      expect(UncensoredLabsLLM.promptWindowLimit("custom-next-model")).toBe(
        524288
      );

      const llm = new UncensoredLabsLLM(null, "custom-next-model");
      await llm.assertModelContextLimits();
      expect(llm.limits).toEqual({
        history: 524288 * 0.15,
        system: 524288 * 0.15,
        user: 524288 * 0.7,
      });
    });

    it("keeps default context window gracefully when /v1/models fails", async () => {
      global.fetch = jest.fn().mockRejectedValue(new Error("network down"));
      process.env.UNCENSOREDLABS_API_KEY = "ul-test-key";

      const llm = new UncensoredLabsLLM(null, "unknown-future-model");
      await llm.assertModelContextLimits();
      expect(llm.promptWindowLimit()).toBe(DEFAULT_CONTEXT_WINDOW);
      expect(llm.limits.user).toBe(DEFAULT_CONTEXT_WINDOW * 0.7);
    });
  });

  describe("getModelCapabilities", () => {
    it("reports tools, vision, and per-model reasoning options from /v1/models", async () => {
      mockModelsFetch();
      process.env.UNCENSOREDLABS_API_KEY = "ul-test-key";

      const visionModel = new UncensoredLabsLLM(
        null,
        "deepseek-v4.1-flash-1017-abliterated"
      );
      expect(await visionModel.getModelCapabilities()).toEqual({
        tools: true,
        reasoning: true,
        reasoningOptions: ["off", "low", "high", "max"],
        imageGeneration: false,
        vision: true,
      });

      const textOnlyModel = new UncensoredLabsLLM(null, "glm-5.3-abliterated");
      expect(await textOnlyModel.getModelCapabilities()).toEqual({
        tools: true,
        reasoning: true,
        reasoningOptions: ["low", "high", "max"],
        imageGeneration: false,
        vision: false,
      });

      const noToolsModel = new UncensoredLabsLLM(null, "custom-next-model");
      expect(await noToolsModel.getModelCapabilities()).toEqual({
        tools: false,
        reasoning: false,
        reasoningOptions: [],
        imageGeneration: false,
        vision: false,
      });
    });

    it("reports unknown capabilities when model is unlisted or fetch fails", async () => {
      mockModelsFetch();
      process.env.UNCENSOREDLABS_API_KEY = "ul-test-key";

      const unlisted = new UncensoredLabsLLM(null, "non-existent-model");
      expect(await unlisted.getModelCapabilities()).toEqual({
        tools: "unknown",
        reasoning: "unknown",
        reasoningOptions: [],
        imageGeneration: false,
        vision: "unknown",
      });

      mockModelsFetch([], false, 503);
      const failing = new UncensoredLabsLLM(null, DEFAULT_MODEL);
      expect(await failing.getModelCapabilities()).toEqual({
        tools: "unknown",
        reasoning: "unknown",
        reasoningOptions: [],
        imageGeneration: "unknown",
        vision: "unknown",
      });
    });
  });

  describe("constructPrompt", () => {
    it("builds system context, chat history, and multimodal image attachments", () => {
      mockModelsFetch();
      process.env.UNCENSOREDLABS_API_KEY = "ul-test-key";
      const llm = new UncensoredLabsLLM();

      const messages = llm.constructPrompt({
        systemPrompt: "You are helpful.",
        contextTexts: ["Doc snippet"],
        chatHistory: [{ role: "user", content: "Hi" }],
        userPrompt: "Describe this image",
        attachments: [
          { contentString: "data:image/png;base64,abc123", mime: "image/png" },
        ],
      });

      expect(messages[0]).toEqual({
        role: "system",
        content:
          "You are helpful.\nContext:\n[CONTEXT 0]:\nDoc snippet\n[END CONTEXT 0]\n\n",
      });
      expect(messages[messages.length - 1]).toEqual({
        role: "user",
        content: [
          { type: "text", text: "Describe this image" },
          {
            type: "image_url",
            image_url: { url: "data:image/png;base64,abc123" },
          },
        ],
      });
    });
  });

  describe("getChatCompletion & streamGetChatCompletion", () => {
    it("sends reasoning_effort and prepends <think> tags when reasoning_content is returned", async () => {
      mockModelsFetch();
      process.env.UNCENSOREDLABS_API_KEY = "ul-test-key";
      const llm = new UncensoredLabsLLM();

      const createMock = jest.fn().mockResolvedValue({
        choices: [
          {
            message: {
              content: "Final answer.",
              reasoning_content: "Step-by-step thought.",
            },
          },
        ],
        usage: {
          prompt_tokens: 42,
          completion_tokens: 18,
          total_tokens: 60,
        },
      });
      llm.openai = { chat: { completions: { create: createMock } } };

      const response = await llm.getChatCompletion(
        [{ role: "user", content: "Hello" }],
        { temperature: 0.7, reasoningEffort: "high" }
      );

      expect(createMock).toHaveBeenCalledWith({
        model: DEFAULT_MODEL,
        messages: [{ role: "user", content: "Hello" }],
        temperature: 0.7,
        reasoning_effort: "high",
      });
      expect(response.textResponse).toBe(
        "<think>Step-by-step thought.</think>Final answer."
      );
      expect(response.metrics).toMatchObject({
        prompt_tokens: 42,
        completion_tokens: 18,
        total_tokens: 60,
        model: DEFAULT_MODEL,
        provider: "UncensoredLabsLLM",
      });
    });

    it("returns null on empty choices and propagates upstream API errors", async () => {
      mockModelsFetch();
      process.env.UNCENSOREDLABS_API_KEY = "ul-test-key";
      const llm = new UncensoredLabsLLM();

      llm.openai = {
        chat: {
          completions: {
            create: jest.fn().mockResolvedValue({ choices: [] }),
          },
        },
      };
      expect(
        await llm.getChatCompletion([{ role: "user", content: "Hello" }])
      ).toBeNull();

      llm.openai = {
        chat: {
          completions: {
            create: jest
              .fn()
              .mockRejectedValue(new Error("401 Invalid API key")),
          },
        },
      };
      await expect(
        llm.getChatCompletion([{ role: "user", content: "Hello" }])
      ).rejects.toThrow("401 Invalid API key");
    });

    it("streams with include_usage, translates off -> none, and merges trailing usage chunk", async () => {
      mockModelsFetch();
      process.env.UNCENSOREDLABS_API_KEY = "ul-test-key";
      const llm = new UncensoredLabsLLM();

      async function* fakeStream() {
        yield { choices: [{ delta: { content: "Hi" }, finish_reason: null }] };
        yield { choices: [{ delta: {}, finish_reason: "stop" }] };
        yield {
          choices: [],
          usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
        };
      }

      const createMock = jest.fn().mockResolvedValue(fakeStream());
      llm.openai = { chat: { completions: { create: createMock } } };

      const stream = await llm.streamGetChatCompletion(
        [{ role: "user", content: "Hi" }],
        { reasoningEffort: "off" }
      );

      expect(createMock).toHaveBeenCalledWith({
        model: DEFAULT_MODEL,
        stream: true,
        stream_options: { include_usage: true },
        messages: [{ role: "user", content: "Hi" }],
        reasoning_effort: "none",
      });

      const chunks = [];
      for await (const chunk of stream) chunks.push(chunk);
      expect(chunks).toHaveLength(2);
      expect(chunks[1]).toMatchObject({
        choices: [{ delta: {}, finish_reason: "stop" }],
        usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
      });
    });
  });

  describe("model discovery, ENV persistence & registry wiring", () => {
    it("discovers live models via getCustomModels and falls back on network failure", async () => {
      mockModelsFetch();
      const live = await getCustomModels("uncensoredlabs");
      expect(live.error).toBeNull();
      expect(live.models).toEqual([
        {
          id: "deepseek-v4.1-flash-1017-abliterated",
          name: "DeepSeek V4.1 Flash 1017 Abliterated",
          organization: "DeepSeek",
        },
        {
          id: "glm-5.3-abliterated",
          name: "GLM-5.3 Abliterated",
          organization: "Zhipu AI",
        },
        {
          id: "custom-next-model",
          name: "Custom Next Model",
          organization: "UncensoredLabs",
        },
      ]);

      global.fetch = jest.fn().mockRejectedValue(new Error("offline"));
      const fallback = await getCustomModels("uncensoredlabs");
      expect(fallback.error).toBeNull();
      expect(fallback.models).toHaveLength(DEFAULT_MODELS.length);
      expect(fallback.models[0].id).toBe(DEFAULT_MODEL);
    });

    it("falls back to public /v1/models when an authenticated request returns 401", async () => {
      global.fetch = jest
        .fn()
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          statusText: "Unauthorized",
          json: async () => ({ error: "invalid api key" }),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          statusText: "OK",
          json: async () => ({ object: "list", data: LIVE_MODELS_FIXTURE }),
        });

      const models = await fetchUncensoredLabsModels("invalid-key");
      expect(models).toHaveLength(LIVE_MODELS_FIXTURE.length);
      expect(global.fetch).toHaveBeenCalledTimes(2);
      expect(global.fetch.mock.calls[0][1].headers.Authorization).toBe(
        "Bearer invalid-key"
      );
      expect(
        global.fetch.mock.calls[1][1].headers.Authorization
      ).toBeUndefined();
    });

    it("throws from fetchUncensoredLabsModels on non-OK HTTP responses", async () => {
      mockModelsFetch([], false, 502);
      await expect(fetchUncensoredLabsModels()).rejects.toThrow(
        "UncensoredLabs:/models 502"
      );
    });

    it("validates and saves UncensoredLabs ENV settings via updateENV and SystemSettings", async () => {
      const ok = await updateENV({
        LLMProvider: "uncensoredlabs",
        UncensoredLabsApiKey: "ul-secret-key",
        UncensoredLabsModelPref: "kimi-k3.1-pro-abliterated",
      });
      expect(ok.error).toBe(false);
      expect(process.env.LLM_PROVIDER).toBe("uncensoredlabs");
      expect(process.env.UNCENSOREDLABS_API_KEY).toBe("ul-secret-key");
      expect(process.env.UNCENSOREDLABS_MODEL_PREF).toBe(
        "kimi-k3.1-pro-abliterated"
      );

      const keys = SystemSettings.llmPreferenceKeys();
      expect(keys.UncensoredLabsApiKey).toBe(true);
      expect(keys.UncensoredLabsModelPref).toBe("kimi-k3.1-pro-abliterated");

      const emptyKey = await updateENV({ UncensoredLabsApiKey: "" });
      expect(emptyKey.error).toBe("Value cannot be empty");
    });

    it("wires getLLMProvider, getLLMProviderClass, getBaseLLMProviderModel, and getModelTag", () => {
      mockModelsFetch();
      process.env.LLM_PROVIDER = "uncensoredlabs";
      process.env.UNCENSOREDLABS_API_KEY = "ul-test-key";
      process.env.UNCENSOREDLABS_MODEL_PREF = "kimi-k3.1-pro";

      expect(getLLMProviderClass({ provider: "uncensoredlabs" })).toBe(
        UncensoredLabsLLM
      );
      expect(getBaseLLMProviderModel({ provider: "uncensoredlabs" })).toBe(
        "kimi-k3.1-pro"
      );
      expect(getModelTag()).toBe("kimi-k3.1-pro");

      const connector = getLLMProvider({ provider: "uncensoredlabs" });
      expect(connector).toBeInstanceOf(UncensoredLabsLLM);
      expect(connector.model).toBe("kimi-k3.1-pro");
    });

    it("wires agent provider, AIbitat config, LangChainChatModel, and AgentHandler checks", async () => {
      mockModelsFetch();
      const handler = new AgentHandler({ uuid: "test-uuid" });
      handler.provider = "uncensoredlabs";
      expect(() => handler.checkSetup()).toThrow(
        "UncensoredLabs API key must be provided to use agents."
      );
      expect(handler.providerDefault("uncensoredlabs")).toBe(DEFAULT_MODEL);

      process.env.UNCENSOREDLABS_API_KEY = "ul-test-key";
      expect(() => handler.checkSetup()).not.toThrow();

      const aibitat = new AIbitat({
        provider: "uncensoredlabs",
        model: "glm-5.3-abliterated",
        reasoningEffort: "high",
      });
      const agentProvider = aibitat.getProviderForConfig(
        aibitat.defaultProvider
      );
      expect(agentProvider).toBeInstanceOf(UncensoredLabsProvider);
      expect(agentProvider.reasoningConfig).toEqual({
        reasoning_effort: "high",
      });
      expect(await agentProvider.supportsNativeToolCalling()).toBe(true);

      const otherModelProvider = aibitat.getProviderForConfig({
        provider: "uncensoredlabs",
        model: "kimi-k3.1-pro",
        reasoningEffort: "high",
      });
      expect(otherModelProvider.reasoningConfig).toEqual({});

      process.env.PROVIDER_DISABLE_NATIVE_TOOL_CALLING = "uncensoredlabs";
      expect(await agentProvider.supportsNativeToolCalling()).toBe(false);

      const langchainModel = Provider.LangChainChatModel("uncensoredlabs", {
        model: DEFAULT_MODEL,
      });
      expect(langchainModel.clientConfig.baseURL).toBe(UNCENSOREDLABS_BASE_URL);
    });

    it("maps reasoningParams for uncensoredlabs", () => {
      expect(reasoningParams("uncensoredlabs", "off")).toEqual({
        reasoning_effort: "none",
      });
      expect(reasoningParams("uncensoredlabs", "max")).toEqual({
        reasoning_effort: "max",
      });
      expect(reasoningParams("uncensoredlabs", null)).toEqual({});
    });
  });
});
