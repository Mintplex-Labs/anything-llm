/* eslint-env jest */
const fs = require("fs");
const os = require("os");
const path = require("path");

const STORAGE_DIR = fs.mkdtempSync(
  path.join(os.tmpdir(), "system-export-chats-")
);
process.env.STORAGE_DIR = STORAGE_DIR;

jest.mock("pkce-challenge", () => ({
  default: async () => ({ code_verifier: "", code_challenge: "" }),
}));
jest.mock("../../models/workspace", () => ({
  Workspace: {
    whereWithUser: jest.fn(),
    get: jest.fn(),
  },
}));
jest.mock("../../models/embedConfig", () => ({
  EmbedConfig: {
    getWithWorkspace: jest.fn(),
  },
}));
jest.mock("../../models/embedChats", () => ({
  EmbedChats: {
    whereWithEmbedAndWorkspace: jest.fn(),
  },
}));
jest.mock("../../models/workspaceChats", () => ({
  WorkspaceChats: {
    whereWithData: jest.fn(),
  },
}));
jest.mock("../../models/eventLogs", () => ({
  EventLogs: {
    logEvent: jest.fn().mockResolvedValue(true),
  },
}));
jest.mock("../../utils/middleware/validatedRequest", () => ({
  validatedRequest: (_req, _res, next) => next(),
}));

const { Workspace } = require("../../models/workspace");
const { EmbedConfig } = require("../../models/embedConfig");
const { EmbedChats } = require("../../models/embedChats");
const { WorkspaceChats } = require("../../models/workspaceChats");
const { EventLogs } = require("../../models/eventLogs");
const { PERMISSIONS } = require("../../utils/permissions");
const { systemEndpoints } = require("../../endpoints/system");

const ADMIN = { id: 1, role: "admin" };
const VIEW_ALL_USER = {
  id: 2,
  role: "embed_admin",
  permissions: [PERMISSIONS.embedsManage, PERMISSIONS.workspacesViewAll],
};
const SCOPED_USER = {
  id: 3,
  role: "embed_editor",
  permissions: [PERMISSIONS.embedsManage],
};
const NO_WORKSPACE_USER = {
  id: 4,
  role: "embed_editor",
  permissions: [PERMISSIONS.embedsManage],
};
const CHATS_VIEW_ALL_USER = {
  id: 5,
  role: "chat_auditor",
  permissions: [PERMISSIONS.chatsViewAll],
};

function getExportChatsHandler() {
  let handler = null;
  const noop = () => {};
  systemEndpoints({
    get: (routePath, _middleware, fn) => {
      if (routePath === "/system/export-chats") handler = fn;
    },
    post: noop,
    put: noop,
    delete: noop,
  });
  return handler;
}

function mockResponse({ user = null, multiUserMode = true } = {}) {
  const response = {
    locals: { user, multiUserMode },
    statusCode: 200,
    headers: {},
    body: undefined,
    ended: false,
    status: jest.fn((code) => {
      response.statusCode = code;
      return response;
    }),
    sendStatus: jest.fn((code) => {
      response.statusCode = code;
      return response;
    }),
    setHeader: jest.fn((key, value) => {
      response.headers[key] = value;
    }),
    send: jest.fn((body) => {
      response.body = body;
      return response;
    }),
    end: jest.fn(() => {
      response.ended = true;
      return response;
    }),
  };
  return response;
}

describe("GET /system/export-chats workspace scoping", () => {
  const handler = getExportChatsHandler();

  afterAll(() => {
    fs.rmSync(STORAGE_DIR, { recursive: true, force: true });
  });

  beforeEach(() => {
    jest.clearAllMocks();
    Workspace.whereWithUser.mockImplementation(async (user) => {
      if (user?.id === SCOPED_USER.id) return [{ id: 1 }];
      if (user?.id === NO_WORKSPACE_USER.id) return [];
      return [{ id: 1 }, { id: 2 }];
    });
    EmbedConfig.getWithWorkspace.mockImplementation(async ({ id }) => ({
      id,
      workspace: { id: id === 10 ? 1 : 2, openAiPrompt: "Prompt" },
    }));
    const chatRows = [
      {
        id: 1,
        embed_id: 10,
        prompt: "WS1 prompt",
        response: JSON.stringify({ text: "WS1 reply", sources: [] }),
        createdAt: new Date("2026-01-01T00:00:00Z"),
        embed_config: { workspace: { name: "WS1" } },
        feedbackScore: true,
      },
      {
        id: 2,
        embed_id: 20,
        prompt: "WS2 prompt",
        response: JSON.stringify({ text: "WS2 reply", sources: [] }),
        createdAt: new Date("2026-01-01T00:00:00Z"),
        embed_config: { workspace: { name: "WS2" } },
        feedbackScore: false,
      },
    ];
    EmbedChats.whereWithEmbedAndWorkspace.mockImplementation(async (clause) => {
      const allowed = clause?.embed_config?.workspace_id?.in;
      if (!allowed) return chatRows;
      return chatRows.filter((row) =>
        allowed.includes(row.embed_id === 10 ? 1 : 2)
      );
    });
    WorkspaceChats.whereWithData.mockResolvedValue([]);
  });

  test.each([
    ["single-user mode", { user: null, multiUserMode: false }],
    ["admin", { user: ADMIN, multiUserMode: true }],
    [
      "workspaces.viewAll custom role",
      { user: VIEW_ALL_USER, multiUserMode: true },
    ],
  ])("exports all embed chats unscoped for %s", async (_label, ctx) => {
    const res = mockResponse(ctx);
    await handler(
      { query: { type: "json", chatType: "embed" }, header: () => null },
      res
    );

    expect(res.statusCode).toBe(200);
    expect(res.headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(res.body)).toHaveLength(2);
    expect(Workspace.whereWithUser).not.toHaveBeenCalled();
    expect(EmbedChats.whereWithEmbedAndWorkspace).toHaveBeenCalledWith(
      {},
      null,
      { id: "asc" },
      null
    );
  });

  test("scopes embed chat export to reachable workspaces", async () => {
    const res = mockResponse({ user: SCOPED_USER, multiUserMode: true });
    await handler(
      { query: { type: "json", chatType: "embed" }, header: () => null },
      res
    );

    expect(res.statusCode).toBe(200);
    const exported = JSON.parse(res.body);
    expect(exported).toHaveLength(1);
    expect(exported[0].prompt).toBe("WS1 prompt");
    expect(Workspace.whereWithUser).toHaveBeenCalledWith(SCOPED_USER);
    expect(EmbedChats.whereWithEmbedAndWorkspace).toHaveBeenCalledWith(
      { embed_config: { workspace_id: { in: [1] } } },
      null,
      { id: "asc" },
      null
    );
    expect(EventLogs.logEvent).toHaveBeenCalledWith(
      "exported_chats",
      { type: "json", chatType: "embed" },
      SCOPED_USER.id
    );
  });

  test.each(["jsonl", "jsonAlpaca"])(
    "scopes EmbedConfig.getWithWorkspace during %s embed export",
    async (type) => {
      const res = mockResponse({ user: SCOPED_USER, multiUserMode: true });
      await handler(
        { query: { type, chatType: "embed" }, header: () => null },
        res
      );

      expect(res.statusCode).toBe(200);
      expect(EmbedConfig.getWithWorkspace).toHaveBeenCalledWith({
        id: 10,
        workspace_id: { in: [1] },
      });
    }
  );

  test("returns empty export without querying EmbedChats when caller has no workspaces", async () => {
    const res = mockResponse({ user: NO_WORKSPACE_USER, multiUserMode: true });
    await handler(
      { query: { type: "json", chatType: "embed" }, header: () => null },
      res
    );

    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body)).toEqual([]);
    expect(EmbedChats.whereWithEmbedAndWorkspace).not.toHaveBeenCalled();
  });

  test("rejects null caller in multi-user mode with 401", async () => {
    const res = mockResponse({ user: null, multiUserMode: true });
    await handler(
      { query: { type: "json", chatType: "embed" }, header: () => null },
      res
    );

    expect(res.statusCode).toBe(401);
    expect(Workspace.whereWithUser).not.toHaveBeenCalled();
    expect(EmbedChats.whereWithEmbedAndWorkspace).not.toHaveBeenCalled();
  });

  test.each([
    ["workspace chatType", { type: "json", chatType: "workspace" }],
    ["omitted chatType", { type: "json" }],
    ["array chatType", { type: "json", chatType: ["embed"] }],
  ])(
    "rejects embeds.manage-only caller requesting %s with 401",
    async (_label, query) => {
      const res = mockResponse({ user: SCOPED_USER, multiUserMode: true });
      await handler({ query, header: () => null }, res);

      expect(res.statusCode).toBe(401);
      expect(Workspace.whereWithUser).not.toHaveBeenCalled();
      expect(EmbedChats.whereWithEmbedAndWorkspace).not.toHaveBeenCalled();
      expect(WorkspaceChats.whereWithData).not.toHaveBeenCalled();
    }
  );

  test("rejects chats.viewAll-only caller requesting embed export with 401", async () => {
    const res = mockResponse({
      user: CHATS_VIEW_ALL_USER,
      multiUserMode: true,
    });
    await handler(
      { query: { type: "json", chatType: "embed" }, header: () => null },
      res
    );

    expect(res.statusCode).toBe(401);
    expect(EmbedChats.whereWithEmbedAndWorkspace).not.toHaveBeenCalled();
  });

  test("keeps workspace chat export unscoped for chats.viewAll caller", async () => {
    const res = mockResponse({
      user: CHATS_VIEW_ALL_USER,
      multiUserMode: true,
    });
    await handler(
      { query: { type: "json", chatType: "workspace" }, header: () => null },
      res
    );

    expect(res.statusCode).toBe(200);
    expect(Workspace.whereWithUser).not.toHaveBeenCalled();
    expect(WorkspaceChats.whereWithData).toHaveBeenCalledWith({}, null, null, {
      id: "asc",
    });
  });
});
