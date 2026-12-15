/* eslint-env jest */
const fs = require("fs");
const os = require("os");
const path = require("path");
const express = require("express");

// The endpoints resolve their storage paths when they are required.
process.env.STORAGE_DIR = fs.mkdtempSync(
  path.join(os.tmpdir(), "admin-invites-")
);

// ESM-only and pulled in by the MCP SDK, which jest cannot load.
jest.mock("pkce-challenge", () => ({
  default: async () => ({ code_verifier: "", code_challenge: "" }),
}));

const mockRoles = [
  { name: "ops", permissions: JSON.stringify(["eventLogs.manage"]) },
  { name: "uploader", permissions: JSON.stringify(["documents.manage"]) },
];
jest.mock("../../utils/prisma", () => {
  const findRole = async ({ where }) =>
    mockRoles.find(({ name }) => name === where.name) ?? null;
  return { roles: { findUnique: findRole, findFirst: findRole } };
});

const { Invite } = require("../../models/invite");
const { WorkspaceUser } = require("../../models/workspaceUsers");
const { adminEndpoints } = require("../../endpoints/admin");

const router = express.Router();
adminEndpoints(router);
const listInvites = router.stack
  .find(({ route }) => route?.path === "/admin/invites" && route.methods.get)
  .route.stack.at(-1).handle;

/** The codes of the invites the list returns to this user. */
async function codesFor(user) {
  const response = { locals: { user }, sendStatus: jest.fn() };
  response.status = jest.fn(() => response);
  response.json = jest.fn();
  await listInvites({}, response);
  return response.json.mock.calls[0][0].invites.map(({ code }) => code);
}

beforeEach(() => {
  jest.spyOn(Invite, "whereWithUsers").mockResolvedValue([
    { id: 1, code: "default", role: null, workspaceIds: "[]" },
    { id: 2, code: "uploader", role: "uploader", workspaceIds: "[]" },
    { id: 3, code: "ops", role: "ops", workspaceIds: "[]" },
    { id: 4, code: "joined", role: null, workspaceIds: "[1]" },
    { id: 5, code: "private", role: null, workspaceIds: "[1,2]" },
  ]);
  jest
    .spyOn(WorkspaceUser, "get")
    .mockImplementation(async ({ workspace_id }) =>
      workspace_id === 1 ? { id: 1 } : null
    );
});

describe("GET /admin/invites", () => {
  it("gives an admin every code", async () => {
    expect(await codesFor({ id: 1, role: "admin" })).toEqual([
      "default",
      "uploader",
      "ops",
      "joined",
      "private",
    ]);
  });

  it("hides the code of an invite for a role a manager cannot give", async () => {
    expect(await codesFor({ id: 2, role: "manager" })).toEqual([
      "default",
      "uploader",
      null,
      "joined",
      "private",
    ]);
  });

  it("hides codes for custom roles and unreachable workspaces from a user who only manages invites", async () => {
    const user = { id: 3, role: "inviter", permissions: ["invites.manage"] };
    expect(await codesFor(user)).toEqual([
      "default",
      null,
      null,
      "joined",
      null,
    ]);
  });
});
