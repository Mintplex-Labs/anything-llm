/* eslint-env jest */
const fs = require("fs");
const os = require("os");
const path = require("path");

const STORAGE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "embed-mgmt-"));
process.env.STORAGE_DIR = STORAGE_DIR;

jest.mock("../../models/embedConfig", () => ({
  EmbedConfig: {
    get: jest.fn(),
    new: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    whereWithWorkspace: jest.fn(),
  },
}));
jest.mock("../../models/embedChats", () => ({
  EmbedChats: {
    whereWithEmbedAndWorkspace: jest.fn(),
    count: jest.fn(),
    delete: jest.fn(),
  },
}));
jest.mock("../../models/eventLogs", () => ({
  EventLogs: {
    logEvent: jest.fn().mockResolvedValue(true),
  },
}));
jest.mock("../../models/workspace", () => ({
  Workspace: {
    userCanReach: jest.fn(),
    whereWithUser: jest.fn(),
  },
}));
jest.mock("../../utils/middleware/validatedRequest", () => ({
  validatedRequest: (_req, _res, next) => next(),
}));

const { EmbedConfig } = require("../../models/embedConfig");
const { EmbedChats } = require("../../models/embedChats");
const { EventLogs } = require("../../models/eventLogs");
const { Workspace } = require("../../models/workspace");
const { PERMISSIONS } = require("../../utils/permissions");
const { embedManagementEndpoints } = require("../../endpoints/embedManagement");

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

function createApp() {
  const routes = {};
  const record = (method) => (path, _middleware, handler) => {
    routes[`${method} ${path}`] = handler;
  };
  embedManagementEndpoints({
    get: record("GET"),
    post: record("POST"),
    delete: record("DELETE"),
  });
  return routes;
}

function mockResponse({
  user = null,
  multiUserMode = true,
  embedConfig = null,
} = {}) {
  const response = {
    locals: { user, multiUserMode, ...(embedConfig ? { embedConfig } : {}) },
    statusCode: 200,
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
    json: jest.fn((body) => {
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

function mockRequest({ params = {}, body = {} } = {}) {
  return {
    params,
    body,
    header: () => null,
  };
}

describe("embedManagementEndpoints workspace scoping", () => {
  const routes = createApp();

  afterAll(() => {
    fs.rmSync(STORAGE_DIR, { recursive: true, force: true });
  });

  beforeEach(() => {
    jest.clearAllMocks();
    Workspace.whereWithUser.mockImplementation(async (user) => {
      if (user?.id === SCOPED_USER.id) return [{ id: 1 }, { id: 3 }];
      if (user?.id === NO_WORKSPACE_USER.id) return [];
      return [{ id: 1 }, { id: 2 }, { id: 3 }];
    });
    Workspace.userCanReach.mockImplementation(async (user, workspaceId) => {
      if (user?.id === SCOPED_USER.id) return [1, 3].includes(workspaceId);
      return false;
    });
    EmbedConfig.whereWithWorkspace.mockResolvedValue([{ id: 10 }]);
    EmbedConfig.new.mockResolvedValue({ embed: { id: 11 }, message: null });
    EmbedConfig.update.mockResolvedValue({ success: true, error: null });
    EmbedConfig.delete.mockResolvedValue(true);
    EmbedChats.whereWithEmbedAndWorkspace.mockResolvedValue([{ id: 20 }]);
    EmbedChats.count.mockResolvedValue(25);
    EmbedChats.delete.mockResolvedValue(true);
  });

  describe("GET /embeds", () => {
    test.each([
      ["single-user mode", { user: null, multiUserMode: false }],
      ["admin", { user: ADMIN, multiUserMode: true }],
      [
        "workspaces.viewAll custom role",
        { user: VIEW_ALL_USER, multiUserMode: true },
      ],
    ])("leaves query unscoped for %s", async (_label, ctx) => {
      const res = mockResponse(ctx);
      await routes["GET /embeds"](mockRequest(), res);

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({ embeds: [{ id: 10 }] });
      expect(Workspace.whereWithUser).not.toHaveBeenCalled();
      expect(EmbedConfig.whereWithWorkspace).toHaveBeenCalledWith({}, null, {
        createdAt: "desc",
      });
    });

    test("scopes query to reachable workspaces for scoped caller", async () => {
      const res = mockResponse({ user: SCOPED_USER, multiUserMode: true });
      await routes["GET /embeds"](mockRequest(), res);

      expect(res.statusCode).toBe(200);
      expect(Workspace.whereWithUser).toHaveBeenCalledWith(SCOPED_USER);
      expect(EmbedConfig.whereWithWorkspace).toHaveBeenCalledWith(
        { workspace_id: { in: [1, 3] } },
        null,
        { createdAt: "desc" }
      );
    });

    test("returns empty list without querying embeds when caller has no workspaces", async () => {
      const res = mockResponse({
        user: NO_WORKSPACE_USER,
        multiUserMode: true,
      });
      await routes["GET /embeds"](mockRequest(), res);

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({ embeds: [] });
      expect(EmbedConfig.whereWithWorkspace).not.toHaveBeenCalled();
    });

    test("returns empty list without querying workspaces when multi-user caller is null", async () => {
      const res = mockResponse({ user: null, multiUserMode: true });
      await routes["GET /embeds"](mockRequest(), res);

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({ embeds: [] });
      expect(Workspace.whereWithUser).not.toHaveBeenCalled();
      expect(EmbedConfig.whereWithWorkspace).not.toHaveBeenCalled();
    });
  });

  describe("POST /embeds/new", () => {
    test.each([
      ["single-user mode", { user: null, multiUserMode: false }],
      ["admin", { user: ADMIN, multiUserMode: true }],
      [
        "workspaces.viewAll custom role",
        { user: VIEW_ALL_USER, multiUserMode: true },
      ],
    ])(
      "allows %s without calling Workspace.userCanReach",
      async (_label, ctx) => {
        const res = mockResponse(ctx);
        await routes["POST /embeds/new"](
          mockRequest({ body: { workspace_id: 2 } }),
          res
        );

        expect(res.statusCode).toBe(200);
        expect(Workspace.userCanReach).not.toHaveBeenCalled();
        expect(EmbedConfig.new).toHaveBeenCalledWith(
          { workspace_id: 2 },
          ctx.user?.id
        );
        expect(EventLogs.logEvent).toHaveBeenCalledWith(
          "embed_created",
          { embedId: 11 },
          ctx.user?.id
        );
      }
    );

    test.each([1, "1"])(
      "allows scoped caller for reachable workspace_id=%j",
      async (workspaceId) => {
        const res = mockResponse({ user: SCOPED_USER, multiUserMode: true });
        await routes["POST /embeds/new"](
          mockRequest({ body: { workspace_id: workspaceId } }),
          res
        );

        expect(res.statusCode).toBe(200);
        expect(Workspace.userCanReach).toHaveBeenCalledWith(SCOPED_USER, 1);
        expect(EmbedConfig.new).toHaveBeenCalledTimes(1);
      }
    );

    test.each([
      ["unreachable id", { workspace_id: 2 }],
      ["missing workspace_id", {}],
      ["undefined", { workspace_id: undefined }],
      ["null", { workspace_id: null }],
      ["empty string", { workspace_id: "" }],
      ["whitespace string", { workspace_id: "   " }],
      ["non-numeric string", { workspace_id: "abc" }],
      ["NaN string", { workspace_id: "NaN" }],
      ["Infinity string", { workspace_id: "Infinity" }],
      ["zero", { workspace_id: 0 }],
      ["negative", { workspace_id: -1 }],
      ["fractional", { workspace_id: 1.5 }],
      ["above INT32 max", { workspace_id: "1e30" }],
      ["boolean true", { workspace_id: true }],
      ["boolean false", { workspace_id: false }],
      ["object", { workspace_id: {} }],
      ["array", { workspace_id: [1] }],
    ])("rejects %s with 401 for scoped caller", async (_label, body) => {
      const res = mockResponse({ user: SCOPED_USER, multiUserMode: true });
      await routes["POST /embeds/new"](mockRequest({ body }), res);

      expect(res.statusCode).toBe(401);
      expect(EmbedConfig.new).not.toHaveBeenCalled();
      expect(EventLogs.logEvent).not.toHaveBeenCalled();
    });

    test("rejects null caller in multi-user mode with 401", async () => {
      const res = mockResponse({ user: null, multiUserMode: true });
      await routes["POST /embeds/new"](
        mockRequest({ body: { workspace_id: 1 } }),
        res
      );

      expect(res.statusCode).toBe(401);
      expect(EmbedConfig.new).not.toHaveBeenCalled();
    });
  });

  describe("POST /embed/update/:embedId", () => {
    test.each([
      ["single-user mode", { user: null, multiUserMode: false }],
      ["admin", { user: ADMIN, multiUserMode: true }],
      [
        "workspaces.viewAll custom role",
        { user: VIEW_ALL_USER, multiUserMode: true },
      ],
    ])(
      "allows %s without calling Workspace.userCanReach",
      async (_label, ctx) => {
        const res = mockResponse({
          ...ctx,
          embedConfig: { id: 10, workspace_id: 2 },
        });
        await routes["POST /embed/update/:embedId"](
          mockRequest({
            params: { embedId: "10" },
            body: { workspace_id: 99 },
          }),
          res
        );

        expect(res.statusCode).toBe(200);
        expect(Workspace.userCanReach).not.toHaveBeenCalled();
        expect(EmbedConfig.update).toHaveBeenCalledWith("10", {
          workspace_id: 99,
        });
      }
    );

    test("allows updating non-workspace fields on reachable embed", async () => {
      const res = mockResponse({
        user: SCOPED_USER,
        multiUserMode: true,
        embedConfig: { id: 10, workspace_id: 1 },
      });
      await routes["POST /embed/update/:embedId"](
        mockRequest({ params: { embedId: "10" }, body: { enabled: false } }),
        res
      );

      expect(res.statusCode).toBe(200);
      expect(Workspace.userCanReach).toHaveBeenCalledTimes(1);
      expect(Workspace.userCanReach).toHaveBeenCalledWith(SCOPED_USER, 1);
      expect(EmbedConfig.update).toHaveBeenCalledWith("10", { enabled: false });
    });

    test("checks reachability only once when workspace_id equals existing workspace_id", async () => {
      const res = mockResponse({
        user: SCOPED_USER,
        multiUserMode: true,
        embedConfig: { id: 10, workspace_id: 1 },
      });
      await routes["POST /embed/update/:embedId"](
        mockRequest({
          params: { embedId: "10" },
          body: { workspace_id: 1, enabled: true },
        }),
        res
      );

      expect(res.statusCode).toBe(200);
      expect(Workspace.userCanReach).toHaveBeenCalledTimes(1);
      expect(Workspace.userCanReach).toHaveBeenCalledWith(SCOPED_USER, 1);
      expect(EmbedConfig.update).toHaveBeenCalledTimes(1);
    });

    test("checks reachability only once for same-workspace string workspace_id", async () => {
      const sameStrRes = mockResponse({
        user: SCOPED_USER,
        multiUserMode: true,
        embedConfig: { id: 10, workspace_id: 1 },
      });
      await routes["POST /embed/update/:embedId"](
        mockRequest({ params: { embedId: "10" }, body: { workspace_id: "1" } }),
        sameStrRes
      );
      expect(sameStrRes.statusCode).toBe(200);
      expect(Workspace.userCanReach).toHaveBeenCalledTimes(1);
      expect(Workspace.userCanReach).toHaveBeenCalledWith(SCOPED_USER, 1);
      expect(EmbedConfig.update).toHaveBeenCalledWith("10", {
        workspace_id: "1",
      });
    });

    test("allows moving reachable embed to another reachable workspace after checking both", async () => {
      const moveRes = mockResponse({
        user: SCOPED_USER,
        multiUserMode: true,
        embedConfig: { id: 10, workspace_id: 1 },
      });
      await routes["POST /embed/update/:embedId"](
        mockRequest({ params: { embedId: "10" }, body: { workspace_id: 3 } }),
        moveRes
      );
      expect(moveRes.statusCode).toBe(200);
      expect(Workspace.userCanReach).toHaveBeenCalledTimes(2);
      expect(Workspace.userCanReach).toHaveBeenNthCalledWith(1, SCOPED_USER, 1);
      expect(Workspace.userCanReach).toHaveBeenNthCalledWith(2, SCOPED_USER, 3);
      expect(EmbedConfig.update).toHaveBeenCalledWith("10", {
        workspace_id: 3,
      });
    });

    test("allows null update body on reachable embed without crashing", async () => {
      const res = mockResponse({
        user: SCOPED_USER,
        multiUserMode: true,
        embedConfig: { id: 10, workspace_id: 1 },
      });
      await routes["POST /embed/update/:embedId"](
        mockRequest({ params: { embedId: "10" }, body: null }),
        res
      );

      expect(res.statusCode).toBe(200);
      expect(Workspace.userCanReach).toHaveBeenCalledTimes(1);
      expect(Workspace.userCanReach).toHaveBeenCalledWith(SCOPED_USER, 1);
    });

    test.each([2, "2", null, "bad", true, 0, -1])(
      "rejects moving reachable embed to invalid/unreachable workspace_id=%j",
      async (targetWorkspaceId) => {
        const res = mockResponse({
          user: SCOPED_USER,
          multiUserMode: true,
          embedConfig: { id: 10, workspace_id: 1 },
        });
        await routes["POST /embed/update/:embedId"](
          mockRequest({
            params: { embedId: "10" },
            body: { workspace_id: targetWorkspaceId },
          }),
          res
        );

        expect(res.statusCode).toBe(401);
        expect(EmbedConfig.update).not.toHaveBeenCalled();
        expect(EventLogs.logEvent).not.toHaveBeenCalled();
      }
    );

    test.each([
      ["moving to reachable workspace", { workspace_id: 1 }],
      ["non-workspace field update", { enabled: false }],
    ])("rejects %s on an unreachable embed", async (_label, body) => {
      const res = mockResponse({
        user: SCOPED_USER,
        multiUserMode: true,
        embedConfig: { id: 10, workspace_id: 2 },
      });
      await routes["POST /embed/update/:embedId"](
        mockRequest({ params: { embedId: "10" }, body }),
        res
      );

      expect(res.statusCode).toBe(401);
      expect(EmbedConfig.update).not.toHaveBeenCalled();
      expect(EventLogs.logEvent).not.toHaveBeenCalled();
    });

    test("rejects null caller in multi-user mode with 401", async () => {
      const res = mockResponse({
        user: null,
        multiUserMode: true,
        embedConfig: { id: 10, workspace_id: 1 },
      });
      await routes["POST /embed/update/:embedId"](
        mockRequest({ params: { embedId: "10" }, body: { enabled: false } }),
        res
      );

      expect(res.statusCode).toBe(401);
      expect(EmbedConfig.update).not.toHaveBeenCalled();
    });
  });

  describe("DELETE /embed/:embedId", () => {
    test.each([
      ["single-user mode", { user: null, multiUserMode: false }],
      ["admin", { user: ADMIN, multiUserMode: true }],
      [
        "workspaces.viewAll custom role",
        { user: VIEW_ALL_USER, multiUserMode: true },
      ],
    ])(
      "allows %s without calling Workspace.userCanReach",
      async (_label, ctx) => {
        const res = mockResponse({
          ...ctx,
          embedConfig: { id: 10, workspace_id: 2 },
        });
        await routes["DELETE /embed/:embedId"](
          mockRequest({ params: { embedId: "10" } }),
          res
        );

        expect(res.statusCode).toBe(200);
        expect(Workspace.userCanReach).not.toHaveBeenCalled();
        expect(EmbedConfig.delete).toHaveBeenCalledWith({ id: 10 });
        expect(EventLogs.logEvent).toHaveBeenCalledWith(
          "embed_deleted",
          { embedId: "10" },
          ctx.user?.id
        );
      }
    );

    test("allows scoped caller on reachable embed and rejects unreachable embed", async () => {
      const okRes = mockResponse({
        user: SCOPED_USER,
        multiUserMode: true,
        embedConfig: { id: 10, workspace_id: 1 },
      });
      await routes["DELETE /embed/:embedId"](
        mockRequest({ params: { embedId: "10" } }),
        okRes
      );
      expect(okRes.statusCode).toBe(200);
      expect(EmbedConfig.delete).toHaveBeenCalledWith({ id: 10 });

      jest.clearAllMocks();
      const deniedRes = mockResponse({
        user: SCOPED_USER,
        multiUserMode: true,
        embedConfig: { id: 11, workspace_id: 2 },
      });
      await routes["DELETE /embed/:embedId"](
        mockRequest({ params: { embedId: "11" } }),
        deniedRes
      );
      expect(deniedRes.statusCode).toBe(401);
      expect(EmbedConfig.delete).not.toHaveBeenCalled();
      expect(EventLogs.logEvent).not.toHaveBeenCalled();
    });

    test("rejects null caller in multi-user mode with 401", async () => {
      const res = mockResponse({
        user: null,
        multiUserMode: true,
        embedConfig: { id: 10, workspace_id: 1 },
      });
      await routes["DELETE /embed/:embedId"](
        mockRequest({ params: { embedId: "10" } }),
        res
      );

      expect(res.statusCode).toBe(401);
      expect(EmbedConfig.delete).not.toHaveBeenCalled();
    });
  });

  describe("POST /embed/chats", () => {
    test.each([
      ["single-user mode", { user: null, multiUserMode: false }],
      ["admin", { user: ADMIN, multiUserMode: true }],
      [
        "workspaces.viewAll custom role",
        { user: VIEW_ALL_USER, multiUserMode: true },
      ],
    ])("leaves query and count unscoped for %s", async (_label, ctx) => {
      const res = mockResponse(ctx);
      await routes["POST /embed/chats"](
        mockRequest({ body: { offset: 0, limit: 20 } }),
        res
      );

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({
        chats: [{ id: 20 }],
        hasPages: true,
        totalChats: 25,
      });
      expect(Workspace.whereWithUser).not.toHaveBeenCalled();
      expect(EmbedChats.whereWithEmbedAndWorkspace).toHaveBeenCalledWith(
        {},
        20,
        { id: "desc" },
        0
      );
      expect(EmbedChats.count).toHaveBeenCalledWith({});
    });

    test("scopes both query and count for scoped caller", async () => {
      EmbedChats.count.mockResolvedValueOnce(12);
      const res = mockResponse({ user: SCOPED_USER, multiUserMode: true });
      await routes["POST /embed/chats"](
        mockRequest({ body: { offset: 0, limit: 20 } }),
        res
      );

      const expectedClause = { embed_config: { workspace_id: { in: [1, 3] } } };
      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({
        chats: [{ id: 20 }],
        hasPages: false,
        totalChats: 12,
      });
      expect(EmbedChats.whereWithEmbedAndWorkspace).toHaveBeenCalledWith(
        expectedClause,
        20,
        { id: "desc" },
        0
      );
      expect(EmbedChats.count).toHaveBeenCalledWith(expectedClause);
    });

    test("returns empty pagination without DB queries when caller has no workspaces", async () => {
      const res = mockResponse({
        user: NO_WORKSPACE_USER,
        multiUserMode: true,
      });
      await routes["POST /embed/chats"](
        mockRequest({ body: { offset: 0, limit: 20 } }),
        res
      );

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({ chats: [], hasPages: false, totalChats: 0 });
      expect(EmbedChats.whereWithEmbedAndWorkspace).not.toHaveBeenCalled();
      expect(EmbedChats.count).not.toHaveBeenCalled();
    });

    test("returns empty pagination without querying workspaces when multi-user caller is null", async () => {
      const res = mockResponse({ user: null, multiUserMode: true });
      await routes["POST /embed/chats"](
        mockRequest({ body: { offset: 0, limit: 20 } }),
        res
      );

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({ chats: [], hasPages: false, totalChats: 0 });
      expect(Workspace.whereWithUser).not.toHaveBeenCalled();
      expect(EmbedChats.whereWithEmbedAndWorkspace).not.toHaveBeenCalled();
      expect(EmbedChats.count).not.toHaveBeenCalled();
    });
  });

  describe("DELETE /embed/chats/:chatId", () => {
    test.each([
      ["single-user mode", { user: null, multiUserMode: false }],
      ["admin", { user: ADMIN, multiUserMode: true }],
      [
        "workspaces.viewAll custom role",
        { user: VIEW_ALL_USER, multiUserMode: true },
      ],
    ])("deletes without workspace filter for %s", async (_label, ctx) => {
      const res = mockResponse(ctx);
      await routes["DELETE /embed/chats/:chatId"](
        mockRequest({ params: { chatId: "99" } }),
        res
      );

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({ success: true, error: null });
      expect(Workspace.whereWithUser).not.toHaveBeenCalled();
      expect(EmbedChats.delete).toHaveBeenCalledWith({ id: 99 });
    });

    test("scopes delete clause to reachable workspaces and leaves out-of-scope chat intact", async () => {
      const chats = [
        { id: 99, workspace_id: 2 },
        { id: 100, workspace_id: 1 },
      ];
      EmbedChats.delete.mockImplementation(async (clause) => {
        const allowed = clause?.embed_config?.workspace_id?.in;
        for (let i = chats.length - 1; i >= 0; i--) {
          if (
            chats[i].id === clause.id &&
            (!allowed || allowed.includes(chats[i].workspace_id))
          ) {
            chats.splice(i, 1);
          }
        }
        return true;
      });

      const outOfScopeRes = mockResponse({
        user: SCOPED_USER,
        multiUserMode: true,
      });
      await routes["DELETE /embed/chats/:chatId"](
        mockRequest({ params: { chatId: "99" } }),
        outOfScopeRes
      );

      expect(outOfScopeRes.statusCode).toBe(200);
      expect(outOfScopeRes.body).toEqual({ success: true, error: null });
      expect(EmbedChats.delete).toHaveBeenCalledWith({
        id: 99,
        embed_config: { workspace_id: { in: [1, 3] } },
      });
      expect(chats).toEqual([
        { id: 99, workspace_id: 2 },
        { id: 100, workspace_id: 1 },
      ]);

      const inScopeRes = mockResponse({
        user: SCOPED_USER,
        multiUserMode: true,
      });
      await routes["DELETE /embed/chats/:chatId"](
        mockRequest({ params: { chatId: "100" } }),
        inScopeRes
      );
      expect(inScopeRes.statusCode).toBe(200);
      expect(chats).toEqual([{ id: 99, workspace_id: 2 }]);
    });

    test("returns success without calling delete when caller has no workspaces", async () => {
      const res = mockResponse({
        user: NO_WORKSPACE_USER,
        multiUserMode: true,
      });
      await routes["DELETE /embed/chats/:chatId"](
        mockRequest({ params: { chatId: "99" } }),
        res
      );

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({ success: true, error: null });
      expect(EmbedChats.delete).not.toHaveBeenCalled();
    });

    test("returns success without calling delete or querying workspaces when multi-user caller is null", async () => {
      const res = mockResponse({ user: null, multiUserMode: true });
      await routes["DELETE /embed/chats/:chatId"](
        mockRequest({ params: { chatId: "99" } }),
        res
      );

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({ success: true, error: null });
      expect(Workspace.whereWithUser).not.toHaveBeenCalled();
      expect(EmbedChats.delete).not.toHaveBeenCalled();
    });
  });
});
