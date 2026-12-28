const fs = require("fs");
const os = require("os");
const path = require("path");

jest.mock("../../../../models/telemetry", () => ({ Telemetry: {} }));
jest.mock("../../../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn() },
}));
jest.mock("../../../../utils/vectorStore/resetAllVectorStores", () => ({
  resetAllVectorStores: jest.fn(),
}));

const {
  NeuroRoutersLLM,
  fetchNeuroRoutersModels,
} = require("../../../../utils/AiProviders/neuroRouters");
const NeuroRoutersProvider = require("../../../../utils/agents/aibitat/providers/neurorouters.js");
const Provider = require("../../../../utils/agents/aibitat/providers/ai-provider.js");
const { getCustomModels } = require("../../../../utils/helpers/customModels");
const {
  getLLMProvider,
  getLLMProviderClass,
  getBaseLLMProviderModel,
} = require("../../../../utils/helpers");
const { updateENV } = require("../../../../utils/helpers/updateENV");

const ORIGINAL_ENV = process.env;
const ORIGINAL_FETCH = global.fetch;

describe("NeuroRoutersLLM provider", () => {
  let tmpStorageDir;

  beforeEach(() => {
    tmpStorageDir = fs.mkdtempSync(
      path.join(os.tmpdir(), "anythingllm-neurorouters-")
    );
    process.env = {
      ...ORIGINAL_ENV,
      STORAGE_DIR: tmpStorageDir,
      NEUROROUTERS_API_KEY: "nr-test-key",
      NEUROROUTERS_MODEL_PREF: "openai/gpt-4o-mini",
    };
    delete process.env.NEUROROUTERS_MODEL_TOKEN_LIMIT;
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
    global.fetch = ORIGINAL_FETCH;
    jest.restoreAllMocks();
    fs.rmSync(tmpStorageDir, { recursive: true, force: true });
  });

  describe("constructor and helpers", () => {
    it("throws when NEUROROUTERS_API_KEY is missing", () => {
      delete process.env.NEUROROUTERS_API_KEY;
      expect(() => new NeuroRoutersLLM()).toThrow(
        "No NeuroRouters API key was set."
      );
    });

    it("initializes with baseURL, model preference, and provider registries", () => {
      const llm = new NeuroRoutersLLM(null, "anthropic/claude-3.7-sonnet");
      expect(llm.basePath).toBe("https://neurorouters.com/api/v1");
      expect(llm.model).toBe("anthropic/claude-3.7-sonnet");
      expect(llm.streamingEnabled()).toBe(true);

      expect(getLLMProviderClass({ provider: "neurorouters" })).toBe(
        NeuroRoutersLLM
      );
      expect(
        getLLMProvider({ provider: "neurorouters", model: "openai/gpt-4o" })
      ).toBeInstanceOf(NeuroRoutersLLM);
      expect(getBaseLLMProviderModel({ provider: "neurorouters" })).toBe(
        "openai/gpt-4o-mini"
      );
    });

    it("supports saving NeuroRouters settings via updateENV", async () => {
      const { error } = await updateENV({
        LLMProvider: "neurorouters",
        NeuroRoutersApiKey: "nr-updated-key",
        NeuroRoutersModelPref: "openai/gpt-4o",
        NeuroRoutersModelTokenLimit: "128000",
      });
      expect(error).toBe(false);
      expect(process.env.LLM_PROVIDER).toBe("neurorouters");
      expect(process.env.NEUROROUTERS_API_KEY).toBe("nr-updated-key");
      expect(process.env.NEUROROUTERS_MODEL_PREF).toBe("openai/gpt-4o");
      expect(process.env.NEUROROUTERS_MODEL_TOKEN_LIMIT).toBe("128000");
    });
  });

  describe("fetchNeuroRoutersModels and getCustomModels", () => {
    it("fetches, caches, and normalizes models using the provided API key", async () => {
      global.fetch = jest.fn(async () => ({
        ok: true,
        json: async () => ({
          data: [
            {
              id: "openai/gpt-4o-mini",
              name: "GPT-4o Mini",
              context_length: 128000,
            },
            {
              id: "llama-3.3-70b",
              owned_by: "meta",
              context_window: 65536,
            },
          ],
        }),
      }));

      const models = await fetchNeuroRoutersModels("nr-typed-key");
      expect(global.fetch).toHaveBeenCalledWith(
        "https://neurorouters.com/api/v1/models",
        expect.objectContaining({
          method: "GET",
          headers: expect.objectContaining({
            Authorization: "Bearer nr-typed-key",
          }),
        })
      );
      expect(models["openai/gpt-4o-mini"]).toEqual({
        id: "openai/gpt-4o-mini",
        name: "GPT-4o Mini",
        organization: "openai",
        maxLength: 128000,
      });
      expect(models["llama-3.3-70b"]).toEqual({
        id: "llama-3.3-70b",
        name: "llama-3.3-70b",
        organization: "meta",
        maxLength: 65536,
      });
    });

    it("resolves saved-key marker and masked key via getCustomModels", async () => {
      global.fetch = jest.fn(async () => ({
        ok: true,
        json: async () => ({
          data: [{ id: "openai/gpt-4o-mini", context_length: 128000 }],
        }),
      }));

      const savedMarkerResult = await getCustomModels("neurorouters", true);
      expect(savedMarkerResult.error).toBeNull();
      expect(savedMarkerResult.models).toHaveLength(1);
      expect(global.fetch.mock.calls[0][1].headers.Authorization).toBe(
        "Bearer nr-test-key"
      );

      await getCustomModels("neurorouters", "*".repeat(20));
      expect(global.fetch.mock.calls[1][1].headers.Authorization).toBe(
        "Bearer nr-test-key"
      );

      await getCustomModels("neurorouters", "nr-inline-key");
      expect(global.fetch.mock.calls[2][1].headers.Authorization).toBe(
        "Bearer nr-inline-key"
      );
    });

    it("gracefully falls back to cached models on HTTP failure and empty object when uncached", async () => {
      global.fetch = jest.fn(async () => ({
        ok: false,
        status: 503,
      }));
      expect(await fetchNeuroRoutersModels("nr-test-key")).toEqual({});

      // Populate cache first, then simulate an upstream outage.
      global.fetch = jest.fn(async () => ({
        ok: true,
        json: async () => ({
          data: [{ id: "openai/gpt-4o-mini", context_length: 128000 }],
        }),
      }));
      await fetchNeuroRoutersModels("nr-test-key");

      global.fetch = jest.fn(async () => {
        throw new Error("network down");
      });
      const fallback = await fetchNeuroRoutersModels("nr-test-key");
      expect(fallback["openai/gpt-4o-mini"].maxLength).toBe(128000);
    });

    it("returns empty object without calling fetch when no key is available", async () => {
      delete process.env.NEUROROUTERS_API_KEY;
      global.fetch = jest.fn();
      expect(await fetchNeuroRoutersModels()).toEqual({});
      expect(global.fetch).not.toHaveBeenCalled();
    });
  });

  describe("promptWindowLimit", () => {
    it("uses NEUROROUTERS_MODEL_TOKEN_LIMIT, then cached maxLength, then 8192 fallback", async () => {
      expect(NeuroRoutersLLM.promptWindowLimit("openai/gpt-4o-mini")).toBe(
        8192
      );

      global.fetch = jest.fn(async () => ({
        ok: true,
        json: async () => ({
          data: [{ id: "openai/gpt-4o-mini", context_length: 128000 }],
        }),
      }));
      await fetchNeuroRoutersModels("nr-test-key");
      expect(NeuroRoutersLLM.promptWindowLimit("openai/gpt-4o-mini")).toBe(
        128000
      );

      process.env.NEUROROUTERS_MODEL_TOKEN_LIMIT = "32768";
      expect(NeuroRoutersLLM.promptWindowLimit("openai/gpt-4o-mini")).toBe(
        32768
      );
    });
  });

  describe("chat completions and agent provider", () => {
    it("returns textResponse with reasoning and metrics from getChatCompletion", async () => {
      const llm = new NeuroRoutersLLM(null, "openai/gpt-4o-mini");
      llm.openai = {
        chat: {
          completions: {
            create: jest.fn(async () => ({
              choices: [
                {
                  message: {
                    role: "assistant",
                    reasoning_content: "step by step",
                    content: "final answer",
                  },
                },
              ],
              usage: {
                prompt_tokens: 10,
                completion_tokens: 5,
                total_tokens: 15,
              },
            })),
          },
        },
      };

      const prompt = llm.constructPrompt({
        systemPrompt: "Be concise.",
        userPrompt: "Hello",
        attachments: [{ contentString: "data:image/png;base64,abc" }],
      });
      expect(prompt[1].content).toEqual([
        { type: "text", text: "Hello" },
        {
          type: "image_url",
          image_url: { url: "data:image/png;base64,abc", detail: "auto" },
        },
      ]);

      const response = await llm.getChatCompletion(prompt, {
        temperature: 0.5,
      });
      expect(response.textResponse).toBe(
        "<think>step by step</think>final answer"
      );
      expect(response.metrics.total_tokens).toBe(15);
    });

    it("wires NeuroRoutersProvider and LangChainChatModel cleanly", async () => {
      const agent = new NeuroRoutersProvider({ model: "openai/gpt-4o-mini" });
      expect(agent.providerTag).toBe("neurorouters");
      expect(agent.supportsAgentStreaming).toBe(true);
      expect(agent.client.baseURL).toBe("https://neurorouters.com/api/v1");

      const lcModel = Provider.LangChainChatModel("neurorouters", {
        model: "openai/gpt-4o-mini",
      });
      expect(lcModel).toBeDefined();
    });
  });
});
