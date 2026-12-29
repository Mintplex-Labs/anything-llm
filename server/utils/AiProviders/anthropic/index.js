const { v4 } = require("uuid");
const {
  writeResponseChunk,
  clientAbortedHandler,
  formatChatHistory,
} = require("../../helpers/chat/responses");
const { NativeEmbedder } = require("../../EmbeddingEngines/native");
const { MODEL_MAP } = require("../modelMap");
const {
  LLMPerformanceMonitor,
} = require("../../helpers/chat/LLMPerformanceMonitor");
const { getAnythingLLMUserAgent } = require("../../../endpoints/utils");
const { reasoningParams } = require("../../helpers/reasoningEffort");
const { stripThinkingFromText } = require("../../helpers");
const { anthropicThinkingParams } = require("./thinking");

// Temperature is never sent. Anthropic models from Opus 4.7 onward reject it with
// a 400, and every model accepts requests without it, so omitting it everywhere
// avoids tracking per-model support as new models ship. The workspace temperature
// setting therefore has no effect for Anthropic.
class AnthropicLLM {
  /**
   * Whether the model supports the temperature parameter at all.
   * @returns {boolean}
   */
  static modelSupportsTemperature() {
    return false;
  }

  constructor(embedder = null, modelPreference = null) {
    if (!process.env.ANTHROPIC_API_KEY)
      throw new Error("No Anthropic API key was set.");

    this.className = "AnthropicLLM";
    // Docs: https://www.npmjs.com/package/@anthropic-ai/sdk
    const AnthropicAI = require("@anthropic-ai/sdk");
    const anthropic = new AnthropicAI({
      apiKey: process.env.ANTHROPIC_API_KEY,
      defaultHeaders: {
        "User-Agent": getAnythingLLMUserAgent(),
      },
    });
    this.anthropic = anthropic;
    this.model =
      modelPreference ||
      process.env.ANTHROPIC_MODEL_PREF ||
      "claude-sonnet-4-6";

    this.maxTokens = null;
    this.embedder = embedder ?? new NativeEmbedder();
    this.log(
      `Initialized with ${this.model}. Cache ${this.cacheControl ? `enabled (${this.cacheControl.ttl})` : "disabled"}`
    );

    AnthropicLLM.fetchModelMaxTokens(this.model).then((maxTokens) => {
      this.maxTokens = maxTokens;
      this.log(`Model ${this.model} max tokens: ${this.maxTokens}`);
    });
  }

  log(text, ...args) {
    console.log(`\x1b[36m[${this.className}]\x1b[0m ${text}`, ...args);
  }

  streamingEnabled() {
    return "streamGetChatCompletion" in this;
  }

  static promptWindowLimit(modelName) {
    return MODEL_MAP.get("anthropic", modelName) ?? 100_000;
  }

  promptWindowLimit() {
    return MODEL_MAP.get("anthropic", this.model) ?? 100_000;
  }

  isValidChatCompletionModel(_modelName = "") {
    return true;
  }

  async assertModelMaxTokens() {
    if (this.maxTokens) return this.maxTokens;
    this.maxTokens = await AnthropicLLM.fetchModelMaxTokens(this.model);
    return this.maxTokens;
  }

  /**
   * Fetches the maximum number of tokens the model should generate in its response.
   * This varies per model but will fallback to 4096 if the model is not found.
   * @param {string} modelName - The name of the model to fetch the max tokens for
   * @returns {Promise<number>} The maximum output tokens limit for API calls.
   */
  static async fetchModelMaxTokens(
    modelName = process.env.ANTHROPIC_MODEL_PREF
  ) {
    try {
      const AnthropicAI = require("@anthropic-ai/sdk");
      /** @type {import("@anthropic-ai/sdk").Anthropic} */
      const anthropic = new AnthropicAI({
        apiKey: process.env.ANTHROPIC_API_KEY,
      });
      const model = await anthropic.models.retrieve(modelName);
      return Number(model.max_tokens ?? 4096);
    } catch (error) {
      console.error(`Error fetching model max tokens for ${modelName}:`, error);
      return 4096;
    }
  }

  /**
   * Parses the cache control ENV variable
   *
   * If caching is enabled, we can pass less than 1024 tokens and Anthropic will just
   * ignore it unless it is above the model's minimum. Since this feature is opt-in
   * we can safely assume that if caching is enabled that we should just pass the content as is.
   * https://docs.claude.com/en/docs/build-with-claude/prompt-caching#cache-limitations
   *
   * @param {string} value - The ENV value (5m or 1h)
   * @returns {null|{type: "ephemeral", ttl: "5m" | "1h"}} Cache control configuration
   */
  get cacheControl() {
    // Store result in instance variable to avoid recalculating
    if (this._cacheControl) return this._cacheControl;

    if (!process.env.ANTHROPIC_CACHE_CONTROL) this._cacheControl = null;
    else {
      const normalized =
        process.env.ANTHROPIC_CACHE_CONTROL.toLowerCase().trim();
      if (["5m", "1h"].includes(normalized))
        this._cacheControl = { type: "ephemeral", ttl: normalized };
      else this._cacheControl = null;
    }
    return this._cacheControl;
  }

  /**
   * Builds system parameter with cache control if applicable
   * @param {string} systemContent - The system prompt content
   * @returns {string|array} System parameter for API call
   */
  #buildSystemPrompt(systemContent) {
    if (!systemContent || !this.cacheControl) return systemContent;
    return [
      {
        type: "text",
        text: systemContent,
        cache_control: this.cacheControl,
      },
    ];
  }

  /**
   * Generates appropriate content array for a message + attachments.
   * @param {{userPrompt:string, attachments: import("../../helpers").Attachment[]}}
   * @returns {string|object[]}
   */
  #generateContent({ userPrompt, attachments = [] }) {
    if (!attachments.length) {
      return userPrompt;
    }

    const content = [{ type: "text", text: userPrompt }];
    for (let attachment of attachments) {
      content.push({
        type: "image",
        source: {
          type: "base64",
          media_type: attachment.mime,
          data: attachment.contentString.split("base64,")[1],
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
    attachments = [], // This is the specific attachment for only this prompt
  }) {
    const prompt = {
      role: "system",
      content: `${systemPrompt}${this.#appendContext(contextTexts)}`,
    };

    // Earlier answers can start with a <think> block streamed from Claude's
    // thinking summary. That is for the reader, so it is not sent back.
    const history = chatHistory.map((message) =>
      message.role === "assistant" && typeof message.content === "string"
        ? { ...message, content: stripThinkingFromText(message.content) }
        : message
    );

    return [
      prompt,
      ...formatChatHistory(history, this.#generateContent),
      {
        role: "user",
        content: this.#generateContent({ userPrompt, attachments }),
      },
    ];
  }

  /**
   * Returns the capabilities of the model.
   * @returns {Promise<{reasoning: 'unknown' | boolean, reasoningOptions: string[]}>}
   */
  async getModelCapabilities() {
    try {
      const model = await this.anthropic.models.retrieve(this.model);
      const effortCapabilities = model.capabilities?.effort;
      if (!effortCapabilities?.supported)
        return { reasoning: false, reasoningOptions: [] };

      const reasoningOptions = Object.entries(effortCapabilities)
        .filter(([level, config]) => level !== "supported" && config?.supported)
        .map(([level]) => level);
      return { reasoning: true, reasoningOptions };
    } catch (error) {
      console.error("Anthropic:getModelCapabilities", error.message);
      return { reasoning: "unknown", reasoningOptions: [] };
    }
  }

  async getChatCompletion(messages = null, { reasoningEffort = null } = {}) {
    await this.assertModelMaxTokens();
    try {
      const systemContent = messages[0].content;
      // We assemble the response from the streaming endpoint rather than the
      // non-streaming `messages.create`. The Anthropic SDK throws
      // (`_calculateNonstreamingTimeout`) for non-streaming requests whose
      // `max_tokens` is large enough that the worst-case latency could exceed
      // 10 minutes - which is the case for recent Claude models with large max
      // output tokens. Streaming and resolving the final message avoids that
      // guard while still returning a single, complete response so the REST API
      // chat path stays at parity with the UI. See issue #5925.
      const result = await LLMPerformanceMonitor.measureAsyncFunction(
        this.anthropic.messages
          .stream({
            model: this.model,
            max_tokens: this.maxTokens,
            system: this.#buildSystemPrompt(systemContent),
            messages: messages.slice(1), // Pop off the system message
            ...reasoningParams("anthropic", reasoningEffort, this.model),
          })
          .finalMessage()
      );

      const promptTokens = result.output.usage.input_tokens;
      const completionTokens = result.output.usage.output_tokens;

      return {
        // Models that think by default put a thinking block before the answer,
        // so the reply is read from the text blocks rather than the first block.
        textResponse: result.output.content
          .filter((block) => block.type === "text")
          .map((block) => block.text)
          .join(""),
        metrics: {
          prompt_tokens: promptTokens,
          completion_tokens: completionTokens,
          total_tokens: promptTokens + completionTokens,
          outputTps: completionTokens / result.duration,
          duration: result.duration,
          model: this.model,
          provider: this.className,
          timestamp: new Date(),
        },
      };
    } catch (error) {
      console.error(error);
      throw new Error(
        `AnthropicLLM::getChatCompletion failed to communicate with Anthropic. ${error.message}`
      );
    }
  }

  async streamGetChatCompletion(
    messages = null,
    { reasoningEffort = null } = {}
  ) {
    await this.assertModelMaxTokens();
    const systemContent = messages[0].content;
    const measuredStreamRequest = await LLMPerformanceMonitor.measureStream({
      func: this.anthropic.messages.stream({
        model: this.model,
        max_tokens: this.maxTokens,
        system: this.#buildSystemPrompt(systemContent),
        messages: messages.slice(1), // Pop off the system message
        ...reasoningParams("anthropic", reasoningEffort, this.model),
        ...anthropicThinkingParams(this.model),
      }),
      messages,
      runPromptTokenCalculation: false,
      modelTag: this.model,
      provider: this.className,
    });

    return measuredStreamRequest;
  }

  /**
   * Handles the stream response from the Anthropic API.
   * @param {Object} response - the response object
   * @param {import('../../helpers/chat/LLMPerformanceMonitor').MonitoredStream} stream - the stream response from the Anthropic API w/tracking
   * @param {Object} responseProps - the response properties
   * @returns {Promise<string>}
   */
  handleStream(response, stream, responseProps) {
    return new Promise((resolve) => {
      let fullText = "";
      // True while the streamed thinking summary is inside an open <think> block.
      let thinking = false;
      const { uuid = v4(), sources = [] } = responseProps;
      const writeText = (text) => {
        fullText += text;
        writeResponseChunk(response, {
          uuid,
          sources,
          type: "textResponseChunk",
          textResponse: text,
          close: false,
          error: false,
        });
      };
      const closeThinking = () => {
        if (!thinking) return;
        thinking = false;
        writeText("</think>");
      };
      let usage = {
        prompt_tokens: 0,
        completion_tokens: 0,
      };

      // Establish listener to early-abort a streaming response
      // in case things go sideways or the user does not like the response.
      // We preserve the generated text but continue as if chat was completed
      // to preserve previously generated content.
      const handleAbort = () => {
        stream?.endMeasurement(usage);
        clientAbortedHandler(resolve, fullText);
      };
      response.on("close", handleAbort);

      stream.on("abort", () => {
        response.removeListener("close", handleAbort);
        stream?.endMeasurement(usage);
        resolve(fullText);
      });

      stream.on("error", (event) => {
        const parseErrorMsg = (event) => {
          const error = event?.error?.error;
          if (!!error)
            return `Anthropic Error:${error?.type || "unknown"} ${
              error?.message || "unknown error."
            }`;
          return event.message;
        };

        writeResponseChunk(response, {
          uuid,
          sources: [],
          type: "abort",
          textResponse: null,
          close: true,
          error: parseErrorMsg(event),
        });
        response.removeListener("close", handleAbort);
        stream?.endMeasurement(usage);
        resolve(fullText);
      });

      stream.on("streamEvent", (message) => {
        const data = message;

        if (data.type === "message_start")
          usage.prompt_tokens = data?.message?.usage?.input_tokens;
        if (data.type === "message_delta")
          usage.completion_tokens = data?.usage?.output_tokens;

        // Thinking summaries (see anthropicThinkingParams) go in a <think>
        // block, like the reasoning of the OpenAI-compatible providers.
        if (
          data.type === "content_block_delta" &&
          data.delta.type === "thinking_delta" &&
          data.delta.thinking
        ) {
          writeText(
            thinking ? data.delta.thinking : `<think>${data.delta.thinking}`
          );
          thinking = true;
        }

        if (
          data.type === "content_block_delta" &&
          data.delta.type === "text_delta"
        ) {
          closeThinking();
          writeText(data.delta.text);
        }

        if (
          message.type === "message_stop" ||
          (data.stop_reason && data.stop_reason === "end_turn")
        ) {
          closeThinking();
          writeResponseChunk(response, {
            uuid,
            sources,
            type: "textResponseChunk",
            textResponse: "",
            close: true,
            error: false,
          });
          response.removeListener("close", handleAbort);
          stream?.endMeasurement(usage);
          resolve(fullText);
        }
      });
    });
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

  async compressMessages(promptArgs = {}) {
    const { messageHistoryManager } = require("../../helpers/chat");
    return messageHistoryManager(this, promptArgs);
  }

  // Simple wrapper for dynamic embedder & normalize interface for all LLM implementations
  async embedTextInput(textInput) {
    return await this.embedder.embedTextInput(textInput);
  }
  async embedChunks(textChunks = []) {
    return await this.embedder.embedChunks(textChunks);
  }
}

module.exports = {
  AnthropicLLM,
};
