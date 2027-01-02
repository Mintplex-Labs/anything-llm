const { ModelRouterService } = require("../../router");
const { getLLMProvider } = require("../../helpers");

class AnythingLLMModelRouter {
  /**
   * @param {Object} workspace
   * @param {Object|null} embedder
   * @param {number|string|null} temperature - Per-request temperature override (defaults to the workspace setting)
   */
  constructor(workspace, embedder = null, temperature = null) {
    this.className = "AnythingLLMModelRouter";
    this.workspace = workspace;
    this.embedder = embedder;
    this.temperature = temperature ?? workspace?.openAiTemp;
    this.routerService = ModelRouterService.getInstance();
    this.router = null;
    this.resolvedRoute = null;
    this._routeKey = null;
    this._routeState = null;
    this.delegateProvider = null;
    this.routerService.log(
      `Initialized for workspace "${workspace?.name || workspace?.slug}"`
    );
  }

  /**
   * Resolve the route and instantiate the delegate LLM provider.
   * Must be called before any chat methods.
   *
   * Flow:
   * 1. Evaluate calculated rules (always — they're free)
   * 2. Evaluate LLM rules (uses cache to avoid expensive calls)
   * 3. If nothing matched, use the sticky route (previous model stays)
   * 4. If sticky expired, fall back to the default model
   *
   * @param {Object} context - { prompt, conversationHistory, conversationTokenCount }
   * @param {Object} opts - { user, thread, sessionId }
   */
  async resolve(
    context = {},
    { user = null, thread = null, sessionId = null } = {}
  ) {
    const resolved = await this.routerService.resolveRouterForWorkspace(
      this.workspace
    );
    if (!resolved) throw new Error("No model router found for this workspace.");
    this.router = resolved.router;
    this._routeState = resolved.state;

    const rules = this.router.rules || [];
    const stickyMs = (this.router.cooldown_seconds ?? 300) * 1000;
    this._routeKey = this.routerService.routeCacheKey(
      user?.id,
      this.workspace.slug,
      thread?.slug,
      sessionId
    );

    this.routerService.logRoutingContext(this.router, rules, context);

    // Step 1: Calculated rules (always re-evaluated, they're instant)
    const calcResult = this.routerService.evaluateCalculatedRules(
      rules,
      context
    );
    if (calcResult) {
      this.resolvedRoute = calcResult;
      this.routerService.setStickyRoute(
        this._routeState,
        this._routeKey,
        calcResult
      );
      this.#finalize();
      return;
    }

    // Step 2: LLM rules (cached to avoid expensive re-classification)
    const { route: llmResult } = await this.routerService.evaluateLLMRules(
      this._routeState,
      this._routeKey,
      rules,
      context,
      this.router,
      stickyMs
    );
    if (llmResult) {
      this.resolvedRoute = llmResult;
      this.routerService.setStickyRoute(
        this._routeState,
        this._routeKey,
        llmResult
      );
      this.#finalize();
      return;
    }

    // Step 3: No rule matched — check sticky route
    const sticky = this.routerService.getStickyRoute(
      this._routeState,
      this._routeKey,
      stickyMs
    );
    if (sticky) {
      this.resolvedRoute = sticky;
      this.routerService.log(
        `No rules matched → Sticky route active: ${sticky.provider}/${sticky.model} (rule: ${sticky.ruleTitle || "unknown"})`
      );
      this.#finalize();
      return;
    }

    // Step 4: Sticky expired — use fallback
    this.resolvedRoute = {
      provider: this.router.fallback_provider,
      model: this.router.fallback_model,
      ruleTitle: null,
      ruleType: null,
      isFallback: true,
    };
    this.routerService.log(
      `No rules matched, sticky expired → Fallback: ${this.router.fallback_provider}/${this.router.fallback_model}`
    );
    this.#finalize();
  }

  #finalize() {
    this.delegateProvider = this._instrumentProvider(
      getLLMProvider({
        provider: this.resolvedRoute.provider,
        model: this.resolvedRoute.model,
        temperature: this.temperature,
      })
    );
  }

  /**
   * Every chat flow ends inference through one of two methods on the connector -
   * `handleStream` once the stream is drained, or `getChatCompletion` when it
   * resolves. Wrapping them means the cooldown is measured from the end of the
   * reply without any caller needing to know the router exists.
   * @param {BaseLLMProvider} provider
   * @returns {BaseLLMProvider} the same instance, with both methods wrapped
   */
  _instrumentProvider(provider) {
    for (const method of ["getChatCompletion", "handleStream"]) {
      if (typeof provider?.[method] !== "function") continue;
      const original = provider[method].bind(provider);
      provider[method] = async (...args) => {
        try {
          return await original(...args);
        } finally {
          this.onInferenceComplete();
        }
      };
    }
    return provider;
  }

  /**
   * Re-stamp the sticky route when inference stops so the cooldown window is
   * measured from the end of the response, not from rule detection. Without
   * this a long reply eats its own cooldown and the next message can reroute.
   *
   * Chat flows get this automatically via the wrapped delegate provider (see
   * `#finalize`). Agent flows call it from the `model-router-cooldown` plugin,
   * since aibitat instantiates its own providers from the resolved route.
   */
  onInferenceComplete() {
    if (!this._routeKey || !this.resolvedRoute || this.resolvedRoute.isFallback)
      return;
    this.routerService.setStickyRoute(
      this._routeState,
      this._routeKey,
      this.resolvedRoute
    );
  }

  get routingMetadata() {
    if (!this.resolvedRoute) return null;
    return {
      routedTo: {
        provider: this.resolvedRoute.provider,
        model: this.resolvedRoute.model,
        ruleTitle: this.resolvedRoute.ruleTitle,
        ruleType: this.resolvedRoute.ruleType,
        isFallback: this.resolvedRoute.isFallback,
        shouldNotify: this.routerService.shouldNotify(
          this._routeKey,
          this.resolvedRoute
        ),
        routerName: this.router?.name,
        fallbackProvider: this.router?.fallback_provider,
        fallbackModel: this.router?.fallback_model,
      },
    };
  }

  streamingEnabled() {
    return this.delegateProvider?.streamingEnabled?.() ?? false;
  }

  promptWindowLimit() {
    return this.delegateProvider?.promptWindowLimit?.() ?? 4096;
  }

  async isValidChatCompletionModel() {
    return true;
  }

  async constructPrompt(args) {
    return this.delegateProvider.constructPrompt(args);
  }

  async getChatCompletion(messages, opts = {}) {
    return this.delegateProvider.getChatCompletion(messages, opts);
  }

  async streamGetChatCompletion(messages, opts = {}) {
    return this.delegateProvider.streamGetChatCompletion(messages, opts);
  }

  async handleStream(response, stream, opts = {}) {
    return this.delegateProvider.handleStream(response, stream, opts);
  }

  async embedTextInput(textInput) {
    return this.delegateProvider.embedTextInput(textInput);
  }

  async embedChunks(textChunks) {
    return this.delegateProvider.embedChunks(textChunks);
  }

  async compressMessages(promptArgs) {
    return this.delegateProvider.compressMessages(promptArgs);
  }
}

module.exports = { AnythingLLMModelRouter };
