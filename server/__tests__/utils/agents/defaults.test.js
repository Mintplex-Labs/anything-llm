// Set required env vars before requiring modules
process.env.STORAGE_DIR = __dirname;
process.env.NODE_ENV = "test";

const { SystemPromptVariables } = require("../../../models/systemPromptVariables");
const { SystemSettings } = require("../../../models/systemSettings");
const Provider = require("../../../utils/agents/aibitat/providers/ai-provider");

jest.mock("../../../models/systemPromptVariables");
jest.mock("../../../models/systemSettings");
jest.mock("../../../utils/agents/imported", () => ({
  activeImportedPlugins: jest.fn().mockReturnValue([]),
}));
jest.mock("../../../utils/agentFlows", () => ({
  AgentFlows: {
    activeFlowPlugins: jest.fn().mockReturnValue([]),
  },
}));
jest.mock("../../../utils/MCP", () => {
  return jest.fn().mockImplementation(() => ({
    activeMCPServers: jest.fn().mockResolvedValue([]),
  }));
});

const {
  WORKSPACE_AGENT,
  agentSkillsFromSystemSettings,
  skillToolsFromSettings,
} = require("../../../utils/agents/defaults");

describe("WORKSPACE_AGENT.getDefinition", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    SystemPromptVariables.expandSystemPromptVariables.mockReset();
    SystemPromptVariables.expandSystemPromptVariables.mockImplementation(
      async (prompt) => prompt.replace("{datetime}", "January 1, 2024 12:00 PM")
    );
    // Mock SystemSettings to return empty arrays for agent skills
    SystemSettings.getValueOrFallback = jest.fn().mockResolvedValue("[]");
  });

  it("should use saneDefaultSystemPrompt when workspace has no openAiPrompt", async () => {
    const workspace = {
      id: 1,
      name: "Test Workspace",
      openAiPrompt: null,
    };
    const user = { id: 1 };
    const provider = "openai";
    const expectedPrompt = await Provider.systemPrompt({ workspace, user });
    const definition = await WORKSPACE_AGENT.getDefinition(
      provider,
      workspace,
      user
    );
    expect(definition.role).toBe(expectedPrompt);
    expect(SystemPromptVariables.expandSystemPromptVariables).toHaveBeenCalledWith(
      SystemSettings.saneDefaultSystemPrompt,
      user.id,
      workspace.id
    );
  });

  it("should use workspace system prompt with variable expansion when openAiPrompt exists", async () => {
    const workspace = {
      id: 1,
      name: "Test Workspace",
      openAiPrompt: "You are a helpful assistant for {workspace.name}. The current user is {user.name}.",
    };
    const user = { id: 1 };
    const provider = "openai";

    const expandedPrompt = "You are a helpful assistant for Test Workspace. The current user is John Doe.";
    SystemPromptVariables.expandSystemPromptVariables.mockResolvedValue(expandedPrompt);

    const definition = await WORKSPACE_AGENT.getDefinition(
      provider,
      workspace,
      user
    );

    expect(SystemPromptVariables.expandSystemPromptVariables).toHaveBeenCalledWith(
      workspace.openAiPrompt,
      user.id,
      workspace.id
    );
    expect(definition.role).toBe(expandedPrompt);
  });

  it("should handle workspace system prompt without user context", async () => {
    const workspace = {
      id: 1,
      name: "Test Workspace",
      openAiPrompt: "You are a helpful assistant. Today is {date}.",
    };
    const user = null;
    const provider = "lmstudio";
    const expandedPrompt = "You are a helpful assistant. Today is January 1, 2024.";
    SystemPromptVariables.expandSystemPromptVariables.mockResolvedValue(expandedPrompt);

    const definition = await WORKSPACE_AGENT.getDefinition(
      provider,
      workspace,
      user
    );

    expect(SystemPromptVariables.expandSystemPromptVariables).toHaveBeenCalledWith(
      workspace.openAiPrompt,
      null,
      workspace.id
    );
    expect(definition.role).toBe(expandedPrompt);
  });

  it("should return functions array in definition", async () => {
    const workspace = { id: 1, openAiPrompt: null };
    const provider = "openai";

    const definition = await WORKSPACE_AGENT.getDefinition(
      provider,
      workspace,
      null
    );

    expect(definition).toHaveProperty("functions");
    expect(Array.isArray(definition.functions)).toBe(true);
  });

  it("should use saneDefaultSystemPrompt for all providers when workspace has no openAiPrompt", async () => {
    const workspace = { id: 1, openAiPrompt: null };
    const user = null;
    const provider = "lmstudio";
    const definition = await WORKSPACE_AGENT.getDefinition(
      provider,
      workspace,
      null
    );

    expect(definition.role).toBe(await Provider.systemPrompt({ workspace, user }));
    expect(SystemPromptVariables.expandSystemPromptVariables).toHaveBeenCalledWith(
      SystemSettings.saneDefaultSystemPrompt,
      null,
      workspace.id
    );
  });
});

describe("skillToolsFromSettings", () => {
  const SEARCH = "context-search#context-search";
  const SAVE = "context-search#save-memory";
  const ALL = ["search-documents", "search-memories", "save-memory"];

  function settings(stored) {
    SystemSettings.getValueOrFallback = jest.fn(async ({ label }, fallback) =>
      stored[label] ? JSON.stringify(stored[label]) : fallback
    );
  }

  it.each([
    ["search-memories", ["search-memories"], [SEARCH, SAVE], []],
    ["save-memory", ["save-memory"], [SEARCH], ["save-memory"]],
    ["save-memory", ALL, [], ["context-search", "save-memory"]],
    ["context-search", ["save-memory"], [SEARCH], ["save-memory"]],
  ])("toggling %s with %j off", async (skill, disabled, load, unload) => {
    settings({ disabled_context_search_skills: disabled });
    expect(await skillToolsFromSettings(skill)).toEqual({ load, unload });
  });

  it("unloads everything when context search itself is off", async () => {
    settings({ disabled_agent_skills: ["context-search"] });
    expect(await skillToolsFromSettings("context-search")).toEqual({
      load: [],
      unload: ["context-search", "save-memory"],
    });
  });

  it("is null for skills that do not pick their own tools", async () => {
    expect(await skillToolsFromSettings("web-scraping")).toBeNull();
  });
});

describe("scheduled-jobs-agent", () => {
  const CREATE = "scheduled-jobs-agent#create-scheduled-job";
  const READ = "scheduled-jobs-agent#read-scheduled-jobs";
  const RUN = "scheduled-jobs-agent#run-scheduled-job";

  function settings(stored, { multiUser = false } = {}) {
    SystemSettings.isMultiUserMode = jest.fn().mockResolvedValue(multiUser);
    SystemSettings.getValueOrFallback = jest.fn(async ({ label }, fallback) =>
      stored[label] ? JSON.stringify(stored[label]) : fallback
    );
  }

  it("leaves out the tools that are turned off", async () => {
    settings({
      default_agent_skills: ["scheduled-jobs-agent"],
      disabled_scheduled_jobs_skills: ["run-scheduled-job"],
    });
    const skills = await agentSkillsFromSystemSettings();
    expect(skills).toEqual(expect.arrayContaining([CREATE, READ]));
    expect(skills).not.toContain(RUN);
  });

  it("loads none of the tools in multi-user mode", async () => {
    settings(
      { default_agent_skills: ["scheduled-jobs-agent"] },
      { multiUser: true }
    );
    const skills = await agentSkillsFromSystemSettings();
    expect(skills.filter((s) => s.startsWith("scheduled-jobs-agent"))).toEqual(
      []
    );
  });
});
