const { v4: uuidv4 } = require("uuid");
const { NativeEmbedder } = require("../../EmbeddingEngines/native");
const { isAbortError } = require("../../helpers/abortSignals");
const {
  formatChatHistory,
  writeResponseChunk,
  clientAbortedHandler,
} = require("../../helpers/chat/responses");
const { MODEL_MAP } = require("../modelMap");
const {
  LLMPerformanceMonitor,
} = require("../../helpers/chat/LLMPerformanceMonitor");
const {
  temperatureParam,
} = require("../../agents/aibitat/providers/helpers/tooled");
const {
  modelsDevReasoningCapabilities,
  reasoningParams,
  createWithReasoningSummaryFallback,
} = require("../../helpers/reasoningEffort");

class OpenAiLLM {
  constructor(embedder = null, modelPreference = null) {
    if (!process.env.OPEN_AI_KEY) throw new Error("No OpenAI API key was set.");
    this.className = "OpenAiLLM";
    const { OpenAI: OpenAIApi } = require("openai");

    this.openai = new OpenAIApi({
      apiKey: process.env.OPEN_AI_KEY,
    });
    this.model =
      modelPreference || process.env.OPEN_MODEL_PREF || "gpt-5.6-luna";
    this.limits = {
      history: this.promptWindowLimit() * 0.15,
      system: this.promptWindowLimit() * 0.15,
      user: this.promptWindowLimit() * 0.7,
    };

    this.embedder = embedder ?? new NativeEmbedder();
    this.log(
      `Initialized ${this.model} with context window ${this.promptWindowLimit()}`
    );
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

  static promptWindowLimit(modelName) {
    const model = String(modelName ?? "");
    // Custom fine-tunes (ft:<base model>:<org>:<suffix>:<id>) use their base model's window.
    // Dev note: OpenAI is winding down its fine-tuning platform (closed to new users May 2026).
    const baseModel = model.startsWith("ft:") ? model.split(":")[1] : model;
    return MODEL_MAP.get("openai", baseModel) ?? 4_096;
  }

  promptWindowLimit() {
    return OpenAiLLM.promptWindowLimit(this.model);
  }

  // Short circuit if name has 'gpt' since we now fetch models from OpenAI API
  // via the user API key, so the model must be relevant and real.
  // and if somehow it is not, chat will fail but that is caught.
  // we don't want to hit the OpenAI api every chat because it will get spammed
  // and introduce latency for no reason.
  async isValidChatCompletionModel(modelName = "") {
    const isPreset =
      modelName.toLowerCase().includes("gpt") ||
      modelName.toLowerCase().startsWith("o");
    if (isPreset) return true;

    const model = await this.openai.models
      .retrieve(modelName)
      .then((modelObj) => modelObj)
      .catch(() => null);
    return !!model;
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

    const content = [{ type: "input_text", text: userPrompt }];
    for (let attachment of attachments) {
      content.push({
        type: "input_image",
        image_url: attachment.contentString,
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
    attachments = [], // This is the specific attachment for only this prompt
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
   * Whether the model supports the temperature parameter at all.
   * @param {string} modelName
   * @returns {boolean}
   */
  static modelSupportsTemperature(modelName = "") {
    // OpenAI reasoning model families do not support temperature.
    const NO_TEMP_MODELS = ["o", "gpt-5", "gpt-6"];
    return !NO_TEMP_MODELS.some((prefix) => modelName.startsWith(prefix));
  }

  /**
   * Determine the appropriate temperature for the model.
   * @param {string} modelName
   * @param {number|undefined} temperature
   * @returns {number|undefined}
   */
  #temperature(modelName, temperature) {
    if (!OpenAiLLM.modelSupportsTemperature(modelName)) return undefined;
    return temperature;
  }

  /**
   * Returns the reasoning capabilities models.dev lists for the model.
   * @returns {Promise<{reasoning: 'unknown' | boolean, reasoningOptions: string[]}>}
   */
  async getModelCapabilities() {
    return modelsDevReasoningCapabilities("openai", this.model);
  }

  async getChatCompletion(
    messages = null,
    { temperature = this.temperature, reasoningEffort = null } = {}
  ) {
    if (!(await this.isValidChatCompletionModel(this.model)))
      throw new Error(
        `OpenAI chat: ${this.model} is not valid for chat completion!`
      );

    const result = await LLMPerformanceMonitor.measureAsyncFunction(
      createWithReasoningSummaryFallback(
        (body) => this.openai.responses.create(body),
        {
          model: this.model,
          input: messages,
          store: false,
          ...temperatureParam(this.#temperature(this.model, temperature)),
          ...reasoningParams("openai", reasoningEffort, this.model),
        }
      ).catch((e) => {
        throw new Error(e.message);
      })
    );

    if (!result.output.hasOwnProperty("output_text")) return null;

    const usage = result.output.usage || {};
    return {
      textResponse: result.output.output_text,
      metrics: {
        prompt_tokens: usage.input_tokens || 0,
        completion_tokens: usage.output_tokens || 0,
        total_tokens: usage.total_tokens || 0,
        outputTps: usage.output_tokens
          ? usage.output_tokens / result.duration
          : 0,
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
    if (!(await this.isValidChatCompletionModel(this.model)))
      throw new Error(
        `OpenAI chat: ${this.model} is not valid for chat completion!`
      );

    const measuredStreamRequest = await LLMPerformanceMonitor.measureStream({
      func: createWithReasoningSummaryFallback(
        (body) => this.openai.responses.create(body),
        {
          model: this.model,
          stream: true,
          input: messages,
          store: false,
          ...temperatureParam(this.#temperature(this.model, temperature)),
          ...reasoningParams("openai", reasoningEffort, this.model),
        }
      ),
      messages,
      runPromptTokenCalculation: false,
      modelTag: this.model,
      provider: this.className,
    });

    return measuredStreamRequest;
  }

  handleStream(response, stream, responseProps) {
    const { uuid = uuidv4(), sources = [] } = responseProps;

    let hasUsageMetrics = false;
    let usage = {
      completion_tokens: 0,
    };

    return new Promise(async (resolve) => {
      let fullText = "";
      // Reasoning summaries stream before the answer and are shown as a
      // <think> block, the same way other providers stream reasoning.
      let reasoningOpen = false;
      const writeText = (textResponse) => {
        fullText += textResponse;
        writeResponseChunk(response, {
          uuid,
          sources: [],
          type: "textResponseChunk",
          textResponse,
          close: false,
          error: false,
        });
      };
      const closeReasoning = () => {
        if (!reasoningOpen) return;
        reasoningOpen = false;
        writeText("</think>");
      };

      const handleAbort = () => {
        stream?.endMeasurement(usage);
        clientAbortedHandler(resolve, fullText);
      };
      response.on("close", handleAbort);

      try {
        for await (const chunk of stream) {
          if (chunk.type === "response.reasoning_summary_text.delta") {
            if (!chunk.delta) continue;
            if (!reasoningOpen) {
              reasoningOpen = true;
              writeText(`<think>${chunk.delta}`);
            } else writeText(chunk.delta);
          } else if (
            chunk.type === "response.reasoning_summary_part.done" &&
            reasoningOpen
          ) {
            // Separate the summary's parts like paragraphs.
            writeText("\n\n");
          } else if (chunk.type === "response.output_text.delta") {
            const token = chunk.delta;
            if (token) {
              closeReasoning();
              if (!hasUsageMetrics) usage.completion_tokens++;
              writeText(token);
            }
          } else if (
            chunk.type === "response.completed" ||
            // Sent instead of `response.completed` when generation stops early,
            // e.g. `incomplete_details.reason === "max_output_tokens"`.
            chunk.type === "response.incomplete"
          ) {
            closeReasoning();
            const { response: res } = chunk;
            if (res.hasOwnProperty("usage") && !!res.usage) {
              hasUsageMetrics = true;
              usage = {
                ...usage,
                prompt_tokens: res.usage?.input_tokens || 0,
                completion_tokens: res.usage?.output_tokens || 0,
                total_tokens: res.usage?.total_tokens || 0,
              };
            }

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
            break;
          }
        }
      } catch (e) {
        // Cancelling the upstream request rejects the iterator - that is the
        // client leaving, not a failure, so it is not reported as an error.
        if (isAbortError(e)) {
          stream?.endMeasurement(usage);
          return clientAbortedHandler(resolve, fullText);
        }
        console.log(`\x1b[43m\x1b[34m[STREAMING ERROR]\x1b[0m ${e.message}`);
        writeResponseChunk(response, {
          uuid,
          type: "abort",
          textResponse: null,
          sources: [],
          close: true,
          error: e.message,
        });
        stream?.endMeasurement(usage);
        resolve(fullText);
      }
    });
  }

  // Simple wrapper for dynamic embedder & normalize interface for all LLM implementations
  async embedTextInput(textInput) {
    return await this.embedder.embedTextInput(textInput);
  }
  async embedChunks(textChunks = []) {
    return await this.embedder.embedChunks(textChunks);
  }

  async compressMessages(promptArgs = {}, rawHistory = []) {
    const { messageArrayCompressor } = require("../../helpers/chat");
    const messageArray = this.constructPrompt(promptArgs);
    return await messageArrayCompressor(this, messageArray, rawHistory);
  }
}

module.exports = {
  OpenAiLLM,
};
