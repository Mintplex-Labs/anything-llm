/* eslint-env jest */
// utils/files resolves its storage paths from STORAGE_DIR at require time.
process.env.STORAGE_DIR = __dirname;

const mockHistoryLoaded = new Error("history loaded");

jest.mock("../../../models/workspaceChats", () => ({
  WorkspaceChats: { where: jest.fn().mockResolvedValue([]) },
}));
// Stop createAIbitat once the history is handed to AIbitat, the limit is all we check.
jest.mock("../../../utils/agents/aibitat", () =>
  jest.fn().mockImplementation(() => {
    throw mockHistoryLoaded;
  })
);
jest.mock("../../../utils/helpers/reasoningEffort", () => ({
  resolveReasoningEffort: jest.fn().mockResolvedValue(null),
  usesModelRouter: jest.fn().mockReturnValue(false),
}));

const { WorkspaceChats } = require("../../../models/workspaceChats");
const { AgentHandler } = require("../../../utils/agents");
const { EphemeralAgentHandler } = require("../../../utils/agents/ephemeral");

function agentHandler(workspace) {
  const handler = new AgentHandler({ uuid: "test-uuid" });
  handler.invocation = { workspace, workspace_id: workspace.id };
  return handler;
}

function ephemeralHandler(workspace) {
  return new EphemeralAgentHandler({
    uuid: "test-uuid",
    workspace,
    prompt: "@agent hello",
  });
}

describe("Agent chat history limit", () => {
  beforeEach(() => jest.clearAllMocks());

  test.each([
    ["AgentHandler", agentHandler],
    ["EphemeralAgentHandler", ephemeralHandler],
  ])("%s loads the workspace's chat history limit", async (_, build) => {
    const handler = build({ id: 1, slug: "ws", openAiHistory: 5 });
    await expect(handler.createAIbitat()).rejects.toBe(mockHistoryLoaded);
    expect(WorkspaceChats.where).toHaveBeenCalledWith(
      expect.objectContaining({ workspaceId: 1 }),
      5,
      { id: "desc" }
    );
  });

  test.each([
    ["AgentHandler", agentHandler],
    ["EphemeralAgentHandler", ephemeralHandler],
  ])("%s falls back to 20 chats without a limit", async (_, build) => {
    const handler = build({ id: 1, slug: "ws", openAiHistory: null });
    await expect(handler.createAIbitat()).rejects.toBe(mockHistoryLoaded);
    expect(WorkspaceChats.where).toHaveBeenCalledWith(
      expect.objectContaining({ workspaceId: 1 }),
      20,
      { id: "desc" }
    );
  });
});
