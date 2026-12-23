import { API_BASE } from "@/utils/constants";
import { baseHeaders } from "@/utils/request";

/**
 * @typedef {Object} RetentionPolicy
 * @property {{enabled: boolean, days: number, mode: "truncate"|"delete"}} chats
 * @property {{enabled: boolean, days: number}} eventLogs
 */

const Admin = {
  // User Management
  users: async () => {
    return await fetch(`${API_BASE}/admin/users`, {
      method: "GET",
      headers: baseHeaders(),
    })
      .then((res) => res.json())
      .then((res) => res?.users || [])
      .catch((e) => {
        console.error(e);
        return [];
      });
  },
  newUser: async (data) => {
    return await fetch(`${API_BASE}/admin/users/new`, {
      method: "POST",
      headers: baseHeaders(),
      body: JSON.stringify(data),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error(e);
        return { user: null, error: e.message };
      });
  },
  updateUser: async (userId, data) => {
    return await fetch(`${API_BASE}/admin/user/${userId}`, {
      method: "POST",
      headers: baseHeaders(),
      body: JSON.stringify(data),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error(e);
        return { success: false, error: e.message };
      });
  },
  deleteUser: async (userId) => {
    return await fetch(`${API_BASE}/admin/user/${userId}`, {
      method: "DELETE",
      headers: baseHeaders(),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error(e);
        return { success: false, error: e.message };
      });
  },

  // Roles
  roles: async () => {
    return await fetch(`${API_BASE}/admin/roles`, {
      method: "GET",
      headers: baseHeaders(),
    })
      .then((res) => res.json())
      .then((res) => res?.roles || [])
      .catch((e) => {
        console.error(e);
        return [];
      });
  },
  newRole: async ({ label, permissions }) => {
    return await fetch(`${API_BASE}/admin/roles/new`, {
      method: "POST",
      headers: baseHeaders(),
      body: JSON.stringify({ label, permissions }),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error(e);
        return { role: null, error: e.message };
      });
  },
  updateRole: async (roleId, { label, permissions }) => {
    return await fetch(`${API_BASE}/admin/roles/${roleId}`, {
      method: "POST",
      headers: baseHeaders(),
      body: JSON.stringify({ label, permissions }),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error(e);
        return { role: null, error: e.message };
      });
  },
  deleteRole: async (roleId) => {
    return await fetch(`${API_BASE}/admin/roles/${roleId}`, {
      method: "DELETE",
      headers: baseHeaders(),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error(e);
        return { success: false, error: e.message };
      });
  },

  // Invitations
  invites: async () => {
    return await fetch(`${API_BASE}/admin/invites`, {
      method: "GET",
      headers: baseHeaders(),
    })
      .then((res) => res.json())
      .then((res) => res?.invites || [])
      .catch((e) => {
        console.error(e);
        return [];
      });
  },
  newInvite: async ({ role = null, workspaceIds = null }) => {
    return await fetch(`${API_BASE}/admin/invite/new`, {
      method: "POST",
      headers: baseHeaders(),
      body: JSON.stringify({
        role,
        workspaceIds,
      }),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error(e);
        return { invite: null, error: e.message };
      });
  },
  disableInvite: async (inviteId) => {
    return await fetch(`${API_BASE}/admin/invite/${inviteId}`, {
      method: "DELETE",
      headers: baseHeaders(),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error(e);
        return { success: false, error: e.message };
      });
  },

  // Workspaces Mgmt
  workspaces: async () => {
    return await fetch(`${API_BASE}/admin/workspaces`, {
      method: "GET",
      headers: baseHeaders(),
    })
      .then((res) => res.json())
      .then((res) => res?.workspaces || [])
      .catch((e) => {
        console.error(e);
        return [];
      });
  },
  workspaceUsers: async (workspaceId) => {
    return await fetch(`${API_BASE}/admin/workspaces/${workspaceId}/users`, {
      method: "GET",
      headers: baseHeaders(),
    })
      .then((res) => res.json())
      .then((res) => res?.users || [])
      .catch((e) => {
        console.error(e);
        return [];
      });
  },
  newWorkspace: async (name) => {
    return await fetch(`${API_BASE}/admin/workspaces/new`, {
      method: "POST",
      headers: baseHeaders(),
      body: JSON.stringify({ name }),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error(e);
        return { workspace: null, error: e.message };
      });
  },
  updateUsersInWorkspace: async (workspaceId, userIds = []) => {
    return await fetch(
      `${API_BASE}/admin/workspaces/${workspaceId}/update-users`,
      {
        method: "POST",
        headers: baseHeaders(),
        body: JSON.stringify({ userIds }),
      }
    )
      .then((res) => res.json())
      .catch((e) => {
        console.error(e);
        return { success: false, error: e.message };
      });
  },
  deleteWorkspace: async (workspaceId) => {
    return await fetch(`${API_BASE}/admin/workspaces/${workspaceId}`, {
      method: "DELETE",
      headers: baseHeaders(),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error(e);
        return { success: false, error: e.message };
      });
  },

  // System Preferences
  /**
   * Fetches system preferences by fields
   * @param {string[]} labels - Array of labels for settings
   * @returns {Promise<{settings: Object, error: string}>} - System preferences object
   */
  systemPreferencesByFields: async (labels = []) => {
    return await fetch(
      `${API_BASE}/admin/system-preferences-for?labels=${labels.join(",")}`,
      {
        method: "GET",
        headers: baseHeaders(),
      }
    )
      .then((res) => res.json())
      .catch((e) => {
        console.error(e);
        return null;
      });
  },
  updateSystemPreferences: async (updates = {}) => {
    return await fetch(`${API_BASE}/admin/system-preferences`, {
      method: "POST",
      headers: baseHeaders(),
      body: JSON.stringify(updates),
    })
      .then((res) => res.json())
      .catch((e) => {
        console.error(e);
        return { success: false, error: e.message };
      });
  },

  // Retention Policy
  /**
   * @returns {Promise<RetentionPolicy|null>} null when the policy could not be loaded
   */
  retentionPolicy: async () => {
    return await fetch(`${API_BASE}/admin/retention-policy`, {
      method: "GET",
      headers: baseHeaders(),
    })
      .then((res) => res.json())
      .then((res) => res?.policy || null)
      .catch((e) => {
        console.error(e);
        return null;
      });
  },
  /**
   * @param {RetentionPolicy} policy
   * @returns {Promise<{success: boolean, error: string|null}>}
   */
  updateRetentionPolicy: async (policy) => {
    return await fetch(`${API_BASE}/admin/retention-policy`, {
      method: "POST",
      headers: baseHeaders(),
      body: JSON.stringify(policy),
    })
      .then((res) => res.json())
      .catch((e) => ({ success: false, error: e.message }));
  },
  /**
   * How many rows the next run would remove under a policy that is not saved yet.
   * @param {RetentionPolicy} policy
   * @returns {Promise<{workspaceChats: number, embedChats: number, eventLogs: number}|null>} null when it could not be counted
   */
  previewRetentionPolicy: async (policy) => {
    return await fetch(`${API_BASE}/admin/retention-policy/preview`, {
      method: "POST",
      headers: baseHeaders(),
      body: JSON.stringify(policy),
    })
      .then((res) => res.json())
      .then((res) => res?.affected || null)
      .catch(() => null);
  },

  // API Keys
  getApiKeys: async function () {
    return fetch(`${API_BASE}/admin/api-keys`, {
      method: "GET",
      headers: baseHeaders(),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error(res.statusText || "Error fetching api keys.");
        }
        return res.json();
      })
      .catch((e) => {
        console.error(e);
        return { apiKeys: [], error: e.message };
      });
  },
  generateApiKey: async function (data = {}) {
    return fetch(`${API_BASE}/admin/generate-api-key`, {
      method: "POST",
      headers: baseHeaders(),
      body: JSON.stringify(data),
    })
      .then((res) => res.json().catch(() => ({})))
      .then((res) => {
        if (!res.apiKey)
          throw new Error(res.error || "Error generating api key.");
        return res;
      })
      .catch((e) => {
        console.error(e);
        return { apiKey: null, error: e.message };
      });
  },
  /**
   * Replaces the scopes and workspace limit of an API key.
   * @param {number} apiKeyId
   * @param {{scopes: string[]|null, workspaceIds: number[]|null}} data
   * @returns {Promise<{apiKey: Object|null, error: string|null}>}
   */
  updateApiKey: async function (apiKeyId, data = {}) {
    return fetch(`${API_BASE}/admin/update-api-key/${apiKeyId}`, {
      method: "POST",
      headers: baseHeaders(),
      body: JSON.stringify(data),
    })
      .then((res) => res.json().catch(() => ({})))
      .then(({ apiKey = null, error = null }) => ({
        apiKey,
        error: apiKey ? null : error || "Error updating api key.",
      }))
      .catch((e) => ({ apiKey: null, error: e.message }));
  },
  deleteApiKey: async function (apiKeyId = "") {
    return fetch(`${API_BASE}/admin/delete-api-key/${apiKeyId}`, {
      method: "DELETE",
      headers: baseHeaders(),
    })
      .then((res) => res.ok)
      .catch((e) => {
        console.error(e);
        return false;
      });
  },
};

export default Admin;
