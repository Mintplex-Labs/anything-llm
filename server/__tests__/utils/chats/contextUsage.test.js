/* eslint-env jest, node */
const { estimateContextUsage } = require("../../../utils/chats/contextUsage");
const { chatPrompt } = require("../../../utils/chats");
const { WorkspaceChats } = require("../../../models/workspaceChats");
const {
  WorkspaceChatSummary,
} = require("../../../models/workspaceChatSummary");
const { Document } = require("../../../models/documents");
const {
  WorkspaceParsedFiles,
} = require("../../../models/workspaceParsedFiles");
const { TokenManager } = require("../../../utils/helpers/tiktoken");

jest.mock("../../../utils/chats", () => ({ chatPrompt: jest.fn() }));
jest.mock("../../../models/workspaceChats", () => ({
  WorkspaceChats: { where: jest.fn() },
}));
jest.mock("../../../models/workspaceChatSummary", () => ({
  WorkspaceChatSummary: { latest: jest.fn() },
}));
jest.mock("../../../models/documents", () => ({
  Document: { where: jest.fn() },
}));
jest.mock("../../../models/workspaceParsedFiles", () => ({
  WorkspaceParsedFiles: { totalTokenCount: jest.fn() },
}));

const workspace = { id: 1, chatModel: null, openAiHistory: 7 };
const PROMPT = "What is the capital of France?";
const REPLY = "The capital of France is Paris.";
const savedChat = (
  metrics,
  { createdAt = new Date("2026-12-11T10:00:00Z"), text = REPLY } = {}
) => ({
  prompt: PROMPT,
  createdAt,
  response: JSON.stringify({ text, metrics }),
});
/** The model returns the newest chat first. */
const mockChats = (...oldestFirst) =>
  WorkspaceChats.where.mockResolvedValue([...oldestFirst].reverse());

const tokenManager = new TokenManager();
const systemTokens = tokenManager.countFromString(
  "You are a helpful assistant."
);
const chatTokens = (chats = 1) =>
  tokenManager.statsFrom(
    Array(chats)
      .fill([{ content: PROMPT }, { content: REPLY }])
      .flat()
  );
const sum = (breakdown) => Object.values(breakdown).reduce((a, b) => a + b, 0);

describe("estimateContextUsage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    chatPrompt.mockResolvedValue("You are a helpful assistant.");
    WorkspaceChats.where.mockResolvedValue([]);
    WorkspaceChatSummary.latest.mockResolvedValue(null);
    Document.where.mockResolvedValue([]);
    WorkspaceParsedFiles.totalTokenCount.mockResolvedValue(0);
  });

  it("uses the usage recorded for the last chat as the total, whatever was in the context", async () => {
    mockChats(
      savedChat({ prompt_tokens: 900, completion_tokens: 100 }),
      savedChat({ prompt_tokens: 3788, completion_tokens: 703 })
    );

    const { total, breakdown } = await estimateContextUsage({ workspace });
    expect(total).toBe(4491);
    expect(breakdown.system).toBe(systemTokens);
    expect(breakdown.chat).toBe(chatTokens(2));
    // What was sent but cannot be told apart: tool results, RAG, memories...
    expect(breakdown.other).toBe(4491 - systemTokens - chatTokens(2));
  });

  it("uses the last completion of an agent chat, not the sum of all of them, and splits out its tool definitions", async () => {
    mockChats(
      savedChat({
        prompt_tokens: 9000,
        completion_tokens: 800,
        context_tokens: 4200,
        tool_tokens: 1500,
      })
    );

    const { total, breakdown } = await estimateContextUsage({ workspace });
    expect(total).toBe(4200);
    expect(breakdown.tools).toBe(1500);
    expect(sum(breakdown)).toBe(4200);
  });

  it("looks past a chat that never got a reply", async () => {
    mockChats(
      savedChat({ prompt_tokens: 900, completion_tokens: 100 }),
      savedChat({}, { text: "" })
    );

    const { total, breakdown } = await estimateContextUsage({ workspace });
    expect(total).toBe(1000);
    // The abandoned chat is not sent as history either.
    expect(breakdown.chat).toBe(chatTokens(1));
  });

  it("adds only the files attached after the last chat, scoped to the user and thread", async () => {
    const createdAt = new Date("2026-12-11T10:00:00Z");
    mockChats(
      savedChat({ prompt_tokens: 900, completion_tokens: 100 }, { createdAt })
    );
    WorkspaceParsedFiles.totalTokenCount.mockResolvedValue(500);

    const { total } = await estimateContextUsage({
      workspace,
      thread: { id: 9 },
      user: { id: 3 },
      fileTokens: 2000,
    });
    expect(total).toBe(1500);
    expect(WorkspaceParsedFiles.totalTokenCount).toHaveBeenCalledWith({
      workspaceId: 1,
      threadId: 9,
      userId: 3,
      createdAt: { gt: createdAt },
    });
  });

  it("never lets the parts add up to more than the recorded total", async () => {
    // The prompt was trimmed to fit, so the counted parts overshoot.
    mockChats(savedChat({ prompt_tokens: 20, completion_tokens: 5 }));

    const { total, breakdown } = await estimateContextUsage({
      workspace,
      fileTokens: 9000,
    });
    expect(total).toBe(25);
    expect(sum(breakdown)).toBe(25);
    expect(breakdown.other).toBe(0);
  });

  it("counts the content itself when no chat has recorded usage", async () => {
    mockChats(savedChat({}));
    Document.where.mockResolvedValue([
      { metadata: JSON.stringify({ token_count_estimate: 1000 }) },
      { metadata: "not json" },
    ]);

    expect(await estimateContextUsage({ workspace, fileTokens: 250 })).toEqual({
      total: systemTokens + chatTokens(1) + 1250,
      breakdown: {
        system: systemTokens,
        tools: 0,
        chat: chatTokens(1),
        files: 1250,
        other: 0,
      },
    });
    // Looking up memories would mark them as used.
    expect(chatPrompt).toHaveBeenCalledWith(workspace, null, {
      skipMemories: true,
      summary: null,
    });
  });

  it.each([
    ["a user's thread in multi-user mode", { id: 3 }, { id: 9 }, 3, 9],
    ["the default thread in single-user mode", null, null, null, null],
  ])(
    "reads only the chats of %s, up to the workspace's history limit",
    async (_, user, thread, userId, threadId) => {
      await estimateContextUsage({ workspace, thread, user });

      expect(WorkspaceChats.where).toHaveBeenCalledWith(
        {
          workspaceId: 1,
          user_id: userId,
          thread_id: threadId,
          api_session_id: null,
          include: true,
        },
        7,
        { id: "desc" }
      );
    }
  );

  it("returns null instead of throwing when the estimate fails", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    WorkspaceChats.where.mockRejectedValue(new Error("db is down"));
    expect(await estimateContextUsage({ workspace })).toBeNull();
  });
});
