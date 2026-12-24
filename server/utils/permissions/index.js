/**
 * Permissions: what a signed in user may do in multi-user mode, beyond chatting
 * in the workspaces they belong to.
 *
 * This file is the one registry. A route or a piece of UI that is not for every
 * user asks for one of the permissions below (or is admin only) and never
 * compares role names itself.
 *
 *  - Server routes: `flexPermissionValid(PERMISSIONS.x)` or
 *    `strictPermissionValid(PERMISSIONS.x)` (utils/middleware/multiUserProtected.js).
 *  - Server code:   `userCan(user, PERMISSIONS.x)`.
 *  - Frontend:      `frontend/src/utils/permissions.js`, which mirrors this list.
 *
 * The three built-in roles are fixed and must never change what they allow:
 *  - admin:   every permission, plus the admin only routes (`[ROLES.admin]`).
 *  - manager: `MANAGER_PERMISSIONS`, which is every permission that is not
 *             system administration.
 *  - default: `DEFAULT_PERMISSIONS`, which is attaching files to a chat.
 *
 * A custom role (models/role.js) holds exactly the permissions an admin picked
 * for it. With none it can only chat in the workspaces its users belong to.
 * Every permission here can be given to a custom role. The user model reads a
 * custom role's permissions from the database and puts them on the user as
 * `permissions`.
 * A role name that is neither built-in nor an existing custom role gets no
 * permissions, the same as default.
 *
 * A few things stay admin only and are not permissions: managing roles,
 * experimental features, and changing another admin. They stay behind
 * `flexUserRoleValid([ROLES.admin])` or a check of `user.role`.
 *
 * Two settings routes take many kinds of settings, so they also check each
 * key the caller sends: see `settingsAccess.js` in this folder.
 *
 * To add a permission: add it here and to the frontend mirror, guard the routes
 * with it and add those routes to
 * `__tests__/utils/permissions/fixtures/routeAccess.json`. The tests in
 * `__tests__/utils/permissions/` fail until all three agree.
 */

const PERMISSIONS = Object.freeze({
  /** Reach every workspace without being a member of it. */
  workspacesViewAll: "workspaces.viewAll",
  /** Create a workspace. */
  workspacesCreate: "workspaces.create",
  /** Change a workspace's settings, clear its vector data or delete it. */
  workspacesManage: "workspaces.manage",
  /** Choose which users belong to a workspace. */
  workspacesMembers: "workspaces.members",
  /** Attach files to a chat. They are read for that chat and are not added to the workspace's documents. */
  documentsAttach: "documents.attach",
  /** Upload, embed, organize and remove documents, and use data connectors. */
  documentsManage: "documents.manage",
  /** See and manage every document in the library. */
  documentsViewAll: "documents.viewAll",
  /** Create, edit, suspend and delete users. */
  usersManage: "users.manage",
  /** Create and deactivate invites. */
  invitesManage: "invites.manage",
  /** View, export and delete the chats of every user. */
  chatsViewAll: "chats.viewAll",
  /** Change the instance's name, logo, footer and other appearance settings. */
  customizationManage: "customization.manage",
  /** Create and use browser extension API keys. */
  browserExtensionManage: "browserExtension.manage",
  /** Download and remove models for the built-in LLM engine. */
  localModelsManage: "localModels.manage",

  // System administration. Of the built-in roles only admin holds these.
  /** Change the LLM, embedder, vector database, voice and other provider settings, and model routers. */
  aiProvidersManage: "aiProviders.manage",
  /** Change the default system prompt for new workspaces. */
  defaultSystemPromptManage: "defaultSystemPrompt.manage",
  /** Create, edit and delete system prompt variables. */
  promptVariablesManage: "promptVariables.manage",
  /** Configure agent skills, agent flows, MCP servers and imported skills for the instance. */
  agentSkillsManage: "agentSkills.manage",
  /** Connect to the Community Hub and import or publish items. */
  communityHubManage: "communityHub.manage",
  /** Create, edit and delete chat embed widgets and view their chats. */
  embedsManage: "embeds.manage",
  /** View and clear the event logs. */
  eventLogsManage: "eventLogs.manage",
  /** Create and delete developer API keys. */
  apiKeysManage: "apiKeys.manage",
  /** Pair and remove AnythingLLM Mobile devices. */
  mobileManage: "mobile.manage",
});

const ALL_PERMISSIONS = Object.freeze(Object.values(PERMISSIONS));

/**
 * System administration permissions. Of the built-in roles only admin holds
 * these. A custom role can be given them.
 */
const ADMIN_TIER_PERMISSIONS = Object.freeze([
  PERMISSIONS.aiProvidersManage,
  PERMISSIONS.defaultSystemPromptManage,
  PERMISSIONS.promptVariablesManage,
  PERMISSIONS.agentSkillsManage,
  PERMISSIONS.communityHubManage,
  PERMISSIONS.embedsManage,
  PERMISSIONS.eventLogsManage,
  PERMISSIONS.apiKeysManage,
  PERMISSIONS.mobileManage,
]);

/** Everything a manager can do. */
const MANAGER_PERMISSIONS = Object.freeze(
  ALL_PERMISSIONS.filter((item) => !ADMIN_TIER_PERMISSIONS.includes(item))
);

/**
 * What a default user can do beyond chatting. Every built-in role holds
 * these. A custom role can be made without them.
 */
const DEFAULT_PERMISSIONS = Object.freeze([PERMISSIONS.documentsAttach]);

/** What each built-in role holds. These lists are fixed. */
const BUILT_IN_ROLE_PERMISSIONS = Object.freeze({
  admin: ALL_PERMISSIONS,
  manager: MANAGER_PERMISSIONS,
  default: DEFAULT_PERMISSIONS,
});

/**
 * @param {string} permission
 * @returns {boolean} True when the permission is in the registry.
 */
function isPermission(permission) {
  return ALL_PERMISSIONS.includes(permission);
}

/**
 * @param {string} role
 * @returns {boolean} True for admin, manager and default.
 */
function isBuiltInRole(role) {
  return (
    typeof role === "string" && Object.hasOwn(BUILT_IN_ROLE_PERMISSIONS, role)
  );
}

/**
 * The permissions a user holds. A missing user or an unknown role holds none.
 *
 * A built-in role always gets its fixed list. For a custom role this reads
 * `user.permissions`, which the user model fills in from the role's row, so
 * only pass users that came from the user model.
 * @param {{role?: string, permissions?: string[]}|null} user
 * @returns {readonly string[]}
 */
function permissionsFor(user) {
  if (isBuiltInRole(user?.role)) return BUILT_IN_ROLE_PERMISSIONS[user.role];
  if (!Array.isArray(user?.permissions)) return [];
  return ALL_PERMISSIONS.filter((item) => user.permissions.includes(item));
}

/**
 * Whether someone holding `held` may give out, or change a user who holds,
 * `wanted`: they must hold every one of those permissions themselves.
 * What every default user holds is not counted, so someone who manages users
 * can always create and change default users.
 * @param {readonly string[]} held
 * @param {readonly string[]} wanted
 * @returns {boolean}
 */
function canGrant(held, wanted) {
  return wanted
    .filter((permission) => !DEFAULT_PERMISSIONS.includes(permission))
    .every((permission) => held.includes(permission));
}

/**
 * @param {{role?: string}|null} user
 * @param {string} permission - One of `PERMISSIONS`.
 * @returns {boolean}
 */
function userCan(user, permission) {
  if (!isPermission(permission))
    throw new Error(`Unknown permission "${permission}"`);
  return permissionsFor(user).includes(permission);
}

module.exports = {
  PERMISSIONS,
  ALL_PERMISSIONS,
  MANAGER_PERMISSIONS,
  ADMIN_TIER_PERMISSIONS,
  DEFAULT_PERMISSIONS,
  BUILT_IN_ROLE_PERMISSIONS,
  isPermission,
  isBuiltInRole,
  canGrant,
  permissionsFor,
  userCan,
};
