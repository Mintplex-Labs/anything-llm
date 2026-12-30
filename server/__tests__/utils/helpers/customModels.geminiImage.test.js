/* eslint-env jest */
jest.mock("../../../utils/AiProviders/openRouter", () => ({}));
jest.mock("../../../utils/EmbeddingEngines/openRouter", () => ({}));
jest.mock("../../../utils/AiProviders/apipie", () => ({}));
jest.mock("../../../utils/AiProviders/perplexity", () => ({}));
jest.mock("../../../utils/AiProviders/fireworksAi", () => ({}));
jest.mock("../../../utils/TextToSpeech/elevenLabs", () => ({}));
jest.mock("../../../utils/AiProviders/novita", () => ({}));
jest.mock("../../../utils/AiProviders/lmStudio", () => ({}));
jest.mock("../../../utils/AiProviders/nvidiaNim", () => ({}));
jest.mock("../../../utils/AiProviders/ppio", () => ({}));
jest.mock("../../../utils/AiProviders/gemini", () => ({}));
jest.mock("../../../utils/AiProviders/cometapi", () => ({}));
jest.mock("../../../utils/AiProviders/lemonade", () => ({}));

const { getCustomModels } = require("../../../utils/helpers/customModels");

describe('getCustomModels("gemini-imggen")', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  test("includes both image and nano-banana Gemini models supporting generateContent", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        models: [
          {
            name: "models/gemini-2.5-flash-image",
            displayName: "Gemini 2.5 Flash Image",
            supportedGenerationMethods: ["generateContent"],
          },
          {
            name: "models/gemini-3.1-flash-image",
            displayName: "Gemini 3.1 Flash Image",
            supportedGenerationMethods: ["generateContent"],
          },
          {
            name: "models/gemini-nano-banana-2.1",
            displayName: "Gemini Nano Banana 2.1",
            supportedGenerationMethods: ["generateContent"],
          },
          {
            name: "models/gemini-nano-banana-3",
            displayName: "Gemini Nano Banana 3",
            supportedGenerationMethods: ["generateContent"],
          },
          {
            name: "models/nano-banana-pro-preview",
            displayName: "Nano Banana Pro Preview",
            supportedGenerationMethods: ["generateContent"],
          },
          {
            name: "models/gemini-nano-banana-no-gen",
            displayName: "Nano Banana (No GenerateContent)",
            supportedGenerationMethods: ["embedContent"],
          },
          {
            name: "models/gemini-2.5-flash",
            displayName: "Gemini 2.5 Flash",
            supportedGenerationMethods: ["generateContent"],
          },
        ],
      }),
    });

    const result = await getCustomModels("gemini-imggen", "test-api-key");

    expect(result.error).toBeNull();
    expect(result.models.map((m) => m.id)).toEqual([
      "gemini-2.5-flash-image",
      "gemini-3.1-flash-image",
      "gemini-nano-banana-2.1",
      "gemini-nano-banana-3",
      "nano-banana-pro-preview",
    ]);
    expect(global.fetch).toHaveBeenCalledWith(
      "https://generativelanguage.googleapis.com/v1/models?pageSize=1000",
      { headers: { "x-goog-api-key": "test-api-key" } }
    );
  });

  test("returns error when no Gemini API key is configured", async () => {
    const prevKey = process.env.IMAGE_GEN_GEMINI_API_KEY;
    delete process.env.IMAGE_GEN_GEMINI_API_KEY;
    global.fetch = jest.fn();

    try {
      const result = await getCustomModels("gemini-imggen", null);
      expect(result).toEqual({
        models: [],
        error: "No Gemini API key was set.",
      });
      expect(global.fetch).not.toHaveBeenCalled();
    } finally {
      if (prevKey !== undefined) process.env.IMAGE_GEN_GEMINI_API_KEY = prevKey;
    }
  });
});
