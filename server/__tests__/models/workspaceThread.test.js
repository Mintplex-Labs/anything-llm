/* eslint-env jest, node */
jest.mock("../../utils/prisma", () => ({ $transaction: jest.fn() }));

const prisma = require("../../utils/prisma");
const { WorkspaceThread } = require("../../models/workspaceThread");

describe("WorkspaceThread.fork", () => {
  const tx = {
    workspace_threads: { create: jest.fn() },
    workspace_chats: { createMany: jest.fn() },
  };
  const thread = { id: 8, slug: "fork" };
  const input = {
    workspaceId: 3,
    userId: 7,
    name: "Forked Thread",
    chats: [
      { prompt: "first", response: "{}" },
      { prompt: "second", response: "{}" },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    prisma.$transaction.mockImplementation((run) => run(tx));
    tx.workspace_threads.create.mockResolvedValue(thread);
  });

  it("does not start a transaction for an empty fork", async () => {
    await expect(WorkspaceThread.fork({ ...input, chats: [] })).rejects.toThrow(
      "No chats found to fork."
    );
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it("copies every chat to the new thread in one transaction", async () => {
    tx.workspace_chats.createMany.mockResolvedValue({ count: 2 });
    await expect(WorkspaceThread.fork(input)).resolves.toEqual(thread);
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(tx.workspace_chats.createMany).toHaveBeenCalledWith({
      data: input.chats.map((chat) => ({
        ...chat,
        workspaceId: 3,
        user_id: 7,
        thread_id: 8,
      })),
    });
  });

  it("aborts the transaction when only some chats are copied", async () => {
    tx.workspace_chats.createMany.mockResolvedValue({ count: 1 });
    await expect(WorkspaceThread.fork(input)).rejects.toThrow(
      "Incomplete thread fork."
    );
  });

  it("propagates insertion errors to the transaction", async () => {
    tx.workspace_chats.createMany.mockRejectedValue(new Error("write failed"));
    await expect(WorkspaceThread.fork(input)).rejects.toThrow("write failed");
  });
});
