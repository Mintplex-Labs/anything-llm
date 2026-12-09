/* eslint-env jest */
/**
 * Route access: who may call each route that sits behind a role or permission
 * check (see utils/permissions and utils/middleware/multiUserProtected.js).
 *
 * `fixtures/routeAccess.json` lists every such route with whether it works in
 * single-user mode and which built-in roles may call it in multi-user mode. It
 * was captured before permissions existed, so it is the record of what admin,
 * manager and default could always do. These tests load the real routers and
 * fail when a route's access differs from the fixture, so a change to what a
 * built-in role can reach never goes in unnoticed.
 *
 * When a test fails after you add or change an endpoint:
 *  - New route: add its line to the fixture. If it is not admin only and not
 *    open to every role, guard it with a permission, never a list of roles.
 *  - Existing route: the built-in roles must keep the access in the fixture.
 *    Only change a fixture line when that change in access is the intent.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const express = require("express");

// The document endpoints resolve their storage paths when they are required.
process.env.STORAGE_DIR = fs.mkdtempSync(
  path.join(os.tmpdir(), "route-access-")
);

// pkce-challenge (pulled in by the MCP SDK the endpoints import) is ESM-only
// and cannot be loaded by jest without --experimental-vm-modules.
jest.mock("pkce-challenge", () => ({
  default: async () => ({ code_verifier: "", code_challenge: "" }),
}));

// The built-in LLM engine only registers its routes when it is enabled.
jest.mock("../../../utils/AiProviders/embeddedLemonade/config", () => ({
  ...jest.requireActual("../../../utils/AiProviders/embeddedLemonade/config"),
  isEnabled: () => true,
}));
jest.mock("../../../utils/AiProviders/embeddedLemonade/engine", () => ({
  EmbeddedLemonadeEngine: { prepareInBackground: () => {} },
}));

const { ROLES } = require("../../../utils/middleware/multiUserProtected");
const {
  PERMISSIONS,
  ALL_PERMISSIONS,
  BUILT_IN_ROLE_PERMISSIONS,
  permissionsFor,
  userCan,
} = require("../../../utils/permissions");
const EXPECTED = require("./fixtures/routeAccess.json");

const SERVER_DIR = path.resolve(__dirname, "../../..");
const BUILT_IN_ROLES = ["admin", "manager", "default"];

/** Every endpoint file server/index.js registers, by its register function. */
function registrars() {
  const index = fs.readFileSync(path.join(SERVER_DIR, "index.js"), "utf8");
  const pattern =
    /const \{\s*(\w+),?\s*\} = require\("(\.\/endpoints[^"]*)"\)/g;
  return [...index.matchAll(pattern)].map(([, name, file]) => ({ name, file }));
}

/** Every route with a role or permission check, as `METHOD path` => its checks. */
function guardedRoutes() {
  const router = express.Router();
  router.ws = () => {};
  for (const { name, file } of registrars()) {
    const register = require(path.join(SERVER_DIR, file))[name];
    if (name === "developerEndpoints") register(express(), router);
    else register(router);
  }

  const routes = {};
  for (const { route } of router.stack.filter((layer) => layer.route)) {
    const guards = route.stack
      .map((handler) => handler.handle)
      .filter((handle) => handle.accessGuard);
    if (!guards.length) continue;
    for (const method of Object.keys(route.methods)) {
      const key = `${method.toUpperCase()} ${route.path}`;
      if (routes[key]) throw new Error(`${key} is registered twice`);
      routes[key] = guards;
    }
  }
  return routes;
}

/** Runs a route's checks for one requester and reports whether all let it through. */
async function allowed(guards, { multiUserMode, user }) {
  for (const guard of guards) {
    let passed = false;
    const response = {
      locals: { multiUserMode, user },
      sendStatus: () => ({ end: () => {} }),
    };
    await guard({}, response, () => (passed = true));
    if (!passed) return false;
  }
  return true;
}

async function accessOf(guards, roles) {
  const access = {
    singleUser: await allowed(guards, { multiUserMode: false, user: null }),
    roles: [],
  };
  for (const role of roles)
    if (await allowed(guards, { multiUserMode: true, user: { role } }))
      access.roles.push(role);
  return access;
}

describe("route access", () => {
  const routes = guardedRoutes();

  it("finds the endpoint files server/index.js registers", () => {
    expect(registrars().length).toBeGreaterThan(20);
  });

  it("gives the built-in roles the same access to every route as the fixture", async () => {
    const actual = {};
    for (const [key, guards] of Object.entries(routes))
      actual[key] = await accessOf(guards, BUILT_IN_ROLES);

    expect(Object.keys(actual).sort()).toEqual(Object.keys(EXPECTED).sort());
    expect(actual).toEqual(EXPECTED);
  });

  it("gives an unknown role the same access as default", async () => {
    for (const [key, guards] of Object.entries(routes)) {
      const unknown = await accessOf(guards, ["no-such-role"]);
      const expected = EXPECTED[key].roles.includes("default")
        ? ["no-such-role"]
        : [];
      expect([key, unknown.roles]).toEqual([key, expected]);
    }
  });

  it("gives a user with no role the same access as default", async () => {
    for (const [key, guards] of Object.entries(routes)) {
      const passed = await allowed(guards, { multiUserMode: true, user: {} });
      expect([key, passed]).toEqual([
        key,
        EXPECTED[key].roles.includes("default"),
      ]);
    }
  });

  it("only uses role lists for admin only routes and routes open to all", () => {
    const allowedLists = [[ROLES.admin], [ROLES.all]];
    for (const [key, guards] of Object.entries(routes))
      for (const { accessGuard } of guards) {
        if (accessGuard.permission) continue;
        expect([key, allowedLists]).toEqual([
          key,
          expect.arrayContaining([accessGuard.roles]),
        ]);
      }
  });

  it("guards at least one route with every permission", () => {
    const used = new Set(
      Object.values(routes)
        .flat()
        .map(({ accessGuard }) => accessGuard.permission)
        .filter(Boolean)
    );
    // Reaching every workspace is also checked in the workspace model.
    expect([...used].sort()).toEqual([...ALL_PERMISSIONS].sort());
  });
});

describe("permissions", () => {
  it("gives admin and manager every permission and default none", () => {
    expect(BUILT_IN_ROLE_PERMISSIONS).toEqual({
      admin: ALL_PERMISSIONS,
      manager: ALL_PERMISSIONS,
      default: [],
    });
    expect(permissionsFor({ role: "admin" })).toEqual(ALL_PERMISSIONS);
    expect(permissionsFor({ role: "manager" })).toEqual(ALL_PERMISSIONS);
    expect(permissionsFor({ role: "default" })).toEqual([]);
  });

  it("gives no permissions to a missing user or an unknown role", () => {
    for (const user of [null, undefined, {}, { role: "no-such-role" }])
      expect(permissionsFor(user)).toEqual([]);
    // Names that exist on every object are not roles.
    for (const role of ["constructor", "toString", "__proto__"])
      expect(permissionsFor({ role })).toEqual([]);
  });

  it("refuses to check a permission that is not in the registry", () => {
    expect(() => userCan({ role: "admin" }, "workspaces.everything")).toThrow(
      "Unknown permission"
    );
  });

  it("matches the list the frontend keeps", () => {
    const mirror = fs.readFileSync(
      path.join(SERVER_DIR, "../frontend/src/utils/permissions.js"),
      "utf8"
    );
    const block = mirror.slice(
      mirror.indexOf("export const PERMISSIONS"),
      mirror.indexOf("});")
    );
    const pairs = [...block.matchAll(/^\s*(\w+): "([^"]+)",$/gm)].map(
      ([, name, value]) => [name, value]
    );
    expect(Object.fromEntries(pairs)).toEqual(PERMISSIONS);
  });
});
