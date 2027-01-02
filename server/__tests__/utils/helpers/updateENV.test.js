/* eslint-env jest */
jest.mock("../../../models/telemetry", () => ({ Telemetry: {} }));
jest.mock("../../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn() },
}));
jest.mock("../../../utils/vectorStore/resetAllVectorStores", () => ({
  resetAllVectorStores: jest.fn(),
}));

const { updateENV } = require("../../../utils/helpers/updateENV");

const ORIGINAL_ENV = process.env;

beforeEach(() => {
  process.env = { ...ORIGINAL_ENV };
  delete process.env.ANYTHING_LLM_RUNTIME;
  delete process.env.LOCAL_AI_BASE_PATH;
});

afterEach(() => {
  process.env = ORIGINAL_ENV;
  jest.restoreAllMocks();
});

describe("LocalAI base path validation on save", () => {
  it.each([
    "http://localhost:8080/v1",
    "http://localhost:8080/api/v1",
    "https://example.com/v1",
  ])("accepts %s", async (basePath) => {
    const { error } = await updateENV({ LocalAiBasePath: basePath });
    expect(error).toBe(false);
    expect(process.env.LOCAL_AI_BASE_PATH).toBe(basePath);
  });

  it.each([
    "https://v1.example.com",
    "http://localhost:8080/v10",
    "http://localhost:8080/?next=v1",
    "http://localhost:8080/v1beta",
    "http://localhost:8080",
  ])("rejects %s without touching the env", async (basePath) => {
    process.env.LOCAL_AI_BASE_PATH = "http://localhost:8080/v1";
    const { error } = await updateENV({ LocalAiBasePath: basePath });
    expect(error).toContain("URL must include /v1");
    expect(process.env.LOCAL_AI_BASE_PATH).toBe("http://localhost:8080/v1");
  });

  it("still rejects a trailing slash", async () => {
    const { error } = await updateENV({
      LocalAiBasePath: "http://localhost:8080/v1/",
    });
    expect(error).toContain("URL cannot end with a slash");
  });

  it("applies the same check to the image generation base path", async () => {
    const { error } = await updateENV({
      ImageGenerationLocalAiBasePath: "https://v1.example.com",
    });
    expect(error).toContain("URL must include /v1");
  });
});
