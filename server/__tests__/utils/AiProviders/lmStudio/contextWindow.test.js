/* eslint-env jest, node */
const { LMStudioLLM } = require("../../../../utils/AiProviders/lmStudio");

const ORIGINAL_ENV = process.env;
const ORIGINAL_FETCH = global.fetch;
const MODEL = "qwen/qwen3.5-9b";
let server = 0;

/** Stubs the LM Studio /api/v0/models listing. */
function mockModelsApi(models) {
  global.fetch = jest.fn(async () => ({
    ok: true,
    json: async () => ({ data: models }),
  }));
}

beforeEach(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  // The cache is scoped to the connection, so every test gets an empty one.
  process.env = {
    ...ORIGINAL_ENV,
    LMSTUDIO_BASE_PATH: `http://127.0.0.1:${2000 + server++}/v1`,
  };
  delete process.env.LMSTUDIO_MODEL_TOKEN_LIMIT;
});

afterEach(() => {
  process.env = ORIGINAL_ENV;
  global.fetch = ORIGINAL_FETCH;
  jest.restoreAllMocks();
});

describe("LMStudioLLM.promptWindowLimit", () => {
  it("uses the context length the model is loaded with, not the most it supports", async () => {
    mockModelsApi([
      {
        id: MODEL,
        type: "vlm",
        state: "loaded",
        max_context_length: 262144,
        loaded_context_length: 8192,
      },
    ]);
    await LMStudioLLM.cacheContextWindows(true);
    expect(LMStudioLLM.promptWindowLimit(MODEL)).toBe(8192);
  });

  it.each([["32666"], ["4096"]])(
    "ignores a user limit of %s once the loaded length is known",
    async (userLimit) => {
      process.env.LMSTUDIO_MODEL_TOKEN_LIMIT = userLimit;
      mockModelsApi([
        { id: MODEL, max_context_length: 262144, loaded_context_length: 8192 },
      ]);
      await LMStudioLLM.cacheContextWindows(true);
      expect(LMStudioLLM.promptWindowLimit(MODEL)).toBe(8192);
    }
  );

  it("uses the user limit for a model that is not loaded", async () => {
    process.env.LMSTUDIO_MODEL_TOKEN_LIMIT = "32666";
    mockModelsApi([
      { id: MODEL, state: "not-loaded", max_context_length: 262144 },
    ]);
    await LMStudioLLM.cacheContextWindows(true);
    expect(LMStudioLLM.promptWindowLimit(MODEL)).toBe(32666);
  });

  it("uses the user limit when LM Studio cannot be reached", async () => {
    process.env.LMSTUDIO_MODEL_TOKEN_LIMIT = "32666";
    global.fetch = jest.fn(async () => {
      throw new Error("connect ECONNREFUSED");
    });
    await LMStudioLLM.cacheContextWindows(true);
    expect(LMStudioLLM.promptWindowLimit(MODEL)).toBe(32666);
  });

  it("falls back to 16384 with no loaded length and no usable user limit", async () => {
    mockModelsApi([
      { id: MODEL, state: "not-loaded", max_context_length: 262144 },
    ]);
    await LMStudioLLM.cacheContextWindows(true);
    expect(LMStudioLLM.promptWindowLimit(MODEL)).toBe(16384);

    process.env.LMSTUDIO_MODEL_TOKEN_LIMIT = "not a number";
    expect(LMStudioLLM.promptWindowLimit(MODEL)).toBe(16384);
  });

  it("stops using the loaded length once the model is unloaded", async () => {
    process.env.LMSTUDIO_MODEL_TOKEN_LIMIT = "32666";
    mockModelsApi([
      { id: MODEL, max_context_length: 262144, loaded_context_length: 8192 },
    ]);
    await LMStudioLLM.cacheContextWindows(true);
    expect(LMStudioLLM.promptWindowLimit(MODEL)).toBe(8192);

    mockModelsApi([
      { id: MODEL, state: "not-loaded", max_context_length: 262144 },
    ]);
    await LMStudioLLM.cacheContextWindows(true);
    expect(LMStudioLLM.promptWindowLimit(MODEL)).toBe(32666);
  });

  it("picks up a model that was reloaded with a different context length", async () => {
    mockModelsApi([
      { id: MODEL, max_context_length: 262144, loaded_context_length: 8192 },
    ]);
    await LMStudioLLM.cacheContextWindows(true);
    mockModelsApi([
      { id: MODEL, max_context_length: 262144, loaded_context_length: 16000 },
    ]);
    await LMStudioLLM.cacheContextWindows(true);
    expect(LMStudioLLM.promptWindowLimit(MODEL)).toBe(16000);
  });
});
