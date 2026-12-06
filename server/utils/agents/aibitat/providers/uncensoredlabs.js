const OpenAI = require("openai");
const Provider = require("./ai-provider.js");
const InheritMultiple = require("./helpers/classes.js");
const UnTooled = require("./helpers/untooled.js");
const {
  tooledStream,
  tooledComplete,
  temperatureParam,
} = require("./helpers/tooled.js");
const { RetryError } = require("../error.js");
const { reasoningParams } = require("../../../helpers/reasoningEffort");
const {
  UncensoredLabsLLM,
  UNCENSOREDLABS_BASE_URL,
  DEFAULT_MODEL,
} = require("../../../AiProviders/uncensoredlabs");

/**
 * The agent provider for UncensoredLabs.
 * Supports native OpenAI-compatible tool calling and per-model reasoning effort,
 * falling back to UnTooled when disabled via PROVIDER_DISABLE_NATIVE_TOOL_CALLING
 * or when a model does not advertise tool support.
 */
class UncensoredLabsProvider extends InheritMultiple([Provider, UnTooled]) {
  model;

  constructor(config = {}) {
    const { model = DEFAULT_MODEL, reasoningEffort = null } = config;
    super();
    this.providerTag = "uncensoredlabs";
    const client = new OpenAI({
      baseURL: UNCENSOREDLABS_BASE_URL,
      apiKey: process.env.UNCENSOREDLABS_API_KEY ?? null,
    });

    this._client = client;
    this.model = model;
    this.reasoningEffort = reasoningEffort;
    this.verbose = true;
    this._supportsToolCalling = null;
  }

  get client() {
    return this._client;
  }

  get supportsAgentStreaming() {
    return true;
  }

  get reasoningConfig() {
    return reasoningParams("uncensoredlabs", this.reasoningEffort, this.model);
  }

  /**
   * Whether this provider supports native OpenAI-compatible tool calling.
   * Checks the model's advertised capabilities from `/v1/models`, defaulting to true
   * when capability lookup returns "unknown".
   * @returns {Promise<boolean>}
   */
  async supportsNativeToolCalling() {
    if (this.optsOutOfNativeToolCallingViaEnv(this.providerTag)) return false;
    if (this._supportsToolCalling !== null) return this._supportsToolCalling;
    try {
      const llm = new UncensoredLabsLLM(null, this.model);
      const capabilities = await llm.getModelCapabilities();
      if (typeof capabilities.tools === "boolean") {
        this._supportsToolCalling = capabilities.tools;
        return this._supportsToolCalling;
      }
    } catch {
      // Fall through to default native tool calling support.
    }
    return true;
  }

  async #handleFunctionCallChat({ messages = [] }) {
    await UncensoredLabsLLM.contextWindows.ensure(this.model);
    return await this.client.chat.completions
      .create({
        model: this.model,
        ...temperatureParam(this.temperature),
        ...this.reasoningConfig,
        messages,
      })
      .then((result) => {
        if (!result.hasOwnProperty("choices"))
          throw new Error("UncensoredLabs chat: No results!");
        if (result.choices.length === 0)
          throw new Error("UncensoredLabs chat: No results length!");
        return result.choices[0].message.content;
      })
      .catch((_) => {
        return null;
      });
  }

  async #handleFunctionCallStream({ messages = [] }) {
    await UncensoredLabsLLM.contextWindows.ensure(this.model);
    return await this.client.chat.completions.create({
      model: this.model,
      ...temperatureParam(this.temperature),
      ...this.reasoningConfig,
      stream: true,
      messages,
    });
  }

  /**
   * Stream a chat completion with tool calling support.
   * Uses native tool calling when supported, otherwise falls back to UnTooled.
   */
  async stream(messages, functions = [], eventHandler = null) {
    const useNative = await this.supportsNativeToolCalling();

    if (!useNative) {
      return await UnTooled.prototype.stream.call(
        this,
        messages,
        functions,
        this.#handleFunctionCallStream.bind(this),
        eventHandler
      );
    }

    this.providerLog(
      "Provider.stream (tooled) - will process this chat completion."
    );

    try {
      await UncensoredLabsLLM.contextWindows.ensure(this.model);
      return await tooledStream(
        this.client,
        this.model,
        messages,
        functions,
        eventHandler,
        { provider: this }
      );
    } catch (error) {
      console.error(error.message, error);
      if (error instanceof OpenAI.AuthenticationError) throw error;
      if (
        error instanceof OpenAI.RateLimitError ||
        error instanceof OpenAI.InternalServerError ||
        error instanceof OpenAI.APIError
      ) {
        throw new RetryError(error.message);
      }
      throw error;
    }
  }

  /**
   * Create a non-streaming completion with tool calling support.
   * Uses native tool calling when supported, otherwise falls back to UnTooled.
   */
  async complete(messages, functions = []) {
    const useNative = await this.supportsNativeToolCalling();

    if (!useNative) {
      return await UnTooled.prototype.complete.call(
        this,
        messages,
        functions,
        this.#handleFunctionCallChat.bind(this)
      );
    }

    try {
      await UncensoredLabsLLM.contextWindows.ensure(this.model);
      const result = await tooledComplete(
        this.client,
        this.model,
        messages,
        functions,
        this.getCost.bind(this),
        { provider: this }
      );

      if (result.retryWithError) {
        return this.complete([...messages, result.retryWithError], functions);
      }

      return result;
    } catch (error) {
      if (error instanceof OpenAI.AuthenticationError) throw error;
      if (
        error instanceof OpenAI.RateLimitError ||
        error instanceof OpenAI.InternalServerError ||
        error instanceof OpenAI.APIError
      ) {
        throw new RetryError(error.message);
      }
      throw error;
    }
  }

  /**
   * Get the cost of the completion.
   * @param _usage The completion to get the cost for.
   * @returns The cost of the completion.
   */
  getCost(_usage) {
    return 0;
  }
}

module.exports = UncensoredLabsProvider;
