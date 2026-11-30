/* eslint-env jest */
jest.mock("../../models/externalCommunicationConnector", () => ({
  ExternalCommunicationConnector: { get: jest.fn() },
}));
jest.mock("../../models/telemetry", () => ({
  Telemetry: { sendTelemetry: jest.fn().mockResolvedValue() },
}));
jest.mock("../../utils/telegramBot", () => ({
  TelegramBotService: jest.fn().mockImplementation(() => ({
    isRunning: true,
  })),
}));
jest.mock("../../utils/middleware/validatedRequest", () => ({
  validatedRequest: (_req, _res, next) => next(),
}));
jest.mock("../../utils/middleware/multiUserProtected", () => ({
  isSingleUserMode: (_req, _res, next) => next(),
}));
jest.mock("../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn().mockResolvedValue() },
}));
jest.mock("../../models/workspace", () => ({
  Workspace: {
    get: jest.fn(),
    where: jest.fn(),
  },
}));
jest.mock("../../models/workspaceThread", () => ({
  WorkspaceThread: {
    get: jest.fn(),
    where: jest.fn(),
  },
}));
jest.mock("../../utils/telegramBot/utils", () => ({
  encryptToken: jest.fn((t) => t),
}));

const {
  ExternalCommunicationConnector,
} = require("../../models/externalCommunicationConnector");
const { Workspace } = require("../../models/workspace");
const { WorkspaceThread } = require("../../models/workspaceThread");
const { telegramEndpoints } = require("../../endpoints/telegram");

function getConfigHandler() {
  let handler = null;
  telegramEndpoints({
    get: (route, _middleware, fn) => {
      if (route === "/telegram/config") handler = fn;
    },
    post: jest.fn(),
  });
  return handler;
}

async function invokeGetConfig() {
  const handler = getConfigHandler();
  const res = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    sendStatus(code) {
      this.statusCode = code;
      return this;
    },
  };
  await handler({}, res);
  return res;
}

describe("GET /telegram/config", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns the active thread's name when active_thread is set", async () => {
    ExternalCommunicationConnector.get.mockResolvedValue({
      active: true,
      config: {
        bot_username: "test_bot",
        default_workspace: "main-ws",
        approved_users: [
          {
            chatId: "123",
            active_workspace: "main-ws",
            active_thread: "telegram-thread",
          },
        ],
      },
    });
    Workspace.get.mockResolvedValue({
      id: 1,
      slug: "main-ws",
      name: "Main Workspace",
      chatModel: "gpt-4o",
    });
    WorkspaceThread.get.mockResolvedValue({
      id: 11,
      workspace_id: 1,
      slug: "telegram-thread",
      name: "Telegram Thread",
    });

    const res = await invokeGetConfig();

    expect(res.statusCode).toBe(200);
    expect(WorkspaceThread.get).toHaveBeenCalledWith({
      slug: "telegram-thread",
      workspace_id: 1,
    });
    expect(WorkspaceThread.where).not.toHaveBeenCalled();
    expect(res.body.config.active_thread_name).toBe("Telegram Thread");
  });

  it("returns 'Default' when active_thread is null even if named threads exist", async () => {
    ExternalCommunicationConnector.get.mockResolvedValue({
      active: true,
      config: {
        bot_username: "test_bot",
        default_workspace: "main-ws",
        approved_users: [
          {
            chatId: "123",
            active_workspace: "main-ws",
            active_thread: null,
          },
        ],
      },
    });
    Workspace.get.mockResolvedValue({
      id: 1,
      slug: "main-ws",
      name: "Main Workspace",
      chatModel: null,
    });
    WorkspaceThread.where.mockResolvedValue([
      { id: 10, workspace_id: 1, slug: "first-thread", name: "First Thread" },
    ]);

    const res = await invokeGetConfig();

    expect(res.statusCode).toBe(200);
    expect(WorkspaceThread.get).not.toHaveBeenCalled();
    expect(WorkspaceThread.where).not.toHaveBeenCalled();
    expect(res.body.config.active_thread_name).toBe("Default");
  });

  it("falls back to 'Default' when active_thread no longer exists in the resolved workspace", async () => {
    ExternalCommunicationConnector.get.mockResolvedValue({
      active: true,
      config: {
        bot_username: "test_bot",
        default_workspace: "main-ws",
        approved_users: [
          {
            chatId: "123",
            active_workspace: "main-ws",
            active_thread: "deleted-thread",
          },
        ],
      },
    });
    Workspace.get.mockResolvedValue({
      id: 1,
      slug: "main-ws",
      name: "Main Workspace",
      chatModel: null,
    });
    WorkspaceThread.get.mockResolvedValue(null);

    const res = await invokeGetConfig();

    expect(res.statusCode).toBe(200);
    expect(res.body.config.active_thread_name).toBe("Default");
  });

  it("returns 200 with fallback values instead of 500 when no workspaces exist", async () => {
    ExternalCommunicationConnector.get.mockResolvedValue({
      active: true,
      config: {
        bot_username: "test_bot",
        default_workspace: "deleted-ws",
        approved_users: [],
      },
    });
    Workspace.get.mockResolvedValue(null);
    Workspace.where.mockResolvedValue([]);

    const res = await invokeGetConfig();

    expect(res.statusCode).toBe(200);
    expect(WorkspaceThread.get).not.toHaveBeenCalled();
    expect(WorkspaceThread.where).not.toHaveBeenCalled();
    expect(res.body.config).toEqual({
      active: true,
      connected: true,
      bot_username: "test_bot",
      default_workspace: "deleted-ws",
      active_thread_name: "Default",
      chat_model: "System default",
      voice_response_mode: "text_only",
    });
  });

  it("falls back to the first available workspace when workspaceSlug is null", async () => {
    ExternalCommunicationConnector.get.mockResolvedValue({
      active: true,
      config: {
        bot_username: "test_bot",
        approved_users: [],
      },
    });
    Workspace.where.mockResolvedValue([
      {
        id: 2,
        slug: "fallback-ws",
        name: "Fallback Workspace",
        chatModel: "claude-sonnet-4-6",
      },
    ]);

    const res = await invokeGetConfig();

    expect(res.statusCode).toBe(200);
    expect(Workspace.get).not.toHaveBeenCalled();
    expect(res.body.config.default_workspace).toBe("Fallback Workspace");
    expect(res.body.config.active_thread_name).toBe("Default");
    expect(res.body.config.chat_model).toBe("claude-sonnet-4-6");
  });
});
