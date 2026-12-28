const AIbitat = require("./aibitat");
const AgentPlugins = require("./aibitat/plugins");
const {
  WorkspaceAgentInvocation,
} = require("../../models/workspaceAgentInvocation");
const { WorkspaceParsedFiles } = require("../../models/workspaceParsedFiles");
const { User } = require("../../models/user");
const { Workspace } = require("../../models/workspace");
const { WorkspaceChats } = require("../../models/workspaceChats");
const { WorkspaceChatSummary } = require("../../models/workspaceChatSummary");
const {
  afterSummary,
  chatSummaryBlock,
  historyChatLimit,
} = require("../chats/compaction");
const { fitAgentChatHistory } = require("./historyOverflow");
const { safeJsonParse } = require("../http");
const {
  USER_AGENT,
  WORKSPACE_AGENT,
  resolveAgentSkill,
  skillToolsFromSettings,
} = require("./defaults");
const ImportedPlugin = require("./imported");
const { AgentFlows } = require("../agentFlows");
const MCPCompatibilityLayer = require("../MCP");
const {
  getAndClearInvocationAttachments,
  getAndClearInvocationReasoningEffort,
} = require("../chats/agents");
const {
  resolveReasoningEffort,
  usesModelRouter,
} = require("../helpers/reasoningEffort");
const { DocumentManager } = require("../DocumentManager");

class AgentHandler {
  #invocationUUID;
  #funcsToLoad = [];
  // Startup args (socket, etc.) retained so tools toggled on mid-session can be
  // loaded with the same options used at session start.
  #args = null;
  invocation = null;
  aibitat = null;
  channel = null;
  provider = null;
  model = null;
  attachments = [];

  constructor({ uuid }) {
    this.#invocationUUID = uuid;
  }

  log(text, ...args) {
    console.log(`\x1b[36m[AgentHandler]\x1b[0m ${text}`, ...args);
  }

  closeAlert() {
    this.log(`End ${this.#invocationUUID}::${this.provider}:${this.model}`);
  }

  /**
   * Determine if the message should invoke the agent handler.
   * This is true when the user explicitly invokes an agent (via @agent prefix)
   * or when the workspace is in automatic mode **and** the provider supports native tool calling.
   * @param {object} parameters
   * @param {string} parameters.message - The message to check for agent invocation.
   * @param { import("@prisma/client").workspaces} parameters.workspace - The workspace to check for agent invocation.
   * @param {string} parameters.chatMode - The chat mode to check for agent invocation.
   * @returns {Promise<boolean>}
   */
  static async isAgentInvocation({
    message,
    workspace = null,
    chatMode = null,
  }) {
    if (this.#isAgentCommandInvocation({ message })) return true;
    if (chatMode === "automatic") {
      if (!workspace) return false;
      if (await Workspace.supportsNativeToolCalling(workspace)) return true;
      return false;
    }
    return false;
  }

  /**
   * Determine if the message provided is an agent invocation.
   * @param {{message:string}} parameters
   * @returns {boolean}
   */
  static #isAgentCommandInvocation({ message }) {
    const agentHandles = WorkspaceAgentInvocation.parseAgents(message);
    if (agentHandles.length > 0) return true;
    return false;
  }

  async #chatHistory() {
    try {
      const summary = await WorkspaceChatSummary.latest({
        workspace: { id: this.invocation.workspace_id },
        thread: { id: this.invocation.thread_id },
        user: { id: this.invocation.user_id },
      });
      const rawHistory = (
        await WorkspaceChats.where(
          {
            workspaceId: this.invocation.workspace_id,
            user_id: this.invocation.user_id || null,
            thread_id: this.invocation.thread_id || null,
            api_session_id: null,
            include: true,
            ...afterSummary(summary),
          },
          historyChatLimit(this.invocation.workspace),
          { id: "desc" }
        )
      ).reverse();

      const { chatHistoryAttachments } = require("../files");
      const agentHistory = [];
      // The agent's system prompt is built without the conversation, so a
      // compacted conversation reaches the agent as the opening exchange.
      if (summary)
        agentHistory.push(
          {
            from: USER_AGENT.name,
            to: WORKSPACE_AGENT.name,
            content: chatSummaryBlock(summary),
            state: "success",
          },
          {
            from: WORKSPACE_AGENT.name,
            to: USER_AGENT.name,
            content: "Understood. I will continue from this summary.",
            state: "success",
          }
        );
      rawHistory.forEach((chatLog) => {
        const response = safeJsonParse(chatLog.response, {});
        // A prompt that never got a response is left out of the agent history -
        // some providers (ex: Bedrock) reject a blank assistant message.
        if (!response?.text) return;
        const attachments = chatHistoryAttachments(response);
        agentHistory.push(
          {
            from: USER_AGENT.name,
            to: WORKSPACE_AGENT.name,
            content: chatLog.prompt,
            state: "success",
            ...(attachments.length > 0 ? { attachments } : {}),
          },
          {
            from: WORKSPACE_AGENT.name,
            to: USER_AGENT.name,
            content: response?.text || "",
            state: "success",
          }
        );
      });
      return agentHistory;
    } catch (e) {
      this.log("Error loading chat history", e.message);
      return [];
    }
  }

  /**
   * Reload the visible chat history so regenerated, edited, or deleted chats
   * drop out, keeping the pending turn `aibitat.continue()` resumes.
   */
  async #reloadChatHistory() {
    const pendingTurn = this.aibitat._chats.at(-1);
    const history = await this.#chatHistory();
    this.aibitat._chats = [...history, pendingTurn];
  }

  checkSetup() {
    switch (this.provider) {
      case "openai":
        if (!process.env.OPEN_AI_KEY)
          throw new Error("OpenAI API key must be provided to use agents.");
        break;
      case "anthropic":
        if (!process.env.ANTHROPIC_API_KEY)
          throw new Error("Anthropic API key must be provided to use agents.");
        break;
      case "lmstudio":
        if (!process.env.LMSTUDIO_BASE_PATH)
          throw new Error("LMStudio base path must be provided to use agents.");
        break;
      case "ollama":
        if (!process.env.OLLAMA_BASE_PATH)
          throw new Error("Ollama base path must be provided to use agents.");
        break;
      case "groq":
        if (!process.env.GROQ_API_KEY)
          throw new Error("Groq API key must be provided to use agents.");
        break;
      case "togetherai":
        if (!process.env.TOGETHER_AI_API_KEY)
          throw new Error("TogetherAI API key must be provided to use agents.");
        break;
      case "azure":
        if (!process.env.AZURE_OPENAI_ENDPOINT || !process.env.AZURE_OPENAI_KEY)
          throw new Error(
            "Azure OpenAI API endpoint and key must be provided to use agents."
          );
        break;
      case "koboldcpp":
        if (!process.env.KOBOLD_CPP_BASE_PATH)
          throw new Error(
            "KoboldCPP must have a valid base path to use for the api."
          );
        break;
      case "localai":
        if (!process.env.LOCAL_AI_BASE_PATH)
          throw new Error(
            "LocalAI must have a valid base path to use for the api."
          );
        break;
      case "openrouter":
        if (!process.env.OPENROUTER_API_KEY)
          throw new Error("OpenRouter API key must be provided to use agents.");
        break;
      case "mistral":
        if (!process.env.MISTRAL_API_KEY)
          throw new Error("Mistral API key must be provided to use agents.");
        break;
      case "generic-openai":
        if (!process.env.GENERIC_OPEN_AI_BASE_PATH)
          throw new Error("API base path must be provided to use agents.");
        break;
      case "perplexity":
        if (!process.env.PERPLEXITY_API_KEY)
          throw new Error("Perplexity API key must be provided to use agents.");
        break;
      case "textgenwebui":
        if (!process.env.TEXT_GEN_WEB_UI_BASE_PATH)
          throw new Error(
            "TextWebGenUI API base path must be provided to use agents."
          );
        break;
      case "bedrock":
        // No validations since there are many possible authentication methods
        break;
      case "fireworksai":
        if (!process.env.FIREWORKS_AI_LLM_API_KEY)
          throw new Error(
            "FireworksAI API Key must be provided to use agents."
          );
        break;
      case "deepseek":
        if (!process.env.DEEPSEEK_API_KEY)
          throw new Error("DeepSeek API Key must be provided to use agents.");
        break;
      case "litellm":
        if (!process.env.LITE_LLM_BASE_PATH)
          throw new Error(
            "LiteLLM API base path and key must be provided to use agents."
          );
        break;
      case "apipie":
        if (!process.env.APIPIE_LLM_API_KEY)
          throw new Error("ApiPie API Key must be provided to use agents.");
        break;
      case "xai":
        if (!process.env.XAI_LLM_API_KEY)
          throw new Error("xAI API Key must be provided to use agents.");
        break;
      case "zai":
        if (!process.env.ZAI_API_KEY)
          throw new Error("Z.AI API Key must be provided to use agents.");
        break;
      case "novita":
        if (!process.env.NOVITA_LLM_API_KEY)
          throw new Error("Novita API Key must be provided to use agents.");
        break;
      case "nvidia-nim":
        if (!process.env.NVIDIA_NIM_LLM_BASE_PATH)
          throw new Error(
            "NVIDIA NIM base path must be provided to use agents."
          );
        break;
      case "ppio":
        if (!process.env.PPIO_API_KEY)
          throw new Error("PPIO API Key must be provided to use agents.");
        break;
      case "gemini":
        if (!process.env.GEMINI_API_KEY)
          throw new Error("Gemini API key must be provided to use agents.");
        break;
      case "moonshotai":
        if (!process.env.MOONSHOT_AI_MODEL_PREF)
          throw new Error("Moonshot AI model must be set to use agents.");
        break;
      case "cometapi":
        if (!process.env.COMETAPI_LLM_API_KEY)
          throw new Error("CometAPI API Key must be provided to use agents.");
        break;
      case "neurorouters":
        if (!process.env.NEUROROUTERS_API_KEY)
          throw new Error(
            "NeuroRouters API Key must be provided to use agents."
          );
        break;
      case "foundry":
        if (!process.env.FOUNDRY_BASE_PATH)
          throw new Error("Foundry base path must be provided to use agents.");
        break;
      case "giteeai":
        if (!process.env.GITEE_AI_API_KEY)
          throw new Error("GiteeAI API Key must be provided to use agents.");
        break;
      case "cohere":
        if (!process.env.COHERE_API_KEY)
          throw new Error("Cohere API key must be provided to use agents.");
        break;
      case "llmman":
        if (!process.env.LLMMAN_BASE_PATH)
          throw new Error("llmman base path must be provided to use agents.");
        break;
      case "privatemode":
        if (!process.env.PRIVATEMODE_LLM_BASE_PATH)
          throw new Error(
            "Privatemode base path must be provided to use agents."
          );
        break;
      case "sambanova":
        if (!process.env.SAMBANOVA_LLM_API_KEY)
          throw new Error("SambaNova API key must be provided to use agents.");
        break;
      case "lemonade":
        if (!process.env.LEMONADE_LLM_BASE_PATH)
          throw new Error("Lemonade base path must be provided to use agents.");
        break;
      case "embedded_lemonade":
        // lemond is booted on demand by the provider - it only has to be enabled on this instance.
        if (!require("../AiProviders/embeddedLemonade/config").isEnabled())
          throw new Error(
            "The built-in LLM engine is not enabled. Set ENABLE_BUILT_IN_LLM=true when starting the AnythingLLM Docker container."
          );
        break;
      case "omlx":
        if (!process.env.OMLX_LLM_BASE_PATH)
          throw new Error("OMLX base path must be provided to use agents.");
        break;
      case "minimax":
        if (!process.env.MINIMAX_API_KEY)
          throw new Error("Minimax API key must be provided to use agents.");
        break;
      case "cerebras":
        if (!process.env.CEREBRAS_API_KEY)
          throw new Error("Cerebras API key must be provided to use agents.");
        break;
      case "vertex":
        if (
          !process.env.VERTEX_AI_LLM_API_KEY ||
          !process.env.VERTEX_AI_LLM_PROJECT_ID
        )
          throw new Error(
            "Vertex AI API key and project ID must be provided to use agents."
          );
        break;
      default:
        throw new Error(
          "No workspace agent provider set. Please set your agent provider in the workspace's settings"
        );
    }
  }

  /**
   * Finds the default model for a given provider. If no default model is set for it's associated ENV then
   * it will return a reasonable base model for the provider if one exists.
   * @param {string} provider - The provider to find the default model for.
   * @returns {string|null} The default model for the provider.
   */
  providerDefault(provider = this.provider) {
    switch (provider) {
      case "openai":
        return process.env.OPEN_MODEL_PREF ?? "gpt-5.6-luna";
      case "anthropic":
        return process.env.ANTHROPIC_MODEL_PREF ?? "claude-sonnet-4-6";
      case "lmstudio":
        return process.env.LMSTUDIO_MODEL_PREF ?? null;
      case "ollama":
        return process.env.OLLAMA_MODEL_PREF ?? "llama3:latest";
      case "groq":
        return process.env.GROQ_MODEL_PREF ?? "llama3-70b-8192";
      case "togetherai":
        return (
          process.env.TOGETHER_AI_MODEL_PREF ??
          "mistralai/Mixtral-8x7B-Instruct-v0.1"
        );
      case "azure":
        return (
          process.env.AZURE_OPENAI_MODEL_PREF || process.env.OPEN_MODEL_PREF
        );
      case "koboldcpp":
        return process.env.KOBOLD_CPP_MODEL_PREF ?? null;
      case "localai":
        return process.env.LOCAL_AI_MODEL_PREF ?? null;
      case "openrouter":
        return process.env.OPENROUTER_MODEL_PREF ?? "openrouter/auto";
      case "mistral":
        return process.env.MISTRAL_MODEL_PREF ?? "mistral-medium";
      case "generic-openai":
        return process.env.GENERIC_OPEN_AI_MODEL_PREF ?? null;
      case "perplexity":
        return process.env.PERPLEXITY_MODEL_PREF ?? "sonar-small-online";
      case "textgenwebui":
        return "text-generation-webui";
      case "bedrock":
        return process.env.AWS_BEDROCK_LLM_MODEL_PREFERENCE ?? null;
      case "fireworksai":
        return process.env.FIREWORKS_AI_LLM_MODEL_PREF ?? null;
      case "deepseek":
        return process.env.DEEPSEEK_MODEL_PREF ?? "deepseek-flash";
      case "litellm":
        return process.env.LITE_LLM_MODEL_PREF ?? null;
      case "moonshotai":
        return process.env.MOONSHOT_AI_MODEL_PREF ?? "moonshot-v1-32k";
      case "apipie":
        return process.env.APIPIE_LLM_MODEL_PREF ?? null;
      case "xai":
        return process.env.XAI_LLM_MODEL_PREF ?? "grok-beta";
      case "zai":
        return process.env.ZAI_MODEL_PREF ?? "glm-4.5";
      case "novita":
        return process.env.NOVITA_LLM_MODEL_PREF ?? "deepseek/deepseek-r1";
      case "nvidia-nim":
        return process.env.NVIDIA_NIM_LLM_MODEL_PREF ?? null;
      case "ppio":
        return process.env.PPIO_MODEL_PREF ?? "qwen/qwen2.5-32b-instruct";
      case "gemini":
        return process.env.GEMINI_LLM_MODEL_PREF ?? "gemini-3.1-flash-lite";
      case "cometapi":
        return process.env.COMETAPI_LLM_MODEL_PREF ?? "gpt-6.1-terra";
      case "neurorouters":
        return process.env.NEUROROUTERS_MODEL_PREF ?? null;
      case "foundry":
        return process.env.FOUNDRY_MODEL_PREF ?? null;
      case "giteeai":
        return process.env.GITEE_AI_MODEL_PREF ?? null;
      case "cohere":
        return process.env.COHERE_MODEL_PREF ?? "command-r-08-2024";
      case "llmman":
        return process.env.LLMMAN_MODEL_PREF ?? null;
      case "privatemode":
        return process.env.PRIVATEMODE_LLM_MODEL_PREF ?? null;
      case "sambanova":
        return process.env.SAMBANOVA_LLM_MODEL_PREF ?? null;
      case "lemonade":
        return process.env.LEMONADE_LLM_MODEL_PREF ?? null;
      case "embedded_lemonade":
        return process.env.EMBEDDED_LEMONADE_MODEL_PREF ?? null;
      case "omlx":
        return process.env.OMLX_LLM_MODEL_PREF ?? null;
      case "minimax":
        return process.env.MINIMAX_MODEL_PREF ?? "MiniMax-M2.7";
      case "cerebras":
        return process.env.CEREBRAS_MODEL_PREF ?? "gpt-oss-120b";
      case "vertex":
        return process.env.VERTEX_AI_LLM_MODEL_PREF ?? "gemini-2.5-flash";
      default:
        return null;
    }
  }

  /**
   * Attempts to find a fallback provider and model to use if the workspace
   * does not have an explicit `agentProvider` and `agentModel` set.
   * 1. Fallback to the workspace `chatProvider` and `chatModel` if they exist.
   * 2. Fallback to the system `LLM_PROVIDER` and try to load the associated default model via ENV params or a base available model.
   * 3. Otherwise, return null - will likely throw an error the user can act on.
   * @returns {object|null} - An object with provider and model keys.
   */
  #getFallbackProvider() {
    // If workspace chat uses the model router, fall back to it.
    // Model is null here since the router determines it at resolve time.
    if (this.invocation.workspace.chatProvider === "anythingllm-router") {
      return { provider: "anythingllm-router", model: null };
    }

    // First, fallback to the workspace chat provider and model if they exist
    if (
      this.invocation.workspace.chatProvider &&
      this.invocation.workspace.chatModel
    ) {
      return {
        provider: this.invocation.workspace.chatProvider,
        model: this.invocation.workspace.chatModel,
      };
    }

    // If workspace does not have chat provider and model fallback
    // to system provider and try to load provider default model
    const systemProvider = process.env.LLM_PROVIDER;
    if (systemProvider === "anythingllm-router") {
      return { provider: "anythingllm-router", model: null };
    }

    const systemModel = this.providerDefault(systemProvider);
    if (systemProvider && systemModel) {
      return {
        provider: systemProvider,
        model: systemModel,
      };
    }

    return null;
  }

  /**
   * Finds or assumes the model preference value to use for API calls.
   * If multi-model loading is supported, we use their agent model selection of the workspace
   * If not supported, we attempt to fallback to the system provider value for the LLM preference
   * and if that fails - we assume a reasonable base model to exist.
   * @returns {string|null} the model preference value to use in API calls
   */
  #fetchModel() {
    // Provider was not explicitly set for workspace, so we are going to run our fallback logic
    // that will set a provider and model for us to use.
    if (!this.provider) {
      const fallback = this.#getFallbackProvider();
      if (!fallback) throw new Error("No valid provider found for the agent.");
      this.provider = fallback.provider; // re-set the provider to the fallback provider so it is not null.
      return fallback.model; // set its defined model based on fallback logic.
    }

    // The provider was explicitly set, so check if the workspace has an agent model set.
    if (this.invocation.workspace.agentModel)
      return this.invocation.workspace.agentModel;

    // Otherwise, we have no model to use - so guess a default model to use via the provider
    // and it's system ENV params and if that fails - we return either a base model or null.
    return this.providerDefault();
  }

  async #providerSetupAndCheck(prompt = null) {
    this.provider = this.invocation.workspace.agentProvider ?? null; // set provider to workspace agent provider if it exists
    this.model = this.#fetchModel();

    // If provider resolved to model router, resolve the actual provider/model
    if (this.provider === "anythingllm-router") {
      await this.#resolveRouterProvider(prompt);
    }

    if (!this.provider)
      throw new Error("No valid provider found for the agent.");
    this.checkSetup();
  }

  async #resolveRouterProvider(prompt = null) {
    const { AnythingLLMModelRouter } = require("../AiProviders/modelRouter");
    const routerWorkspace = this.invocation.workspace.router_id
      ? this.invocation.workspace
      : {
          ...this.invocation.workspace,
          router_id: process.env.MODEL_ROUTER_ID
            ? Number(process.env.MODEL_ROUTER_ID)
            : null,
        };

    // Resolve the thread slug from the numeric thread_id so the route cache key
    // matches the key used everywhere else.
    let thread = null;
    if (this.invocation.thread_id) {
      if (!this._threadSlug) {
        const { WorkspaceThread } = require("../../models/workspaceThread");
        const threadRecord = await WorkspaceThread.get({
          id: this.invocation.thread_id,
        });
        this._threadSlug = threadRecord?.slug || null;
      }
      thread = this._threadSlug ? { slug: this._threadSlug } : null;
    }

    const router = new AnythingLLMModelRouter(routerWorkspace);
    const { ModelRouterService } = require("../router");
    const workspace = this.invocation.workspace;
    const user = this.invocation.user_id
      ? { id: this.invocation.user_id }
      : null;
    const effectivePrompt = prompt || this.invocation.prompt;
    const ctx = await ModelRouterService.gatherRoutingContext({
      workspace,
      user,
      thread: this.invocation.thread_id
        ? { id: this.invocation.thread_id }
        : null,
      message: effectivePrompt,
    });

    await router.resolve(
      {
        prompt: effectivePrompt,
        conversationTokenCount: ctx.conversationTokenCount,
        conversationMessageCount: ctx.conversationMessageCount,
        attachments: this.attachments || [],
      },
      { user, thread }
    );

    this.provider = router.resolvedRoute.provider;
    this.model = router.resolvedRoute.model;
    this.routingMetadata = router.routingMetadata;
    // Held so the model-router-cooldown plugin can restart the cooldown when
    // the agent stops responding. Routing re-resolves per turn, so this always
    // points at the router for the current route.
    this._modelRouter = router;
  }

  async #validInvocation() {
    const invocation = await WorkspaceAgentInvocation.getWithWorkspace({
      uuid: String(this.#invocationUUID),
    });
    if (invocation?.closed)
      throw new Error("This agent invocation is already closed");
    if (invocation && !invocation.workspace)
      throw new Error("This agent invocation has no valid workspace");

    if (invocation?.user_id) {
      const user = await User.get({ id: Number(invocation.user_id) });
      if (!user || user.suspended)
        throw new Error("User is not permitted to use this agent invocation");

      const workspace = await Workspace.getWithUser(user, {
        id: invocation.workspace_id,
      });
      if (!workspace)
        throw new Error("User does not have access to this workspace");
    }

    this.invocation = invocation ?? null;
  }

  parseCallOptions(args, config = {}, pluginName) {
    const callOpts = {};
    for (const [param, definition] of Object.entries(config)) {
      if (
        definition.required &&
        (!Object.prototype.hasOwnProperty.call(args, param) ||
          args[param] === null)
      ) {
        this.log(
          `'${param}' required parameter for '${pluginName}' plugin is missing. Plugin may not function or crash agent.`
        );
        continue;
      }
      callOpts[param] = Object.prototype.hasOwnProperty.call(args, param)
        ? args[param]
        : definition.default || null;
    }
    return callOpts;
  }

  async #attachPlugins(args) {
    for (const name of this.#funcsToLoad)
      await this.#attachPluginByName(name, args);
  }

  /**
   * Load a single plugin (by its funcsToLoad-style identifier) onto the live
   * aibitat instance. Used both at session start by #attachPlugins and when a
   * tool is toggled on mid-session.
   * @param {string} name - The plugin identifier (plain, `parent#child`, `@@flow_<uuid>`, `@@mcp_<server>`, or `@@<hubId>`).
   * @param {object} args - Startup args (socket, etc.) used to resolve call options.
   */
  async #attachPluginByName(name, args) {
    // Load child plugin
    if (name.includes("#")) {
      const [parent, childPluginName] = name.split("#");
      if (!Object.prototype.hasOwnProperty.call(AgentPlugins, parent)) {
        this.log(
          `${parent} is not a valid plugin. Skipping inclusion to agent cluster.`
        );
        return;
      }

      const childPlugin = AgentPlugins[parent].plugin.find(
        (child) => child.name === childPluginName
      );
      if (!childPlugin) {
        this.log(
          `${parent} does not have child plugin named ${childPluginName}. Skipping inclusion to agent cluster.`
        );
        return;
      }

      const callOpts = this.parseCallOptions(
        args,
        childPlugin?.startupConfig?.params,
        name
      );
      this.aibitat.use(childPlugin.plugin(callOpts));
      this.log(`Attached ${parent}:${childPluginName} plugin to Agent cluster`);
      return;
    }

    // Load flow plugin. This is marked by `@@flow_` in the array of functions to load.
    // Replace the @@flow_ placeholder in the agent's function list with the actual
    // tool name so the function lookup in reply() can find it.
    if (name.startsWith("@@flow_")) {
      const uuid = name.replace("@@flow_", "");
      const plugin = AgentFlows.loadFlowPlugin(uuid, this.aibitat);
      if (!plugin) {
        this.log(
          `Flow ${uuid} not found in flows directory. Skipping inclusion to agent cluster.`
        );
        return;
      }

      this.aibitat.agents.get("@agent").functions = this.aibitat.agents
        .get("@agent")
        .functions.filter((f) => f !== name);
      this.aibitat.agents.get("@agent").functions.push(plugin.name);

      this.aibitat.use(plugin.plugin());
      this.log(
        `Attached flow ${plugin.name} (${plugin.flowName}) plugin to Agent cluster`
      );
      return;
    }

    // Load MCP plugin. This is marked by `@@mcp_` in the array of functions to load.
    // All sub-tools are loaded here and are denoted by `pluginName:toolName` as their identifier.
    // This will replace the parent MCP server plugin with the sub-tools as child plugins so they
    // can be called directly by the agent when invoked.
    // Since to get to this point, the `activeMCPServers` method has already been called, we can
    // safely assume that the MCP server is running and the tools are available/loaded.
    if (name.startsWith("@@mcp_")) {
      const mcpPluginName = name.replace("@@mcp_", "");
      const plugins =
        await new MCPCompatibilityLayer().convertServerToolsToPlugins(
          mcpPluginName,
          this.aibitat
        );
      if (!plugins) {
        this.log(
          `MCP ${mcpPluginName} not found in MCP server config. Skipping inclusion to agent cluster.`
        );
        return;
      }

      // Remove the old function from the agent functions directly
      // and push the new ones onto the end of the array so that they are loaded properly.
      this.aibitat.agents.get("@agent").functions = this.aibitat.agents
        .get("@agent")
        .functions.filter((f) => f.name !== name);
      for (const plugin of plugins)
        this.aibitat.agents.get("@agent").functions.push(plugin.name);

      plugins.forEach((plugin) => {
        this.aibitat.use(plugin.plugin());
        this.log(`Attached MCP::${plugin.toolName} MCP tool to Agent cluster`);
      });
      return;
    }

    // Load imported plugin. This is marked by `@@` in the array of functions to load.
    // and is the @@hubID of the plugin.
    if (name.startsWith("@@")) {
      const hubId = name.replace("@@", "");
      const valid = ImportedPlugin.validateImportedPluginHandler(hubId);
      if (!valid) {
        this.log(
          `Imported plugin by hubId ${hubId} not found in plugin directory. Skipping inclusion to agent cluster.`
        );
        return;
      }

      const plugin = ImportedPlugin.loadPluginByHubId(hubId);
      const callOpts = plugin.parseCallOptions();
      this.aibitat.use(plugin.plugin(callOpts));
      this.log(
        `Attached ${plugin.name} (${hubId}) imported plugin to Agent cluster`
      );
      return;
    }

    // Load single-stage plugin.
    if (!Object.prototype.hasOwnProperty.call(AgentPlugins, name)) {
      this.log(
        `${name} is not a valid plugin. Skipping inclusion to agent cluster.`
      );
      return;
    }

    const callOpts = this.parseCallOptions(
      args,
      AgentPlugins[name].startupConfig.params
    );
    const AIbitatPlugin = AgentPlugins[name];
    this.aibitat.use(AIbitatPlugin.plugin(callOpts));
    this.log(`Attached ${name} plugin to Agent cluster`);
  }

  /**
   * Toggle a tool/skill on or off for the running agent mid-session. Enabling
   * loads the plugin(s) via aibitat.use() and ensures the agent can reference
   * them; disabling pops the registered function(s) off the aibitat functions
   * Map. Changes apply on the agent's next turn. Registered on the aibitat
   * instance as `toggleAgentTool` so the websocket plugin can call it.
   * @param {object} params
   * @param {string} params.skill - Skill key, `@@flow_<uuid>`, MCP `<server>-<tool>`, hubId, or sub-skill name.
   * @param {boolean} [params.enabled=true] - Whether the tool should be enabled.
   * @param {string|null} [params.serverName=null] - MCP server name; required to enable an MCP tool.
   */
  async #toggleAgentTool({ skill, enabled = true, serverName = null }) {
    if (!skill || !this.aibitat?.agents.has(WORKSPACE_AGENT.name)) return;
    const agent = () => this.aibitat.agents.get(WORKSPACE_AGENT.name);

    const tools = await skillToolsFromSettings(skill);
    if (tools) {
      for (const name of tools.unload) this.aibitat.removeFunction(name);
      for (const entry of tools.load) {
        if (!agent().functions.includes(entry)) agent().functions.push(entry);
        await this.#attachPluginByName(entry, this.#args);
      }
      this.log(`Updated the tools of ${skill} mid-session.`);
      return;
    }

    const { loadable, registered } = resolveAgentSkill(skill, { serverName });

    if (enabled) {
      for (const entry of loadable) {
        if (!agent().functions.includes(entry)) agent().functions.push(entry);
        await this.#attachPluginByName(entry, this.#args);
      }
      // Dedupe in case re-enabling a flow/MCP tool re-pushed a name already
      // resolved into the agent's function list at session start.
      agent().functions = [...new Set(agent().functions)];
      this.log(`Enabled tool(s) [${registered.join(", ")}] mid-session.`);
      return;
    }

    for (const name of registered) this.aibitat.removeFunction(name);
    this.log(`Disabled tool(s) [${registered.join(", ")}] mid-session.`);
  }

  async #loadAgents() {
    // Default User agent and workspace agent
    this.log(`Attaching user and default agent to Agent cluster.`);
    const user = this.invocation.user_id
      ? await User.get({ id: Number(this.invocation.user_id) })
      : null;
    const userAgentDef = await USER_AGENT.getDefinition();
    const workspaceAgentDef = await WORKSPACE_AGENT.getDefinition(
      this.provider,
      this.invocation.workspace,
      user,
      this.invocation.prompt
    );

    this.aibitat.agent(USER_AGENT.name, userAgentDef);
    this.aibitat.agent(WORKSPACE_AGENT.name, workspaceAgentDef);
    this.#funcsToLoad = [
      ...(userAgentDef?.functions || []),
      ...(workspaceAgentDef?.functions || []),
    ];
  }

  async init() {
    await this.#validInvocation();
    await this.#providerSetupAndCheck();
    this.log(`Start ${this.#invocationUUID}::${this.provider}:${this.model}`);

    // Retrieve cached attachments (images, etc.) from the HTTP request
    this.attachments = getAndClearInvocationAttachments(this.#invocationUUID);
    this.sessionReasoningEffort = getAndClearInvocationReasoningEffort(
      this.#invocationUUID
    );

    return this;
  }

  /**
   * Fetch fresh parsed files and pinned documents, format them for injection into user messages.
   * Called on every chat turn to ensure context is always up-to-date.
   * @returns {Promise<string>} Formatted context string to append to user message
   */
  async #fetchParsedFileContext() {
    const user = this.invocation.user_id
      ? { id: this.invocation.user_id }
      : null;
    const thread = this.invocation.thread_id
      ? { id: this.invocation.thread_id }
      : null;
    const documentManager = new DocumentManager({
      workspace: this.invocation.workspace,
    });

    return Promise.all([
      WorkspaceParsedFiles.getContextFiles(
        this.invocation.workspace,
        thread,
        user
      ),
      documentManager.pinnedDocs(),
    ])
      .then(([parsedFiles, pinnedDocs]) => {
        const allDocuments = [
          ...(parsedFiles || []).map((doc) => ({
            name: doc.title || "Uploaded Document",
            content: doc.pageContent,
            metadata: doc,
          })),
          ...(pinnedDocs || []).map((doc) => ({
            name: doc.title || doc.metadata?.title || "Pinned Document",
            content: doc.pageContent,
            metadata: doc.metadata || doc,
          })),
        ];

        if (allDocuments.length === 0) return "";
        if (parsedFiles?.length > 0)
          this.log(
            `Injecting ${parsedFiles.length} parsed file(s) into user message`
          );
        if (pinnedDocs?.length > 0)
          this.log(
            `Injecting ${pinnedDocs.length} pinned document(s) into user message`
          );

        this.aibitat?.addDocumentCitations(allDocuments);

        return (
          "\n\n<attached_documents>\n" +
          allDocuments
            .map((doc, i) => {
              const filename = doc.name || `Document ${i + 1}`;
              return `<document name="${filename}">\n${doc.content}\n</document>`;
            })
            .join("\n") +
          "\n</attached_documents>"
        );
      })
      .catch((e) => {
        this.log("Error fetching parsed file context", e.message);
        return "";
      });
  }

  /**
   * Reasoning effort for the current provider + model, validated against the
   * model's live capabilities. Re-run whenever the route changes, since an
   * effort valid for one model can be rejected by another.
   * @returns {Promise<string|null>}
   */
  async #reasoningEffortForRoute() {
    if (usesModelRouter(this.invocation.workspace)) return null;
    const { getLLMProvider } = require("../helpers");
    return await resolveReasoningEffort(
      () => getLLMProvider({ provider: this.provider, model: this.model }),
      this.sessionReasoningEffort
    );
  }

  /**
   * Switches the session's reasoning effort mid-session. The new effort is
   * validated against the current route's model and used from the next turn.
   * @param {string|null} sessionEffort - null uses the provider default
   */
  async #updateReasoningEffort(sessionEffort = null) {
    const effort = typeof sessionEffort === "string" ? sessionEffort : null;
    if (effort === this.sessionReasoningEffort) return;
    this.sessionReasoningEffort = effort;
    this.aibitat.defaultProvider.reasoningEffort =
      await this.#reasoningEffortForRoute();
    this.log(
      `Reasoning effort for ${this.provider}:${this.model} is now ${this.aibitat.defaultProvider.reasoningEffort ?? "provider default"}.`
    );
  }

  async createAIbitat(
    args = {
      socket: null,
    }
  ) {
    this.#args = args;
    this.aibitat = new AIbitat({
      provider: this.provider ?? "openai",
      model: this.model ?? "gpt-5.6-luna",
      temperature: this.invocation.workspace?.openAiTemp,
      reasoningEffort: await this.#reasoningEffortForRoute(),
      chats: await this.#chatHistory(),
      handlerProps: {
        invocation: this.invocation,
        log: this.log,
        routingMetadata: this.routingMetadata || null,
      },
    });

    // Register callback to fetch fresh parsed file context on each chat turn
    // This injects parsed files into user messages instead of system prompt
    this.aibitat.fetchParsedFileContext = () => this.#fetchParsedFileContext();

    // Register callback so the websocket plugin can toggle tools on/off for the
    // running agent mid-session.
    this.aibitat.toggleAgentTool = (payload) => this.#toggleAgentTool(payload);

    // Register callback so the websocket plugin can reload history mid-session.
    this.aibitat.reloadChatHistory = () => this.#reloadChatHistory();

    // Register callback that compacts the conversation, or drops its oldest
    // chats, when it no longer fits the model's context window.
    this.aibitat.fitChatHistory = ({ messages, functions, turnStart }) =>
      fitAgentChatHistory({
        aibitat: this.aibitat,
        messages,
        functions,
        turnStart,
        conversation: {
          workspace: this.invocation.workspace,
          thread: { id: this.invocation.thread_id },
          user: { id: this.invocation.user_id },
        },
        reloadChats: () => this.#reloadChatHistory(),
      });

    // Register callback so the websocket plugin can apply the reasoning effort
    // the chat session sends with each message to the agent's next turn.
    this.aibitat.updateReasoningEffort = (effort) =>
      this.#updateReasoningEffort(effort);

    // Re-read the workspace and re-resolve the provider/model on every agent turn
    // so model changes and router rules apply mid-session, not only at initialization.
    // Skip the first invocation since the route was already resolved during init()
    // and re-resolving would cause shouldNotify to return false (route already recorded).
    let isFirstCall = true;
    this.aibitat.resolveRoute = async (prompt) => {
      if (isFirstCall) {
        isFirstCall = false;
        return {
          provider: this.provider,
          model: this.model,
          reasoningEffort: this.aibitat.defaultProvider.reasoningEffort,
        };
      }
      try {
        const { provider, model } = this;
        this.invocation.workspace =
          (await Workspace._findFirst({
            where: { id: this.invocation.workspace.id },
          })) ?? this.invocation.workspace;
        this.routingMetadata = null;
        this._modelRouter = null;
        await this.#providerSetupAndCheck(prompt);
        if (this.provider !== provider || this.model !== model)
          this.log(
            `Route changed ${this.#invocationUUID}::${this.provider}:${this.model}`
          );
        this.aibitat.handlerProps.routingMetadata =
          this.routingMetadata || null;
        return {
          provider: this.provider,
          model: this.model,
          reasoningEffort: await this.#reasoningEffortForRoute(),
        };
      } catch (e) {
        this.log(
          "Route re-resolution failed, keeping current route",
          e.message
        );
        return null;
      }
    };

    this.log(
      `Attached ${AgentPlugins.modelRouterCooldown.name} plugin to Agent cluster`
    );
    this.aibitat.use(
      AgentPlugins.modelRouterCooldown.plugin(() =>
        this._modelRouter?.onInferenceComplete()
      )
    );

    // Attach standard websocket plugin for frontend communication.
    this.log(`Attached ${AgentPlugins.websocket.name} plugin to Agent cluster`);
    this.aibitat.use(
      AgentPlugins.websocket.plugin({
        socket: args.socket,
        muteUserReply: true,
        introspection: true,
        userId: this.invocation.user_id || null,
      })
    );

    // Attach standard chat-history plugin for message storage.
    this.log(
      `Attached ${AgentPlugins.chatHistory.name} plugin to Agent cluster`
    );
    this.aibitat.use(AgentPlugins.chatHistory.plugin());

    // Load required agents (Default + custom)
    await this.#loadAgents();

    // Attach all required plugins for functions to operate.
    await this.#attachPlugins(args);
  }

  /**
   * Strip the @agent command from the message if it exists.
   * Prevents hallucination by the agent when the @agent command is used from the model thinking
   * it is an agent or something itself.
   * If the user sent nothing after the @agent command - assume its a greeting.
   * @param {string} message - The message to strip the @agent command from.
   * @returns {string} The message with the @agent command stripped.
   */
  #stripAgentCommand(message = "") {
    const stripped = String(message)
      .replace(/^@agent\s*/, "")
      .trim();
    if (!stripped) return "Hello!";
    return stripped;
  }

  startAgentCluster() {
    return this.aibitat.start({
      from: USER_AGENT.name,
      to: this.channel ?? WORKSPACE_AGENT.name,
      content: this.#stripAgentCommand(this.invocation.prompt),
      attachments: this.attachments,
    });
  }
}

module.exports.AgentHandler = AgentHandler;
