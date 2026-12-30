/* eslint-env jest */

const mockOpenAiModelsList = jest.fn();
const MockOpenAI = jest.fn().mockImplementation((config) => ({
  config,
  models: { list: mockOpenAiModelsList },
}));
jest.mock("openai", () => ({ OpenAI: MockOpenAI }));

const mockAnthropicModelsList = jest.fn();
const MockAnthropic = jest.fn().mockImplementation((config) => ({
  config,
  models: { list: mockAnthropicModelsList },
}));
jest.mock("@anthropic-ai/sdk", () => MockAnthropic);

const mockTogetherAiModels = jest.fn();
jest.mock("../../../utils/AiProviders/togetherAi", () => ({
  togetherAiModels: mockTogetherAiModels,
}));

const mockElevenLabsVoices = jest.fn();
jest.mock("../../../utils/TextToSpeech/elevenLabs", () => ({
  ElevenLabsTTS: { voices: mockElevenLabsVoices },
}));

const mockGeminiFetchModels = jest.fn();
jest.mock("../../../utils/AiProviders/gemini", () => ({
  GeminiLLM: { fetchModels: mockGeminiFetchModels },
}));

const { getCustomModels } = require("../../../utils/helpers/customModels");

describe("getCustomModels process.env API key guards", () => {
  const ORIGINAL_ENV = process.env;
  const originalFetch = global.fetch;
  let consoleErrorSpy;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...ORIGINAL_ENV };
    global.fetch = jest.fn();
    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
    global.fetch = originalFetch;
    consoleErrorSpy.mockRestore();
  });

  describe.each([
    {
      provider: "openai",
      envKey: "OPEN_AI_KEY",
      remoteModel: { id: "gpt-4o", owned_by: "openai" },
      fallbackId: "gpt-6.1-sol",
    },
    {
      provider: "minimax",
      envKey: "MINIMAX_API_KEY",
      remoteModel: { id: "MiniMax-Text-01", owned_by: "minimax" },
      fallbackId: "MiniMax-M2.7",
    },
    {
      provider: "deepseek",
      envKey: "DEEPSEEK_API_KEY",
      remoteModel: { id: "deepseek-chat", owned_by: "deepseek" },
      fallbackId: "deepseek-flash",
    },
    {
      provider: "xai",
      envKey: "XAI_LLM_API_KEY",
      remoteModel: { id: "grok-3", owned_by: "xai" },
      fallbackId: "grok-beta",
    },
  ])(
    "static-fallback provider $provider ($envKey)",
    ({ provider, envKey, remoteModel, fallbackId }) => {
      test("does not overwrite existing env key when remote fetch fails into fallback", async () => {
        process.env[envKey] = "sk-existing-valid";
        mockOpenAiModelsList.mockRejectedValueOnce(
          new Error("401 Invalid key")
        );

        const { models, error } = await getCustomModels(
          provider,
          "sk-bad-attempt"
        );

        expect(error).toBeNull();
        expect(models.some((m) => m.id === fallbackId)).toBe(true);
        expect(process.env[envKey]).toBe("sk-existing-valid");
      });

      test.each([true, "********", "****1234", "*".repeat(20)])(
        "does not overwrite existing env key when apiKey is placeholder %p",
        async (placeholder) => {
          process.env[envKey] = "sk-existing-valid";
          mockOpenAiModelsList.mockResolvedValueOnce({ data: [remoteModel] });

          const { models } = await getCustomModels(provider, placeholder);

          expect(MockOpenAI).toHaveBeenCalledWith(
            expect.objectContaining({ apiKey: "sk-existing-valid" })
          );
          expect(models.some((m) => m.id === remoteModel.id)).toBe(true);
          expect(process.env[envKey]).toBe("sk-existing-valid");
        }
      );

      test("updates env key when a valid unmasked key succeeds", async () => {
        process.env[envKey] = "sk-old-key";
        mockOpenAiModelsList.mockResolvedValueOnce({ data: [remoteModel] });

        const { models } = await getCustomModels(provider, "sk-new-valid");

        expect(MockOpenAI).toHaveBeenCalledWith(
          expect.objectContaining({ apiKey: "sk-new-valid" })
        );
        expect(models.some((m) => m.id === remoteModel.id)).toBe(true);
        expect(process.env[envKey]).toBe("sk-new-valid");
      });
    }
  );

  describe.each([
    {
      provider: "localai",
      envKey: "LOCAL_AI_API_KEY",
      basePath: "http://localhost:8080/v1",
      remoteModel: { id: "local-model" },
    },
    {
      provider: "groq",
      envKey: "GROQ_API_KEY",
      basePath: null,
      remoteModel: { id: "llama-3.3-70b-versatile" },
    },
    {
      provider: "groq-stt",
      envKey: "STT_GROQ_API_KEY",
      basePath: null,
      remoteModel: { id: "whisper-large-v3" },
    },
    {
      provider: "litellm",
      envKey: "LITE_LLM_API_KEY",
      basePath: "http://localhost:4000/v1",
      remoteModel: { id: "litellm-model" },
    },
    {
      provider: "mistral",
      envKey: "MISTRAL_API_KEY",
      basePath: null,
      remoteModel: {
        id: "mistral-large-latest",
        name: "mistral-large-latest",
        capabilities: { completion_chat: true },
      },
    },
    {
      provider: "moonshotai",
      envKey: "MOONSHOT_AI_API_KEY",
      basePath: null,
      remoteModel: { id: "moonshot-v1-8k" },
    },
    {
      provider: "zai",
      envKey: "ZAI_API_KEY",
      basePath: null,
      remoteModel: { id: "glm-4.5" },
    },
    {
      provider: "generic-openai",
      envKey: "GENERIC_OPEN_AI_API_KEY",
      basePath: "http://localhost:8000/v1",
      remoteModel: { id: "vllm-model" },
    },
    {
      provider: "bedrock",
      envKey: "AWS_BEDROCK_LLM_API_KEY",
      basePath: null,
      remoteModel: { id: "anthropic.claude-3-5-sonnet" },
    },
  ])(
    "OpenAI-SDK provider $provider ($envKey)",
    ({ provider, envKey, basePath, remoteModel }) => {
      beforeEach(() => {
        global.fetch.mockResolvedValue({
          ok: true,
          json: async () => ({ inferenceProfileSummaries: [] }),
        });
      });

      test("preserves existing env key when remote fetch fails", async () => {
        process.env[envKey] = "sk-existing-valid";
        mockOpenAiModelsList.mockRejectedValueOnce(new Error("Unauthorized"));
        global.fetch.mockResolvedValueOnce({ ok: false, status: 401 });

        const { models } = await getCustomModels(
          provider,
          "sk-invalid-key",
          basePath
        );

        expect(models).toEqual([]);
        expect(process.env[envKey]).toBe("sk-existing-valid");
      });

      test.each([true, "********", "****1234"])(
        "preserves existing env key when apiKey is placeholder %p",
        async (placeholder) => {
          process.env[envKey] = "sk-existing-valid";
          mockOpenAiModelsList.mockResolvedValueOnce({ data: [remoteModel] });

          const { models } = await getCustomModels(
            provider,
            placeholder,
            basePath
          );

          expect(MockOpenAI).toHaveBeenCalledWith(
            expect.objectContaining({ apiKey: "sk-existing-valid" })
          );
          expect(models.length).toBeGreaterThan(0);
          expect(process.env[envKey]).toBe("sk-existing-valid");
        }
      );

      test("does not set env key when apiKey is null and env key is unset", async () => {
        delete process.env[envKey];
        mockOpenAiModelsList.mockResolvedValueOnce({ data: [remoteModel] });

        await getCustomModels(provider, null, basePath);

        expect(process.env[envKey]).toBeUndefined();
      });

      test("updates env key when a valid unmasked key succeeds", async () => {
        process.env[envKey] = "sk-old-key";
        mockOpenAiModelsList.mockResolvedValueOnce({ data: [remoteModel] });

        const { models } = await getCustomModels(
          provider,
          "sk-new-valid",
          basePath
        );

        expect(models.length).toBeGreaterThan(0);
        expect(process.env[envKey]).toBe("sk-new-valid");
      });
    }
  );

  describe("Anthropic provider (ANTHROPIC_API_KEY)", () => {
    const remoteModel = {
      id: "claude-sonnet-4-5",
      display_name: "Claude Sonnet 4.5",
      type: "model",
    };

    test("preserves existing env key on remote failure and masked/boolean placeholders", async () => {
      process.env.ANTHROPIC_API_KEY = "sk-ant-existing";
      mockAnthropicModelsList.mockRejectedValueOnce(new Error("401"));
      await getCustomModels("anthropic", "sk-ant-bad");
      expect(process.env.ANTHROPIC_API_KEY).toBe("sk-ant-existing");

      for (const placeholder of [true, "********", "****1234"]) {
        mockAnthropicModelsList.mockResolvedValueOnce({ data: [remoteModel] });
        await getCustomModels("anthropic", placeholder);
        expect(MockAnthropic).toHaveBeenLastCalledWith({
          apiKey: "sk-ant-existing",
        });
        expect(process.env.ANTHROPIC_API_KEY).toBe("sk-ant-existing");
      }
    });

    test("updates ANTHROPIC_API_KEY when a valid unmasked key succeeds", async () => {
      process.env.ANTHROPIC_API_KEY = "sk-ant-old";
      mockAnthropicModelsList.mockResolvedValueOnce({ data: [remoteModel] });

      const { models } = await getCustomModels("anthropic", "sk-ant-new");

      expect(models).toEqual([
        { id: "claude-sonnet-4-5", name: "Claude Sonnet 4.5" },
      ]);
      expect(process.env.ANTHROPIC_API_KEY).toBe("sk-ant-new");
    });
  });

  describe.each([
    {
      provider: "ollama",
      envKey: "OLLAMA_AUTH_TOKEN",
      basePath: "http://localhost:11434",
    },
    {
      provider: "llmman",
      envKey: "LLMMAN_AUTH_TOKEN",
      basePath: "http://localhost:11435",
    },
  ])(
    "fetch-based tag provider $provider ($envKey)",
    ({ provider, envKey, basePath }) => {
      test("preserves existing token on fetch error and masked/boolean placeholders", async () => {
        process.env[envKey] = "tok-existing";
        global.fetch.mockResolvedValueOnce({ ok: false, status: 401 });
        await getCustomModels(provider, "tok-bad", basePath);
        expect(process.env[envKey]).toBe("tok-existing");

        for (const placeholder of [true, "********", "****1234"]) {
          global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ models: [{ name: "llama3:latest" }] }),
          });
          await getCustomModels(provider, placeholder, basePath);
          expect(global.fetch).toHaveBeenLastCalledWith(
            `${basePath}/api/tags`,
            { headers: { Authorization: "Bearer tok-existing" } }
          );
          expect(process.env[envKey]).toBe("tok-existing");
        }
      });

      test("updates token when a valid unmasked token succeeds", async () => {
        process.env[envKey] = "tok-old";
        global.fetch.mockResolvedValueOnce({
          ok: true,
          json: async () => ({ models: [{ name: "llama3:latest" }] }),
        });

        await getCustomModels(provider, "tok-new", basePath);

        expect(process.env[envKey]).toBe("tok-new");
      });
    }
  );

  describe("Deepgram STT provider (STT_DEEPGRAM_API_KEY)", () => {
    const okPayload = {
      stt: [{ canonical_name: "nova-2", batch: true }],
    };

    test("preserves existing key on HTTP failure and masked/boolean placeholders", async () => {
      process.env.STT_DEEPGRAM_API_KEY = "dg-existing";
      global.fetch.mockResolvedValueOnce({ ok: false, status: 401 });
      await getCustomModels("deepgram-stt", "dg-invalid");
      expect(process.env.STT_DEEPGRAM_API_KEY).toBe("dg-existing");

      for (const placeholder of [true, "********", "****1234"]) {
        global.fetch.mockResolvedValueOnce({
          ok: true,
          json: async () => okPayload,
        });
        await getCustomModels("deepgram-stt", placeholder);
        expect(global.fetch).toHaveBeenLastCalledWith(
          "https://api.deepgram.com/v1/models",
          expect.objectContaining({
            headers: { Authorization: "Token dg-existing" },
          })
        );
        expect(process.env.STT_DEEPGRAM_API_KEY).toBe("dg-existing");
      }
    });

    test("updates STT_DEEPGRAM_API_KEY when a valid unmasked key succeeds", async () => {
      process.env.STT_DEEPGRAM_API_KEY = "dg-old";
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => okPayload,
      });

      const { models } = await getCustomModels("deepgram-stt", "dg-new");

      expect(models).toHaveLength(1);
      expect(process.env.STT_DEEPGRAM_API_KEY).toBe("dg-new");
    });
  });

  describe("helper-delegated providers (togetherai, elevenlabs-tts, gemini)", () => {
    test("togetherai preserves key on failure/placeholders and updates on valid key", async () => {
      process.env.TOGETHER_AI_API_KEY = "tog-existing";
      mockTogetherAiModels.mockRejectedValueOnce(new Error("401"));
      await getCustomModels("togetherai", "tog-bad");
      expect(process.env.TOGETHER_AI_API_KEY).toBe("tog-existing");

      for (const placeholder of [true, "********", "****1234"]) {
        mockTogetherAiModels.mockResolvedValueOnce([
          { id: "meta-llama/Llama-3-70b" },
        ]);
        await getCustomModels("togetherai", placeholder);
        expect(mockTogetherAiModels).toHaveBeenLastCalledWith("tog-existing");
        expect(process.env.TOGETHER_AI_API_KEY).toBe("tog-existing");
      }

      mockTogetherAiModels.mockResolvedValueOnce([
        { id: "meta-llama/Llama-3-70b" },
      ]);
      await getCustomModels("togetherai", "tog-new");
      expect(process.env.TOGETHER_AI_API_KEY).toBe("tog-new");
    });

    test("elevenlabs-tts preserves key on fallback/placeholders and updates on valid key", async () => {
      process.env.TTS_ELEVEN_LABS_KEY = "xi-existing";
      mockElevenLabsVoices.mockResolvedValueOnce([]);
      const fallback = await getCustomModels("elevenlabs-tts", "xi-bad");
      expect(fallback.models[0].id).toBe("21m00Tcm4TlvDq8ikWAM");
      expect(process.env.TTS_ELEVEN_LABS_KEY).toBe("xi-existing");

      for (const placeholder of [true, "********", "****1234"]) {
        mockElevenLabsVoices.mockResolvedValueOnce([
          { voice_id: "v1", category: "premade", name: "Voice 1" },
        ]);
        await getCustomModels("elevenlabs-tts", placeholder);
        expect(mockElevenLabsVoices).toHaveBeenLastCalledWith("xi-existing");
        expect(process.env.TTS_ELEVEN_LABS_KEY).toBe("xi-existing");
      }

      mockElevenLabsVoices.mockResolvedValueOnce([
        { voice_id: "v1", category: "premade", name: "Voice 1" },
      ]);
      await getCustomModels("elevenlabs-tts", "xi-new");
      expect(process.env.TTS_ELEVEN_LABS_KEY).toBe("xi-new");
    });

    test("gemini preserves key on failure/placeholders and updates on valid key", async () => {
      process.env.GEMINI_API_KEY = "gem-existing";
      mockGeminiFetchModels.mockResolvedValueOnce([]);
      await getCustomModels("gemini", "gem-bad");
      expect(process.env.GEMINI_API_KEY).toBe("gem-existing");

      for (const placeholder of [true, "********", "****1234"]) {
        mockGeminiFetchModels.mockResolvedValueOnce([
          { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash" },
        ]);
        await getCustomModels("gemini", placeholder);
        expect(mockGeminiFetchModels).toHaveBeenLastCalledWith("gem-existing");
        expect(process.env.GEMINI_API_KEY).toBe("gem-existing");
      }

      mockGeminiFetchModels.mockResolvedValueOnce([
        { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash" },
      ]);
      await getCustomModels("gemini", "gem-new");
      expect(process.env.GEMINI_API_KEY).toBe("gem-new");
    });
  });
});
