/* eslint-env jest, node */
jest.mock("../../utils/prisma", () => ({
  workspace_chat_summaries: {
    findMany: jest.fn(),
    deleteMany: jest.fn(),
  },
}));
jest.mock("../../models/workspaceChats", () => ({
  WorkspaceChats: { where: jest.fn() },
}));

const prisma = require("../../utils/prisma");
const { WorkspaceChats } = require("../../models/workspaceChats");
const { WorkspaceChatSummary } = require("../../models/workspaceChatSummary");

const conversation = { workspace: { id: 1 }, thread: { id: 5 }, user: null };
const summaries = [
  { id: 1, lastChatId: 10, summary: "first" },
  { id: 2, lastChatId: 30, summary: "second" },
];

describe("WorkspaceChatSummary.forConversation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    prisma.workspace_chat_summaries.findMany.mockResolvedValue(summaries);
  });

  it("only reads the summaries of the given workspace, thread and user", async () => {
    WorkspaceChats.where.mockResolvedValue([{ id: 10 }, { id: 30 }]);

    expect(await WorkspaceChatSummary.forConversation(conversation)).toEqual(
      summaries
    );
    expect(prisma.workspace_chat_summaries.findMany).toHaveBeenCalledWith({
      where: { workspaceId: 1, threadId: 5, userId: null },
      orderBy: { id: "asc" },
    });
    expect(prisma.workspace_chat_summaries.deleteMany).not.toHaveBeenCalled();
  });

  it("deletes a summary whose last chat was removed from the conversation", async () => {
    // Chat 30 was hidden, eg: by editing an earlier message or by /reset.
    WorkspaceChats.where.mockResolvedValue([{ id: 10 }]);

    expect(await WorkspaceChatSummary.latest(conversation)).toEqual(
      summaries[0]
    );
    expect(WorkspaceChats.where).toHaveBeenCalledWith({
      id: { in: [10, 30] },
      include: true,
    });
    expect(prisma.workspace_chat_summaries.deleteMany).toHaveBeenCalledWith({
      where: { id: { in: [2] } },
    });
  });

  it("has no summary once every summarized chat is gone", async () => {
    WorkspaceChats.where.mockResolvedValue([]);
    expect(await WorkspaceChatSummary.latest(conversation)).toBeNull();
  });
});
