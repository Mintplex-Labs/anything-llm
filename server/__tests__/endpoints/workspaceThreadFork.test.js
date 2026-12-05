/* eslint-env jest */
// utils/files resolves its storage paths from STORAGE_DIR at require time.
process.env.STORAGE_DIR = __dirname;

jest.mock("../../models/workspaceChats", () => ({
  WorkspaceChats: { where: jest.fn(), bulkCreate: jest.fn() },
}));
jest.mock("../../models/workspaceThread", () => ({
  WorkspaceThread: {
    get: jest.fn(),
    new: jest.fn(),
    update: jest.fn(),
  },
}));
jest.mock("../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn() },
}));

const { WorkspaceChats } = require("../../models/workspaceChats");
const { WorkspaceThread } = require("../../models/workspaceThread");
const { workspaceEndpoints } = require("../../endpoints/workspaces");

function forkHandler() {
  const routes = {};
  const app = new Proxy(
    {},
    {
      get:
        (_, method) =>
        (route, ...handlers) => {
          routes[`${method} ${route}`] = handlers.flat().at(-1);
        },
    }
  );
  workspaceEndpoints(app);
  return routes["post /workspace/:slug/thread/fork"];
}

describe("POST /workspace/:slug/thread/fork", () => {
  test("keeps the original send time of every copied chat", async () => {
    const sentEarlier = new Date("2026-01-05T10:00:00Z");
    WorkspaceThread.get.mockResolvedValue({ id: 3 });
    WorkspaceThread.new.mockResolvedValue({
      thread: { id: 4, slug: "forked" },
      message: null,
    });
    WorkspaceChats.where.mockResolvedValue([
      {
        id: 10,
        prompt: "hello",
        response: JSON.stringify({ text: "hi there" }),
        createdAt: sentEarlier,
      },
    ]);

    const response = {
      locals: { user: { id: 7 }, workspace: { id: 1, name: "Docs" } },
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    await forkHandler()(
      { body: { chatId: 10, threadSlug: "old-thread" } },
      response
    );

    expect(response.status).toHaveBeenCalledWith(200);
    expect(WorkspaceChats.bulkCreate).toHaveBeenCalledWith([
      expect.objectContaining({
        thread_id: 4,
        user_id: 7,
        createdAt: sentEarlier,
      }),
    ]);
  });
});
