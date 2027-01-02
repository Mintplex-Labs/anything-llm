process.env.STORAGE_DIR = process.env.STORAGE_DIR || require("os").tmpdir();

// `utils/http` reaches the auth stack on require; this suite exercises none of it.
jest.mock("jsonwebtoken", () => ({}));

const mockRouter = {
  id: 1,
  name: "Router",
  fallback_provider: "openai",
  fallback_model: "fallback-model",
  cooldown_seconds: 300,
  rules: [],
};
// Replies with the name of the model that was asked.
const mockConnector = ({ model }) => ({
  streamingEnabled: () => false,
  promptWindowLimit: () => 4096,
  compressMessages: async () => [],
  getChatCompletion: async () => ({ textResponse: model, metrics: {} }),
});
jest.mock("../../../utils/helpers", () => ({
  ...jest.requireActual("../../../utils/helpers"),
  getLLMProvider: (opts) => mockConnector(opts),
  getVectorDbClass: () => ({
    hasNamespace: async () => false,
    namespaceCount: async () => 0,
  }),
}));
jest.mock("../../../models/modelRouter", () => ({
  ModelRouter: { getWithRules: jest.fn(async () => mockRouter) },
}));
jest.mock("../../../utils/agents/aibitat/plugins/router-classifier", () => ({
  classifyWithLLM: jest.fn(),
}));
jest.mock("../../../models/embedChats", () => ({
  EmbedChats: {
    new: jest.fn(async () => ({ chat: null })),
    forEmbedByUser: jest.fn(async () => []),
    count: jest.fn(async () => 0),
  },
}));
jest.mock("../../../models/workspaceParsedFiles", () => ({
  WorkspaceParsedFiles: { getContextFiles: async () => [] },
}));
jest.mock("../../../utils/DocumentManager", () => ({
  DocumentManager: class {
    pinnedDocs = async () => [];
  },
}));
jest.mock("../../../utils/chats/index", () => ({
  chatPrompt: async () => "",
  recentChatHistory: async () => ({ rawHistory: [], chatHistory: [] }),
}));

const {
  classifyWithLLM,
} = require("../../../utils/agents/aibitat/plugins/router-classifier");
const { ModelRouterService } = require("../../../utils/router");
const { resolveProviderConnector } = require("../../../utils/helpers");
const {
  AnythingLLMModelRouter,
} = require("../../../utils/AiProviders/modelRouter");
const { EphemeralAgentHandler } = require("../../../utils/agents/ephemeral");
const { streamChatWithForEmbed } = require("../../../utils/chats/embed");

const workspace = {
  id: 1,
  slug: "site",
  chatProvider: "anythingllm-router",
  router_id: 1,
};
const calculatedRule = {
  enabled: true,
  type: "calculated",
  title: "code",
  condition_logic: "AND",
  conditions: [
    { property: "promptContent", comparator: "contains", value: "python" },
  ],
  route_provider: "openai",
  route_model: "code-model",
};
const llmRule = {
  enabled: true,
  type: "llm",
  title: "code",
  description: "Coding questions",
  route_provider: "openai",
  route_model: "code-model",
};

/** Sends an API session message and returns the model it was routed to. */
async function apiChat(apiSessionId, prompt) {
  const { routingMetadata } = await resolveProviderConnector({
    workspace,
    prompt,
    apiSessionId,
    messageCountOverride: 1,
  });
  return routingMetadata.routedTo.model;
}

/** Sends an embed widget message and returns the model that answered it. */
async function embedChat(sessionId, prompt) {
  const response = { write: jest.fn(), on: jest.fn(), locals: {} };
  const embed = { id: 1, chat_mode: "chat", workspace: { ...workspace } };
  await streamChatWithForEmbed(response, embed, prompt, sessionId, {});
  const [[chunk]] = response.write.mock.calls;
  return JSON.parse(chunk.replace("data: ", "")).textResponse;
}

describe.each([
  ["API sessions", apiChat],
  ["embed sessions", embedChat],
])("model router decisions for %s", (_name, chat) => {
  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
    ModelRouterService.getInstance().routerCache.clear();
    classifyWithLLM.mockReset();
  });
  afterEach(() => jest.restoreAllMocks());

  it("keeps a sticky route within its own session", async () => {
    mockRouter.rules = [calculatedRule];
    expect(await chat("a", "write python code")).toBe("code-model");
    expect(await chat("a", "add a comment")).toBe("code-model");
    expect(await chat("b", "hello")).toBe("fallback-model");
  });

  it("classifies each session's prompt with LLM rules", async () => {
    mockRouter.rules = [llmRule];
    classifyWithLLM.mockImplementation(async (rules, prompt) =>
      prompt.includes("python") ? rules[0] : null
    );
    expect(await chat("b", "hello")).toBe("fallback-model");
    expect(await chat("a", "write python code")).toBe("code-model");
    expect(await chat("a", "add a comment")).toBe("code-model");
    expect(await chat("b", "hello again")).toBe("fallback-model");
    expect(classifyWithLLM).toHaveBeenCalledTimes(2);
  });
});

it("routes API agent chats by their session", async () => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  const resolve = jest
    .spyOn(AnythingLLMModelRouter.prototype, "resolve")
    .mockRejectedValue(new Error("stop after routing"));
  const agent = new EphemeralAgentHandler({
    uuid: "1",
    workspace: { ...workspace, agentProvider: "anythingllm-router" },
    prompt: "@agent hello",
    sessionId: "a",
  });

  await expect(agent.init()).rejects.toThrow("stop after routing");
  expect(resolve.mock.calls[0][1]).toMatchObject({ sessionId: "a" });
  jest.restoreAllMocks();
});
