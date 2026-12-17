/**
 * Scope rules for the developer API: which scopes each route needs, and the
 * `authorize` step `validApiKey` runs once it has identified the key.
 *
 * To add a route, add it to ROUTE_SCOPES. To add a scope, add it to
 * `ApiKey.scopes` and use it in ROUTE_SCOPES.
 */
const { ApiKey } = require("../../models/apiKeys");
const { Workspace } = require("../../models/workspace");
const { WorkspaceThread } = require("../../models/workspaceThread");
const { EmbedConfig } = require("../../models/embedConfig");
const { User } = require("../../models/user");
const { Document } = require("../../models/documents");
const { Role } = require("../../models/role");
const { safeJsonParse } = require("../http");
const { ADMIN_TIER_PERMISSIONS } = require("../permissions");
const { ROLES } = require("./multiUserProtected");
const SCOPES = ApiKey.scopes;

/**
 * @typedef {{status: number, body: object}} Denial - The response to end the request with
 */

/**
 * @param {number} status
 * @param {string} error
 * @param {object} [extra] - Other fields the route's clients expect in an error body
 * @returns {Denial}
 */
function deny(status, error, extra = {}) {
  return { status, body: { ...extra, error } };
}

function bodyField(request, field) {
  const body =
    typeof request.body === "string"
      ? safeJsonParse(request.body, {})
      : request.body;
  return body?.[field];
}

/**
 * How a route names the workspace it acts on. Each resolves to the workspace,
 * or to null when it does not exist.
 */
const WORKSPACE_LOOKUPS = {
  slug: (request) => Workspace.get({ slug: String(request.params.slug) }),
  workspaceSlugParam: (request) =>
    Workspace.get({ slug: String(request.params.workspaceSlug) }),
  workspaceIdParam: (request) =>
    Workspace.get({ id: Number(request.params.workspaceId) }),
  openAiModel: (request) =>
    Workspace.get({ slug: String(bodyField(request, "model")) }),
  embedWorkspaceSlug: (request) =>
    Workspace.get({ slug: String(bodyField(request, "workspace_slug")) }),
  embedUuid: async (request, response) => {
    const embed = await EmbedConfig.get({
      uuid: String(request.params.embedUuid),
    });
    response.locals.embed = embed;
    return embed ? Workspace.get({ id: embed.workspace_id }) : null;
  },
};

/**
 * Extra conditions a scoped key must meet on a route. Full access keys skip
 * them. Each resolves to a Denial, or to null when the request may continue.
 * @type {Object<string, (request: import("express").Request, apiKey: import("../../models/apiKeys").ApiKeyRecord) => Denial|null>}
 */
const CHECKS = {
  // The shared document store holds every workspace's files, so a key limited
  // to specific workspaces cannot browse or change it.
  notWorkspaceLimited: (_request, apiKey) =>
    ApiKey.workspaceLimit(apiKey) === null
      ? null
      : deny(
          403,
          "This api key is limited to specific workspaces and cannot access the shared document store."
        ),

  // An admin can sign in and create a full access key, so a scoped key cannot
  // make one, or give a custom role with admin permissions.
  noAdminRole: async (request) => {
    const role = bodyField(request, "role");
    if (role === undefined) return null;
    if (typeof role !== "string")
      return deny(400, "Invalid role.", { success: false });
    return (await isAdminTierRole(role)) ? adminDenial() : null;
  },

  // An invite adds the new user to workspaces.
  inviteWithinWorkspaces: (request, apiKey) => {
    const ids = [bodyField(request, "workspaceIds") ?? []].flat();
    return ids.every((id) => ApiKey.canAccessWorkspace(apiKey, id))
      ? null
      : deny(
          403,
          "This api key is not permitted to access one or more of these workspaces.",
          { invite: null }
        );
  },

  // Updating an embed can move it to another workspace.
  embedStaysInWorkspaces: (request, apiKey) => {
    const workspaceId = bodyField(request, "workspace_id");
    return workspaceId === undefined ||
      ApiKey.canAccessWorkspace(apiKey, workspaceId)
      ? null
      : deny(403, "This api key is not permitted to access this workspace.", {
          success: false,
        });
  },

  // A key limited to specific workspaces can only embed documents that one of
  // them already holds, such as its own uploads. Otherwise it could read any
  // document in the shared store by embedding it.
  embedsOwnDocuments: async (request, apiKey) => {
    const workspaceIds = ApiKey.workspaceLimit(apiKey);
    if (workspaceIds === null) return null;

    const adds = [
      ...new Set([bodyField(request, "adds") ?? []].flat().map(String)),
    ];
    const held = await Document.pathsInWorkspaces(adds, workspaceIds);
    return adds.every((path) => held.includes(path))
      ? null
      : deny(
          403,
          "This api key is limited to specific workspaces and can only add documents that are already in one of them."
        );
  },
};

/**
 * Whether a role is admin or a custom role holding any admin permission.
 * @param {string} role
 * @returns {Promise<boolean>}
 */
async function isAdminTierRole(role) {
  if (role === ROLES.admin) return true;
  const permissions = (await Role.permissionsOf(role)) ?? [];
  return permissions.some((item) => ADMIN_TIER_PERMISSIONS.includes(item));
}

function adminDenial() {
  return deny(
    403,
    "Only a full access api key can create or change an admin.",
    {
      success: false,
    }
  );
}

/**
 * @typedef {Object} RouteRule
 * @property {boolean} [anyKey] - Every valid key may call the route
 * @property {string[]} [scopes] - Scopes that permit the route. Empty means full access only.
 * @property {Function} [workspace] - A WORKSPACE_LOOKUPS entry. The workspace is checked
 * against the key's workspaces and set on `response.locals.workspace`, with
 * `response.locals.thread` when the route has a `:threadSlug`.
 * @property {string} [notFound] - Error sent when the workspace lookup finds nothing
 * @property {boolean} [user] - Loads the user in the `:id` param into `response.locals.targetUser`.
 * A scoped key cannot target an admin.
 * @property {boolean} [adminTarget] - Lets a scoped key target an admin anyway
 * @property {Function[]} [checks] - CHECKS entries
 */

/**
 * @param {string|string[]} scopes - Any one of these permits the route
 * @param {...Partial<RouteRule>} options
 * @returns {RouteRule}
 */
function rule(scopes, ...options) {
  return Object.assign({ scopes: [scopes].flat() }, ...options);
}

const ANY_KEY = { anyKey: true };
const FULL_ACCESS_ONLY = { scopes: [] };
const IN_WORKSPACE = { workspace: WORKSPACE_LOOKUPS.slug };
const SHARED_STORE = { checks: [CHECKS.notWorkspaceLimited] };
const EMBED = rule(SCOPES.embeds, {
  workspace: WORKSPACE_LOOKUPS.embedUuid,
  notFound: "Embed not found",
});
const CHAT_OR_WORKSPACE = [SCOPES.chat, SCOPES.workspace];

/**
 * What a key needs to call each developer API route, keyed by method and
 * Express route pattern. Every route behind `validApiKey` is listed, and a
 * test fails when one is missing. A route that is somehow not listed is full
 * access only.
 *
 * Routes that list workspaces filter by the key's workspaces in the handler.
 * @type {Object<string, RouteRule>}
 */
const ROUTE_SCOPES = {
  "GET /v1/auth": ANY_KEY,
  "GET /v1/admin/is-multi-user-mode": ANY_KEY,
  "GET /v1/document/accepted-file-types": ANY_KEY,
  "GET /v1/document/metadata-schema": ANY_KEY,

  "POST /v1/workspace/new": FULL_ACCESS_ONLY,
  "GET /v1/workspaces": rule(CHAT_OR_WORKSPACE),
  "GET /v1/workspace/:slug": rule(CHAT_OR_WORKSPACE, IN_WORKSPACE),
  "GET /v1/workspace/:slug/chats": rule(CHAT_OR_WORKSPACE, IN_WORKSPACE),
  "POST /v1/workspace/:slug/chat": rule(SCOPES.chat, IN_WORKSPACE),
  "POST /v1/workspace/:slug/stream-chat": rule(SCOPES.chat, IN_WORKSPACE),
  "DELETE /v1/workspace/:slug": rule(SCOPES.workspace, IN_WORKSPACE),
  "POST /v1/workspace/:slug/update": rule(SCOPES.workspace, IN_WORKSPACE),
  "POST /v1/workspace/:slug/update-embeddings": rule(
    SCOPES.workspace,
    IN_WORKSPACE,
    { checks: [CHECKS.embedsOwnDocuments] }
  ),
  "POST /v1/workspace/:slug/update-pin": rule(SCOPES.workspace, IN_WORKSPACE),
  "POST /v1/workspace/:slug/vector-search": rule(
    SCOPES.workspace,
    IN_WORKSPACE
  ),

  // A chat key can open a thread and chat in it. Renaming or deleting a thread
  // changes the workspace, so those need the workspace scope.
  "POST /v1/workspace/:slug/thread/new": rule(CHAT_OR_WORKSPACE, IN_WORKSPACE),
  "GET /v1/workspace/:slug/thread/:threadSlug/chats": rule(
    CHAT_OR_WORKSPACE,
    IN_WORKSPACE
  ),
  "POST /v1/workspace/:slug/thread/:threadSlug/chat": rule(
    SCOPES.chat,
    IN_WORKSPACE
  ),
  "POST /v1/workspace/:slug/thread/:threadSlug/stream-chat": rule(
    SCOPES.chat,
    IN_WORKSPACE
  ),
  "POST /v1/workspace/:slug/thread/:threadSlug/update": rule(
    SCOPES.workspace,
    IN_WORKSPACE
  ),
  "DELETE /v1/workspace/:slug/thread/:threadSlug": rule(
    SCOPES.workspace,
    IN_WORKSPACE
  ),

  "POST /v1/document/upload": rule(SCOPES.documents),
  "POST /v1/document/upload/:folderName": rule(SCOPES.documents),
  "POST /v1/document/upload-link": rule(SCOPES.documents),
  "POST /v1/document/raw-text": rule(SCOPES.documents),
  "GET /v1/documents": rule(SCOPES.documents, SHARED_STORE),
  "GET /v1/documents/folder/:folderName": rule(SCOPES.documents, SHARED_STORE),
  "GET /v1/document/:docName": rule(SCOPES.documents, SHARED_STORE),
  "POST /v1/document/create-folder": rule(SCOPES.documents, SHARED_STORE),
  "DELETE /v1/document/remove-folder": rule(SCOPES.documents, SHARED_STORE),
  "POST /v1/document/move-files": rule(SCOPES.documents, SHARED_STORE),
  "GET /v1/document/generated-files/:filename": rule(
    SCOPES.documents,
    SHARED_STORE
  ),

  "GET /v1/openai/models": rule(SCOPES.openai),
  "GET /v1/openai/vector_stores": rule(SCOPES.openai),
  "POST /v1/openai/embeddings": rule(SCOPES.openai),
  "POST /v1/openai/images/generations": rule(SCOPES.openai),
  "POST /v1/openai/chat/completions": rule(SCOPES.openai, {
    workspace: WORKSPACE_LOOKUPS.openAiModel,
  }),

  "GET /v1/embed": rule(SCOPES.embeds),
  "POST /v1/embed/new": rule(SCOPES.embeds, {
    workspace: WORKSPACE_LOOKUPS.embedWorkspaceSlug,
  }),
  "GET /v1/embed/:embedUuid/chats": EMBED,
  "GET /v1/embed/:embedUuid/chats/:sessionUuid": EMBED,
  "POST /v1/embed/:embedUuid": rule(SCOPES.embeds, EMBED, {
    checks: [CHECKS.embedStaysInWorkspaces],
  }),
  "DELETE /v1/embed/:embedUuid": EMBED,

  // Adding or editing a server sets the command it runs on this machine.
  "POST /v1/mcp-servers/new": FULL_ACCESS_ONLY,
  "POST /v1/mcp-servers/:name/update": FULL_ACCESS_ONLY,
  "GET /v1/mcp-servers": rule(SCOPES.mcp),
  "POST /v1/mcp-servers/reload": rule(SCOPES.mcp),
  "POST /v1/mcp-servers/:name/toggle": rule(SCOPES.mcp),
  "POST /v1/mcp-servers/:name/toggle-tool": rule(SCOPES.mcp),
  "DELETE /v1/mcp-servers/:name": rule(SCOPES.mcp),

  "GET /v1/users": rule(SCOPES.users),
  "GET /v1/admin/users": rule(SCOPES.users),
  "POST /v1/admin/users/new": rule(SCOPES.users, {
    checks: [CHECKS.noAdminRole],
  }),
  "POST /v1/admin/users/:id": rule(SCOPES.users, {
    user: true,
    checks: [CHECKS.noAdminRole],
  }),
  "DELETE /v1/admin/users/:id": rule(SCOPES.users, { user: true }),
  "GET /v1/admin/invites": rule(SCOPES.users),
  "POST /v1/admin/invite/new": rule(SCOPES.users, {
    checks: [CHECKS.inviteWithinWorkspaces],
  }),
  "DELETE /v1/admin/invite/:id": rule(SCOPES.users),
  "GET /v1/admin/workspaces/:workspaceId/users": rule(SCOPES.users, {
    workspace: WORKSPACE_LOOKUPS.workspaceIdParam,
  }),
  "POST /v1/admin/workspaces/:workspaceId/update-users": rule(SCOPES.users, {
    workspace: WORKSPACE_LOOKUPS.workspaceIdParam,
  }),
  "POST /v1/admin/workspaces/:workspaceSlug/manage-users": rule(SCOPES.users, {
    workspace: WORKSPACE_LOOKUPS.workspaceSlugParam,
  }),

  // A login token lets the key act as that user, admins included, so no other
  // scope reaches it.
  "GET /v1/users/:id/issue-auth-token": rule(SCOPES.sso, {
    user: true,
    adminTarget: true,
  }),

  "GET /v1/system": FULL_ACCESS_ONLY,
  "GET /v1/system/vector-count": FULL_ACCESS_ONLY,
  "POST /v1/system/update-env": FULL_ACCESS_ONLY,
  "GET /v1/system/export-chats": FULL_ACCESS_ONLY,
  "DELETE /v1/system/remove-documents": FULL_ACCESS_ONLY,
  "POST /v1/admin/workspace-chats": FULL_ACCESS_ONLY,
  "POST /v1/admin/preferences": FULL_ACCESS_ONLY,
};

/**
 * The route is identified by its pattern (`request.route.path`) since Express
 * matches the request path case-insensitively and with optional trailing slashes.
 * @param {import("express").Request} request
 * @returns {RouteRule}
 */
function routeRule(request) {
  const key = `${request.method} ${String(request.route?.path)}`;
  return ROUTE_SCOPES[key] ?? FULL_ACCESS_ONLY;
}

/**
 * @param {import("../../models/apiKeys").ApiKeyRecord} apiKey
 * @param {RouteRule} rule
 * @returns {boolean}
 */
function keyPermitted(apiKey, { anyKey = false, scopes = [] }) {
  if (anyKey || ApiKey.isFullAccess(apiKey)) return true;

  const held = ApiKey.scopesOf(apiKey);
  return scopes.some((scope) => held.includes(scope));
}

/**
 * Sets the workspace the route acts on once the key may access it.
 * @returns {Promise<Denial|null>}
 */
async function loadWorkspace(request, response, rule) {
  const workspace = await rule.workspace(request, response);
  if (!workspace)
    return deny(404, rule.notFound ?? "Workspace does not exist.");
  if (!ApiKey.canAccessWorkspace(response.locals.apiKey, workspace.id))
    return deny(403, "This api key is not permitted to access this workspace.");

  response.locals.workspace = workspace;
  return null;
}

/**
 * Sets the thread a `:threadSlug` route acts on. API keys act without a
 * session user, so the lookup is not limited to a user.
 * @returns {Promise<Denial|null>}
 */
async function loadThread(request, response) {
  const thread = await WorkspaceThread.get({
    slug: String(request.params.threadSlug),
    workspace_id: response.locals.workspace.id,
  });
  if (!thread) return deny(404, "Workspace thread does not exist.");

  response.locals.thread = thread;
  return null;
}

/**
 * Sets the user a `/:id` route acts on. Outside of multi-user mode there are
 * no users and the route rejects the request itself.
 * @returns {Promise<Denial|null>}
 */
async function loadTargetUser(request, response, rule) {
  if (!response.locals.multiUserMode) return null;

  const user = await User.get({ id: Number(request.params.id) });
  if (!user) return deny(404, "User not found.", { success: false });

  const scopedKey = !ApiKey.isFullAccess(response.locals.apiKey);
  if (scopedKey && !rule.adminTarget && (await isAdminTierRole(user.role)))
    return adminDenial();

  response.locals.targetUser = user;
  return null;
}

/**
 * @returns {Promise<Denial|null>} The first check a scoped key fails
 */
async function runChecks(request, apiKey, checks = []) {
  if (ApiKey.isFullAccess(apiKey)) return null;
  for (const check of checks) {
    const denial = await check(request, apiKey);
    if (denial) return denial;
  }
  return null;
}

/**
 * Decides if the key on `response.locals.apiKey` may make this request, and
 * loads what the route acts on into `response.locals`.
 * @param {import("express").Request} request
 * @param {import("express").Response} response
 * @returns {Promise<Denial|null>} Null when the request may continue
 */
async function authorize(request, response) {
  const { apiKey } = response.locals;
  const rule = routeRule(request);
  if (!keyPermitted(apiKey, rule))
    return deny(
      403,
      "This api key's scopes do not permit access to this endpoint."
    );

  if (rule.workspace) {
    const denial = await loadWorkspace(request, response, rule);
    if (denial) return denial;
  }
  if (rule.workspace && request.params.threadSlug) {
    const denial = await loadThread(request, response);
    if (denial) return denial;
  }

  const denial = await runChecks(request, apiKey, rule.checks);
  if (denial) return denial;

  return rule.user ? loadTargetUser(request, response, rule) : null;
}

/**
 * Upload bodies are multipart and only parsed after `validApiKey`, so the
 * upload routes run this once the body is available. A key limited to
 * specific workspaces must say which of them the document is for.
 * @param {import("express").Request} request
 * @param {import("express").Response} response
 * @param {import("express").NextFunction} next
 */
async function validUploadWorkspaces(request, response, next) {
  const { apiKey } = response.locals;
  if (ApiKey.workspaceLimit(apiKey) === null) return next();

  const denied = (error) =>
    response.status(403).json({ success: false, error });
  const addToWorkspaces = bodyField(request, "addToWorkspaces");
  if (!addToWorkspaces)
    return denied(
      "This api key is limited to specific workspaces, so addToWorkspaces is required."
    );

  // Parsed the same way `Document.api.uploadToWorkspace` reads the list.
  const slugs = [
    ...new Set(
      String(addToWorkspaces)
        .split(",")
        .map((slug) => slug.trim().toLowerCase())
    ),
  ];
  const workspaces = await Workspace.where({ slug: { in: slugs } });
  const permitted =
    workspaces.length === slugs.length &&
    workspaces.every(({ id }) => ApiKey.canAccessWorkspace(apiKey, id));
  if (!permitted)
    return denied(
      "This api key is not permitted to access one or more workspaces in addToWorkspaces."
    );
  next();
}

/**
 * Parse an invite's stored `workspaceIds` (JSON array string, array, or empty/null)
 * into positive integer workspace IDs, or null if malformed.
 * @param {string|Array|null|undefined} workspaceIds
 * @returns {number[]|null}
 */
function parseInviteWorkspaceIds(workspaceIds) {
  if (
    workspaceIds === null ||
    workspaceIds === undefined ||
    workspaceIds === ""
  )
    return [];

  let parsed = workspaceIds;
  if (typeof workspaceIds === "string") {
    try {
      parsed = JSON.parse(workspaceIds);
    } catch {
      return null;
    }
  }
  if (!Array.isArray(parsed)) return null;

  const ids = [];
  for (const item of parsed) {
    const num =
      typeof item === "number"
        ? item
        : typeof item === "string" && /^\d+$/.test(item)
          ? Number(item)
          : NaN;
    if (!Number.isSafeInteger(num) || num <= 0) return null;
    ids.push(num);
  }
  return ids;
}

/**
 * Whether an API key could have issued an invite: it can assign the invite's
 * role and access every workspace the invite grants.
 * @param {import("../../models/apiKeys").ApiKeyRecord|null|undefined} apiKey
 * @param {{role?: string|null, workspaceIds?: string|Array|null}|null|undefined} invite
 * @param {Map<string, string[]|null>} [roleCache]
 * @returns {Promise<boolean>}
 */
async function canKeyIssueInvite(apiKey, invite, roleCache = null) {
  if (!apiKey || !invite) return false;
  if (ApiKey.isFullAccess(apiKey)) return true;
  if (!ApiKey.scopesOf(apiKey).includes(SCOPES.users)) return false;

  if (invite.role) {
    if (typeof invite.role !== "string" || invite.role === ROLES.admin)
      return false;
    let permissions = roleCache?.get(invite.role);
    if (permissions === undefined) {
      permissions = await Role.permissionsOf(invite.role);
      roleCache?.set(invite.role, permissions);
    }
    if (
      !Array.isArray(permissions) ||
      permissions.some((item) => ADMIN_TIER_PERMISSIONS.includes(item))
    )
      return false;
  }

  const workspaceIds = parseInviteWorkspaceIds(invite.workspaceIds);
  if (workspaceIds === null) return false;
  return workspaceIds.every((id) => ApiKey.canAccessWorkspace(apiKey, id));
}

module.exports = {
  ROUTE_SCOPES,
  authorize,
  canKeyIssueInvite,
  validUploadWorkspaces,
};
