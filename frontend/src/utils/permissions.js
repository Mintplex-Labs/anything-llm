/**
 * Permissions: what a signed in user may do in multi-user mode, beyond chatting
 * in the workspaces they belong to.
 *
 * The server owns this list (server/utils/permissions/index.js) and a server
 * test fails when the two differ. The server sends each user's permissions on
 * the user object, and the UI asks `userCan(user, PERMISSIONS.x)` to decide what
 * to show. Never compare role names for this; the only role the UI checks by
 * name is admin, with `isAdmin(user)`, for the admin only pages.
 *
 * These checks only decide what is shown. The server enforces every one.
 */
export const PERMISSIONS = Object.freeze({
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

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

/**
 * Only for a user object saved before the server started sending
 * `permissions`. It is replaced by the server's list on the next refresh.
 */
const BUILT_IN_ROLE_PERMISSIONS = {
  admin: ALL_PERMISSIONS,
  manager: ALL_PERMISSIONS,
  default: [],
};

/**
 * The permissions a user holds.
 * @param {{role?: string, permissions?: string[]}|null} user
 * @returns {string[]}
 */
export function permissionsFor(user) {
  if (Array.isArray(user?.permissions)) return user.permissions;
  return BUILT_IN_ROLE_PERMISSIONS[user?.role] ?? [];
}

/**
 * Whether the user may do something. With no user the app is in single-user
 * mode, where everything is allowed.
 * @param {{role?: string, permissions?: string[]}|null} user
 * @param {...string} permissions - One or more of `PERMISSIONS`. Holding any one is enough.
 * @returns {boolean}
 */
export function userCan(user, ...permissions) {
  if (!user) return true;
  const held = permissionsFor(user);
  return permissions.some((permission) => held.includes(permission));
}

/**
 * Whether the user holds any permission at all, so has something to manage.
 * With no user the app is in single-user mode, where everything is allowed.
 * @param {{role?: string, permissions?: string[]}|null} user
 * @returns {boolean}
 */
export function hasAnyPermission(user) {
  if (!user) return true;
  return permissionsFor(user).length > 0;
}

/**
 * Whether the user may open the admin only pages. With no user the app is in
 * single-user mode, where everything is allowed.
 * @param {{role?: string}|null} user
 * @returns {boolean}
 */
export function isAdmin(user) {
  if (!user) return true;
  return user.role === "admin";
}
