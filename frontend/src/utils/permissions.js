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

/** The roles that always exist. `admin` is not listed with permissions: it can do everything. */
export const BUILT_IN_ROLES = [
  { name: "default", label: "Default", permissions: DEFAULT_PERMISSIONS },
  { name: "manager", label: "Manager", permissions: MANAGER_PERMISSIONS },
  { name: "admin", label: "Administrator", permissions: ALL_PERMISSIONS },
];

/**
 * What each permission is called and what it lets a user do, in the order
 * the Roles page lists them. `group` is the heading it is listed under and
 * `warning` is shown for a permission that gives a lot of power.
 */
export const PERMISSION_GROUPS = [
  {
    key: "workspace",
    title: "Workspaces and users",
    description:
      "A manager holds all of these. A default user only attaches files to chats.",
  },
  {
    key: "system",
    title: "System administration",
    description:
      "Only administrators hold these by default. Give them out with care.",
  },
];

export const PERMISSION_DETAILS = [
  {
    group: "workspace",
    permission: PERMISSIONS.workspacesViewAll,
    title: "Access every workspace",
    description:
      "Open every workspace without being added to it. Without this, the role only reaches the workspaces a user is a member of, and its other workspace permissions only apply there.",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.workspacesCreate,
    title: "Create workspaces",
    description: "Create new workspaces. The creator becomes a member.",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.workspacesManage,
    title: "Manage workspace settings",
    description:
      "Change a workspace's settings and prompt, reset its vector database or delete it.",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.workspacesMembers,
    title: "Manage workspace members",
    description: "Choose which users belong to a workspace.",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.documentsAttach,
    title: "Attach files to chats",
    description:
      "Attach files and images to a chat. They are read for that chat only and are not added to the workspace's documents. Default users have this.",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.documentsManage,
    title: "Manage workspace documents",
    description:
      "Upload and embed documents into a workspace's knowledge base, remove them and use data connectors. The document library is shared, so this role sees every uploaded document on the instance.",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.usersManage,
    title: "Manage users",
    description:
      "Create, edit, suspend and delete users. They can only give out roles that hold no more than their own, and can never touch an administrator.",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.invitesManage,
    title: "Manage invites",
    description: "Create and deactivate invite links.",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.chatsViewAll,
    title: "View all chats",
    description: "View, export and delete the chats of every user.",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.customizationManage,
    title: "Customize the instance",
    description:
      "Change the instance's name, logo, footer links and other appearance settings.",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.browserExtensionManage,
    title: "Use the browser extension",
    description: "Create and use browser extension API keys.",
  },
  {
    group: "workspace",
    permission: PERMISSIONS.localModelsManage,
    title: "Manage built-in models",
    description:
      "Download and remove models for the built-in LLM engine, where it is enabled.",
  },
  {
    group: "system",
    permission: PERMISSIONS.aiProvidersManage,
    title: "Manage AI providers",
    description:
      "Change the LLM, vector database, embedder, text splitting, image generation, voice and transcription settings, and model routers.",
    warning:
      "This decides where every chat and document on the instance is sent, and exposes the provider settings.",
  },
  {
    group: "system",
    permission: PERMISSIONS.defaultSystemPromptManage,
    title: "Manage the default system prompt",
    description: "Change the system prompt new workspaces start with.",
  },
  {
    group: "system",
    permission: PERMISSIONS.promptVariablesManage,
    title: "Manage system prompt variables",
    description: "Create, edit and delete system prompt variables.",
  },
  {
    group: "system",
    permission: PERMISSIONS.agentSkillsManage,
    title: "Manage agent skills",
    description:
      "Turn agent skills on and off for the instance and configure them, and manage agent flows, MCP servers and imported skills.",
    warning:
      "MCP servers and imported skills run code on the server, so this is close to administrator access.",
  },
  {
    group: "system",
    permission: PERMISSIONS.communityHubManage,
    title: "Use the Community Hub",
    description:
      "Connect the instance to the Community Hub and import or publish items.",
    warning: "Imported agent skills run code on the server.",
  },
  {
    group: "system",
    permission: PERMISSIONS.embedsManage,
    title: "Manage chat embeds",
    description:
      "Create, edit and delete chat embed widgets for any workspace, and view and export their chats.",
  },
  {
    group: "system",
    permission: PERMISSIONS.eventLogsManage,
    title: "View event logs",
    description: "View and clear the instance's event logs.",
  },
  {
    group: "system",
    permission: PERMISSIONS.apiKeysManage,
    title: "Manage developer API keys",
    description: "Create and delete developer API keys.",
    warning:
      "A developer API key can do everything an administrator can, including creating administrators.",
  },
  {
    group: "system",
    permission: PERMISSIONS.mobileManage,
    title: "Manage AnythingLLM Mobile",
    description:
      "Pair and remove AnythingLLM Mobile devices. A paired device acts as the user who paired it.",
  },
];
