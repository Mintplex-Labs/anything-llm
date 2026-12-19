const { PERMISSIONS, userCan } = require("./index");

/**
 * Which permission lets a user read or write each key of the two settings
 * routes that take many kinds of settings:
 *
 *  - `/admin/system-preferences-for` and `/admin/system-preferences`
 *    (the `system_settings` table), by `SYSTEM_SETTING_PERMISSIONS`.
 *  - `/system/update-env` (provider settings kept in the environment), by
 *    `envKeyPermission`.
 *
 * Admins and single-user mode are not limited. Anyone else only gets the keys
 * their permissions cover, and a key with no entry here is admin only.
 */

const AGENT_SETTINGS = [
  "agent_search_provider",
  "agent_sql_connections",
  "default_agent_skills",
  "disabled_agent_skills",
  "disabled_context_search_skills",
  "disabled_filesystem_skills",
  "disabled_create_files_skills",
  "disabled_gmail_skills",
  "gmail_agent_config",
  "disabled_google_calendar_skills",
  "google_calendar_agent_config",
  "disabled_outlook_skills",
  "outlook_agent_config",
  "imported_agent_skills",
  "agent_clarifying_questions_enabled",
  "agent_clarifying_questions_max_per_turn",
];

const SYSTEM_SETTING_PERMISSIONS = Object.freeze({
  // These are the settings managers could always read and write.
  custom_app_name: PERMISSIONS.customizationManage,
  display_currency: PERMISSIONS.customizationManage,
  footer_data: PERMISSIONS.customizationManage,
  support_email: PERMISSIONS.customizationManage,
  meta_page_title: PERMISSIONS.customizationManage,
  meta_page_favicon: PERMISSIONS.customizationManage,
  theme_palettes: PERMISSIONS.customizationManage,

  ...Object.fromEntries(
    AGENT_SETTINGS.map((key) => [key, PERMISSIONS.agentSkillsManage])
  ),

  text_splitter_chunk_size: PERMISSIONS.aiProvidersManage,
  text_splitter_chunk_overlap: PERMISSIONS.aiProvidersManage,
  max_embed_chunk_size: PERMISSIONS.aiProvidersManage,

  default_system_prompt: PERMISSIONS.defaultSystemPromptManage,
  hub_api_key: PERMISSIONS.communityHubManage,
});

/** Every permission that opens the system settings routes for some key. */
const SYSTEM_SETTINGS_PERMISSIONS = Object.freeze([
  ...new Set(Object.values(SYSTEM_SETTING_PERMISSIONS)),
]);

/** Environment keys only an admin may change: they control sign in and telemetry. */
const ADMIN_ONLY_ENV_KEYS = ["AuthToken", "JWTSecret", "DisableTelemetry"];

/**
 * The permission that lets a user change an environment key through
 * `/system/update-env`. Agent keys (web search providers and agent limits)
 * belong to agent skills, everything else to the AI providers.
 * @param {string} key - A key of `KEY_MAPPING` in utils/helpers/updateENV.js.
 * @returns {string|null} Null when only an admin may change it.
 */
function envKeyPermission(key) {
  if (ADMIN_ONLY_ENV_KEYS.includes(key)) return null;
  if (String(key).startsWith("Agent")) return PERMISSIONS.agentSkillsManage;
  return PERMISSIONS.aiProvidersManage;
}

/** Every permission that opens `/system/update-env` for some key. */
const ENV_PERMISSIONS = Object.freeze([
  PERMISSIONS.aiProvidersManage,
  PERMISSIONS.agentSkillsManage,
]);

/**
 * Whether the user is limited to the keys their permissions cover.
 * @param {{role?: string}|null} user - Null in single-user mode.
 * @returns {boolean}
 */
function isLimited(user) {
  return !!user && user.role !== "admin";
}

/**
 * @param {Object|null} user - Null in single-user mode.
 * @param {string} key - A `system_settings` label.
 * @returns {boolean}
 */
function canAccessSystemSetting(user, key) {
  if (!isLimited(user)) return true;
  const permission = SYSTEM_SETTING_PERMISSIONS[key];
  return !!permission && userCan(user, permission);
}

/**
 * Keeps only the keys the user may send to one of the settings routes.
 * @param {Object|null} user - Null in single-user mode.
 * @param {Object} updates
 * @param {(user: Object, key: string) => boolean} allowed
 * @returns {Object}
 */
function allowedUpdates(user, updates = {}, allowed) {
  return Object.fromEntries(
    Object.entries(updates).filter(([key]) => allowed(user, key))
  );
}

/**
 * @param {Object|null} user - Null in single-user mode.
 * @param {string} key - A key sent to `/system/update-env`.
 * @returns {boolean}
 */
function canUpdateEnvKey(user, key) {
  if (!isLimited(user)) return true;
  const permission = envKeyPermission(key);
  return !!permission && userCan(user, permission);
}

module.exports = {
  SYSTEM_SETTING_PERMISSIONS,
  SYSTEM_SETTINGS_PERMISSIONS,
  ENV_PERMISSIONS,
  canAccessSystemSetting,
  canUpdateEnvKey,
  allowedUpdates,
};
