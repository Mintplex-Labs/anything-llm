const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const { NativeEmbedder } = require("../../EmbeddingEngines/native");
const { safeJsonParse } = require("../../http");
const {
  LLMPerformanceMonitor,
} = require("../../helpers/chat/LLMPerformanceMonitor");
const {
  writeResponseChunk,
  clientAbortedHandler,
  formatChatHistory,
} = require("../../helpers/chat/responses");
const {
  temperatureParam,
} = require("../../agents/aibitat/providers/helpers/tooled");

const DEFAULT_MODEL = "deepseek/deepseek-v4.1-flash";
const DEFAULT_CONTEXT_WINDOW = 128000;
const CACHE_TTL_MS = 1000 * 60 * 60 * 24;

function getCacheFolder() {
  return process.env.STORAGE_DIR
    ? path.resolve(process.env.STORAGE_DIR, "models", "iteracompute")
    : path.resolve(__dirname, "../../../storage/models/iteracompute");
}

function isChatEndpointModel(model = {}) {
  const endpoints =
    model?.model_disclosure?.request_contract?.gateway_endpoints;
  if (!Array.isArray(endpoints) || endpoints.length === 0) return true;
  return endpoints.includes("/v1/chat/completions");
}

async function fetchIteraComputeModels(providedApiKey = null) {
  const apiKey = providedApiKey || process.env.ITERACOMPUTE_API_KEY || null;
  const cacheFolder = getCacheFolder();
  const cacheModelPath = path.resolve(cacheFolder, "models.json");
  const cacheAtPath = path.resolve(cacheFolder, ".cached_at");

  try {
    if (fs.existsSync(cacheAtPath) && fs.existsSync(cacheModelPath)) {
      const cachedAt = Number(fs.readFileSync(cacheAtPath, "utf-8"));
      if (Number.isFinite(cachedAt) && Date.now() - cachedAt < CACHE_TTL_MS) {
        return safeJsonParse(fs.readFileSync(cacheModelPath, "utf-8"), {});
      }
    }
  } catch {
    // Fall through to live fetch when cache is unreadable.
  }

  try {
    const res = await fetch("https://api.iteracompute.com/v1/models", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
    });
    if (!res.ok) return {};
    const { data = [] } = await res.json();
    const models = {};

    data.filter(isChatEndpointModel).forEach((model) => {
      if (!model?.id) return;
      const org =
        model.owned_by ||
        (model.id.includes("/") ? model.id.split("/")[0] : "IteraCompute");
      models[model.id] = {
        id: model.id,
        name: model.name || model.id,
        organization: org,
        maxLength: Number(model.context_window) || DEFAULT_CONTEXT_WINDOW,
      };
    });

    if (Object.keys(models).length > 0) {
      if (!fs.existsSync(cacheFolder))
        fs.mkdirSync(cacheFolder, { recursive: true });
      fs.writeFileSync(cacheModelPath, JSON.stringify(models), "utf-8");
      fs.writeFileSync(cacheAtPath, String(Date.now()), "utf-8");
    }
    return models;
  } catch (e) {
    console.error("Error fetching IteraCompute models:", e);
    return {};
  }
}

class IteraComputeLLM {
  constructor(embedder = null, modelPreference = null) {
    if (!process.env.ITERACOMPUTE_API_KEY)
      throw new Error("No IteraCompute API key was set.");
    this.className = "IteraComputeLLM";
    const { OpenAI: OpenAIApi } = require("openai");

    this.openai = new OpenAIApi({
      baseURL: "https://api.iteracompute.com/v1",
      apiKey: process.env.ITERACOMPUTE_API_KEY,
      defaultHeaders: {
        "HTTP-Referer": "https://anythingllm.com",
        "X-Title": "AnythingLLM",
      },
    });
    this.model =
      modelPreference || process.env.ITERACOMPUTE_MODEL_PREF || DEFAULT_MODEL;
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
    const cacheModelPath = path.resolve(getCacheFolder(), "models.json");
    const availableModels = fs.existsSync(cacheModelPath)
      ? safeJsonParse(fs.readFileSync(cacheModelPath, "utf-8"), {})
      : {};
    return availableModels[modelName]?.maxLength || DEFAULT_CONTEXT_WINDOW;
  }

  promptWindowLimit() {
    return IteraComputeLLM.promptWindowLimit(this.model);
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
    { temperature = this.temperature } = {}
  ) {
    const measuredStreamRequest = await LLMPerformanceMonitor.measureStream({
      func: this.openai.chat.completions.create({
        model: this.model,
        stream: true,
        messages,
        ...temperatureParam(temperature),
        stream_options: {
          include_usage: true,
        },
      }),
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
      prompt_tokens: 0,
      total_tokens: 0,
      outputTps: 0,
      completion_tokens: 0,
    };

    return new Promise(async (resolve) => {
      let fullText = "";
      const handleAbort = () => {
        stream?.endMeasurement(usage);
        clientAbortedHandler(resolve, fullText);
      };
      response.on("close", handleAbort);

      try {
        for await (const chunk of stream) {
          const message = chunk?.choices?.[0];
          const token = message?.delta?.content;

          if (
            chunk.hasOwnProperty("usage") &&
            !!chunk.usage &&
            Object.values(chunk.usage).length > 0
          ) {
            if (chunk.usage.hasOwnProperty("prompt_tokens"))
              usage.prompt_tokens = Number(chunk.usage.prompt_tokens);
            if (chunk.usage.hasOwnProperty("completion_tokens"))
              usage.completion_tokens = Number(chunk.usage.completion_tokens);
            if (chunk.usage.hasOwnProperty("total_tokens"))
              usage.total_tokens = Number(chunk.usage.total_tokens);
            hasUsageMetrics = true;
          }

          if (token) {
            fullText += token;
            if (!hasUsageMetrics) usage.completion_tokens++;
            writeResponseChunk(response, {
              uuid,
              sources: [],
              type: "textResponseChunk",
              textResponse: token,
              close: false,
              error: false,
            });
          }

          if (
            message?.hasOwnProperty("finish_reason") &&
            message.finish_reason !== "" &&
            message.finish_reason !== null
          ) {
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
            return;
          }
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
      } catch (error) {
        writeResponseChunk(response, {
          uuid,
          sources: [],
          type: "abort",
          textResponse: null,
          close: true,
          error: error.message,
        });
        response.removeListener("close", handleAbort);
        stream?.endMeasurement(usage);
        resolve(fullText);
      }
    });
  }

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
  IteraComputeLLM,
  fetchIteraComputeModels,
  isChatEndpointModel,
};
