/* eslint-env jest */
const express = require("express");
const bodyParser = require("body-parser");

jest.mock("../../../models/systemSettings", () => ({
  SystemSettings: { isMultiUserMode: jest.fn().mockResolvedValue(true) },
}));
jest.mock("../../../models/apiKeys", () => ({
  ApiKey: {
    ...jest.requireActual("../../../models/apiKeys").ApiKey,
    getBySecret: jest.fn(async (secret) =>
      secret === "valid-key" ? { id: 1, secret } : null
    ),
  },
}));
jest.mock("../../../models/workspace", () => ({
  Workspace: {
    get: jest.fn(async () => ({ id: 3, slug: "team" })),
    updateUsers: jest.fn(async () => ({ success: true, error: null })),
    workspaceUsers: jest.fn(async () => [
      { userId: 1, username: "main-admin", role: "admin" },
    ]),
  },
}));
jest.mock("../../../models/user", () => ({
  User: { where: jest.fn(async () => []) },
}));
jest.mock("../../../models/workspaceUsers", () => ({
  WorkspaceUser: { createManyUsers: jest.fn() },
}));

const { Workspace } = require("../../../models/workspace");
const { User } = require("../../../models/user");
const { apiAdminEndpoints } = require("../../../endpoints/api/admin");

const AUTH = { Authorization: "Bearer valid-key" };

describe("Developer API workspace member endpoints", () => {
  let apiServer;
  let baseUrl;

  async function post(route, body) {
    const res = await fetch(`${baseUrl}${route}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...AUTH },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {}
    return { status: res.status, json };
  }

  beforeEach(async () => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
    const app = express();
    app.use(bodyParser.text());
    app.use(bodyParser.json());
    const router = express.Router();
    apiAdminEndpoints(router);
    app.use("/api", router);
    apiServer = await new Promise((resolve) => {
      const s = app.listen(0, () => resolve(s));
    });
    baseUrl = `http://127.0.0.1:${apiServer.address().port}/api`;
  });

  afterEach(async () => {
    await new Promise((resolve) => apiServer.close(resolve));
    jest.restoreAllMocks();
  });

  describe("POST /v1/admin/workspaces/:workspaceId/update-users", () => {
    it("replaces the members with the given user ids", async () => {
      const { status, json } = await post(
        "/v1/admin/workspaces/3/update-users",
        {
          userIds: [1, 2],
        }
      );
      expect(status).toBe(200);
      expect(json).toEqual({ success: true, error: null });
      expect(Workspace.updateUsers).toHaveBeenCalledWith(3, [1, 2]);
    });

    it("answers 400 and keeps the members when userIds is missing", async () => {
      const { status, json } = await post(
        "/v1/admin/workspaces/3/update-users",
        {}
      );
      expect(status).toBe(400);
      expect(json.success).toBe(false);
      expect(json.error).toMatch(/userIds/);
      expect(Workspace.updateUsers).not.toHaveBeenCalled();
    });

    it("answers 400 when userIds is not an array", async () => {
      const { status } = await post("/v1/admin/workspaces/3/update-users", {
        userIds: "1,2",
      });
      expect(status).toBe(400);
      expect(Workspace.updateUsers).not.toHaveBeenCalled();
    });
  });

  describe("POST /v1/admin/workspaces/:workspaceSlug/manage-users", () => {
    it("answers 400 when userIds is missing", async () => {
      const { status, json } = await post(
        "/v1/admin/workspaces/team/manage-users",
        { reset: true }
      );
      expect(status).toBe(400);
      expect(json.success).toBe(false);
      expect(json.error).toMatch(/userIds/);
      expect(User.where).not.toHaveBeenCalled();
      expect(Workspace.updateUsers).not.toHaveBeenCalled();
    });

    it("answers 400 when userIds is not an array", async () => {
      const { status } = await post("/v1/admin/workspaces/team/manage-users", {
        userIds: 2,
      });
      expect(status).toBe(400);
      expect(User.where).not.toHaveBeenCalled();
    });
  });
});
