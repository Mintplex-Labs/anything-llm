const { OpenAI: OpenAIApi } = require("openai");
const {
  handleDefaultStreamResponseV2,
  mergeTrailingUsageChunk,
} = require("../../helpers/chat/responses");
const { NativeEmbedder } = require("../../EmbeddingEngines/native");
const {
  LLMPerformanceMonitor,
} = require("../../helpers/chat/LLMPerformanceMonitor");
const {
  buildAnthropicParams,
  handleAnthropicChatStream,
} = require("./anthropicChat");
const {
  buildResponsesParams,
  handleResponsesChatStream,
} = require("./openaiResponses");
const {
  openaiBaseURL,
  anthropicBaseURL,
  isOpenAIModelId,
} = require("./endpoints");
const {
  temperatureParam,
} = require("../../agents/aibitat/providers/helpers/tooled");
const {
  modelsDevReasoningCapabilities,
  reasoningParams,
} = require("../../helpers/reasoningEffort");

class AWSBedrockLLM {
  noSystemPromptModels = [
    "amazon.titan-text-express-v1",
    "amazon.titan-text-lite-v1",
    "cohere.command-text-v14",
    "cohere.command-light-text-v14",
    "us.deepseek.r1-v1:0",
  ];

  /**
   * Whether the model supports the temperature parameter at all. Anthropic
   * models reject it (Opus 4.7 onward return a 400) and OpenAI GPT models use
   * the Responses API, which never sends it.
   * @param {string} modelName
   * @returns {boolean}
   */
  static modelSupportsTemperature(modelName = "") {
    if (modelName?.includes("anthropic")) return false;
    if (isOpenAIModelId(modelName)) return false;
    return true;
  }

  constructor(embedder = null, modelPreference = null) {
    if (!process.env.AWS_BEDROCK_LLM_API_KEY)
      throw new Error("AWS_BEDROCK_LLM_API_KEY is required for AWS Bedrock.");
    if (!process.env.AWS_BEDROCK_LLM_REGION)
      throw new Error("AWS_BEDROCK_LLM_REGION is required for AWS Bedrock.");

    this.className = "AWSBedrockLLM";
    this.model =
      modelPreference || process.env.AWS_BEDROCK_LLM_MODEL_PREFERENCE;
    this.region = process.env.AWS_BEDROCK_LLM_REGION;

    const contextWindowLimit = this.promptWindowLimit();

    this.openai = new OpenAIApi({
      apiKey: process.env.AWS_BEDROCK_LLM_API_KEY,
      baseURL: openaiBaseURL(this.region, this.model),
    });

    if (this.model?.includes("anthropic")) {
      const AnthropicAI = require("@anthropic-ai/sdk");
      this.anthropic = new AnthropicAI({
        apiKey: process.env.AWS_BEDROCK_LLM_API_KEY,
        baseURL: anthropicBaseURL(this.region, this.model),
        defaultHeaders: { "anthropic-version": "2023-06-01" },
      });
    }

    this.embedder = embedder ?? new NativeEmbedder();
    this.#log(
      `Initialized with model: ${this.model}. Region: ${this.region}. Context Window: ${contextWindowLimit}.`
    );
  }

  get #isAnthropic() {
    return !!this.anthropic;
  }

  /**
   * OpenAI GPT models on Bedrock are served via the Responses API, which is
   * the only OpenAI API that supports their native tool calling.
   */
  get #usesResponsesAPI() {
    return isOpenAIModelId(this.model);
  }

  get #maxTokens() {
    return Number(process.env.AWS_BEDROCK_LLM_MAX_TOKENS) || 4096;
  }

  temperatureParam(temperature = this.temperature) {
    if (!AWSBedrockLLM.modelSupportsTemperature(this.model)) return {};
    return temperatureParam(temperature);
  }

  #appendContext(contextTexts = []) {
    if (!contextTexts?.length) return "";
    return (
      "\nContext:\n" +
      contextTexts
        .map((text, i) => `[CONTEXT ${i}]:\n${text}\n[END CONTEXT ${i}]\n\n`)
        .join("")
    );
  }

  #log(text, ...args) {
    console.log(`\x1b[32m[AWSBedrock]\x1b[0m ${text}`, ...args);
  }

  static #slog(text, ...args) {
    console.log(`\x1b[32m[AWSBedrock]\x1b[0m ${text}`, ...args);
  }

  streamingEnabled() {
    if (!!process.env.AWS_BEDROCK_STREAMING_DISABLED) return false;
    return "streamGetChatCompletion" in this;
  }

  static promptWindowLimit() {
    const limit = process.env.AWS_BEDROCK_LLM_MODEL_TOKEN_LIMIT ?? 8191;
    const numericLimit = Number(limit);
    if (isNaN(numericLimit) || numericLimit <= 0) {
      this.#slog(
        `Invalid AWS_BEDROCK_LLM_MODEL_TOKEN_LIMIT: "${limit}". Returning default 8191.`
      );
      return 8191;
    }
    return numericLimit;
  }

  promptWindowLimit() {
    return AWSBedrockLLM.promptWindowLimit();
  }

  async isValidChatCompletionModel(_modelName = "") {
    return true;
  }

  constructPrompt({
    systemPrompt = "",
    contextTexts = [],
    chatHistory = [],
    userPrompt = "",
    attachments = [],
  }) {
    const systemMessageContent = `${systemPrompt}${this.#appendContext(contextTexts)}`;
    let messages = [];

    if (this.noSystemPromptModels.includes(this.model)) {
      if (systemMessageContent.trim().length > 0) {
        this.#log(
          `Model ${this.model} doesn't support system prompts; simulating.`
        );
        messages.push(
          { role: "user", content: systemMessageContent },
          { role: "assistant", content: "Okay." }
        );
      }
    } else if (systemMessageContent.trim().length > 0) {
      messages.push({ role: "system", content: systemMessageContent });
    }

    messages = messages.concat(
      chatHistory.map((msg) => {
        const content = this.#formatMessageContent(
          msg.content,
          msg.attachments
        );
        return { role: msg.role, content };
      })
    );

    const userContent = this.#formatMessageContent(userPrompt, attachments);
    messages.push({ role: "user", content: userContent });

    return messages;
  }

  #formatMessageContent(text, attachments = []) {
    if (!Array.isArray(attachments) || attachments.length === 0) return text;

    const content = [{ type: "text", text }];
    for (const attachment of attachments) {
      if (!attachment?.contentString || !attachment?.mime) continue;
      content.push({
        type: "image_url",
        image_url: { url: attachment.contentString },
      });
    }
    return content;
  }

  /**
   * Reasoning levels models.dev lists for the model. Bedrock has no models
   * API that reports them, and models without levels get no controls.
   * @returns {Promise<{reasoning: 'unknown'|boolean, reasoningOptions: string[]}>}
   */
  async getModelCapabilities() {
    return modelsDevReasoningCapabilities("bedrock", this.model);
  }

  /**
   * The request body fields that apply a validated effort on the API this
   * model is served on.
   * @param {string|null} reasoningEffort
   * @returns {object}
   */
  #reasoningParams(reasoningEffort = null) {
    return reasoningParams("bedrock", reasoningEffort, this.model);
  }

  // --- Chat completions ---

  async getChatCompletion(
    messages = null,
    { temperature = this.temperature, reasoningEffort = null } = {}
  ) {
    if (!messages?.length)
      throw new Error(
        "AWSBedrock::getChatCompletion requires a non-empty messages array."
      );

    if (this.#isAnthropic) {
      return this.#anthropicChatCompletion(
        messages,
        temperature,
        reasoningEffort
      );
    }

    if (this.#usesResponsesAPI) {
      return this.#responsesChatCompletion(messages, reasoningEffort);
    }

    const result = await LLMPerformanceMonitor.measureAsyncFunction(
      this.openai.chat.completions
        .create({
          model: this.model,
          messages,
          ...this.temperatureParam(temperature),
          ...this.#reasoningParams(reasoningEffort),
        })
        .catch((e) => {
          this.#log(`Bedrock API Error (getChatCompletion): ${e.message}`, e);
          throw new Error(`AWSBedrock::getChatCompletion failed. ${e.message}`);
        })
    );

    const response = result.output;
    if (!response?.choices?.[0]?.message) {
      this.#log("Bedrock response missing expected structure.", response);
      return null;
    }

    return {
      textResponse: response.choices[0].message.content,
      metrics: this.#buildMetrics(response.usage, result.duration),
    };
  }

  async streamGetChatCompletion(
    messages = null,
    { temperature = this.temperature, reasoningEffort = null } = {}
  ) {
    if (!Array.isArray(messages) || messages.length === 0) {
      throw new Error(
        "AWSBedrock::streamGetChatCompletion requires a non-empty messages array."
      );
    }

    if (this.#isAnthropic) {
      const params = buildAnthropicParams({
        model: this.model,
        maxTokens: this.#maxTokens,
        messages,
        ...this.temperatureParam(temperature),
        reasoningParams: this.#reasoningParams(reasoningEffort),
      });
      const stream = this.anthropic.messages.stream(params);
      return await LLMPerformanceMonitor.measureStream({
        func: stream,
        messages,
        runPromptTokenCalculation: false,
        modelTag: this.model,
        provider: this.className,
      });
    }

    if (this.#usesResponsesAPI) {
      const stream = await this.openai.responses.create({
        ...buildResponsesParams({ model: this.model, messages }),
        ...this.#reasoningParams(reasoningEffort),
        stream: true,
      });
      return await LLMPerformanceMonitor.measureStream({
        func: stream,
        messages,
        runPromptTokenCalculation: false,
        modelTag: this.model,
        provider: this.className,
      });
    }

    const stream = await this.openai.chat.completions.create({
      model: this.model,
      messages,
      ...this.temperatureParam(temperature),
      ...this.#reasoningParams(reasoningEffort),
      stream: true,
      stream_options: { include_usage: true },
    });
    return await LLMPerformanceMonitor.measureStream({
      func: mergeTrailingUsageChunk(stream),
      messages,
      modelTag: this.model,
      provider: this.className,
      runPromptTokenCalculation: true,
    });
  }

  handleStream(response, stream, responseProps) {
    if (this.#isAnthropic)
      return handleAnthropicChatStream(response, stream, responseProps);
    if (this.#usesResponsesAPI)
      return handleResponsesChatStream(response, stream, responseProps);
    return handleDefaultStreamResponseV2(response, stream, responseProps);
  }

  // --- Anthropic non-streaming completion ---

  async #anthropicChatCompletion(messages, temperature, reasoningEffort) {
    const params = buildAnthropicParams({
      model: this.model,
      maxTokens: this.#maxTokens,
      messages,
      ...this.temperatureParam(temperature),
      reasoningParams: this.#reasoningParams(reasoningEffort),
    });
    const result = await LLMPerformanceMonitor.measureAsyncFunction(
      this.anthropic.messages
        .stream(params)
        .finalMessage()
        .catch((e) => {
          this.#log(`Bedrock API Error (getChatCompletion): ${e.message}`, e);
          throw new Error(`AWSBedrock::getChatCompletion failed. ${e.message}`);
        })
    );

    const response = result.output;
    const promptTokens = response.usage?.input_tokens ?? 0;
    const completionTokens = response.usage?.output_tokens ?? 0;

    return {
      textResponse: response.content
        .filter((block) => block.type === "text")
        .map((block) => block.text)
        .join(""),
      metrics: this.#buildMetrics(
        {
          prompt_tokens: promptTokens,
          completion_tokens: completionTokens,
          total_tokens: promptTokens + completionTokens,
        },
        result.duration,
        completionTokens
      ),
    };
  }

  // --- OpenAI Responses API non-streaming completion ---

  async #responsesChatCompletion(messages, reasoningEffort) {
    const result = await LLMPerformanceMonitor.measureAsyncFunction(
      this.openai.responses
        .create({
          ...buildResponsesParams({ model: this.model, messages }),
          ...this.#reasoningParams(reasoningEffort),
        })
        .catch((e) => {
          this.#log(`Bedrock API Error (getChatCompletion): ${e.message}`, e);
          throw new Error(`AWSBedrock::getChatCompletion failed. ${e.message}`);
        })
    );

    const response = result.output;
    const promptTokens = response.usage?.input_tokens ?? 0;
    const completionTokens = response.usage?.output_tokens ?? 0;

    return {
      textResponse: response.output_text ?? null,
      metrics: this.#buildMetrics(
        {
          prompt_tokens: promptTokens,
          completion_tokens: completionTokens,
          total_tokens:
            response.usage?.total_tokens ?? promptTokens + completionTokens,
        },
        result.duration
      ),
    };
  }

  #buildMetrics(usage = {}, duration = 0, completionTokensOverride = null) {
    const completionTokens =
      completionTokensOverride ?? usage?.completion_tokens ?? 0;
    return {
      prompt_tokens: usage?.prompt_tokens ?? 0,
      completion_tokens: completionTokens,
      total_tokens: usage?.total_tokens ?? 0,
      outputTps: completionTokens && duration ? completionTokens / duration : 0,
      duration,
      model: this.model,
      provider: this.className,
      timestamp: new Date(),
    };
  }

  // --- Embeddings ---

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
  AWSBedrockLLM,
};
