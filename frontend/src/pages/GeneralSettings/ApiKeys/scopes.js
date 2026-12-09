import { safeJsonParse } from "@/utils/request";

export const FULL_ACCESS = "full";

/**
 * The server lists the scopes a key can hold. A scope with no translation
 * yet is shown by its id.
 * @param {Function} t - i18next translate function
 * @param {string} scope
 * @returns {string}
 */
export const scopeLabel = (t, scope) =>
  t(`api.scopes.${scope}`, { defaultValue: scope });

/**
 * @param {Function} t - i18next translate function
 * @param {string} scope
 * @returns {string}
 */
export const scopeHint = (t, scope) =>
  t(`api.modal.scope.helper.${scope}`, { defaultValue: "" });

/**
 * @param {{scope: string|null, scopeConfig: string|null}} apiKey
 * @returns {{scopes: string[], workspaceIds: number[]|null}} `workspaceIds` is null when the key can access every workspace
 */
export function parseKeyScopes(apiKey) {
  if (apiKey.scope === null || apiKey.scope === undefined)
    return { scopes: [FULL_ACCESS], workspaceIds: null };

  const scopes = safeJsonParse(apiKey.scope, []);
  return {
    scopes: Array.isArray(scopes) ? scopes : [],
    workspaceIds: parseWorkspaceIds(apiKey.scopeConfig),
  };
}

function parseWorkspaceIds(scopeConfig) {
  if (scopeConfig === null || scopeConfig === undefined) return null;
  const ids = safeJsonParse(scopeConfig, {})?.workspaceIds;
  return Array.isArray(ids) ? ids : [];
}
