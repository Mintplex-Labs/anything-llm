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
 *  - manager: every permission.
 *  - default: none.
 *
 * A custom role (models/role.js) holds the permissions an admin picked for it.
 * Every permission here can be given to a custom role, so a custom role can
 * hold at most what a manager does. The user model reads a custom role's
 * permissions from the database and puts them on the user as `permissions`.
 * A role name that is neither built-in nor an existing custom role gets no
 * permissions, the same as default.
 *
 * Admin only features (LLM settings, API keys, agent skills, ...) are not
 * permissions. They stay behind `flexUserRoleValid([ROLES.admin])`.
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
  /** Upload, embed, organize and remove documents, and use data connectors. */
  documentsManage: "documents.manage",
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
});

const ALL_PERMISSIONS = Object.freeze(Object.values(PERMISSIONS));

/** What each built-in role holds. These lists are fixed. */
const BUILT_IN_ROLE_PERMISSIONS = Object.freeze({
  admin: ALL_PERMISSIONS,
  manager: ALL_PERMISSIONS,
  default: Object.freeze([]),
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
 * Whether one list of permissions holds everything in another.
 * @param {readonly string[]} held
 * @param {readonly string[]} wanted
 * @returns {boolean}
 */
function holdsAll(held, wanted) {
  return wanted.every((permission) => held.includes(permission));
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
  BUILT_IN_ROLE_PERMISSIONS,
  isPermission,
  isBuiltInRole,
  holdsAll,
  permissionsFor,
  userCan,
};
