const {
  writeResponseChunk,
  clientAbortedHandler,
  formatChatHistory,
} = require("../../helpers/chat/responses");
const { NativeEmbedder } = require("../../EmbeddingEngines/native");
const {
  LLMPerformanceMonitor,
} = require("../../helpers/chat/LLMPerformanceMonitor");
const { Ollama } = require("ollama");
const { v4: uuidv4 } = require("uuid");
const {
  temperatureParam,
} = require("../../agents/aibitat/providers/helpers/tooled");
const {
  PROVIDER_REASONING_EFFORTS,
  reasoningParams,
} = require("../../helpers/reasoningEffort");
const { ContextWindowCache } = require("../../helpers/contextWindowCache");

// Docs: https://github.com/jmorganca/ollama/blob/main/docs/api.md
class OllamaAILLM {
  constructor(embedder = null, modelPreference = null) {
    if (!process.env.OLLAMA_BASE_PATH)
      throw new Error("No Ollama Base Path was set.");

    this.className = "OllamaAILLM";
    this.authToken = process.env.OLLAMA_AUTH_TOKEN;
    this.basePath = process.env.OLLAMA_BASE_PATH;
    this.model = modelPreference || process.env.OLLAMA_MODEL_PREF;
    this.keepAlive = process.env.OLLAMA_KEEP_ALIVE_TIMEOUT
      ? Number(process.env.OLLAMA_KEEP_ALIVE_TIMEOUT)
      : 300; // Default 5-minute timeout for Ollama model loading.

    const headers = this.authToken
      ? { Authorization: `Bearer ${this.authToken}` }
      : {};
    this.client = new Ollama({
      host: this.basePath,
      headers: headers,
      fetch: OllamaAILLM.applyOllamaFetch(),
    });
    this.embedder = embedder ?? new NativeEmbedder();

    // The context window is resolved in assertModelContextLimits; start the lookup now.
    OllamaAILLM.contextWindows.ensure(this.model);
    this.#log(`initialized with model: ${this.model}`);
  }

  #log(text, ...args) {
    console.log(`\x1b[32m[Ollama]\x1b[0m ${text}`, ...args);
  }

  static #slog(text, ...args) {
    console.log(`\x1b[32m[Ollama]\x1b[0m ${text}`, ...args);
  }

  async assertModelContextLimits() {
    await OllamaAILLM.contextWindows.ensure(this.model);
    this.#log(
      `model ${this.model} is using a max context window of ${this.promptWindowLimit()}/${OllamaAILLM.maxContextWindow(this.model)} tokens.`
    );
  }

  static #contextClient() {
    const authToken = process.env.OLLAMA_AUTH_TOKEN;
    return new Ollama({
      host: process.env.OLLAMA_BASE_PATH,
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
    });
  }

  /**
   * Context window of a single model from /api/show.
   * @returns {Promise<number|null>} null for embedding models.
   */
  static async #fetchModelContextWindow(model, client = this.#contextClient()) {
    const { capabilities = [], model_info = {} } = await client.show({
      model,
    });
    if (capabilities.includes("embedding")) return null;
    const contextKey = Object.keys(model_info).find((key) =>
      key.endsWith(".context_length")
    );
    return contextKey ? model_info[contextKey] : 4096;
  }

  /** @see ContextWindowCache */
  static contextWindows = new ContextWindowCache({
    connection: () =>
      `${process.env.OLLAMA_BASE_PATH}|${process.env.OLLAMA_AUTH_TOKEN ?? ""}`,
    // Ollama resolves an untagged model name to its :latest tag.
    normalize: (model) =>
      model.split("/").at(-1).includes(":") ? model : `${model}:latest`,
    fetchOne: (model) => OllamaAILLM.#fetchModelContextWindow(model),
    fetchAll: async () => {
      const client = OllamaAILLM.#contextClient();
      const { models = [] } = await client.list();
      const limits = {};
      await Promise.all(
        models.map(({ name }) =>
          OllamaAILLM.#fetchModelContextWindow(name, client)
            .then((limit) => (limits[name] = limit))
            .catch((e) =>
              OllamaAILLM.#slog(
                `Error caching context window for ${name}`,
                e.message
              )
            )
        )
      );
      return limits;
    },
    log: (...args) => OllamaAILLM.#slog(...args),
  });

  /**
   * Refresh the context windows of every installed model.
   * @param {boolean} force - Refresh even if the cached inventory has not expired.
   * @returns {Promise<void>}
   */
  static async cacheContextWindows(force = false) {
    await OllamaAILLM.contextWindows.refresh({ force });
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

  /**
   * Apply a custom fetch function to the Ollama client.
   * This is useful when we want to bypass the default 5m timeout for global fetch
   * for machines which run responses very slowly.
   * @returns {Function} The custom fetch function.
   */
  static applyOllamaFetch() {
    try {
      if (!("OLLAMA_RESPONSE_TIMEOUT" in process.env)) return fetch;
      const { Agent } = require("undici");
      const moment = require("moment");
      let timeout = process.env.OLLAMA_RESPONSE_TIMEOUT;

      if (!timeout || isNaN(Number(timeout)) || Number(timeout) <= 5 * 60_000) {
        OllamaAILLM.#slog(
          "Timeout option was not set, is not a number, or is less than 5 minutes in ms - falling back to default",
          { timeout }
        );
        return fetch;
      } else timeout = Number(timeout);

      const noTimeoutFetch = (input, init = {}) => {
        return fetch(input, {
          ...init,
          dispatcher: new Agent({ headersTimeout: timeout }),
        });
      };

      const humanDiff = moment.duration(timeout).humanize();
      OllamaAILLM.#slog(`Applying custom fetch w/timeout of ${humanDiff}.`);
      return noTimeoutFetch;
    } catch (error) {
      OllamaAILLM.#slog(
        "Error applying custom fetch - using default fetch",
        error
      );
      return fetch;
    }
  }

  streamingEnabled() {
    return "streamGetChatCompletion" in this;
  }

  static promptWindowLimit(modelName) {
    if (OllamaAILLM.contextWindows.size === 0) {
      this.#slog(
        "No context windows cached - Context window may be inaccurately reported."
      );
      return Number(process.env.OLLAMA_MODEL_TOKEN_LIMIT) || 4096;
    }

    let userDefinedLimit = null;
    const systemDefinedLimit = OllamaAILLM.maxContextWindow(modelName);

    if (
      process.env.OLLAMA_MODEL_TOKEN_LIMIT &&
      !isNaN(Number(process.env.OLLAMA_MODEL_TOKEN_LIMIT)) &&
      Number(process.env.OLLAMA_MODEL_TOKEN_LIMIT) > 0
    )
      userDefinedLimit = Number(process.env.OLLAMA_MODEL_TOKEN_LIMIT);

    // The user defined limit is always higher priority than the context window limit, but it cannot be higher than the context window limit
    // so we return the minimum of the two, if there is no user defined limit, we return the system defined limit as-is.
    if (userDefinedLimit !== null)
      return Math.min(userDefinedLimit, systemDefinedLimit);

    // Cap the context window limit to 16,384 tokens if the model supports more than that and no value is specified by the user.
    // This prevents super-large context windows from being used if the user does not specify a value
    // as well as also having smaller context windows use the full context window limit.
    return Math.min(systemDefinedLimit, 16384);
  }

  promptWindowLimit() {
    return this.constructor.promptWindowLimit(this.model);
  }

  static maxContextWindow(modelName = null) {
    if (OllamaAILLM.contextWindows.size === 0 || !modelName) return 4096;
    return Number(OllamaAILLM.contextWindows.get(modelName)) || 16384;
  }

  async isValidChatCompletionModel(_ = "") {
    return true;
  }

  /**
   * Generates appropriate content array for a message + attachments.
   * @param {{userPrompt:string, attachments: import("../../helpers").Attachment[]}}
   * @returns {{content: string, images: string[]}}
   */
  #generateContent({ userPrompt, attachments = [] }) {
    if (!attachments.length) return { content: userPrompt };
    const images = attachments.map(
      (attachment) => attachment.contentString.split("base64,").slice(-1)[0]
    );
    return { content: userPrompt, images };
  }

  /**
   * Handles errors from the Ollama API to make them more user friendly.
   * @param {Error} e
   */
  #errorHandler(e) {
    switch (e.message) {
      case "fetch failed":
        throw new Error(
          "Your Ollama instance could not be reached or is not responding. Please make sure it is running the API server and your connection information is correct in AnythingLLM."
        );
      default:
        return e;
    }
  }

  /**
   * Construct the user prompt for this model.
   * @param {{attachments: import("../../helpers").Attachment[]}} param0
   * @returns
   */
  /**
   * Removes the `<think>` reasoning saved inline with earlier assistant replies.
   * Models that mark reasoning with their own tokens (ex: Gemma 4) copy replayed
   * tags and write their answer inside a fake trace instead of their real one.
   * An unclosed `<think>` is removed through the end of the message.
   * @param {Array<{role: string, content: any}>} messages
   * @returns {Array<{role: string, content: any}>}
   */
  static stripHistoryReasoning(messages = []) {
    return messages.map((message) => {
      if (message?.role !== "assistant" || typeof message.content !== "string")
        return message;
      return {
        ...message,
        content: message.content
          .replace(/<think>[\s\S]*?(?:<\/think>|$)/gi, "")
          .trim(),
      };
    });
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
      ...formatChatHistory(
        OllamaAILLM.stripHistoryReasoning(chatHistory),
        this.#generateContent,
        "spread"
      ),
      {
        role: "user",
        ...this.#generateContent({ userPrompt, attachments }),
      },
    ];
  }

  async getChatCompletion(
    messages = null,
    { temperature = this.temperature, reasoningEffort = null } = {}
  ) {
    const result = await LLMPerformanceMonitor.measureAsyncFunction(
      this.client
        .chat({
          model: this.model,
          stream: false,
          messages,
          keep_alive: this.keepAlive,
          ...reasoningParams("ollama", reasoningEffort, this.model),
          options: {
            ...temperatureParam(temperature),
            num_ctx: this.promptWindowLimit(),
          },
        })
        .then((res) => {
          let content = res.message.content;
          if (res.message.thinking)
            content = `<think>${res.message.thinking}</think>${content}`;
          return {
            content,
            usage: {
              prompt_tokens: res.prompt_eval_count,
              completion_tokens: res.eval_count,
              total_tokens: res.prompt_eval_count + res.eval_count,
              duration: res.eval_duration / 1e9,
            },
          };
        })
        .catch((e) => {
          throw new Error(
            `Ollama::getChatCompletion failed to communicate with Ollama. ${this.#errorHandler(e).message}`
          );
        })
    );

    if (!result.output.content || !result.output.content.length)
      throw new Error(`Ollama::getChatCompletion text response was empty.`);

    return {
      textResponse: result.output.content,
      metrics: {
        prompt_tokens: result.output.usage.prompt_tokens,
        completion_tokens: result.output.usage.completion_tokens,
        total_tokens: result.output.usage.total_tokens,
        outputTps:
          result.output.usage.completion_tokens / result.output.usage.duration,
        duration: result.output.usage.duration,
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
    const measuredStreamRequest = await LLMPerformanceMonitor.measureStream({
      func: this.client.chat({
        model: this.model,
        stream: true,
        messages,
        keep_alive: this.keepAlive,
        ...reasoningParams("ollama", reasoningEffort, this.model),
        options: {
          ...temperatureParam(temperature),
          num_ctx: this.promptWindowLimit(),
        },
      }),
      messages,
      runPromptTokenCalculation: false,
      modelTag: this.model,
      provider: this.className,
    }).catch((e) => {
      throw this.#errorHandler(e);
    });
    return measuredStreamRequest;
  }

  /**
   * Handles streaming responses from Ollama.
   * @param {import("express").Response} response
   * @param {import("../../helpers/chat/LLMPerformanceMonitor").MonitoredStream} stream
   * @param {import("express").Request} request
   * @returns {Promise<string>}
   */
  handleStream(response, stream, responseProps) {
    const { uuid = uuidv4(), sources = [] } = responseProps;

    return new Promise(async (resolve) => {
      let fullText = "";
      let reasoningText = "";
      let finished = false;
      let usage = {
        prompt_tokens: 0,
        completion_tokens: 0,
      };

      // Reasoning text is buffered until the first answer token closes the
      // <think> block. If the stream ends (or is aborted) while reasoning is
      // still buffered - e.g. the model hit the token limit mid-thought - the
      // buffered reasoning must still land in fullText, since it was already
      // streamed to the client and is the only content the reply has.
      const flushReasoningText = () => {
        if (!reasoningText) return;
        const endTag = "</think>";
        writeResponseChunk(response, {
          uuid,
          sources,
          type: "textResponseChunk",
          textResponse: endTag,
          close: false,
          error: false,
        });
        fullText += reasoningText + endTag;
        reasoningText = "";
      };

      // Establish listener to early-abort a streaming response
      // in case things go sideways or the user does not like the response.
      // We preserve the generated text but continue as if chat was completed
      // to preserve previously generated content.
      const handleAbort = () => {
        flushReasoningText();
        stream?.endMeasurement(usage);
        clientAbortedHandler(resolve, fullText);
      };
      response.on("close", handleAbort);

      try {
        for await (const chunk of stream) {
          if (chunk === undefined)
            throw new Error(
              "Stream returned undefined chunk. Aborting reply - check model provider logs."
            );

          if (chunk.done) {
            usage.prompt_tokens = chunk.prompt_eval_count;
            usage.completion_tokens = chunk.eval_count;
            usage.duration = chunk.eval_duration / 1e9;
            flushReasoningText();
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
            finished = true;
            resolve(fullText);
            break;
          }

          if (chunk.hasOwnProperty("message")) {
            // As of Ollama v0.9.0+, thinking content comes in a separate property
            // in the response object. If it exists, we need to handle it separately by wrapping it in <think> tags.
            const content = chunk.message.content;
            const reasoningToken = chunk.message.thinking;

            if (reasoningToken) {
              if (reasoningText.length === 0) {
                const startTag = "<think>";
                writeResponseChunk(response, {
                  uuid,
                  sources,
                  type: "textResponseChunk",
                  textResponse: startTag + reasoningToken,
                  close: false,
                  error: false,
                });
                reasoningText += startTag + reasoningToken;
              } else {
                writeResponseChunk(response, {
                  uuid,
                  sources,
                  type: "textResponseChunk",
                  textResponse: reasoningToken,
                  close: false,
                  error: false,
                });
                reasoningText += reasoningToken;
              }
            } else if (content.length > 0) {
              // If we have reasoning text, we need to close the reasoning tag and then append the content.
              if (reasoningText.length > 0) {
                const endTag = "</think>";
                writeResponseChunk(response, {
                  uuid,
                  sources,
                  type: "textResponseChunk",
                  textResponse: endTag,
                  close: false,
                  error: false,
                });
                fullText += reasoningText + endTag;
                reasoningText = ""; // Reset reasoning buffer
              }
              fullText += content; // Append regular text
              writeResponseChunk(response, {
                uuid,
                sources,
                type: "textResponseChunk",
                textResponse: content,
                close: false,
                error: false,
              });
            }
          }
        }

        // The stream ended without ever sending a done chunk. Resolve with
        // what was accumulated instead of leaving the caller hanging forever.
        if (finished) return;
        flushReasoningText();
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
      } catch (error) {
        flushReasoningText();
        writeResponseChunk(response, {
          uuid,
          sources: [],
          type: "textResponseChunk",
          textResponse: "",
          close: true,
          error: `Ollama:streaming - could not stream chat. ${
            error?.cause ?? error.message
          }`,
        });
        response.removeListener("close", handleAbort);
        stream?.endMeasurement(usage);
        resolve(fullText);
      }
    });
  }

  /**
   * Returns the capabilities of the model.
   * @returns {Promise<{tools: 'unknown' | boolean, reasoning: 'unknown' | boolean, reasoningOptions: string[], imageGeneration: 'unknown' | boolean, vision: 'unknown' | boolean}>}
   */
  async getModelCapabilities() {
    try {
      const { capabilities = [], thinking = null } = await this.client.show({
        model: this.model,
      });

      const supportsReasoning = capabilities.includes("thinking");
      const reasoningOptions = supportsReasoning
        ? PROVIDER_REASONING_EFFORTS.ollama(this.model, thinking?.values)
        : [];

      return {
        tools: capabilities.includes("tools") ? true : false,
        reasoning: supportsReasoning,
        reasoningOptions,
        imageGeneration: false, // we dont have any image generation capabilities for Ollama or anywhere right now.
        vision: capabilities.includes("vision") ? true : false,
      };
    } catch (error) {
      console.error("Error getting model capabilities:", error);
      return {
        tools: "unknown",
        reasoning: "unknown",
        reasoningOptions: [],
        imageGeneration: "unknown",
        vision: "unknown",
      };
    }
  }

  // Simple wrapper for dynamic embedder & normalize interface for all LLM implementations
  async embedTextInput(textInput) {
    return await this.embedder.embedTextInput(textInput);
  }
  async embedChunks(textChunks = []) {
    return await this.embedder.embedChunks(textChunks);
  }

  async compressMessages(promptArgs = {}) {
    await this.assertModelContextLimits();
    const { messageHistoryManager } = require("../../helpers/chat");
    return messageHistoryManager(this, promptArgs);
  }
}

module.exports = {
  OllamaAILLM,
};
