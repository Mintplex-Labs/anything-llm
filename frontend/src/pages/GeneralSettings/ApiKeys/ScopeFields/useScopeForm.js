import { useState } from "react";
import { FULL_ACCESS } from "../scopes";

/**
 * State for the scope checkboxes and workspace limit of an API key form.
 * @param {Object} [initial]
 * @param {string[]} [initial.scopes] - `["full"]` for a full access key
 * @param {number[]|null} [initial.workspaceIds] - Null when the key is not limited to specific workspaces
 * @returns {{
 *   fields: Object,
 *   valid: boolean,
 *   payload: {scopes: string[], workspaceIds: number[]|null},
 * }} `fields` are the props for ScopeFields, `payload` is the request body for creating or updating the key
 */
export default function useScopeForm({
  scopes: initialScopes = [FULL_ACCESS],
  workspaceIds: initialWorkspaceIds = null,
} = {}) {
  const [scopes, setScopes] = useState(initialScopes);
  const [limited, setLimited] = useState(initialWorkspaceIds !== null);
  const [workspaceIds, setWorkspaceIds] = useState(initialWorkspaceIds ?? []);
  const fullAccess = scopes.includes(FULL_ACCESS);

  return {
    fields: {
      scopes,
      onScopesChange: setScopes,
      limited,
      onLimitedChange: setLimited,
      workspaceIds,
      onWorkspaceIdsChange: setWorkspaceIds,
    },
    valid:
      fullAccess ||
      (scopes.length > 0 && (!limited || workspaceIds.length > 0)),
    payload: fullAccess
      ? { scopes: [FULL_ACCESS], workspaceIds: null }
      : { scopes, workspaceIds: limited ? workspaceIds : null },
  };
}
