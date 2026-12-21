const fs = require("fs");
const os = require("os");
const path = require("path");

const storageDir = fs.mkdtempSync(path.join(os.tmpdir(), "mammouth-test-"));
process.env.STORAGE_DIR = storageDir;
process.env.MAMMOUTH_API_KEY = "test-key";
delete process.env.MAMMOUTH_MODEL_PREF;

jest.mock("../../../../utils/helpers/chat/responses", () => ({
  handleDefaultStreamResponseV2: jest.fn(),
  formatChatHistory: jest.fn(() => []),
}));
jest.mock("../../../../utils/http", () => ({
  safeJsonParse: (text, fallback) => {
    try {
      return JSON.parse(text);
    } catch {
      return fallback;
    }
  },
}));
jest.mock("../../../../utils/helpers/chat/LLMPerformanceMonitor", () => ({
  LLMPerformanceMonitor: {},
}));
jest.mock(
  "../../../../utils/agents/aibitat/providers/helpers/tooled",
  () => ({ temperatureParam: () => ({}) })
);
jest.mock("../../../../utils/EmbeddingEngines/native", () => ({
  NativeEmbedder: class {},
}));

const {
  MammouthLLM,
  fetchMammouthModels,
} = require("../../../../utils/AiProviders/mammouth");

afterAll(() => {
  fs.rmSync(storageDir, { recursive: true, force: true });
  jest.restoreAllMocks();
});

describe("MammouthLLM preset", () => {
  it("defaults to the Mammouth API base path and recommended model", () => {
    const llm = new MammouthLLM({});
    expect(llm.basePath).toBe("https://api.mammouth.ai/v1");
    expect(llm.model).toBe("mammouth-recommended");
    expect(llm.className).toBe("MammouthLLM");
  });

  it("throws without an API key", () => {
    const key = process.env.MAMMOUTH_API_KEY;
    delete process.env.MAMMOUTH_API_KEY;
    expect(() => new MammouthLLM({})).toThrow("No Mammouth API key was set.");
    process.env.MAMMOUTH_API_KEY = key;
  });

  it("fetches and maps models from /v1/models", async () => {
    const fetchMock = jest.fn(async () => ({
      json: async () => ({
        data: [
          { id: "claude-sonnet-5-5", context_length: 200000 },
          { id: "gpt-6-luna" },
        ],
      }),
    }));
    global.fetch = fetchMock;

    const models = await fetchMammouthModels();
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.mammouth.ai/v1/models",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer test-key",
        }),
      })
    );
    expect(models["claude-sonnet-5-5"]).toEqual({
      id: "claude-sonnet-5-5",
      name: "claude-sonnet-5-5",
      organization: "claude-sonnet-5-5",
      maxLength: 200000,
    });
    expect(models["gpt-6-luna"].maxLength).toBe(4096);
    expect(MammouthLLM.promptWindowLimit("claude-sonnet-5-5")).toBe(200000);
  });
});
