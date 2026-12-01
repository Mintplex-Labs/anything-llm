const { NativeEmbedder } = require("../../EmbeddingEngines/native");
const {
  LLMPerformanceMonitor,
} = require("../../helpers/chat/LLMPerformanceMonitor");
const {
  handleDefaultStreamResponseV2,
  formatChatHistory,
} = require("../../helpers/chat/responses");
const {
  temperatureParam,
} = require("../../agents/aibitat/providers/helpers/tooled");
const { MODEL_MAP } = require("../modelMap");

/**
 * Seb AI (https://sebaioffical.lovable.app) — OpenAI-compatible chat API.
 * Base URL: https://sebaioffical.lovable.app/api/sebaiapi
 * Auth: the API key goes in an `X-API-Key` header (Settings → API Key
 * Generator on the Seb AI site, sign-in first). The OpenAI SDK also sends
 * `Authorization: Bearer <key>` by default; that header is kept, the
 * `X-API-Key` header is added via `defaultHeaders` below.
 *
 * Verified live (no key needed): GET /models and GET /v1/models both return
 * the 7 models below. Tool calling and reasoning are supported by Seb AI
 * (confirmed by Seb AI Inc, 30 Nov 2026). Not verified: context windows,
 * pricing, and vision — none are published by Seb AI — so no figures are
 * claimed here. The context window falls back to 128000 tokens until Seb AI
 * publishes real values.
 */
class SebAILLM {
  constructor(embedder = null, modelPreference = null) {
    const { OpenAI: OpenAIApi } = require("openai");
    if (!process.env.SEBAI_API_KEY)
      throw new Error("No Seb AI API key was set.");

    this.className = "SebAILLM";
    this.openai = new OpenAIApi({
      baseURL: "https://sebaioffical.lovable.app/api/sebaiapi",
      apiKey: process.env.SEBAI_API_KEY,
      defaultHeaders: {
        "X-API-Key": process.env.SEBAI_API_KEY,
      },
    });
    this.model =
      modelPreference || process.env.SEBAI_MODEL_PREF || "seb-ai-s1";
    this.embedder = embedder ?? new NativeEmbedder();

    this.limits = {
      history: this.promptWindowLimit() * 0.15,
      system: this.promptWindowLimit() * 0.15,
      user: this.promptWindowLimit() * 0.7,
    };
    this.#log(`Initialized with model: ${this.model}`);
  }

  #log(text, ...args) {
    console.log(`\x1b[36m[${this.className}]\x1b[0m ${text}`, ...args);
  }

  async assertModelContextLimits() {
    if (this.limits !== null) return;
    this.limits = {
      history: this.promptWindowLimit() * 0.15,
      system: this.promptWindowLimit() * 0.15,
      user: this.promptWindowLimit() * 0.7,
    };
  }

  streamingEnabled() {
    return "streamGetChatCompletion" in this;
  }

  static promptWindowLimit(modelName) {
    return (
      MODEL_MAP.get("sebai", modelName) || // No Seb AI entries yet — see note above
      128000 // Default to 128000 if no context window is found
    );
  }

  promptWindowLimit() {
    return this.constructor.promptWindowLimit(this.model);
  }

  // The Seb AI inference API is OpenAI-compatible, so any model the account
  // has access to can be used. The available models are surfaced to the UI via
  // the customModels helper, so we only need to ensure a model is present here.
  async isValidChatCompletionModel(_modelName = "") {
    return true;
  }

  #generateContent({ userPrompt, attachments: _attachments = [] }) {
    return userPrompt;
    /** @dev-note
     * No Seb AI chat model is verified to support vision, so this is stubbed
     * out for now. If a Seb AI model ever supports vision, this can be
     * uncommented so images can be supported.
     */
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

  async getChatCompletion(
    messages = null,
    { temperature = this.temperature } = {}
  ) {
    const result = await LLMPerformanceMonitor.measureAsyncFunction(
      this.openai.chat.completions
        .create({
          model: this.model,
          messages,
          ...temperatureParam(temperature),
        })
        .catch((e) => {
          console.error(e);
          throw new Error(e.message);
        })
    );

    if (
      !result.output.hasOwnProperty("choices") ||
      result.output.choices.length === 0
    )
      return null;

    return {
      textResponse: result.output.choices[0].message.content,
      metrics: {
        prompt_tokens: result.output.usage.prompt_tokens || 0,
        completion_tokens: result.output.usage.completion_tokens || 0,
        total_tokens: result.output.usage.total_tokens || 0,
        outputTps: result.output.usage.completion_tokens / result.duration,
        duration: result.duration,
        model: this.model,
        provider: this.className,
        timestamp: new Date(),
      },
    };
  }

  async streamGetChatCompletion(
    messages = null,
    { temperature = this.temperature } = {}
  ) {
    const measuredStreamRequest = await LLMPerformanceMonitor.measureStream({
      func: this.openai.chat.completions.create({
        model: this.model,
        stream: true,
        messages,
        ...temperatureParam(temperature),
      }),
      messages,
      runPromptTokenCalculation: false,
      modelTag: this.model,
      provider: this.className,
    });
    return measuredStreamRequest;
  }

  handleStream(response, stream, responseProps) {
    return handleDefaultStreamResponseV2(response, stream, responseProps);
  }

  /**
   * Tool calling and reasoning are supported by Seb AI (confirmed by Seb AI
   * Inc, 30 Nov 2026). Agents use the prompt-based (UnTooled) approach for
   * now — see `server/utils/agents/aibitat/providers/sebai.js`.
   * @returns {Promise<{tools: 'unknown' | boolean, reasoning: 'unknown' | boolean, imageGeneration: 'unknown' | boolean, vision: 'unknown' | boolean}>}
   */
  async getModelCapabilities() {
    return {
      tools: true,
      reasoning: true,
      imageGeneration: false,
      vision: "unknown",
    };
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
  SebAILLM,
};
