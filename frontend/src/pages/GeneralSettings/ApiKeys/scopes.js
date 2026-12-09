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

/**
 * Request body for creating or updating a key from the scope form state.
 * @param {string[]} scopes
 * @param {boolean} limited - If the key is limited to `workspaceIds`
 * @param {number[]} workspaceIds
 * @returns {{scopes: string[], workspaceIds: number[]|null}}
 */
export function scopePayload(scopes, limited, workspaceIds) {
  if (scopes.includes(FULL_ACCESS))
    return { scopes: [FULL_ACCESS], workspaceIds: null };
  return { scopes, workspaceIds: limited ? workspaceIds : null };
}

/**
 * @param {string[]} scopes
 * @param {boolean} limited
 * @param {number[]} workspaceIds
 * @returns {boolean} If the scope form state can be saved
 */
export function validScopeSelection(scopes, limited, workspaceIds) {
  if (scopes.includes(FULL_ACCESS)) return true;
  return scopes.length > 0 && (!limited || workspaceIds.length > 0);
}
