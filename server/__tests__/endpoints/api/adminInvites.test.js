/* eslint-env jest */
const http = require("http");
const express = require("express");

const mockKeys = {};
const mockMultiUser = jest.fn().mockResolvedValue(true);

let mockInvites = [];
const mockWhereWithUsers = jest.fn(async () => mockInvites);
const mockGetInvite = jest.fn(async (clause = {}) => {
  if (clause.id === undefined) return null;
  return mockInvites.find((invite) => invite.id === clause.id) ?? null;
});
const mockDeactivateInvite = jest.fn(async (id) => {
  const found = mockInvites.find((invite) => invite.id === Number(id));
  if (!found) return { success: false, error: "Invite not found" };
  return { success: true, error: null };
});

jest.mock("../../../models/systemSettings", () => ({
  SystemSettings: { isMultiUserMode: mockMultiUser },
}));
jest.mock("../../../models/apiKeys", () => ({
  ApiKey: {
    ...jest.requireActual("../../../models/apiKeys").ApiKey,
    getBySecret: jest.fn(async (secret) => mockKeys[secret] ?? null),
  },
}));
jest.mock("../../../models/invite", () => ({
  Invite: {
    whereWithUsers: mockWhereWithUsers,
    get: mockGetInvite,
    deactivate: mockDeactivateInvite,
  },
}));
// "ops" holds an admin-tier permission; "reader" does not.
jest.mock("../../../models/role", () => {
  const { BUILT_IN_ROLE_PERMISSIONS } = jest.requireActual(
    "../../../utils/permissions"
  );
  const custom = { ops: ["apiKeys.manage"], reader: ["documents.attach"] };
  return {
    Role: {
      permissionsOf: jest.fn(
        async (name) => BUILT_IN_ROLE_PERMISSIONS[name] ?? custom[name] ?? null
      ),
    },
  };
});

const { Role } = require("../../../models/role");
const { apiAdminEndpoints } = require("../../../endpoints/api/admin");
const { canKeyIssueInvite } = require("../../../utils/middleware/apiKeyScopes");

const fullKey = { id: 1, scope: null, scopeConfig: null };
const scopedKey = (scopes, workspaceIds = null) => ({
  id: 3,
  scope: JSON.stringify(scopes),
  scopeConfig: workspaceIds ? JSON.stringify({ workspaceIds }) : null,
});

const makeInvite = (id, code, role, workspaceIds) => ({
  id,
  status: "pending",
  code,
  role,
  workspaceIds,
  claimedBy: null,
});

function makeInvites() {
  return [
    makeInvite(10, "code-ws1-default", null, "[1]"),
    makeInvite(11, "code-ws1-reader", "reader", "[1]"),
    makeInvite(12, "code-no-ws", null, "[]"),
    makeInvite(13, "code-legacy-null-ws", null, null),
    makeInvite(14, "code-ws2-default", null, "[2]"),
    makeInvite(15, "code-ws1-and-ws2", null, "[1,2]"),
    makeInvite(16, "code-admin-role", "admin", "[1]"),
    makeInvite(17, "code-ops-role", "ops", "[1]"),
    makeInvite(18, "code-ops-role-2", "ops", "[1]"),
    makeInvite(19, "code-deleted-role", "deleted-role", "[1]"),
    makeInvite(20, "code-malformed-ws", null, "not-valid-json"),
  ];
}

describe("canKeyIssueInvite", () => {
  const usersKey = scopedKey(["users"]);
  const limitedUsersKey = scopedKey(["users"], [1]);

  it("allows full-access keys and denies missing inputs or non-users scopes", async () => {
    const invite = { role: "admin", workspaceIds: "[2]" };
    expect(await canKeyIssueInvite(fullKey, invite)).toBe(true);
    expect(await canKeyIssueInvite(null, invite)).toBe(false);
    expect(await canKeyIssueInvite(usersKey, null)).toBe(false);
    expect(
      await canKeyIssueInvite(scopedKey(["chat"]), {
        role: null,
        workspaceIds: "[1]",
      })
    ).toBe(false);
  });

  it("denies admin, admin-tier, and deleted roles for scoped keys", async () => {
    for (const role of ["admin", "ops", "deleted-role"]) {
      expect(
        await canKeyIssueInvite(usersKey, { role, workspaceIds: "[1]" })
      ).toBe(false);
    }
    for (const role of [null, "default", "manager", "reader"]) {
      expect(
        await canKeyIssueInvite(usersKey, { role, workspaceIds: "[1,2]" })
      ).toBe(true);
    }
  });

  it("checks workspace limits and fails closed on malformed workspaceIds", async () => {
    for (const allowed of [null, "", "[]", "[1]", '["1"]', [1]]) {
      expect(
        await canKeyIssueInvite(limitedUsersKey, {
          role: "reader",
          workspaceIds: allowed,
        })
      ).toBe(true);
    }
    for (const denied of ["[2]", "[1,2]", "not-json", "{}", "[0]", "[-1]"]) {
      expect(
        await canKeyIssueInvite(limitedUsersKey, {
          role: null,
          workspaceIds: denied,
        })
      ).toBe(false);
    }
  });
});

describe("Developer API /v1/admin/invites scoping", () => {
  let server;
  let baseUrl;

  const call = async (apiKey, method, path) => {
    mockKeys.key = apiKey;
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        Authorization: "Bearer key",
        "Content-Type": "application/json",
      },
    });
    return {
      status: response.status,
      body: await response.json().catch(() => null),
    };
  };

  beforeAll(async () => {
    const app = express();
    app.use(express.json());
    apiAdminEndpoints(app);
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    mockMultiUser.mockResolvedValue(true);
    mockInvites = makeInvites();
    mockWhereWithUsers.mockClear();
    mockGetInvite.mockClear();
    mockDeactivateInvite.mockClear();
    Role.permissionsOf.mockClear();
  });

  afterEach(() => jest.restoreAllMocks());

  describe("GET /v1/admin/invites", () => {
    it("returns 401 outside multi-user mode and 403 without the users scope", async () => {
      mockMultiUser.mockResolvedValue(false);
      expect((await call(fullKey, "GET", "/v1/admin/invites")).status).toBe(
        401
      );

      mockMultiUser.mockResolvedValue(true);
      expect(
        (await call(scopedKey(["chat"]), "GET", "/v1/admin/invites")).status
      ).toBe(403);
    });

    it("returns all invite codes unmasked for a full-access key", async () => {
      const { status, body } = await call(fullKey, "GET", "/v1/admin/invites");
      expect(status).toBe(200);
      expect(body.invites.map((i) => [i.id, i.code])).toEqual(
        mockInvites.map((i) => [i.id, i.code])
      );
    });

    it("masks admin-tier, unknown-role, and malformed invites for an unrestricted users key without mutating sources", async () => {
      const { status, body } = await call(
        scopedKey(["users"]),
        "GET",
        "/v1/admin/invites"
      );
      expect(status).toBe(200);
      expect(body.invites.map((i) => [i.id, i.code])).toEqual([
        [10, "code-ws1-default"],
        [11, "code-ws1-reader"],
        [12, "code-no-ws"],
        [13, "code-legacy-null-ws"],
        [14, "code-ws2-default"],
        [15, "code-ws1-and-ws2"],
        [16, null],
        [17, null],
        [18, null],
        [19, null],
        [20, null],
      ]);
      expect(mockInvites.find((i) => i.id === 16).code).toBe("code-admin-role");
      // Repeated "ops" invites share one Role.permissionsOf lookup per request.
      const opsCalls = Role.permissionsOf.mock.calls.filter(
        ([name]) => name === "ops"
      );
      expect(opsCalls).toHaveLength(1);
    });

    it("masks out-of-workspace invites for a workspace-limited users key", async () => {
      const { status, body } = await call(
        scopedKey(["users"], [1]),
        "GET",
        "/v1/admin/invites"
      );
      expect(status).toBe(200);
      expect(body.invites.map((i) => [i.id, i.code])).toEqual([
        [10, "code-ws1-default"],
        [11, "code-ws1-reader"],
        [12, "code-no-ws"],
        [13, "code-legacy-null-ws"],
        [14, null],
        [15, null],
        [16, null],
        [17, null],
        [18, null],
        [19, null],
        [20, null],
      ]);
    });
  });

  describe("DELETE /v1/admin/invite/:id", () => {
    it("enforces multi-user mode, users scope, and positive integer id validation", async () => {
      mockMultiUser.mockResolvedValue(false);
      expect(
        (await call(fullKey, "DELETE", "/v1/admin/invite/10")).status
      ).toBe(401);

      mockMultiUser.mockResolvedValue(true);
      expect(
        (await call(scopedKey(["chat"]), "DELETE", "/v1/admin/invite/10"))
          .status
      ).toBe(403);

      for (const badId of ["abc", "0", "-1", "1.5"]) {
        const { status, body } = await call(
          scopedKey(["users"], [1]),
          "DELETE",
          `/v1/admin/invite/${badId}`
        );
        expect(status).toBe(400);
        expect(body).toEqual({ success: false, error: "Invalid invite id" });
      }
      expect(mockGetInvite).not.toHaveBeenCalled();
      expect(mockDeactivateInvite).not.toHaveBeenCalled();
    });

    it("returns 404 when the invite does not exist or deactivate races", async () => {
      const missing = await call(
        scopedKey(["users"], [1]),
        "DELETE",
        "/v1/admin/invite/999"
      );
      expect(missing.status).toBe(404);
      expect(mockDeactivateInvite).not.toHaveBeenCalled();

      mockDeactivateInvite.mockResolvedValueOnce({
        success: false,
        error: "Invite not found",
      });
      const raced = await call(
        scopedKey(["users"], [1]),
        "DELETE",
        "/v1/admin/invite/10"
      );
      expect(raced.status).toBe(404);
    });

    it("lets a full-access key deactivate any invite", async () => {
      for (const id of [10, 14, 16, 17, 19, 20]) {
        const { status, body } = await call(
          fullKey,
          "DELETE",
          `/v1/admin/invite/${id}`
        );
        expect(status).toBe(200);
        expect(body).toEqual({ success: true, error: null });
      }
      expect(mockDeactivateInvite).toHaveBeenCalledTimes(6);
    });

    it("blocks scoped users keys from deactivating invites they could not issue", async () => {
      const usersKey = scopedKey(["users"]);
      for (const id of [16, 17, 19, 20]) {
        const { status, body } = await call(
          usersKey,
          "DELETE",
          `/v1/admin/invite/${id}`
        );
        expect(status).toBe(403);
        expect(body.success).toBe(false);
      }
      expect(mockDeactivateInvite).not.toHaveBeenCalled();
      expect(
        (await call(usersKey, "DELETE", "/v1/admin/invite/14")).status
      ).toBe(200);

      mockDeactivateInvite.mockClear();
      const limitedKey = scopedKey(["users"], [1]);
      for (const id of [14, 15, 16, 17, 19, 20]) {
        expect(
          (await call(limitedKey, "DELETE", `/v1/admin/invite/${id}`)).status
        ).toBe(403);
      }
      expect(mockDeactivateInvite).not.toHaveBeenCalled();

      for (const id of [10, 11, 12, 13]) {
        expect(
          (await call(limitedKey, "DELETE", `/v1/admin/invite/${id}`)).status
        ).toBe(200);
      }
      expect(mockDeactivateInvite).toHaveBeenCalledTimes(4);
    });
  });
});
