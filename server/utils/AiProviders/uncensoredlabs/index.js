const { NativeEmbedder } = require("../../EmbeddingEngines/native");
const {
  LLMPerformanceMonitor,
} = require("../../helpers/chat/LLMPerformanceMonitor");
const {
  handleDefaultStreamResponseV2,
  formatChatHistory,
  extractReasoningContent,
  mergeTrailingUsageChunk,
} = require("../../helpers/chat/responses");
const {
  temperatureParam,
} = require("../../agents/aibitat/providers/helpers/tooled");
const { ContextWindowCache } = require("../../helpers/contextWindowCache");
const {
  REASONING_EFFORT_LEVELS,
  reasoningParams,
} = require("../../helpers/reasoningEffort");

const UNCENSOREDLABS_BASE_URL = "https://uncensoredlabs.dev/v1";
const DEFAULT_MODEL = "deepseek-v4.1-flash-1017-abliterated";
const DEFAULT_CONTEXT_WINDOW = 1048576;

const DEFAULT_MODELS = [
  {
    id: "deepseek-v4.1-flash-1017-abliterated",
    name: "DeepSeek V4.1 Flash 1017 Abliterated",
    owned_by: "DeepSeek",
    context_length: 1048576,
    max_output_tokens: 131072,
    capabilities: ["text", "streaming", "tools", "images"],
    reasoning_efforts: ["none", "low", "high", "max"],
  },
  {
    id: "deepseek-v4.1-flash-abliterated-fast",
    name: "DeepSeek V4.1 Flash 1017 Fast Abliterated",
    owned_by: "DeepSeek",
    context_length: 1048576,
    max_output_tokens: 65536,
    capabilities: ["text", "streaming", "tools", "images"],
    reasoning_efforts: ["none", "low", "high", "max"],
  },
  {
    id: "deepseek-v4.1-flash-fast",
    name: "DeepSeek V4.1 Flash 1017",
    owned_by: "DeepSeek",
    context_length: 1048576,
    max_output_tokens: 262144,
    capabilities: ["text", "streaming", "tools", "images"],
    reasoning_efforts: ["none", "low", "high", "max"],
  },
  {
    id: "kimi-k3.1-pro-abliterated",
    name: "Kimi K3.1 Pro Abliterated",
    owned_by: "Moonshot",
    context_length: 1048576,
    max_output_tokens: 131072,
    capabilities: ["text", "streaming", "tools", "images"],
    reasoning_efforts: ["low", "high", "max"],
  },
  {
    id: "kimi-k3.1-pro",
    name: "Kimi K3.1 Pro",
    owned_by: "Moonshot",
    context_length: 1048576,
    max_output_tokens: 131072,
    capabilities: ["text", "streaming", "tools", "images"],
    reasoning_efforts: ["low", "high", "max"],
  },
  {
    id: "glm-5.3-abliterated",
    name: "GLM-5.3 Abliterated",
    owned_by: "Zhipu AI",
    context_length: 1048576,
    max_output_tokens: 131072,
    capabilities: ["text", "streaming", "tools"],
    reasoning_efforts: ["low", "high", "max"],
  },
  {
    id: "glm-5.3-flash-abliterated",
    name: "GLM-5.3 Flash Abliterated",
    owned_by: "Zhipu AI",
    context_length: 1048576,
    max_output_tokens: 131072,
    capabilities: ["text", "streaming", "tools", "images"],
    reasoning_efforts: ["low", "high", "max"],
  },
  {
    id: "qwen4-35b-a3b-abliterated",
    name: "Qwen4 35B A3B Abliterated",
    owned_by: "Qwen",
    context_length: 1048576,
    max_output_tokens: 131072,
    capabilities: ["text", "streaming", "tools", "images"],
    reasoning_efforts: ["low", "high", "max"],
  },
  {
    id: "minimax-m3.1-flash",
    name: "MiniMax M3.1 Flash",
    owned_by: "MiniMax",
    context_length: 1048576,
    max_output_tokens: 512000,
    capabilities: ["text", "streaming", "tools", "images"],
    reasoning_efforts: ["low", "high", "max"],
  },
];

/**
 * Normalize UncensoredLabs `reasoning_efforts` values into AnythingLLM's
 * canonical reasoning effort levels (`"none"` maps to `"off"`).
 * @param {string[]|null|undefined} efforts
 * @returns {string[]}
 */
function parseReasoningEfforts(efforts = []) {
  if (!Array.isArray(efforts) || efforts.length === 0) return [];
  const levels = new Set(
    efforts.map((value) => (value === "none" ? "off" : value))
  );
  return REASONING_EFFORT_LEVELS.filter((level) => levels.has(level));
}

/**
 * Fetches live models from UncensoredLabs' OpenAI-compatible `/v1/models` endpoint.
 * The endpoint is publicly accessible without auth and also accepts a Bearer token.
 * If an authenticated request returns 401 (e.g. while a user is editing a key),
 * falls back to the unauthenticated public catalog.
 * @param {string|null} [apiKey]
 * @returns {Promise<Array<object>>}
 */
async function fetchUncensoredLabsModels(apiKey = null) {
  const token = apiKey || process.env.UNCENSOREDLABS_API_KEY || null;
  const baseHeaders = { Accept: "application/json" };
  let res = await fetch(`${UNCENSOREDLABS_BASE_URL}/models`, {
    method: "GET",
    headers: token
      ? { ...baseHeaders, Authorization: `Bearer ${token}` }
      : baseHeaders,
  });

  if (res.status === 401 && token) {
    res = await fetch(`${UNCENSOREDLABS_BASE_URL}/models`, {
      method: "GET",
      headers: baseHeaders,
    });
  }

  if (!res.ok)
    throw new Error(`UncensoredLabs:/models ${res.status} ${res.statusText}`);

  const { data = [] } = await res.json();
  if (!Array.isArray(data)) return [];
  return data.filter((model) => Boolean(model?.id));
}

class UncensoredLabsLLM {
  constructor(embedder = null, modelPreference = null) {
    const { OpenAI: OpenAIApi } = require("openai");
    if (!process.env.UNCENSOREDLABS_API_KEY)
      throw new Error("No UncensoredLabs API key was set.");

    this.className = "UncensoredLabsLLM";
    this.basePath = UNCENSOREDLABS_BASE_URL;
    this.openai = new OpenAIApi({
      baseURL: this.basePath,
      apiKey: process.env.UNCENSOREDLABS_API_KEY,
    });
    this.model =
      modelPreference || process.env.UNCENSOREDLABS_MODEL_PREF || DEFAULT_MODEL;
    this.embedder = embedder ?? new NativeEmbedder();

    // Limits are resolved in assertModelContextLimits; start the lookup now.
    this.limits = null;
    UncensoredLabsLLM.contextWindows.ensure(this.model);
    this.#log(`Initialized with model: ${this.model}`);
  }

  #log(text, ...args) {
    console.log(`\x1b[36m[${this.className}]\x1b[0m ${text}`, ...args);
  }

  static #slog(text, ...args) {
    console.log(`\x1b[36m[UncensoredLabsLLM]\x1b[0m ${text}`, ...args);
  }

  async assertModelContextLimits() {
    if (this.limits !== null) return;
    await UncensoredLabsLLM.contextWindows.ensure(this.model);
    const limit = this.promptWindowLimit();
    this.limits = {
      history: limit * 0.15,
      system: limit * 0.15,
      user: limit * 0.7,
    };
  }

  /** @see ContextWindowCache */
  static contextWindows = new ContextWindowCache({
    fetchAll: async () => {
      const models = await fetchUncensoredLabsModels();
      const limits = {};
      for (const model of models) limits[model.id] = model.context_length;
      return limits;
    },
    log: (...args) => UncensoredLabsLLM.#slog(...args),
  });

  /**
   * Refresh the context windows of every available model.
   * @param {boolean} force - Refresh even if the cached inventory has not expired.
   * @returns {Promise<void>}
   */
  static async cacheContextWindows(force = false) {
    await UncensoredLabsLLM.contextWindows.refresh({ force });
  }

  #appendContext(contextTexts = []) {
    if (!contextTexts || !contextTexts.length) return "";
    return (
      "\nContext:\n" +
      contextTexts
        .map((text, i) => {
          return `[CONTEXT ${i}]:\n${text}\n[END CONTEXT ${i}]\n\n`;
        })
        .join("")
    );
  }

  streamingEnabled() {
    return "streamGetChatCompletion" in this;
  }

  static promptWindowLimit(modelName) {
    const cached = UncensoredLabsLLM.contextWindows.get(modelName);
    if (cached) return Number(cached);
    const known = DEFAULT_MODELS.find((m) => m.id === modelName);
    if (known?.context_length) return known.context_length;
    return DEFAULT_CONTEXT_WINDOW;
  }

  promptWindowLimit() {
    return this.constructor.promptWindowLimit(this.model);
  }

  async isValidChatCompletionModel(modelName = "") {
    return !!modelName;
  }

  /**
   * Generates appropriate content array for a message + attachments.
   * @param {{userPrompt:string, attachments: import("../../helpers").Attachment[]}}
   * @returns {string|object[]}
   */
  #generateContent({ userPrompt, attachments = [] }) {
    if (!attachments.length) return userPrompt;

    const content = [{ type: "text", text: userPrompt }];
    for (let attachment of attachments) {
      content.push({
        type: "image_url",
        image_url: {
          url: attachment.contentString,
        },
      });
    }
    return content.flat();
  }

  constructPrompt({
    systemPrompt = "",
    contextTexts = [],
    chatHistory = [],
    userPrompt = "",
    attachments = [],
  }) {
    const prompt = {
      role: "system",
      content: `${systemPrompt}${this.#appendContext(contextTexts)}`,
    };
    return [
      prompt,
      ...formatChatHistory(chatHistory, this.#generateContent),
      {
        role: "user",
        content: this.#generateContent({ userPrompt, attachments }),
      },
    ];
  }

  /**
   * Parses and prepends reasoning from the response and returns the full text response.
   * @param {Object} choice
   * @returns {string}
   */
  #parseReasoningFromResponse({ message }) {
    let textResponse = message?.content ?? "";
    const reasoning = extractReasoningContent(message);
    if (!!reasoning && reasoning.trim().length > 0)
      textResponse = `<think>${reasoning}</think>${textResponse}`;
    return textResponse;
  }

  /**
   * Returns the capabilities of the model from UncensoredLabs' `/v1/models` endpoint,
   * including tool calling, vision, and per-model reasoning effort levels.
   * @returns {Promise<{tools: 'unknown' | boolean, reasoning: 'unknown' | boolean, reasoningOptions: string[], imageGeneration: 'unknown' | boolean, vision: 'unknown' | boolean}>}
   */
  async getModelCapabilities() {
    try {
      const models = await fetchUncensoredLabsModels(
        process.env.UNCENSOREDLABS_API_KEY
      );
      const model = models.find((m) => m.id === this.model);
      if (!model) {
        return {
          tools: "unknown",
          reasoning: "unknown",
          reasoningOptions: [],
          imageGeneration: false,
          vision: "unknown",
        };
      }

      const capabilities = Array.isArray(model.capabilities)
        ? model.capabilities
        : null;
      const reasoningOptions = parseReasoningEfforts(model.reasoning_efforts);

      return {
        tools: capabilities ? capabilities.includes("tools") : "unknown",
        reasoning: Array.isArray(model.reasoning_efforts)
          ? reasoningOptions.length > 0
          : "unknown",
        reasoningOptions,
        imageGeneration: false,
        vision: capabilities ? capabilities.includes("images") : "unknown",
      };
    } catch (error) {
      console.error("UncensoredLabs:getModelCapabilities", error.message);
      return {
        tools: "unknown",
        reasoning: "unknown",
        reasoningOptions: [],
        imageGeneration: "unknown",
        vision: "unknown",
      };
    }
  }

  async getChatCompletion(
    messages = null,
    { temperature = this.temperature, reasoningEffort = null } = {}
  ) {
    const result = await LLMPerformanceMonitor.measureAsyncFunction(
      this.openai.chat.completions
        .create({
          model: this.model,
          messages,
          ...temperatureParam(temperature),
          ...reasoningParams("uncensoredlabs", reasoningEffort, this.model),
        })
        .catch((e) => {
          throw new Error(e.message);
        })
    );

    if (
      !result?.output?.hasOwnProperty("choices") ||
      result.output.choices.length === 0
    )
      return null;

    const promptTokens = result.output.usage?.prompt_tokens || 0;
    const completionTokens = result.output.usage?.completion_tokens || 0;
    const totalTokens = result.output.usage?.total_tokens || 0;

    return {
      textResponse: this.#parseReasoningFromResponse(result.output.choices[0]),
      metrics: {
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens,
        outputTps: result.duration > 0 ? completionTokens / result.duration : 0,
        duration: result.duration,
        model: this.model,
        provider: this.className,
        timestamp: new Date(),
      },
    };
  }

  async streamGetChatCompletion(
    messages = null,
    { temperature = this.temperature, reasoningEffort = null } = {}
  ) {
    const stream = await this.openai.chat.completions.create({
      model: this.model,
      stream: true,
      stream_options: { include_usage: true },
      messages,
      ...temperatureParam(temperature),
      ...reasoningParams("uncensoredlabs", reasoningEffort, this.model),
    });

    const measuredStreamRequest = await LLMPerformanceMonitor.measureStream({
      func: mergeTrailingUsageChunk(stream),
      messages,
      runPromptTokenCalculation: true,
      modelTag: this.model,
      provider: this.className,
    });
    return measuredStreamRequest;
  }

  handleStream(response, stream, responseProps) {
    return handleDefaultStreamResponseV2(response, stream, responseProps);
  }

  // Simple wrapper for dynamic embedder & normalize interface for all LLM implementations
  async embedTextInput(textInput) {
    return await this.embedder.embedTextInput(textInput);
  }
  async embedChunks(textChunks = []) {
    return await this.embedder.embedChunks(textChunks);
  }

  async compressMessages(promptArgs = {}, rawHistory = []) {
    await this.assertModelContextLimits();
    const { messageArrayCompressor } = require("../../helpers/chat");
    const messageArray = this.constructPrompt(promptArgs);
    return await messageArrayCompressor(this, messageArray, rawHistory);
  }
}

module.exports = {
  UncensoredLabsLLM,
  fetchUncensoredLabsModels,
  parseReasoningEfforts,
  UNCENSOREDLABS_BASE_URL,
  DEFAULT_MODEL,
  DEFAULT_CONTEXT_WINDOW,
  DEFAULT_MODELS,
};
