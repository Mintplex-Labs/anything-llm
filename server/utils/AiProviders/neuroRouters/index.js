const { NativeEmbedder } = require("../../EmbeddingEngines/native");
const {
  handleDefaultStreamResponseV2,
  formatChatHistory,
} = require("../../helpers/chat/responses");
const fs = require("fs");
const path = require("path");
const { safeJsonParse, toValidNumber } = require("../../http");
const {
  LLMPerformanceMonitor,
} = require("../../helpers/chat/LLMPerformanceMonitor");
const {
  temperatureParam,
} = require("../../agents/aibitat/providers/helpers/tooled");

const NEUROROUTERS_BASE_URL = "https://neurorouters.com/api/v1";

function getCacheFolder() {
  return path.resolve(
    process.env.STORAGE_DIR
      ? path.resolve(process.env.STORAGE_DIR, "models", "neurorouters")
      : path.resolve(__dirname, "../../../storage/models/neurorouters")
  );
}

function cachedNeuroRoutersModels() {
  const cacheModelPath = path.resolve(getCacheFolder(), "models.json");
  if (!fs.existsSync(cacheModelPath)) return {};
  return safeJsonParse(
    fs.readFileSync(cacheModelPath, { encoding: "utf-8" }),
    {}
  );
}

class NeuroRoutersLLM {
  constructor(embedder = null, modelPreference = null) {
    if (!process.env.NEUROROUTERS_API_KEY)
      throw new Error("No NeuroRouters API key was set.");

    this.className = "NeuroRoutersLLM";
    const { OpenAI: OpenAIApi } = require("openai");
    this.basePath = NEUROROUTERS_BASE_URL;
    this.openai = new OpenAIApi({
      baseURL: this.basePath,
      apiKey: process.env.NEUROROUTERS_API_KEY ?? null,
      defaultHeaders: {
        "HTTP-Referer": "https://anythingllm.com",
        "X-Title": "AnythingLLM",
      },
    });
    this.model = modelPreference || process.env.NEUROROUTERS_MODEL_PREF;

    const cacheFolder = getCacheFolder();
    if (!fs.existsSync(cacheFolder))
      fs.mkdirSync(cacheFolder, { recursive: true });
    this.cacheModelPath = path.resolve(cacheFolder, "models.json");
    this.cacheAtPath = path.resolve(cacheFolder, ".cached_at");

    this.embedder = embedder ?? new NativeEmbedder();
    this.log(`Loaded with model: ${this.model}`);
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

  models() {
    return cachedNeuroRoutersModels();
  }

  streamingEnabled() {
    return "streamGetChatCompletion" in this;
  }

  static promptWindowLimit(modelName) {
    const userLimit = toValidNumber(
      process.env.NEUROROUTERS_MODEL_TOKEN_LIMIT,
      null
    );
    if (userLimit && userLimit > 0) return userLimit;
    const availableModels = cachedNeuroRoutersModels();
    return availableModels[modelName]?.maxLength || 8192;
  }

  promptWindowLimit() {
    return NeuroRoutersLLM.promptWindowLimit(this.model);
  }

  async isValidChatCompletionModel(modelName = "") {
    return Boolean(modelName);
  }

  /**
   * Generates appropriate content array for a message and attachments.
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
        type: "image_url",
        image_url: {
          url: attachment.contentString,
          detail: "auto",
        },
      });
    }
    return content.flat();
  }

  #parseReasoningFromResponse({ message }) {
    let textResponse = message?.content ?? "";
    const reasoning = message?.reasoning_content || message?.reasoning;
    if (!!reasoning && reasoning.trim().length > 0)
      textResponse = `<think>${reasoning}</think>${textResponse}`;
    return textResponse;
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
    if (!(await this.isValidChatCompletionModel(this.model)))
      throw new Error(
        `NeuroRouters chat: ${this.model} is not valid for chat completion!`
      );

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
      !result.output?.hasOwnProperty("choices") ||
      result.output.choices.length === 0
    )
      return null;

    const completionTokens = result.output.usage?.completion_tokens || 0;
    return {
      textResponse: this.#parseReasoningFromResponse(result.output.choices[0]),
      metrics: {
        prompt_tokens: result.output.usage?.prompt_tokens || 0,
        completion_tokens: completionTokens,
        total_tokens: result.output.usage?.total_tokens || 0,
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
    { temperature = this.temperature } = {}
  ) {
    if (!(await this.isValidChatCompletionModel(this.model)))
      throw new Error(
        `NeuroRouters chat: ${this.model} is not valid for chat completion!`
      );

    const measuredStreamRequest = await LLMPerformanceMonitor.measureStream({
      func: this.openai.chat.completions.create({
        model: this.model,
        stream: true,
        messages,
        ...temperatureParam(temperature),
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

/**
 * Fetches available models from NeuroRouters and caches them locally.
 * Falls back to cached models (or an empty object) on network or auth errors.
 * @param {string|null} providedApiKey
 * @returns {Promise<Record<string, {id: string, name: string, organization: string, maxLength: number|null}>>}
 */
async function fetchNeuroRoutersModels(providedApiKey = null) {
  const apiKey = providedApiKey || process.env.NEUROROUTERS_API_KEY || null;
  if (!apiKey) return {};

  const cacheFolder = getCacheFolder();
  return await fetch(`${NEUROROUTERS_BASE_URL}/models`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
  })
    .then(async (res) => {
      if (!res.ok)
        throw new Error(
          `NeuroRouters /models failed with status ${res.status}`
        );
      return await res.json();
    })
    .then((payload) => {
      const data = Array.isArray(payload?.data) ? payload.data : [];
      const models = {};

      data.forEach((model) => {
        if (!model?.id) return;
        const hasOrgPrefix = model.id.includes("/");
        const organization = hasOrgPrefix
          ? model.id.split("/")[0]
          : model.owned_by || "NeuroRouters";
        const rawMaxLength =
          model.context_length ||
          model.context_window ||
          model.max_context_length;
        const maxLength = toValidNumber(rawMaxLength, null);

        models[model.id] = {
          id: model.id,
          name: model.name || model.display_name || model.id,
          organization,
          maxLength: maxLength && maxLength > 0 ? maxLength : null,
        };
      });

      if (Object.keys(models).length > 0) {
        if (!fs.existsSync(cacheFolder))
          fs.mkdirSync(cacheFolder, { recursive: true });
        fs.writeFileSync(
          path.resolve(cacheFolder, "models.json"),
          JSON.stringify(models),
          { encoding: "utf-8" }
        );
        fs.writeFileSync(
          path.resolve(cacheFolder, ".cached_at"),
          String(Number(new Date())),
          { encoding: "utf-8" }
        );
      }
      return models;
    })
    .catch((e) => {
      console.error("Error fetching NeuroRouters models:", e.message);
      return cachedNeuroRoutersModels();
    });
}

module.exports = {
  NeuroRoutersLLM,
  fetchNeuroRoutersModels,
};
