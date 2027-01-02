/**
 * Permissions: what a signed in user may do in multi-user mode, beyond chatting
 * in the workspaces they belong to.
 *
 * The server owns this list (server/utils/permissions/index.js) and a server
 * test fails when the two differ. The server sends each user's permissions on
 * the user object, and the UI asks `userCan(user, PERMISSIONS.x)` to decide what
 * to show. Never compare role names for this; the only role the UI checks by
 * name is admin, with `isAdmin(user)`, for the few things that stay admin
 * only (managing roles, experimental features, privacy).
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

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

/**
 * System administration permissions. Of the built-in roles only admin holds
 * these. A custom role can be given them.
 */
const ADMIN_TIER_PERMISSIONS = [
  PERMISSIONS.aiProvidersManage,
  PERMISSIONS.defaultSystemPromptManage,
  PERMISSIONS.promptVariablesManage,
  PERMISSIONS.agentSkillsManage,
  PERMISSIONS.communityHubManage,
  PERMISSIONS.embedsManage,
  PERMISSIONS.eventLogsManage,
  PERMISSIONS.apiKeysManage,
  PERMISSIONS.mobileManage,
];

/** Everything a manager can do. */
const MANAGER_PERMISSIONS = ALL_PERMISSIONS.filter(
  (permission) => !ADMIN_TIER_PERMISSIONS.includes(permission)
);

/**
 * What a default user can do beyond chatting. Every built-in role holds
 * these. A custom role can be made without them.
 */
export const DEFAULT_PERMISSIONS = [PERMISSIONS.documentsAttach];

/**
 * Only for a user object saved before the server started sending
 * `permissions`. It is replaced by the server's list on the next refresh.
 */
const BUILT_IN_ROLE_PERMISSIONS = {
  admin: ALL_PERMISSIONS,
  manager: MANAGER_PERMISSIONS,
  default: DEFAULT_PERMISSIONS,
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
 * Whether the user may open the admin only pages. With no user the app is in
 * single-user mode, where everything is allowed.
 * @param {{role?: string}|null} user
 * @returns {boolean}
 */
export function isAdmin(user) {
  if (!user) return true;
  return user.role === "admin";
}

/**
 * Whether someone holding `held` may give out, or change a user who holds,
 * `wanted`: they must hold every one of those permissions themselves.
 * What every default user holds is not counted, so someone who manages users
 * can always create and change default users. The server enforces the same rule.
 * @param {string[]} held
 * @param {string[]} wanted
 * @returns {boolean}
 */
export function canGrant(held, wanted) {
  return wanted
    .filter((permission) => !DEFAULT_PERMISSIONS.includes(permission))
    .every((permission) => held.includes(permission));
}

/** The roles that always exist. Their names are in the locale files under `roles.builtin.<name>.label`. */
export const BUILT_IN_ROLES = [
  { name: "default", permissions: DEFAULT_PERMISSIONS },
  { name: "manager", permissions: MANAGER_PERMISSIONS },
  { name: "admin", permissions: ALL_PERMISSIONS },
];

/**
 * The permissions in the order the Roles page lists them, and the heading
 * (`group`) each is listed under. Their text is in the locale files under
 * `roles.permission.<key>` (`title`, `description` and, where `warning` is
 * set, `warning` for a permission that gives a lot of power) and the group
 * text under `roles.groups.<group>`.
 */
export const PERMISSION_GROUPS = ["workspace", "system"];

export const PERMISSION_DETAILS = [
  {
    group: "workspace",
    permission: PERMISSIONS.workspacesViewAll,
    key: "workspacesViewAll",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.workspacesCreate,
    key: "workspacesCreate",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.workspacesManage,
    key: "workspacesManage",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.workspacesMembers,
    key: "workspacesMembers",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.documentsAttach,
    key: "documentsAttach",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.documentsManage,
    key: "documentsManage",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.documentsViewAll,
    key: "documentsViewAll",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.usersManage,
    key: "usersManage",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.invitesManage,
    key: "invitesManage",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.chatsViewAll,
    key: "chatsViewAll",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.customizationManage,
    key: "customizationManage",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.browserExtensionManage,
    key: "browserExtensionManage",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.localModelsManage,
    key: "localModelsManage",
  },
  {
    group: "system",
    permission: PERMISSIONS.aiProvidersManage,
    key: "aiProvidersManage",
    warning: true,
  },
  {
    group: "system",
    permission: PERMISSIONS.defaultSystemPromptManage,
    key: "defaultSystemPromptManage",
  },
  {
    group: "system",
    permission: PERMISSIONS.promptVariablesManage,
    key: "promptVariablesManage",
  },
  {
    group: "system",
    permission: PERMISSIONS.agentSkillsManage,
    key: "agentSkillsManage",
    warning: true,
  },
  {
    group: "system",
    permission: PERMISSIONS.communityHubManage,
    key: "communityHubManage",
    warning: true,
  },
  {
    group: "system",
    permission: PERMISSIONS.embedsManage,
    key: "embedsManage",
  },
  {
    group: "system",
    permission: PERMISSIONS.eventLogsManage,
    key: "eventLogsManage",
  },
  {
    group: "system",
    permission: PERMISSIONS.apiKeysManage,
    key: "apiKeysManage",
    warning: true,
  },
  {
    group: "system",
    permission: PERMISSIONS.mobileManage,
    key: "mobileManage",
  },
];
