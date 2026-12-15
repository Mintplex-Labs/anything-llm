const fs = require("fs");
const os = require("os");
const path = require("path");

jest.mock("../../../../utils/EmbeddingEngines/native", () => ({
  NativeEmbedder: jest.fn().mockImplementation(() => ({})),
}));

jest.mock("../../../../utils/agents/aibitat/providers/ai-provider.js", () => {
  return class Provider {};
});

jest.mock("../../../../utils/http", () => ({
  safeJsonParse: (jsonString, fallback = {}) => {
    try {
      return JSON.parse(jsonString);
    } catch {
      return fallback;
    }
  },
}));

const {
  IteraComputeLLM,
  fetchIteraComputeModels,
  isChatEndpointModel,
} = require("../../../../utils/AiProviders/iteracompute");
const IteraComputeProvider = require("../../../../utils/agents/aibitat/providers/iteracompute.js");

const ORIGINAL_ENV = process.env;
const ORIGINAL_FETCH = global.fetch;

describe("IteraComputeLLM", () => {
  let tempDir;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "iteracompute-test-"));
    process.env = {
      ...ORIGINAL_ENV,
      ITERACOMPUTE_API_KEY: "test-key",
      STORAGE_DIR: tempDir,
    };
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
    global.fetch = ORIGINAL_FETCH;
    fs.rmSync(tempDir, { recursive: true, force: true });
    jest.restoreAllMocks();
  });

  it("throws when ITERACOMPUTE_API_KEY is missing", () => {
    delete process.env.ITERACOMPUTE_API_KEY;
    expect(() => new IteraComputeLLM()).toThrow(
      "No IteraCompute API key was set."
    );
  });

  it("uses default model and reads cached context window from models.json", () => {
    const cacheDir = path.join(tempDir, "models", "iteracompute");
    fs.mkdirSync(cacheDir, { recursive: true });
    fs.writeFileSync(
      path.join(cacheDir, "models.json"),
      JSON.stringify({
        "z-ai/glm-5.3": { maxLength: 1048576 },
      }),
      "utf-8"
    );

    const llm = new IteraComputeLLM(null, "z-ai/glm-5.3");
    expect(llm.model).toBe("z-ai/glm-5.3");
    expect(llm.promptWindowLimit()).toBe(1048576);
    expect(IteraComputeLLM.promptWindowLimit("unknown/model")).toBe(128000);
  });

  it("filters out media-only models and caches chat models", async () => {
    global.fetch = jest.fn(async () => ({
      ok: true,
      json: async () => ({
        data: [
          {
            id: "deepseek/deepseek-v4.1-flash",
            name: "DeepSeek V4.1 Flash",
            owned_by: "deepseek",
            context_window: 1048576,
            model_disclosure: {
              request_contract: {
                gateway_endpoints: ["/v1/chat/completions"],
              },
            },
          },
          {
            id: "kling/kling-3.0",
            name: "Kling 3.0",
            owned_by: "kling",
            context_window: 4096,
            model_disclosure: {
              request_contract: {
                gateway_endpoints: ["/v1/videos"],
              },
            },
          },
        ],
      }),
    }));

    expect(
      isChatEndpointModel({
        model_disclosure: {
          request_contract: { gateway_endpoints: ["/v1/videos"] },
        },
      })
    ).toBe(false);

    const models = await fetchIteraComputeModels("custom-key");
    expect(models["deepseek/deepseek-v4.1-flash"]).toEqual({
      id: "deepseek/deepseek-v4.1-flash",
      name: "DeepSeek V4.1 Flash",
      organization: "deepseek",
      maxLength: 1048576,
    });
    expect(models["kling/kling-3.0"]).toBeUndefined();
    expect(
      IteraComputeLLM.promptWindowLimit("deepseek/deepseek-v4.1-flash")
    ).toBe(1048576);
  });

  it("executes chat completions via OpenAI SDK client", async () => {
    const llm = new IteraComputeLLM(null, "deepseek/deepseek-v4.1-flash");
    const create = jest.fn(async () => ({
      choices: [{ message: { content: "hello from iteracompute" } }],
      usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
    }));
    llm.openai = { chat: { completions: { create } } };

    const res = await llm.getChatCompletion([{ role: "user", content: "hi" }], {
      temperature: 0.4,
    });
    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0][0].model).toBe("deepseek/deepseek-v4.1-flash");
    expect(res.textResponse).toBe("hello from iteracompute");
    expect(res.metrics.total_tokens).toBe(15);
  });

  it("initializes IteraComputeProvider for agents", () => {
    const provider = new IteraComputeProvider({ model: "z-ai/glm-5.3" });
    expect(provider.providerTag).toBe("iteracompute");
    expect(provider.model).toBe("z-ai/glm-5.3");
    expect(provider.supportsAgentStreaming).toBe(true);
  });
});
