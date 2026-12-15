/* eslint-env jest */
/**
 * Route access: who may call each route that sits behind a role or permission
 * check (see utils/permissions and utils/middleware/multiUserProtected.js).
 *
 * `fixtures/routeAccess.json` lists every such route with whether it works in
 * single-user mode and which built-in roles may call it in multi-user mode. It
 * was captured before permissions existed (the role routes were added with
 * custom roles), so it is the record of what admin, manager and default could
 * always do. These tests load the real routers and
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
  MANAGER_PERMISSIONS,
  ADMIN_TIER_PERMISSIONS,
  BUILT_IN_ROLE_PERMISSIONS,
  permissionsFor,
  userCan,
} = require("../../../utils/permissions");
const {
  SYSTEM_SETTING_PERMISSIONS,
  canAccessSystemSetting,
  canUpdateEnvKey,
  allowedUpdates,
} = require("../../../utils/permissions/settingsAccess");
const EXPECTED = require("./fixtures/routeAccess.json");
const { allowedAttachments } = require("../../../endpoints/chat");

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

  // A role that is not built-in and has no row holds no permission, not even
  // the ones every default user holds, so it only gets routes open to all.
  it("gives an unknown role or a user with no role only the routes open to every role", async () => {
    for (const [key, guards] of Object.entries(routes)) {
      const openToAll = guards.every(({ accessGuard }) =>
        accessGuard.roles?.includes(ROLES.all)
      );
      for (const user of [{ role: "no-such-role" }, {}]) {
        const passed = await allowed(guards, { multiUserMode: true, user });
        expect([key, passed]).toEqual([key, openToAll]);
      }
    }
  });

  // The extension API key check only asks for browserExtension.manage, so
  // uploading or embedding through the extension must also ask for
  // documents.manage, like the web document routes do.
  it("requires documents.manage to upload or embed through the browser extension", async () => {
    const extensionOnly = {
      role: "extension-only",
      permissions: [PERMISSIONS.browserExtensionManage],
    };
    const extensionAndDocuments = {
      role: "extension-and-documents",
      permissions: [
        PERMISSIONS.browserExtensionManage,
        PERMISSIONS.documentsManage,
      ],
    };
    for (const key of [
      "POST /browser-extension/embed-content",
      "POST /browser-extension/upload-content",
    ]) {
      expect(routes[key]).toBeDefined();
      expect(
        await allowed(routes[key], {
          multiUserMode: true,
          user: extensionOnly,
        })
      ).toBe(false);
      expect(
        await allowed(routes[key], {
          multiUserMode: true,
          user: extensionAndDocuments,
        })
      ).toBe(true);
      expect(
        await allowed(routes[key], { multiUserMode: false, user: null })
      ).toBe(true);
    }
  });

  // Extension chat applies the same filter as web chat: a custom role
  // without documents.attach chats without its attachments, and single-user
  // mode is not limited.
  it("drops chat attachments for a user without documents.attach", () => {
    const attachments = [{ name: "page.png" }];
    const multiUser = { locals: { multiUserMode: true } };
    const extensionOnly = {
      role: "extension-only",
      permissions: [PERMISSIONS.browserExtensionManage],
    };
    expect(allowedAttachments(multiUser, extensionOnly, attachments)).toEqual(
      []
    );
    expect(
      allowedAttachments(
        multiUser,
        {
          role: "extension-and-attach",
          permissions: [
            PERMISSIONS.browserExtensionManage,
            PERMISSIONS.documentsAttach,
          ],
        },
        attachments
      )
    ).toEqual(attachments);
    expect(
      allowedAttachments(
        { locals: { multiUserMode: false } },
        null,
        attachments
      )
    ).toEqual(attachments);
  });

  it("only uses role lists for admin only routes and routes open to all", () => {
    const allowedLists = [[ROLES.admin], [ROLES.all]];
    for (const [key, guards] of Object.entries(routes))
      for (const { accessGuard } of guards) {
        if (accessGuard.permissions) continue;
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
        .flatMap(({ accessGuard }) => accessGuard.permissions ?? [])
    );
    // Reaching every workspace is also checked in the workspace model.
    expect([...used].sort()).toEqual([...ALL_PERMISSIONS].sort());
  });
});

describe("permissions", () => {
  it("gives admin every permission, manager all but system administration and default only chat attachments", () => {
    expect(BUILT_IN_ROLE_PERMISSIONS).toEqual({
      admin: ALL_PERMISSIONS,
      manager: MANAGER_PERMISSIONS,
      default: ["documents.attach"],
    });
    expect(permissionsFor({ role: "admin" })).toEqual(ALL_PERMISSIONS);
    expect(permissionsFor({ role: "manager" })).toEqual(MANAGER_PERMISSIONS);
    expect(permissionsFor({ role: "default" })).toEqual(["documents.attach"]);
  });

  // The manager's list is what managers could always do. It must not grow
  // when a system administration permission is added.
  it("keeps the manager's permissions fixed", () => {
    expect(MANAGER_PERMISSIONS).toEqual([
      "workspaces.viewAll",
      "workspaces.create",
      "workspaces.manage",
      "workspaces.members",
      "documents.attach",
      "documents.manage",
      "users.manage",
      "invites.manage",
      "chats.viewAll",
      "customization.manage",
      "browserExtension.manage",
      "localModels.manage",
    ]);
    expect([...MANAGER_PERMISSIONS, ...ADMIN_TIER_PERMISSIONS].sort()).toEqual(
      [...ALL_PERMISSIONS].sort()
    );
  });

  it("limits non-admins to the settings keys their permissions cover", () => {
    const agents = {
      role: "agents",
      permissions: [PERMISSIONS.agentSkillsManage],
    };
    const manager = { role: "manager" };
    const admin = { role: "admin" };

    // Managers read and write what they always could, and nothing more.
    const managerKeys = Object.keys(SYSTEM_SETTING_PERMISSIONS).filter((key) =>
      canAccessSystemSetting(manager, key)
    );
    expect(managerKeys.sort()).toEqual([
      "custom_app_name",
      "footer_data",
      "meta_page_favicon",
      "meta_page_title",
      "support_email",
      "theme_palettes",
    ]);
    expect(canUpdateEnvKey(manager, "LLMProvider")).toBe(false);

    expect(canAccessSystemSetting(agents, "default_agent_skills")).toBe(true);
    expect(canAccessSystemSetting(agents, "custom_app_name")).toBe(false);
    expect(canAccessSystemSetting(agents, "feature_flags")).toBe(false);
    expect(canUpdateEnvKey(agents, "AgentSerperApiKey")).toBe(true);
    expect(canUpdateEnvKey(agents, "LLMProvider")).toBe(false);

    const providers = {
      role: "providers",
      permissions: [PERMISSIONS.aiProvidersManage],
    };
    expect(canUpdateEnvKey(providers, "LLMProvider")).toBe(true);
    expect(canUpdateEnvKey(providers, "AgentSerperApiKey")).toBe(false);
    for (const key of ["AuthToken", "JWTSecret", "DisableTelemetry"])
      expect(canUpdateEnvKey(providers, key)).toBe(false);

    // Admins and single-user mode are not limited.
    for (const user of [admin, null]) {
      expect(canAccessSystemSetting(user, "feature_flags")).toBe(true);
      expect(canUpdateEnvKey(user, "JWTSecret")).toBe(true);
    }
    expect(
      allowedUpdates(
        agents,
        { default_agent_skills: "[]", custom_app_name: "x" },
        canAccessSystemSetting
      )
    ).toEqual({ default_agent_skills: "[]" });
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

    const adminTier = mirror.slice(
      mirror.indexOf("const ADMIN_TIER_PERMISSIONS = ["),
      mirror.indexOf("];", mirror.indexOf("const ADMIN_TIER_PERMISSIONS = ["))
    );
    const names = [...adminTier.matchAll(/PERMISSIONS\.(\w+)/g)].map(
      ([, name]) => PERMISSIONS[name]
    );
    expect(names).toEqual(ADMIN_TIER_PERMISSIONS);
  });
});
