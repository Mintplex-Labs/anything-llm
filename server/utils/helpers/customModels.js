const { fetchOpenRouterModels } = require("../AiProviders/openRouter");
const {
  fetchOpenRouterEmbeddingModels,
} = require("../EmbeddingEngines/openRouter");
const { fetchApiPieModels } = require("../AiProviders/apipie");
const { perplexityModels } = require("../AiProviders/perplexity");
const { fireworksAiModels } = require("../AiProviders/fireworksAi");
const { ElevenLabsTTS } = require("../TextToSpeech/elevenLabs");
const { fetchNovitaModels } = require("../AiProviders/novita");
const { parseLMStudioBasePath } = require("../AiProviders/lmStudio");
const { parseNvidiaNimBasePath } = require("../AiProviders/nvidiaNim");
const { fetchPPIOModels } = require("../AiProviders/ppio");
const { GeminiLLM } = require("../AiProviders/gemini");
const { fetchCometApiModels } = require("../AiProviders/cometapi");
const { getAllLemonadeModels } = require("../AiProviders/lemonade");

const SUPPORT_CUSTOM_MODELS = [
  "openai",
  "anthropic",
  "localai",
  "ollama",
  "togetherai",
  "fireworksai",
  "nvidia-nim",
  "mistral",
  "perplexity",
  "openrouter",
  "lmstudio",
  "koboldcpp",
  "litellm",
  "elevenlabs-tts",
  "groq",
  "deepseek",
  "apipie",
  "novita",
  "cometapi",
  "xai",
  "gemini",
  "ppio",
  "moonshotai",
  "foundry",
  "cohere",
  "zai",
  "giteeai",
  "llmman",
  "privatemode",
  "sambanova",
  "lemonade",
  "embedded_lemonade",
  "embedded_lemonade-all",
  "minimax",
  "cerebras",
  "omlx",
  "bedrock",
  "generic-openai",
  "vertex",
  // Image Generation Engines
  // These are suffixed with `-imggen` so that a provider that supports both
  // chat and image generation (eg: ollama) can return only its image-capable
  // models for this key.
  "openai-imggen",
  "openrouter-imggen",
  "ollama-imggen",
  "lemonade-imggen",
  "localai-imggen",
  "llmman-imggen",
  "gemini-imggen",
  "minimax-imggen",
  // Embedding Engines
  "native-embedder",
  "cohere-embedder",
  "openrouter-embedder",
  "lemonade-embedder",
  // STT Engines
  "openai-stt",
  "deepgram-stt",
  "lemonade-stt",
  "groq-stt",
  // TTS Engines
  "kokoro-tts",
];

async function getCustomModels(
  provider = "",
  apiKey = null,
  basePath = null,
  options = {}
) {
  if (!SUPPORT_CUSTOM_MODELS.includes(provider))
    return { models: [], error: "Invalid provider for custom models" };

  switch (provider) {
    case "openai":
      return await openAiModels(apiKey);
    case "openai-stt":
      return await openAiSttModels(apiKey);
    case "anthropic":
      return await anthropicModels(apiKey);
    case "localai":
      return await localAIModels(basePath, apiKey);
    case "ollama":
      return await ollamaAIModels(basePath, apiKey);
    case "togetherai":
      return await getTogetherAiModels(apiKey);
    case "fireworksai":
      return await getFireworksAiModels(apiKey);
    case "mistral":
      return await getMistralModels(apiKey);
    case "perplexity":
      return await getPerplexityModels();
    case "openrouter":
      return await getOpenRouterModels();
    case "lmstudio":
      return await getLMStudioModels(basePath, apiKey);
    case "koboldcpp":
      return await getKoboldCPPModels(basePath);
    case "litellm":
      return await liteLLMModels(basePath, apiKey);
    case "elevenlabs-tts":
      return await getElevenLabsModels(apiKey);
    case "groq":
      return await getGroqAiModels(apiKey);
    case "deepseek":
      return await getDeepSeekModels(apiKey);
    case "apipie":
      return await getAPIPieModels(apiKey);
    case "novita":
      return await getNovitaModels();
    case "cometapi":
      return await getCometApiModels(apiKey);
    case "xai":
      return await getXAIModels(apiKey);
    case "nvidia-nim":
      return await getNvidiaNimModels(basePath);
    case "gemini":
      return await getGeminiModels(apiKey);
    case "ppio":
      return await getPPIOModels(apiKey);
    case "moonshotai":
      return await getMoonshotAiModels(apiKey);
    case "foundry":
      return await getFoundryModels(basePath);
    case "cohere":
      return await getCohereModels(apiKey, "chat");
    case "zai":
      return await getZAiModels(apiKey);
    case "openai-imggen":
      return await getOpenAiImageModels(apiKey);
    case "openrouter-imggen":
      return await getOpenRouterImageModels();
    case "ollama-imggen":
      return await getOllamaImageModels(basePath, apiKey);
    case "lemonade-imggen":
      return await getLemonadeModels(
        basePath,
        "image",
        unmaskedSecret(apiKey) || process.env.IMAGE_GEN_LEMONADE_API_KEY || null
      );
    case "localai-imggen":
      return await getLocalAiImageModels(basePath, apiKey);
    case "llmman-imggen":
      return await getLlmmanImageModels(basePath, apiKey);
    case "gemini-imggen":
      return await getGeminiImageModels(apiKey);
    case "minimax-imggen":
      // MiniMax's /models endpoint does not list its image models.
      return {
        models: [
          { id: "MiniMax-H3-Image", name: "MiniMax-H3-Image" },
          {
            id: "MiniMax-H3-Image-Highspeed",
            name: "MiniMax-H3-Image-Highspeed",
          },
        ],
        error: null,
      };
    case "native-embedder":
      return await getNativeEmbedderModels();
    case "cohere-embedder":
      return await getCohereModels(apiKey, "embed");
    case "openrouter-embedder":
      return await getOpenRouterEmbeddingModels();
    case "giteeai":
      return await getGiteeAIModels(apiKey);
    case "llmman":
      return await llmmanModels(basePath, apiKey);
    case "privatemode":
      return await getPrivatemodeModels(basePath, apiKey, "generate");
    case "sambanova":
      return await getSambaNovaModels(apiKey);
    case "lemonade":
      return await getLemonadeModels(basePath);
    case "embedded_lemonade":
    case "embedded_lemonade-all":
      return await require("../AiProviders/embeddedLemonade").getEmbeddedLemonadeModels(
        provider === "embedded_lemonade-all"
      );
    case "lemonade-stt":
      return await getLemonadeSTTModels(basePath);
    case "lemonade-embedder":
      return await getLemonadeModels(basePath, "embedding");
    case "omlx":
      return await getOMLXModels(basePath, apiKey);
    case "minimax":
      return await getMinimaxModels(apiKey);
    case "cerebras":
      return await getCerebrasModels();
    case "bedrock":
      return await getBedrockModels(apiKey, options);
    case "vertex":
      return await getVertexModels();
    case "generic-openai":
      return await getGenericOpenAiModels(basePath, apiKey);
    case "deepgram-stt":
      return await getDeepgramSTTModels(apiKey);
    case "groq-stt":
      return await getGroqSTTModels(apiKey);
    case "kokoro-tts":
      return await kokoroTtsVoices(basePath, apiKey);
    default:
      return { models: [], error: "Invalid provider for custom models" };
  }
}

async function openAiModels(_apiKey = null) {
  const { OpenAI: OpenAIApi } = require("openai");
  const providedKey = unmaskedSecret(_apiKey);
  const openai = new OpenAIApi({
    apiKey: providedKey || process.env.OPEN_AI_KEY,
  });
  let fetchSucceeded = true;
  const allModels = await openai.models
    .list()
    .then((results) => results.data)
    .catch((e) => {
      fetchSucceeded = false;
      console.error(`OpenAI:listModels`, e.message);
      return [
        {
          name: "gpt-6.1-sol",
          id: "gpt-6.1-sol",
          object: "model",
          created: 1677610602,
          owned_by: "openai",
          organization: "OpenAi",
        },
        {
          name: "gpt-6-luna",
          id: "gpt-6-luna",
          object: "model",
          created: 1677610602,
          owned_by: "openai",
          organization: "OpenAi",
        },
        {
          name: "gpt-5.6-sol",
          id: "gpt-5.6-sol",
          object: "model",
          created: 1677610602,
          owned_by: "openai",
          organization: "OpenAi",
        },
        {
          name: "gpt-5.6-terra",
          id: "gpt-5.6-terra",
          object: "model",
          created: 1677610602,
          owned_by: "openai",
          organization: "OpenAi",
        },
        {
          name: "gpt-5.6-luna",
          id: "gpt-5.6-luna",
          object: "model",
          created: 1677610602,
          owned_by: "openai",
          organization: "OpenAi",
        },
      ];
    });

  const gpts = allModels
    .filter(
      (model) =>
        (model.id.includes("gpt") && !model.id.startsWith("ft:")) ||
        model.id.startsWith("o") // o1, o1-mini, o3, etc
    )
    .filter(
      (model) =>
        !model.id.includes("vision") &&
        !model.id.includes("instruct") &&
        !model.id.includes("audio") &&
        !model.id.includes("realtime") &&
        !model.id.includes("image") &&
        !model.id.includes("moderation") &&
        !model.id.includes("transcribe")
    )
    .map((model) => {
      return {
        ...model,
        name: model.id,
        organization: "OpenAi",
      };
    });

  const customModels = allModels
    .filter(
      (model) =>
        !model.owned_by.includes("openai") && model.owned_by !== "system"
    )
    .map((model) => {
      return {
        ...model,
        name: model.id,
        organization: "Your Fine-Tunes",
      };
    });

  // Api Key was successful so lets save it for future uses
  if (
    fetchSucceeded &&
    (gpts.length > 0 || customModels.length > 0) &&
    providedKey
  )
    process.env.OPEN_AI_KEY = providedKey;
  return { models: [...gpts, ...customModels], error: null };
}

async function openAiSttModels(apiKey = null) {
  const fallback = [
    { id: "gpt-transcribe", name: "gpt-transcribe", organization: "OpenAi" },
    { id: "whisper-1", name: "whisper-1", organization: "OpenAi" },
    {
      id: "gpt-4o-transcribe",
      name: "gpt-4o-transcribe",
      organization: "OpenAi",
    },
    {
      id: "gpt-4o-mini-transcribe",
      name: "gpt-4o-mini-transcribe",
      organization: "OpenAi",
    },
  ];

  const { OpenAI: OpenAIApi } = require("openai");
  const openai = new OpenAIApi({
    apiKey: apiKey || process.env.OPEN_AI_KEY,
  });

  const allModels = await openai.models
    .list()
    .then((results) => results.data)
    .catch((e) => {
      console.error(`OpenAI:listModels (stt)`, e.message);
      return null;
    });

  if (!allModels) return { models: fallback, error: null };

  // The /v1/models response has no category/type field, so we filter by id.
  // Realtime and live variants use a separate streaming API and are not compatible
  // with the audio.transcriptions.create endpoint we use server-side.
  const models = allModels
    .filter(
      (m) =>
        (m.id.includes("whisper") || m.id.includes("transcribe")) &&
        !m.id.includes("realtime") &&
        !m.id.includes("live")
    )
    .map((m) => ({ ...m, name: m.id, organization: "OpenAi" }));

  return { models: models.length ? models : fallback, error: null };
}

async function anthropicModels(_apiKey = null) {
  const providedKey = unmaskedSecret(_apiKey);
  const apiKey = providedKey || process.env.ANTHROPIC_API_KEY || null;
  const AnthropicAI = require("@anthropic-ai/sdk");
  const anthropic = new AnthropicAI({ apiKey });
  const models = await anthropic.models
    .list()
    .then((results) => results.data)
    .then((models) => {
      return models
        .filter((model) => model.type === "model")
        .map((model) => {
          return {
            id: model.id,
            name: model.display_name,
          };
        });
    })
    .catch((e) => {
      console.error(`Anthropic:listModels`, e.message);
      return [];
    });

  // Api Key was successful so lets save it for future uses
  if (models.length > 0 && providedKey)
    process.env.ANTHROPIC_API_KEY = providedKey;
  return { models, error: null };
}

async function localAIModels(basePath = null, _apiKey = null) {
  const { OpenAI: OpenAIApi } = require("openai");
  const providedKey = unmaskedSecret(_apiKey);
  const openai = new OpenAIApi({
    baseURL: basePath || process.env.LOCAL_AI_BASE_PATH,
    apiKey: providedKey || process.env.LOCAL_AI_API_KEY || null,
  });
  const models = await openai.models
    .list()
    .then((results) => results.data)
    .catch((e) => {
      console.error(`LocalAI:listModels`, e.message);
      return [];
    });

  // Api Key was successful so lets save it for future uses
  if (models.length > 0 && providedKey)
    process.env.LOCAL_AI_API_KEY = providedKey;
  return { models, error: null };
}

async function getGroqAiModels(_apiKey = null) {
  const { OpenAI: OpenAIApi } = require("openai");
  const providedKey = unmaskedSecret(_apiKey);
  const apiKey = providedKey || process.env.GROQ_API_KEY || null;
  const openai = new OpenAIApi({
    baseURL: "https://api.groq.com/openai/v1",
    apiKey,
  });
  const models = (
    await openai.models
      .list()
      .then((results) => results.data)
      .catch((e) => {
        console.error(`GroqAi:listModels`, e.message);
        return [];
      })
  ).filter(
    (model) => !model.id.includes("whisper") && !model.id.includes("tool-use")
  );

  // Api Key was successful so lets save it for future uses
  if (models.length > 0 && providedKey) process.env.GROQ_API_KEY = providedKey;
  return { models, error: null };
}

async function getGroqSTTModels(_apiKey = null) {
  const { OpenAI: OpenAIApi } = require("openai");
  const providedKey = unmaskedSecret(_apiKey);
  const apiKey = providedKey || process.env.STT_GROQ_API_KEY || null;

  const openai = new OpenAIApi({
    baseURL: "https://api.groq.com/openai/v1",
    apiKey,
  });
  const models = (
    await openai.models
      .list()
      .then((results) => results.data)
      .catch((e) => {
        console.error(`GroqSTT:listModels`, e.message);
        return [];
      })
  ).filter((model) => model.id.includes("whisper"));

  // Api Key was successful so lets save it for future uses
  if (models.length > 0 && providedKey)
    process.env.STT_GROQ_API_KEY = providedKey;
  return { models, error: null };
}

async function liteLLMModels(basePath = null, _apiKey = null) {
  const { OpenAI: OpenAIApi } = require("openai");
  const providedKey = unmaskedSecret(_apiKey);
  const openai = new OpenAIApi({
    baseURL: basePath || process.env.LITE_LLM_BASE_PATH,
    apiKey: providedKey || process.env.LITE_LLM_API_KEY || null,
  });
  const models = await openai.models
    .list()
    .then((results) => results.data)
    .catch((e) => {
      console.error(`LiteLLM:listModels`, e.message);
      return [];
    });

  // Api Key was successful so lets save it for future uses
  if (models.length > 0 && providedKey)
    process.env.LITE_LLM_API_KEY = providedKey;
  return { models, error: null };
}

async function getLMStudioModels(basePath = null, _apiKey = null) {
  try {
    const apiKey =
      _apiKey === true
        ? process.env.LMSTUDIO_AUTH_TOKEN
        : _apiKey || process.env.LMSTUDIO_AUTH_TOKEN || null;

    const { OpenAI: OpenAIApi } = require("openai");
    const openai = new OpenAIApi({
      baseURL: parseLMStudioBasePath(
        basePath || process.env.LMSTUDIO_BASE_PATH
      ),
      apiKey: apiKey || null,
    });
    const models = await openai.models
      .list()
      .then((results) => results.data)
      .catch((e) => {
        console.error(`LMStudio:listModels`, e.message);
        return [];
      });

    return { models, error: null };
  } catch (e) {
    console.error(`LMStudio:getLMStudioModels`, e.message);
    return { models: [], error: "Could not fetch LMStudio Models" };
  }
}

async function getKoboldCPPModels(basePath = null) {
  try {
    const { OpenAI: OpenAIApi } = require("openai");
    const openai = new OpenAIApi({
      baseURL: basePath || process.env.KOBOLD_CPP_BASE_PATH,
      apiKey: null,
    });
    const models = await openai.models
      .list()
      .then((results) => results.data)
      .catch((e) => {
        console.error(`KoboldCPP:listModels`, e.message);
        return [];
      });

    return { models, error: null };
  } catch (e) {
    console.error(`KoboldCPP:getKoboldCPPModels`, e.message);
    return { models: [], error: "Could not fetch KoboldCPP Models" };
  }
}

async function ollamaAIModels(basePath = null, _authToken = null) {
  let url;
  try {
    let urlPath = basePath ?? process.env.OLLAMA_BASE_PATH;
    new URL(urlPath);
    if (urlPath.split("").slice(-1)?.[0] === "/")
      throw new Error("BasePath Cannot end in /!");
    url = urlPath;
  } catch {
    return { models: [], error: "Not a valid URL." };
  }

  const providedToken = unmaskedSecret(_authToken);
  const authToken = providedToken || process.env.OLLAMA_AUTH_TOKEN || null;
  const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};
  const models = await fetch(`${url}/api/tags`, { headers: headers })
    .then((res) => {
      if (!res.ok)
        throw new Error(`Could not reach Ollama server! ${res.status}`);
      return res.json();
    })
    .then((data) => data?.models || [])
    .then((models) =>
      models.map((model) => {
        return { id: model.name };
      })
    )
    .catch((e) => {
      console.error(e);
      return [];
    });

  // Api Key was successful so lets save it for future uses
  if (models.length > 0 && providedToken)
    process.env.OLLAMA_AUTH_TOKEN = providedToken;
  return { models, error: null };
}

async function getTogetherAiModels(apiKey = null) {
  const providedKey = unmaskedSecret(apiKey);
  const _apiKey = providedKey || process.env.TOGETHER_AI_API_KEY || null;
  try {
    const { togetherAiModels } = require("../AiProviders/togetherAi");
    const models = await togetherAiModels(_apiKey);
    if (models.length > 0 && providedKey)
      process.env.TOGETHER_AI_API_KEY = providedKey;
    return { models, error: null };
  } catch (error) {
    console.error("Error in getTogetherAiModels:", error);
    return { models: [], error: "Failed to fetch Together AI models" };
  }
}

async function getFireworksAiModels(apiKey = null) {
  const knownModels = await fireworksAiModels(
    apiKey === true ? process.env.FIREWORKS_AI_LLM_API_KEY : apiKey
  );
  if (!Object.keys(knownModels).length === 0)
    return { models: [], error: null };

  const models = Object.values(knownModels).map((model) => {
    return {
      id: model.id,
      organization: model.organization,
      name: model.name,
    };
  });
  return { models, error: null };
}

async function getPerplexityModels() {
  const knownModels = perplexityModels();
  if (!Object.keys(knownModels).length === 0)
    return { models: [], error: null };

  const models = Object.values(knownModels).map((model) => {
    return {
      id: model.id,
      name: model.name,
    };
  });
  return { models, error: null };
}

async function getOpenRouterModels() {
  const knownModels = await fetchOpenRouterModels();
  if (!Object.keys(knownModels).length === 0)
    return { models: [], error: null };

  const models = Object.values(knownModels).map((model) => {
    return {
      id: model.id,
      organization: model.organization,
      name: model.name,
    };
  });
  return { models, error: null };
}

async function getNovitaModels() {
  const knownModels = await fetchNovitaModels();
  if (!Object.keys(knownModels).length === 0)
    return { models: [], error: null };
  const models = Object.values(knownModels).map((model) => {
    return {
      id: model.id,
      organization: model.organization,
      name: model.name,
    };
  });
  return { models, error: null };
}

async function getCometApiModels(_apiKey = null) {
  const apiKey =
    _apiKey === true
      ? process.env.COMETAPI_LLM_API_KEY
      : _apiKey || process.env.COMETAPI_LLM_API_KEY || null;
  const knownModels = await fetchCometApiModels(apiKey);
  if (!Object.keys(knownModels).length === 0)
    return { models: [], error: null };
  const models = Object.values(knownModels).map((model) => {
    return {
      id: model.id,
      organization: model.organization,
      name: model.name,
    };
  });
  return { models, error: null };
}

async function getAPIPieModels(apiKey = null) {
  const knownModels = await fetchApiPieModels(apiKey);
  if (!Object.keys(knownModels).length === 0)
    return { models: [], error: null };

  const models = Object.values(knownModels)
    .filter((model) => {
      // Filter for chat models
      return (
        model.subtype &&
        (model.subtype.includes("chat") || model.subtype.includes("chatx"))
      );
    })
    .map((model) => {
      return {
        id: model.id,
        organization: model.organization,
        name: model.name,
      };
    });
  return { models, error: null };
}

async function getMistralModels(_apiKey = null) {
  const { OpenAI: OpenAIApi } = require("openai");
  const providedKey = unmaskedSecret(_apiKey);
  const openai = new OpenAIApi({
    apiKey: providedKey || process.env.MISTRAL_API_KEY || null,
    baseURL: "https://api.mistral.ai/v1",
  });
  const models = await openai.models
    .list()
    .then((results) => {
      // Every alias of a model is listed as its own entry sharing the model's
      // `name`, so only one entry per name is kept - the canonical id when listed.
      const chatModels = new Map();
      for (const model of results.data) {
        if (!model.capabilities?.completion_chat) continue;
        const name = model.name || model.id;
        if (chatModels.has(name) && model.id !== name) continue;
        chatModels.set(name, { id: model.id, name: model.id });
      }
      return Array.from(chatModels.values());
    })
    .catch((e) => {
      console.error(`Mistral:listModels`, e.message);
      return [];
    });

  // Api Key was successful so lets save it for future uses
  if (models.length > 0 && providedKey)
    process.env.MISTRAL_API_KEY = providedKey;
  return { models, error: null };
}

async function getElevenLabsModels(_apiKey = null) {
  const providedKey = unmaskedSecret(_apiKey);
  const apiKey = providedKey || process.env.TTS_ELEVEN_LABS_KEY || null;
  const models = (await ElevenLabsTTS.voices(apiKey)).map((model) => {
    return {
      id: model.voice_id,
      organization: model.category,
      name: model.name,
    };
  });

  if (models.length === 0) {
    return {
      models: [
        {
          id: "21m00Tcm4TlvDq8ikWAM",
          organization: "premade",
          name: "Rachel (default)",
        },
      ],
      error: null,
    };
  }

  if (models.length > 0 && providedKey)
    process.env.TTS_ELEVEN_LABS_KEY = providedKey;
  return { models, error: null };
}

async function getMinimaxModels(_apiKey = null) {
  const { OpenAI: OpenAIApi } = require("openai");
  const providedKey = unmaskedSecret(_apiKey);
  const apiKey = providedKey || process.env.MINIMAX_API_KEY || null;
  const openai = new OpenAIApi({
    baseURL: "https://api.minimax.io/v1",
    apiKey,
  });
  let fetchSucceeded = true;
  const models = await openai.models
    .list()
    .then((results) => results.data)
    .then((models) =>
      models.map((model) => ({
        id: model.id,
        name: model.id,
        organization: model.owned_by || "minimax",
      }))
    )
    .catch((e) => {
      fetchSucceeded = false;
      console.error(`Minimax:listModels`, e.message);
      return [
        {
          id: "MiniMax-M2.7",
          name: "MiniMax-M2.7",
          organization: "minimax",
        },
        {
          id: "MiniMax-M2.7-highspeed",
          name: "MiniMax-M2.7-highspeed",
          organization: "minimax",
        },
        {
          id: "MiniMax-M2.5",
          name: "MiniMax-M2.5",
          organization: "minimax",
        },
        {
          id: "MiniMax-M2.5-highspeed",
          name: "MiniMax-M2.5-highspeed",
          organization: "minimax",
        },
        {
          id: "MiniMax-M2.1",
          name: "MiniMax-M2.1",
          organization: "minimax",
        },
        {
          id: "MiniMax-M2.1-highspeed",
          name: "MiniMax-M2.1-highspeed",
          organization: "minimax",
        },
        {
          id: "MiniMax-M2",
          name: "MiniMax-M2",
          organization: "minimax",
        },
      ];
    });

  // Api Key was successful so lets save it for future uses
  if (fetchSucceeded && models.length > 0 && providedKey)
    process.env.MINIMAX_API_KEY = providedKey;
  return { models, error: null };
}

async function getDeepSeekModels(_apiKey = null) {
  const { OpenAI: OpenAIApi } = require("openai");
  const providedKey = unmaskedSecret(_apiKey);
  const openai = new OpenAIApi({
    apiKey: providedKey || process.env.DEEPSEEK_API_KEY,
    baseURL: "https://api.deepseek.com/v1",
  });
  let fetchSucceeded = true;
  const models = await openai.models
    .list()
    .then((results) => results.data)
    .then((models) =>
      models.map((model) => ({
        id: model.id,
        name: model.id,
        organization: model.owned_by,
      }))
    )
    .catch((e) => {
      fetchSucceeded = false;
      console.error(`DeepSeek:listModels`, e.message);
      return [
        {
          id: "deepseek-flash",
          name: "deepseek-flash",
          organization: "deepseek",
        },
        {
          id: "deepseek-v4-pro",
          name: "deepseek-v4-pro",
          organization: "deepseek",
        },
      ];
    });

  if (fetchSucceeded && models.length > 0 && providedKey)
    process.env.DEEPSEEK_API_KEY = providedKey;
  return { models, error: null };
}

async function getGiteeAIModels() {
  const { giteeAiModels } = require("../AiProviders/giteeai");
  const modelMap = await giteeAiModels();
  if (!Object.keys(modelMap).length === 0) return { models: [], error: null };
  const models = Object.values(modelMap).map((model) => {
    return {
      id: model.id,
      organization: model.organization ?? "GiteeAI",
      name: model.id,
    };
  });
  return { models, error: null };
}

async function getXAIModels(_apiKey = null) {
  const { OpenAI: OpenAIApi } = require("openai");
  const providedKey = unmaskedSecret(_apiKey);
  const apiKey = providedKey || process.env.XAI_LLM_API_KEY || null;
  const openai = new OpenAIApi({
    baseURL: "https://api.x.ai/v1",
    apiKey,
  });
  let fetchSucceeded = true;
  const models = await openai.models
    .list()
    .then((results) => results.data)
    .catch((e) => {
      fetchSucceeded = false;
      console.error(`XAI:listModels`, e.message);
      return [
        {
          created: 1725148800,
          id: "grok-beta",
          object: "model",
          owned_by: "xai",
        },
      ];
    });

  // Api Key was successful so lets save it for future uses
  if (fetchSucceeded && models.length > 0 && providedKey)
    process.env.XAI_LLM_API_KEY = providedKey;
  return { models, error: null };
}

async function getNvidiaNimModels(basePath = null) {
  try {
    const { OpenAI: OpenAIApi } = require("openai");
    const openai = new OpenAIApi({
      baseURL: parseNvidiaNimBasePath(
        basePath ?? process.env.NVIDIA_NIM_LLM_BASE_PATH
      ),
      apiKey: null,
    });
    const modelResponse = await openai.models
      .list()
      .then((results) => results.data)
      .catch((e) => {
        throw new Error(e.message);
      });

    const models = modelResponse.map((model) => {
      return {
        id: model.id,
        name: model.id,
        organization: model.owned_by,
      };
    });

    return { models, error: null };
  } catch (e) {
    console.error(`NVIDIA NIM:getNvidiaNimModels`, e.message);
    return { models: [], error: "Could not fetch NVIDIA NIM Models" };
  }
}

async function getGeminiModels(_apiKey = null) {
  const providedKey = unmaskedSecret(_apiKey);
  const apiKey = providedKey || process.env.GEMINI_API_KEY || null;
  const models = await GeminiLLM.fetchModels(apiKey);
  // Api Key was successful so lets save it for future uses
  if (models.length > 0 && providedKey)
    process.env.GEMINI_API_KEY = providedKey;
  return { models, error: null };
}

async function getPPIOModels() {
  const ppioModels = await fetchPPIOModels();
  if (!Object.keys(ppioModels).length === 0) return { models: [], error: null };
  const models = Object.values(ppioModels).map((model) => {
    return {
      id: model.id,
      organization: model.organization,
      name: model.name,
    };
  });
  return { models, error: null };
}

function getNativeEmbedderModels() {
  const { NativeEmbedder } = require("../EmbeddingEngines/native");
  return { models: NativeEmbedder.availableModels(), error: null };
}

async function getMoonshotAiModels(_apiKey = null) {
  const providedKey = unmaskedSecret(_apiKey);
  const apiKey = providedKey || process.env.MOONSHOT_AI_API_KEY || null;

  const { OpenAI: OpenAIApi } = require("openai");
  const openai = new OpenAIApi({
    baseURL: "https://api.moonshot.ai/v1",
    apiKey,
  });
  const models = await openai.models
    .list()
    .then((results) => results.data)
    .catch((e) => {
      console.error(`MoonshotAi:listModels`, e.message);
      return [];
    });

  // Api Key was successful so lets save it for future uses
  if (models.length > 0 && providedKey)
    process.env.MOONSHOT_AI_API_KEY = providedKey;
  return { models, error: null };
}

/**
 * List Foundry models for the model picker.
 *
 * Resolves against whichever management surface this host exposes — see the
 * models module for how that is determined and what each one can report.
 * @see {@link ../AiProviders/foundry/models}
 */
async function getFoundryModels(basePath = null) {
  try {
    const FoundryModels = require("../AiProviders/foundry/models");
    const { models } = await FoundryModels.listModels(
      basePath || process.env.FOUNDRY_BASE_PATH
    );
    return { models, error: null };
  } catch (e) {
    console.error(`Foundry:getFoundryModels`, e.message);
    return { models: [], error: "Could not fetch Foundry Models" };
  }
}

/**
 * Get Cohere models
 * @param {string} _apiKey - The API key to use
 * @param {'chat' | 'embed'} type - The type of model to get
 * @returns {Promise<{models: Array<{id: string, organization: string, name: string}>, error: string | null}>}
 */
async function getCohereModels(_apiKey = null, type = "chat") {
  const apiKey =
    _apiKey === true
      ? process.env.COHERE_API_KEY
      : _apiKey || process.env.COHERE_API_KEY || null;

  // Cohere's models endpoint is queried directly so we can keep filtering by
  // endpoint (chat/embed) which the OpenAI-compatible /models route does not support.
  const models = await fetch(
    `https://api.cohere.com/v1/models?page_size=1000&endpoint=${type}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${apiKey}` },
    }
  )
    .then((res) => res.json())
    .then((data) => data?.models || [])
    .then((models) =>
      models.map((model) => ({
        id: model.name,
        name: model.name,
      }))
    )
    .catch((e) => {
      console.error(`Cohere:listModels`, e.message);
      return [];
    });

  return { models, error: null };
}

async function getZAiModels(_apiKey = null) {
  const { OpenAI: OpenAIApi } = require("openai");
  const providedKey = unmaskedSecret(_apiKey);
  const apiKey = providedKey || process.env.ZAI_API_KEY || null;
  const openai = new OpenAIApi({
    baseURL: "https://api.z.ai/api/paas/v4",
    apiKey,
  });
  const models = await openai.models
    .list()
    .then((results) => results.data)
    .catch((e) => {
      console.error(`Z.AI:listModels`, e.message);
      return [];
    });

  // Api Key was successful so lets save it for future uses
  if (models.length > 0 && providedKey) process.env.ZAI_API_KEY = providedKey;
  return { models, error: null };
}

async function getOpenRouterEmbeddingModels() {
  const knownModels = await fetchOpenRouterEmbeddingModels();
  if (!Object.keys(knownModels).length === 0)
    return { models: [], error: null };

  const models = Object.values(knownModels).map((model) => {
    return {
      id: model.id,
      organization: model.organization,
      name: model.name,
    };
  });
  return { models, error: null };
}

/**
 * Lists the models llmman is serving, via the Ollama API's /api/tags.
 */
async function llmmanModels(basePath = null, _authToken = null) {
  let url;
  try {
    let urlPath = basePath ?? process.env.LLMMAN_BASE_PATH;
    new URL(urlPath);
    if (urlPath.split("").slice(-1)?.[0] === "/")
      throw new Error("BasePath Cannot end in /!");
    url = urlPath;
  } catch {
    return { models: [], error: "Not a valid URL." };
  }

  const providedToken = unmaskedSecret(_authToken);
  const authToken = providedToken || process.env.LLMMAN_AUTH_TOKEN || null;
  const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};
  const models = await fetch(`${url}/api/tags`, { headers: headers })
    .then((res) => {
      if (!res.ok) throw new Error(`Could not reach llmman! ${res.status}`);
      return res.json();
    })
    .then((data) => data?.models || [])
    .then((models) => models.map((model) => ({ id: model.name })))
    .catch((e) => {
      console.error(e);
      return [];
    });

  if (models.length > 0 && providedToken)
    process.env.LLMMAN_AUTH_TOKEN = providedToken;
  return { models, error: null };
}

async function getLemonadeModels(
  basePath = null,
  task = "chat",
  apiKey = null
) {
  try {
    const models = await getAllLemonadeModels(basePath, task, apiKey);
    return { models, error: null };
  } catch (e) {
    console.error(`Lemonade:getLemonadeModels`, e.message);
    return { models: [], error: "Could not fetch Lemonade Models" };
  }
}

async function getLemonadeSTTModels(basePath = null) {
  try {
    const models = await getAllLemonadeModels(basePath, "transcription");
    return { models, error: null };
  } catch (e) {
    console.error(`Lemonade:getLemonadeSTTModels`, e.message);
    return { models: [], error: "Could not fetch Lemonade STT Models" };
  }
}

async function getOMLXModels(basePath = null, _apiKey = null) {
  const { OpenAI } = require("openai");
  const { parseOMLXBasePath } = require("../AiProviders/omlx");
  try {
    const apiKey =
      _apiKey === true
        ? process.env.OMLX_LLM_API_KEY
        : _apiKey || process.env.OMLX_LLM_API_KEY || null;

    const client = new OpenAI({
      baseURL: parseOMLXBasePath(basePath ?? process.env.OMLX_LLM_BASE_PATH),
      apiKey,
    });

    const models = (await client.models.list()).data.map((model) => ({
      id: model.id,
      name: model.id,
      organization: model.owned_by,
    }));

    return {
      models,
      error: null,
    };
  } catch (e) {
    console.error("OMLX:getOMLXModels", e.message);
    return { models: [], error: "Could not fetch OMLX models" };
  }
}

/**
 * Get Deepgram STT models from the Management API.
 * https://api.deepgram.com/v1/models returns { stt: [...], tts: [...] }.
 * @param {string} _apiKey - Deepgram API key. Falls back to STT_DEEPGRAM_API_KEY.
 * @returns {Promise<{models: Array<{id: string, name: string, organization: string}>, error: string | null}>}
 */
async function getDeepgramSTTModels(_apiKey = null) {
  const providedKey = unmaskedSecret(_apiKey);
  const apiKey = providedKey || process.env.STT_DEEPGRAM_API_KEY || null;
  if (!apiKey)
    return { models: [], error: "No Deepgram API key was provided." };

  try {
    const response = await fetch("https://api.deepgram.com/v1/models", {
      method: "GET",
      headers: { Authorization: `Token ${apiKey}` },
    });
    if (!response.ok) throw new Error(`Deepgram returned ${response.status}`);

    let models = new Map();
    const data = await response.json();
    (data?.stt ?? [])
      .filter((m) => m.batch !== false)
      .forEach((m) => {
        if (models.has(m.canonical_name)) return;
        models.set(m.canonical_name, {
          id: m.canonical_name,
          name: m.canonical_name,
          organization: "Deepgram",
        });
      });

    models = Array.from(models.values());
    // Api Key was successful so lets save it for future uses
    if (models.length > 0 && providedKey)
      process.env.STT_DEEPGRAM_API_KEY = providedKey;
    return { models, error: null };
  } catch (e) {
    console.error(`Deepgram:getDeepgramSTTModels`, e.message);
    return { models: [], error: "Could not fetch Deepgram STT models" };
  }
}

/**
 * Get Privatemode models
 * @param {string} basePath - The base path of the Privatemode endpoint.
 * @param {string} _apiKey - The API key to use
 * @param {'any' | 'generate' | 'embed' | 'transcribe'} task - The task to fetch the models for.
 * @returns {Promise<{models: Array<{id: string, organization: string, name: string}>, error: string | null}>}
 */
async function getPrivatemodeModels(
  basePath = null,
  _apiKey = null,
  task = "any"
) {
  try {
    const apiKey =
      _apiKey === true
        ? process.env.PRIVATEMODE_LLM_API_KEY
        : _apiKey || process.env.PRIVATEMODE_LLM_API_KEY || null;
    const { PrivatemodeLLM } = require("../AiProviders/privatemode");
    const { OpenAI: OpenAIApi } = require("openai");
    const openai = new OpenAIApi({
      baseURL: PrivatemodeLLM.parseBasePath(
        basePath || process.env.PRIVATEMODE_LLM_BASE_PATH
      ),
      apiKey,
    });
    const models = await openai.models
      .list()
      .then((results) => results.data)
      .then(
        (models) =>
          models
            .filter((model) => !model.id.includes("/")) // remove legacy prefixed models
            .filter((model) =>
              task === "any" ? true : model.tasks.includes(task)
            ) // filter by task or show all if task is any
      )
      .then((models) =>
        models.map((model) => ({
          id: model.id,
          organization: "Privatemode",
          name: model.id
            .split("-")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" "),
        }))
      )
      .catch((e) => {
        console.error(`Privatemode:listModels`, e.message);
        return [];
      });
    return { models, error: null };
  } catch (e) {
    console.error(`Privatemode:getPrivatemodeModels`, e.message);
    return { models: [], error: "Could not fetch Privatemode Models" };
  }
}

/**
 * Get SambaNova models
 * @param {string} _apiKey - The API key to use
 * @returns {Promise<{models: Array<{id: string, organization: string, name: string}>, error: string | null}>}
 */
async function getSambaNovaModels(_apiKey = null) {
  try {
    const apiKey =
      _apiKey === true
        ? process.env.SAMBANOVA_LLM_API_KEY
        : _apiKey || process.env.SAMBANOVA_LLM_API_KEY || null;
    const { OpenAI: OpenAIApi } = require("openai");
    const openai = new OpenAIApi({
      baseURL: "https://api.sambanova.ai/v1",
      apiKey,
    });
    const models = await openai.models
      .list()
      .then((results) => results.data)
      .then((models) =>
        models.filter((model) => !model.id.toLowerCase().startsWith("whisper"))
      )
      .then((models) =>
        models.map((model) => {
          const organization =
            model.hasOwnProperty("owned_by") &&
            model.owned_by !== "no-reply@sambanova.ai"
              ? model.owned_by
              : "SambaNova";
          return {
            id: model.id,
            organization,
            name: model.id,
          };
        })
      )
      .catch((e) => {
        console.error(`SambaNova:listModels`, e.message);
        return [];
      });
    return { models, error: null };
  } catch (e) {
    console.error(`SambaNova:getSambaNovaModels`, e.message);
    return { models: [], error: "Could not fetch SambaNova Models" };
  }
}

/**
 * Use the Cerebras PUBLIC API to fetch the public models
 * @returns {Promise<{models: Array<{id: string, organization: string, name: string}>, error: string | null}>}
 */
async function getCerebrasModels() {
  try {
    const models = await fetch("https://api.cerebras.ai/public/v1/models")
      .then((response) => response.json())
      .then(({ data = [] }) => {
        return data.map((model) => ({
          id: model.id,
          name: model.name,
          organization: model.owned_by ?? "Cerebras",
        }));
      })
      .catch((error) => {
        console.error(`Cerebras:listModels`, error.message);
        return [];
      });
    return { models, error: null };
  } catch (e) {
    console.error(`Cerebras:getCerebrasModels`, e.message);
    return { models: [], error: "Could not fetch Cerebras Models" };
  }
}

async function getGenericOpenAiModels(basePath = null, _apiKey = null) {
  try {
    const { OpenAI: OpenAIApi } = require("openai");
    const providedKey = unmaskedSecret(_apiKey);
    const openai = new OpenAIApi({
      baseURL: basePath || process.env.GENERIC_OPEN_AI_BASE_PATH,
      apiKey: providedKey || process.env.GENERIC_OPEN_AI_API_KEY || null,
    });
    const models = await openai.models
      .list()
      .then((results) => results.data)
      .then((models) =>
        models.map((model) => ({
          id: model.id,
          name: model.id,
          organization: model.owned_by ?? "generic-openai",
        }))
      )
      .catch((e) => {
        console.error(`GenericOpenAI:listModels`, e.message);
        return [];
      });

    if (models.length > 0 && providedKey)
      process.env.GENERIC_OPEN_AI_API_KEY = providedKey;
    return { models, error: null };
  } catch (e) {
    console.error(`GenericOpenAI:getGenericOpenAiModels`, e.message);
    return { models: [], error: "Could not fetch Generic OpenAI Models" };
  }
}

/**
 * Pulls the live voice list from a self-hosted kokoro-fastapi server's
 * /audio/voices endpoint. basePath is the OpenAI-compatible base URL the
 * user pointed at their kokoro instance (e.g. http://localhost:8880/v1).
 * @param {string} basePath - The base path to the Kokoro instance.
 * @param {string} apiKey - The API key to use.
 * @returns {Promise<{models: Array<{id: string, organization: string, name: string}>, error: string | null}>}
 */
async function kokoroTtsVoices(basePath = null, apiKey = null) {
  let endpoint = basePath || process.env.TTS_KOKORO_ENDPOINT;
  if (!endpoint)
    return { models: [], error: "No Kokoro endpoint was provided." };

  endpoint = new URL(endpoint);
  if (!endpoint.pathname.endsWith("/v1")) endpoint.pathname = "/v1";
  endpoint.pathname += "/audio/voices";
  const headers = { "Content-Type": "application/json" };
  const key = apiKey === true ? process.env.TTS_KOKORO_KEY : apiKey || null;
  if (key) headers.Authorization = `Bearer ${key}`;

  const voices = await fetch(endpoint.toString(), { method: "GET", headers })
    .then((res) => {
      if (!res.ok) throw new Error(res.statusText || "Failed to load voices");
      return res.json();
    })
    .then((data) => (Array.isArray(data?.voices) ? data.voices : []))
    .catch((e) => {
      console.error(`Kokoro:listVoices`, e.message);
      return null;
    });

  if (!voices || !Array.isArray(voices))
    return { models: [], error: "Could not fetch Kokoro voices." };

  // kokoro-fastapi < 0.3.x returns voices as plain id strings while >= 0.3.x
  // returns { id, name } objects. Normalize both shapes to { id, name } so the
  // voice list renders regardless of the kokoro-fastapi version being used.
  const models = voices
    .map((voice) => {
      if (typeof voice === "string")
        return { id: voice, name: voice, organization: "Kokoro" };
      if (voice && typeof voice === "object" && voice.id)
        return {
          id: voice.id,
          name: voice.name || voice.id,
          organization: "Kokoro",
        };
      return null;
    })
    .filter(Boolean);
  return { models, error: null };
}

/**
 * Get AWS Bedrock models
 * @param {string} _apiKey - The API key to use
 * @param {Object} options - The options to use
 * @param {string} [options.region] - The region to use
 * @returns {Promise<{models: Array<{id: string, organization: string, name: string}>, error: string | null}>}
 */
async function getVertexModels() {
  // Vertex's OpenAI-compatible endpoint has no /models listing, so the
  // dropdown is built from the LiteLLM-backed context window cache, which
  // is already filtered to `vertex_ai-language-models` under both keys -
  // `gemini` covers caches pulled before `vertex` was tracked. Non-Gemini
  // entries (partner/embedding models) are excluded since users run those
  // via the manual model entry with their full publisher-prefixed IDs.
  try {
    const { MODEL_MAP } = require("../AiProviders/modelMap");
    const modelMap = MODEL_MAP.get("vertex") ?? MODEL_MAP.get("gemini") ?? {};
    const models = Object.keys(modelMap)
      .filter(
        (id) =>
          id.startsWith("gemini") &&
          // Retired on Vertex - the endpoint 404s for these models.
          !id.startsWith("gemini-2.0") &&
          !id.includes("embedding") &&
          !id.includes("computer-use")
      )
      .sort()
      .map((id) => ({ id, name: id, organization: "Google" }));
    return { models, error: null };
  } catch (e) {
    console.error(`Vertex:getVertexModels`, e.message);
    return { models: [], error: null };
  }
}

async function getBedrockModels(_apiKey = null, options = {}) {
  try {
    const providedKey = unmaskedSecret(_apiKey);
    const apiKey = providedKey || process.env.AWS_BEDROCK_LLM_API_KEY || null;
    const region =
      options?.region || process.env.AWS_BEDROCK_LLM_REGION || "us-west-2";

    const { OpenAI: OpenAIApi } = require("openai");
    const {
      openaiBaseURL,
      controlPlaneHost,
    } = require("../AiProviders/bedrock/endpoints");
    const openai = new OpenAIApi({
      apiKey,
      baseURL: openaiBaseURL(region),
    });

    // The Mantle catalog listing omits cross-region inference profiles
    // (eg: `eu.anthropic.*`), which are the only way to run Claude in many
    // regions, and does not exist at all in some regions (eg: GovCloud East).
    // The control plane accepts the same bearer key and lists them, so both
    // sources are merged. Only Anthropic profiles are listed since profile
    // IDs are only routable through the bedrock-runtime `/anthropic` path.
    let catalogSucceeded = true;
    const catalogModels = await openai.models
      .list()
      .then((results) => results.data)
      .then((models) =>
        models.map((model) => ({
          id: model.id,
          name: model.id,
          organization: model.owned_by ?? "AWS Bedrock",
        }))
      )
      .catch((e) => {
        catalogSucceeded = false;
        console.error(`AWSBedrock:listModels`, e.message);
        return [];
      });

    let profilesSucceeded = true;
    const profileModels = await fetch(
      `${controlPlaneHost(region)}/inference-profiles?maxResults=1000`,
      { headers: { Authorization: `Bearer ${apiKey}` } }
    )
      .then((res) => {
        if (!res.ok) {
          profilesSucceeded = false;
          return { inferenceProfileSummaries: [] };
        }
        return res.json();
      })
      .then((data) =>
        (data.inferenceProfileSummaries ?? [])
          .filter(
            (profile) =>
              profile.status === "ACTIVE" &&
              profile.inferenceProfileId.includes("anthropic.")
          )
          .map((profile) => ({
            id: profile.inferenceProfileId,
            name: profile.inferenceProfileId,
            organization: "Cross-Region Inference Profiles",
          }))
      )
      .catch((e) => {
        profilesSucceeded = false;
        console.error(`AWSBedrock:listInferenceProfiles`, e.message);
        return [];
      });

    const models = [...catalogModels, ...profileModels].sort((a, b) =>
      a.name.localeCompare(b.name)
    );

    if (
      (catalogSucceeded || profilesSucceeded) &&
      models.length > 0 &&
      providedKey
    )
      process.env.AWS_BEDROCK_LLM_API_KEY = providedKey;
    return { models, error: null };
  } catch (e) {
    console.error(`AWSBedrock:getBedrockModels`, e.message);
    return { models: [], error: "Could not fetch AWS Bedrock Models" };
  }
}

// OpenAI image models follow predictable family names, so we filter the
// account's live model list by family rather than maintaining an exhaustive
// list - new variants (e.g. gpt-image-2) are picked up automatically.
const OPENAI_IMAGE_MODEL_FAMILIES = /dall-e|gpt-image/i;

/**
 * Lists the OpenAI image-capable models the account can access by filtering its
 * live model list to the known image model families. Returns nothing when the
 * endpoint cannot be reached so the UI falls back to its manual-entry input.
 * @param {string|null} apiKey - OpenAI API key; defaults to IMAGE_GEN_OPENAI_KEY when null
 * @returns {Promise<{models: {id: string, name: string}[], error: string|null}>}
 */
async function getOpenAiImageModels(apiKey = null) {
  const { OpenAI: OpenAIApi } = require("openai");
  const openai = new OpenAIApi({
    apiKey: unmaskedSecret(apiKey) || process.env.IMAGE_GEN_OPENAI_KEY,
  });
  const models = await openai.models
    .list()
    .then((results) => results.data)
    .then((all) =>
      all
        .filter((model) => OPENAI_IMAGE_MODEL_FAMILIES.test(model.id))
        .map((model) => ({ id: model.id, name: model.id }))
    )
    .catch((e) => {
      console.error(`OpenAI:listImageModels`, e.message);
      return [];
    });
  return { models, error: null };
}

/**
 * The UI sends back a masked placeholder (eg: "********") for secrets that are
 * already saved, so those must never be forwarded to a provider - the stored
 * env value is used instead.
 * @param {string|boolean|null} value
 * @returns {string|null}
 */
function unmaskedSecret(value = null) {
  if (typeof value !== "string" || value.includes("****")) return null;
  return value || null;
}

/**
 * Lists the image-capable models installed on an Ollama server. Ollama reports
 * per-model capabilities in `/api/tags`, so we filter on the `image` capability
 * - chat and vision models cannot be used for image generation.
 * @param {string|null} basePath - Ollama base path; defaults to IMAGE_GEN_OLLAMA_BASE_PATH when null
 * @param {string|boolean|null} authToken - Ollama bearer token; defaults to IMAGE_GEN_OLLAMA_AUTH_TOKEN when null
 * @returns {Promise<{models: {id: string, name: string}[], error: string|null}>}
 */
async function getOllamaImageModels(basePath = null, authToken = null) {
  let url;
  try {
    const urlPath = basePath ?? process.env.IMAGE_GEN_OLLAMA_BASE_PATH;
    new URL(urlPath);
    url = urlPath.replace(/\/+$/, "");
  } catch {
    return { models: [], error: "Not a valid URL." };
  }

  const _authToken =
    unmaskedSecret(authToken) ||
    process.env.IMAGE_GEN_OLLAMA_AUTH_TOKEN ||
    null;
  const models = await fetch(`${url}/api/tags`, {
    headers: _authToken ? { Authorization: `Bearer ${_authToken}` } : {},
  })
    .then((res) => {
      if (!res.ok)
        throw new Error(`Could not reach Ollama server! ${res.status}`);
      return res.json();
    })
    .then((data) => data?.models || [])
    .then((models) =>
      models
        .filter((model) => model?.capabilities?.includes("image"))
        .map((model) => ({ id: model.name, name: model.name }))
    )
    .catch((e) => {
      console.error(`Ollama:listImageModels`, e.message);
      return [];
    });
  return { models, error: null };
}

/**
 * Lists the image-capable models installed on a llmman server.
 * @param {string|null} basePath - llmman base path; defaults to IMAGE_GEN_LLMMAN_BASE_PATH when null
 * @param {string|boolean|null} authToken - llmman bearer token; defaults to IMAGE_GEN_LLMMAN_AUTH_TOKEN when null
 * @returns {Promise<{models: {id: string, name: string}[], error: string|null}>}
 */
async function getLlmmanImageModels(basePath = null, authToken = null) {
  let url;
  try {
    const urlPath = basePath ?? process.env.IMAGE_GEN_LLMMAN_BASE_PATH;
    new URL(urlPath);
    url = urlPath.replace(/\/+$/, "");
  } catch {
    return { models: [], error: "Not a valid URL." };
  }

  const _authToken =
    unmaskedSecret(authToken) ||
    process.env.IMAGE_GEN_LLMMAN_AUTH_TOKEN ||
    null;
  const headers = _authToken ? { Authorization: `Bearer ${_authToken}` } : {};
  // llmman only reports model capabilities on /api/show, not /api/tags.
  const models = await fetch(`${url}/api/tags`, { headers })
    .then((res) => {
      if (!res.ok) throw new Error(`Could not reach llmman! ${res.status}`);
      return res.json();
    })
    .then((data) =>
      Promise.all(
        (data?.models || []).map((model) =>
          fetch(`${url}/api/show`, {
            method: "POST",
            headers,
            body: JSON.stringify({ model: model.name }),
          })
            .then((res) => res.json())
            .then((info) =>
              info?.capabilities?.includes("image")
                ? { id: model.name, name: model.name }
                : null
            )
            .catch(() => null)
        )
      )
    )
    .then((models) => models.filter(Boolean))
    .catch((e) => {
      console.error(`llmman:listImageModels`, e.message);
      return [];
    });
  return { models, error: null };
}

/**
 * Lists the image-capable models installed on a LocalAI server. LocalAI reports
 * per-model capabilities on `/v1/models/capabilities`, so we filter on the
 * `image` capability - chat and vision models cannot be used for image
 * generation.
 * @param {string|null} basePath - LocalAI base path (`/v1` suffixed); defaults to IMAGE_GEN_LOCALAI_BASE_PATH when null
 * @param {string|boolean|null} apiKey - LocalAI API key; defaults to IMAGE_GEN_LOCALAI_API_KEY when null
 * @returns {Promise<{models: {id: string, name: string}[], error: string|null}>}
 */
async function getLocalAiImageModels(basePath = null, apiKey = null) {
  let url;
  try {
    const urlPath = basePath ?? process.env.IMAGE_GEN_LOCALAI_BASE_PATH;
    new URL(urlPath);
    url = urlPath.replace(/\/+$/, "");
  } catch {
    return { models: [], error: "Not a valid URL." };
  }

  const _apiKey =
    unmaskedSecret(apiKey) || process.env.IMAGE_GEN_LOCALAI_API_KEY || null;
  const models = await fetch(`${url}/models/capabilities`, {
    headers: _apiKey ? { Authorization: `Bearer ${_apiKey}` } : {},
  })
    .then((res) => {
      if (!res.ok)
        throw new Error(`Could not reach LocalAI server! ${res.status}`);
      return res.json();
    })
    .then((data) => data?.data || [])
    .then((models) =>
      models
        .filter((model) => model?.capabilities?.includes("image"))
        .map((model) => ({ id: model.id, name: model.id }))
    )
    .catch((e) => {
      console.error(`LocalAI:listImageModels`, e.message);
      return [];
    });
  return { models, error: null };
}

/**
 * Lists Gemini image models from the v1 models API - the same API version the
 * image generator calls, so every listed model can be used for generation.
 * The API exposes no output modality, so image models are matched by id.
 * @param {string|boolean|null} apiKey
 * @returns {Promise<{models: {id: string, name: string}[], error: string|null}>}
 */
async function getGeminiImageModels(apiKey = null) {
  const _apiKey =
    unmaskedSecret(apiKey) || process.env.IMAGE_GEN_GEMINI_API_KEY || null;
  if (!_apiKey) return { models: [], error: "No Gemini API key was set." };

  const url = new URL("https://generativelanguage.googleapis.com/v1/models");
  url.searchParams.set("pageSize", 1000);
  return await fetch(url.toString(), {
    headers: { "x-goog-api-key": _apiKey },
  })
    .then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(data?.error?.message || `Gemini API ${res.status}`);
      return data?.models || [];
    })
    .then((models) => ({
      models: models
        .filter(
          (model) =>
            /image|nano-banana/i.test(model.name) &&
            model.supportedGenerationMethods?.includes("generateContent")
        )
        .map((model) => {
          const id = model.name.split("/").pop();
          return {
            id,
            name: model.displayName ? `${model.displayName} (${id})` : id,
          };
        }),
      error: null,
    }))
    .catch((e) => {
      console.error(`Gemini:listImageModels`, e.message);
      return { models: [], error: e.message };
    });
}

/**
 * Lists OpenRouter models that can output images (image output modality).
 * @returns {Promise<{models: {id: string, name: string, organization: string}[], error: string|null}>}
 */
async function getOpenRouterImageModels() {
  const models = await fetch("https://openrouter.ai/api/v1/models")
    .then((res) => res.json())
    .then(({ data = [] }) =>
      data
        .filter((model) =>
          model?.architecture?.output_modalities?.includes("image")
        )
        .map((model) => ({
          id: model.id,
          name: model.name,
          organization: model.id.split("/")[0],
        }))
    )
    .catch((e) => {
      console.error(`OpenRouter:listImageModels`, e.message);
      return [];
    });
  return { models, error: null };
}

module.exports = {
  getCustomModels,
  SUPPORT_CUSTOM_MODELS,
};
