const originalFetch = global.fetch;

jest.mock("openai", () => {
  const list = jest.fn();
  const ctor = jest.fn().mockImplementation(() => ({
    models: { list },
  }));
  return {
    OpenAI: ctor,
    __mockList: list,
  };
});

jest.mock("@anthropic-ai/sdk", () => {
  const list = jest.fn();
  const ctor = jest.fn().mockImplementation(() => ({
    models: { list },
  }));
  ctor.__mockList = list;
  return ctor;
});

jest.mock("../../../utils/TextToSpeech/elevenLabs", () => ({
  ElevenLabsTTS: { voices: jest.fn() },
}));

jest.mock("../../../utils/AiProviders/gemini", () => ({
  GeminiLLM: { fetchModels: jest.fn() },
}));

const { OpenAI, __mockList: mockOpenAIList } = require("openai");
const AnthropicAI = require("@anthropic-ai/sdk");
const { ElevenLabsTTS } = require("../../../utils/TextToSpeech/elevenLabs");
const { GeminiLLM } = require("../../../utils/AiProviders/gemini");
const { getCustomModels } = require("../../../utils/helpers/customModels");

describe("getCustomModels process.env caching", () => {
  const ENV_KEYS = [
    "OPEN_AI_KEY",
    "MINIMAX_API_KEY",
    "DEEPSEEK_API_KEY",
    "XAI_LLM_API_KEY",
    "MOONSHOT_AI_API_KEY",
    "ANTHROPIC_API_KEY",
    "MISTRAL_API_KEY",
    "TTS_ELEVEN_LABS_KEY",
    "GEMINI_API_KEY",
    "STT_DEEPGRAM_API_KEY",
    "GENERIC_OPEN_AI_API_KEY",
    "GENERIC_OPEN_AI_BASE_PATH",
  ];
  const savedEnv = {};

  beforeEach(() => {
    for (const k of ENV_KEYS) {
      savedEnv[k] = process.env[k];
      delete process.env[k];
    }
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    for (const k of ENV_KEYS) {
      if (savedEnv[k] === undefined) delete process.env[k];
      else process.env[k] = savedEnv[k];
    }
    global.fetch = originalFetch;
    console.error.mockRestore();
  });

  test.each([
    ["openai", "OPEN_AI_KEY"],
    ["minimax", "MINIMAX_API_KEY"],
    ["deepseek", "DEEPSEEK_API_KEY"],
    ["xai", "XAI_LLM_API_KEY"],
  ])(
    "%s does not overwrite existing env key when falling back after list() error",
    async (provider, envKey) => {
      process.env[envKey] = "sk-valid-existing";
      mockOpenAIList.mockRejectedValueOnce(new Error("401 Unauthorized"));

      const result = await getCustomModels(provider, "sk-invalid");

      expect(result.models.length).toBeGreaterThan(0);
      expect(process.env[envKey]).toBe("sk-valid-existing");
    }
  );

  test.each([
    ["openai", "OPEN_AI_KEY", { data: [{ id: "gpt-4o", owned_by: "openai" }] }],
    ["mistral", "MISTRAL_API_KEY", { data: [{ id: "mistral-small", capabilities: { completion_chat: true } }] }],
    ["deepseek", "DEEPSEEK_API_KEY", { data: [{ id: "deepseek-chat", owned_by: "deepseek" }] }],
  ])(
    "%s ignores boolean true and masked placeholders and forwards stored env key",
    async (provider, envKey, response) => {
      process.env[envKey] = "sk-valid-existing";
      mockOpenAIList.mockResolvedValue(response);

      await getCustomModels(provider, true);
      expect(OpenAI).toHaveBeenLastCalledWith(
        expect.objectContaining({ apiKey: "sk-valid-existing" })
      );
      expect(process.env[envKey]).toBe("sk-valid-existing");

      await getCustomModels(provider, "********");
      expect(OpenAI).toHaveBeenLastCalledWith(
        expect.objectContaining({ apiKey: "sk-valid-existing" })
      );
      expect(process.env[envKey]).toBe("sk-valid-existing");
    }
  );

  test("moonshotai does not write literal 'null' when no key is provided", async () => {
    mockOpenAIList.mockResolvedValueOnce({ data: [{ id: "moonshot-v1" }] });

    await getCustomModels("moonshotai", null);

    expect(process.env.MOONSHOT_AI_API_KEY).toBeUndefined();
  });

  test("updates env key when an unmasked key succeeds", async () => {
    process.env.OPEN_AI_KEY = "sk-old";
    mockOpenAIList.mockResolvedValueOnce({
      data: [{ id: "gpt-4o", owned_by: "openai" }],
    });

    await getCustomModels("openai", "sk-new-working");

    expect(process.env.OPEN_AI_KEY).toBe("sk-new-working");
  });

  test("anthropic, gemini, and elevenlabs ignore masked placeholders", async () => {
    process.env.ANTHROPIC_API_KEY = "ant-valid";
    AnthropicAI.__mockList.mockResolvedValueOnce({
      data: [{ id: "claude-3", type: "model", display_name: "Claude" }],
    });
    await getCustomModels("anthropic", "sk-ant-****");
    expect(process.env.ANTHROPIC_API_KEY).toBe("ant-valid");

    process.env.GEMINI_API_KEY = "gem-valid";
    GeminiLLM.fetchModels.mockResolvedValueOnce([{ id: "gemini-2.5-flash" }]);
    await getCustomModels("gemini", "********");
    expect(GeminiLLM.fetchModels).toHaveBeenCalledWith("gem-valid");
    expect(process.env.GEMINI_API_KEY).toBe("gem-valid");

    process.env.TTS_ELEVEN_LABS_KEY = "el-valid";
    ElevenLabsTTS.voices.mockResolvedValueOnce([
      { voice_id: "v1", category: "premade", name: "Voice" },
    ]);
    await getCustomModels("elevenlabs-tts", "********");
    expect(ElevenLabsTTS.voices).toHaveBeenCalledWith("el-valid");
    expect(process.env.TTS_ELEVEN_LABS_KEY).toBe("el-valid");
  });

  test("deepgram ignores true and masked placeholders", async () => {
    process.env.STT_DEEPGRAM_API_KEY = "dg-valid";
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        stt: [{ canonical_name: "nova-3", batch: true }],
      }),
    });

    await getCustomModels("deepgram-stt", true);
    expect(process.env.STT_DEEPGRAM_API_KEY).toBe("dg-valid");
    expect(global.fetch).toHaveBeenLastCalledWith(
      "https://api.deepgram.com/v1/models",
      expect.objectContaining({
        headers: { Authorization: "Token dg-valid" },
      })
    );

    await getCustomModels("deepgram-stt", "********");
    expect(process.env.STT_DEEPGRAM_API_KEY).toBe("dg-valid");
  });
});
