const { NativeEmbedder } = require("../../EmbeddingEngines/native");
const {
  handleDefaultStreamResponseV2,
  formatChatHistory,
} = require("../../helpers/chat/responses");
const {
  LLMPerformanceMonitor,
} = require("../../helpers/chat/LLMPerformanceMonitor");
const {
  temperatureParam,
} = require("../../agents/aibitat/providers/helpers/tooled");
const {
  REASONING_EFFORT_LEVELS,
  reasoningParams,
} = require("../../helpers/reasoningEffort");

class PrivatemodeLLM {
  // https://docs.privatemode.ai/models/overview/
  static contextWindows = {
    "deepseek-v4.1-flash": 1_000_000,
    "deepseek-flash-latest": 1_000_000,
    "glm-5.3": 1_000_000,
    "glm-latest": 1_000_000,
    "glm-5.2": 1_000_000,
    "glm-5.3-flash": 1_000_000,
    "glm-flash-latest": 1_000_000,
    "gpt-oss-120b": 128_000,
    "openai/gpt-oss-120b": 128_000,
  };

  constructor(embedder = null, modelPreference = null) {
    if (!process.env.PRIVATEMODE_LLM_BASE_PATH)
      throw new Error("No Privatemode Base Path was set.");

    this.className = "PrivatemodeLLM";
    const { OpenAI: OpenAIApi } = require("openai");
    this.client = new OpenAIApi({
      baseURL: PrivatemodeLLM.parseBasePath(),
      apiKey: process.env.PRIVATEMODE_LLM_API_KEY ?? null,
    });

    this.model = modelPreference || process.env.PRIVATEMODE_LLM_MODEL_PREF;

    this.embedder = embedder ?? new NativeEmbedder();
    this.log(
      `Privatemode LLM initialized with ${this.model}. ctx: ${this.promptWindowLimit()}`
    );
  }

  /**
   * Parse the base path for the Privatemode API
   * so we can use it for inference requests
   * @param {string} providedBasePath
   * @returns {string}
   */
  static parseBasePath(
    providedBasePath = process.env.PRIVATEMODE_LLM_BASE_PATH
  ) {
    try {
      const baseURL = new URL(providedBasePath);
      const basePath = `${baseURL.origin}/v1`;
      return basePath;
    } catch {
      return null;
    }
  }

  log(text, ...args) {
    console.log(`\x1b[36m[${this.className}]\x1b[0m ${text}`, ...args);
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

  static promptWindowLimit(_modelName) {
    const limit = PrivatemodeLLM.contextWindows[_modelName] || 16384;
    return Number(limit);
  }

  promptWindowLimit() {
    const limit = PrivatemodeLLM.contextWindows[this.model] || 16384;
    return Number(limit);
  }

  async isValidChatCompletionModel(_ = "") {
    return true;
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
          detail: "auto",
        },
      });
    }
    return content.flat();
  }

  /**
   * Construct the user prompt for this model.
   * @param {{attachments: import("../../helpers").Attachment[]}} param0
   * @returns
   */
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
   * Reasoning levels the Privatemode proxy advertises for this model:
   * GET /v1/models -> capabilities.effort (+ default_reasoning_effort).
   * The chosen level is sent as the OpenAI-compatible `reasoning_effort`
   * field, where "none" turns reasoning off. Accepted levels differ per model.
   * https://docs.privatemode.ai/reference/models/
   * @returns {Promise<{reasoning: 'unknown'|boolean, reasoningOptions: string[]}>}
   */
  async getModelCapabilities() {
    try {
      // list() rather than retrieve(this.model): ids contain "/", which the SDK
      // percent-encodes as a path param. Both endpoints carry `capabilities`.
      const { data = [] } = await this.client.models.list();
      return this.#reasoningCapabilities(
        data.find((m) => m?.id === this.model)
      );
    } catch (error) {
      // older proxy (no capabilities in /v1/models), network error, ...
      this.log(`getModelCapabilities: ${error.message}`);
      return { reasoning: "unknown", reasoningOptions: [] };
    }
  }

  /**
   * @param {{capabilities?: {effort?: {supported?: boolean}}} | undefined} card
   * @returns {{reasoning: 'unknown'|boolean, reasoningOptions: string[]}}
   */
  #reasoningCapabilities(card) {
    // `capabilities` is omitted when the proxy advertises nothing, which is
    // not a claim the model cannot reason -> "unknown" (never cached).
    const effort = card?.capabilities?.effort;
    if (effort?.supported !== true)
      return {
        reasoning: effort?.supported === false ? false : "unknown",
        reasoningOptions: [],
      };

    const levels = new Set();
    for (const [level, value] of Object.entries(effort)) {
      if (level === "supported") continue;
      if (value !== true && value?.supported !== true) continue;
      levels.add(level === "none" ? "off" : level); // Privatemode "none" = UI "off"
    }
    const reasoningOptions = REASONING_EFFORT_LEVELS.filter((level) =>
      levels.has(level)
    );
    return { reasoning: reasoningOptions.length > 0, reasoningOptions };
  }

  async getChatCompletion(
    messages = null,
    { temperature = this.temperature, reasoningEffort = null } = {}
  ) {
    if (!this.model)
      throw new Error(
        `Privatemode chat: ${this.model} is not valid or defined model for chat completion!`
      );

    const result = await LLMPerformanceMonitor.measureAsyncFunction(
      this.client.chat.completions.create({
        model: this.model,
        messages,
        ...temperatureParam(temperature),
        ...reasoningParams("privatemode", reasoningEffort, this.model),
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
        prompt_tokens: result.output.usage?.prompt_tokens || 0,
        completion_tokens: result.output.usage?.completion_tokens || 0,
        total_tokens: result.output.usage?.total_tokens || 0,
        outputTps: result.output.usage?.completion_tokens / result.duration,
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
    if (!this.model)
      throw new Error(
        `Privatemode chat: ${this.model} is not valid or defined model for chat completion!`
      );

    const measuredStreamRequest = await LLMPerformanceMonitor.measureStream({
      func: this.client.chat.completions.create({
        model: this.model,
        stream: true,
        messages,
        ...temperatureParam(temperature),
        ...reasoningParams("privatemode", reasoningEffort, this.model),
      }),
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

  async compressMessages(promptArgs = {}) {
    const { messageHistoryManager } = require("../../helpers/chat");
    return messageHistoryManager(this, promptArgs);
  }
}

module.exports = {
  PrivatemodeLLM,
};
