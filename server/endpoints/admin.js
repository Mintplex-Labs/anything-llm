const { ApiKey } = require("../models/apiKeys");
const { BrowserExtensionApiKey } = require("../models/browserExtensionApiKey");
const { Document } = require("../models/documents");
const { EventLogs } = require("../models/eventLogs");
const { Invite } = require("../models/invite");
const { Role } = require("../models/role");
const { SystemSettings } = require("../models/systemSettings");
const { User } = require("../models/user");
const { DocumentVectors } = require("../models/vectors");
const { Workspace } = require("../models/workspace");
const { WorkspaceChats } = require("../models/workspaceChats");
const {
  getVectorDbClass,
  getEmbeddingEngineSelection,
} = require("../utils/helpers");
const {
  validRoleSelection,
  canModifyAdmin,
  validCanModify,
  canIssueInvite,
} = require("../utils/helpers/admin");
const { reqBody, userFromSession, safeJsonParse } = require("../utils/http");
const {
  strictMultiUserRoleValid,
  ROLES,
  flexPermissionValid,
  strictPermissionValid,
  PERMISSIONS,
} = require("../utils/middleware/multiUserProtected");
const { validatedRequest } = require("../utils/middleware/validatedRequest");
const {
  SYSTEM_SETTINGS_PERMISSIONS,
  canAccessSystemSetting,
  allowedUpdates,
} = require("../utils/permissions/settingsAccess");
const ImportedPlugin = require("../utils/agents/imported");
const {
  simpleSSOLoginDisabledMiddleware,
} = require("../utils/middleware/simpleSSOEnabled");
const {
  workspaceDeletionProtection,
} = require("../utils/middleware/workspaceDeletionProtection");
const { previewRetentionPolicy } = require("../utils/retention");

/**
 * @param {import("../utils/retention").RetentionPolicy} policy
 * @returns {Record<string, string|number>|{error: string}} the policy as settings, or why it is not valid
 */
function validRetentionSettings(policy) {
  try {
    return SystemSettings.retentionSettingsFrom(policy);
  } catch (e) {
    return { error: e.message };
  }
}

function adminEndpoints(app) {
  if (!app) return;

  app.get(
    "/admin/users",
    [
      validatedRequest,
      strictPermissionValid([
        PERMISSIONS.usersManage,
        PERMISSIONS.workspacesMembers,
      ]),
    ],
    async (_request, response) => {
      try {
        const users = await User.where();
        response.status(200).json({ users });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/admin/users/new",
    [validatedRequest, strictPermissionValid(PERMISSIONS.usersManage)],
    async (request, response) => {
      try {
        const currUser = await userFromSession(request, response);
        const newUserParams = reqBody(request);
        const roleValidation = await validRoleSelection(
          currUser,
          newUserParams
        );

        if (!roleValidation.valid) {
          response
            .status(200)
            .json({ user: null, error: roleValidation.error });
          return;
        }

        const { user: newUser, error } = await User.create(newUserParams);
        if (!!newUser) {
          await EventLogs.logEvent(
            "user_created",
            {
              userName: newUser.username,
              createdBy: currUser.username,
            },
            currUser.id
          );
        }

        response.status(200).json({ user: newUser, error });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/admin/user/:id",
    [validatedRequest, strictPermissionValid(PERMISSIONS.usersManage)],
    async (request, response) => {
      try {
        const currUser = await userFromSession(request, response);
        const { id } = request.params;
        const updates = reqBody(request);
        const user = await User.get({ id: Number(id) });
        if (!user) {
          response
            .status(200)
            .json({ success: false, error: "User not found." });
          return;
        }

        const canModify = validCanModify(currUser, user);
        if (!canModify.valid) {
          response.status(200).json({ success: false, error: canModify.error });
          return;
        }

        const roleValidation = await validRoleSelection(currUser, updates);
        if (!roleValidation.valid) {
          response
            .status(200)
            .json({ success: false, error: roleValidation.error });
          return;
        }

        const validAdminRoleModification = await canModifyAdmin(user, updates);
        if (!validAdminRoleModification.valid) {
          response
            .status(200)
            .json({ success: false, error: validAdminRoleModification.error });
          return;
        }

        const { success, error } = await User.update(user.id, updates);
        response.status(200).json({ success, error });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.delete(
    "/admin/user/:id",
    [validatedRequest, strictPermissionValid(PERMISSIONS.usersManage)],
    async (request, response) => {
      try {
        const currUser = await userFromSession(request, response);
        const { id } = request.params;
        const user = await User.get({ id: Number(id) });

        const canModify = validCanModify(currUser, user);
        if (!canModify.valid) {
          response.status(200).json({ success: false, error: canModify.error });
          return;
        }

        await BrowserExtensionApiKey.deleteAllForUser(Number(id));
        await User.delete({ id: Number(id) });
        await EventLogs.logEvent(
          "user_deleted",
          {
            userName: user.username,
            deletedBy: currUser.username,
          },
          currUser.id
        );
        response.status(200).json({ success: true, error: null });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.get(
    "/admin/invites",
    [validatedRequest, strictPermissionValid(PERMISSIONS.invitesManage)],
    async (request, response) => {
      try {
        const user = await userFromSession(request, response);
        const invites = await Invite.whereWithUsers();
        for (const invite of invites)
          if (!(await canIssueInvite(user, invite))) invite.code = null;
        response.status(200).json({ invites });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/admin/invite/new",
    [
      validatedRequest,
      strictPermissionValid(PERMISSIONS.invitesManage),
      simpleSSOLoginDisabledMiddleware,
    ],
    async (request, response) => {
      try {
        const user = await userFromSession(request, response);
        const body = reqBody(request);

        // An invite creates a default user unless it names a custom role,
        // which its creator must be allowed to give (see validRoleSelection).
        const role = body?.role || null;
        if (role !== null) {
          const roleValidation = Role.isValidName(role)
            ? await validRoleSelection(user, { role })
            : { valid: false, error: "Invalid role selection for invite." };
          if (!roleValidation.valid) {
            response
              .status(200)
              .json({ invite: null, error: roleValidation.error });
            return;
          }
        }

        // The invite can only add its user to workspaces its creator reaches.
        const workspaceIds = [];
        for (const id of body?.workspaceIds || [])
          if (await Workspace.userCanReach(user, id)) workspaceIds.push(id);

        const { invite, error } = await Invite.create({
          createdByUserId: user.id,
          workspaceIds,
          role,
        });
        if (!invite) {
          response.status(200).json({ invite: null, error });
          return;
        }

        await EventLogs.logEvent(
          "invite_created",
          {
            inviteId: invite.id,
            createdBy: response.locals?.user?.username,
          },
          response.locals?.user?.id
        );
        response.status(200).json({ invite, error });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.delete(
    "/admin/invite/:id",
    [validatedRequest, strictPermissionValid(PERMISSIONS.invitesManage)],
    async (request, response) => {
      try {
        const { id } = request.params;
        const { success, error } = await Invite.deactivate(id);
        await EventLogs.logEvent(
          "invite_deleted",
          { deletedBy: response.locals?.user?.username },
          response.locals?.user?.id
        );
        response.status(200).json({ success, error });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  // Anyone who manages users needs the roles to pick from.
  app.get(
    "/admin/roles",
    [validatedRequest, strictPermissionValid(PERMISSIONS.usersManage)],
    async (_request, response) => {
      try {
        response.status(200).json({ roles: await Role.all() });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/admin/roles/new",
    [validatedRequest, strictMultiUserRoleValid([ROLES.admin])],
    async (request, response) => {
      try {
        const currUser = await userFromSession(request, response);
        const { label, permissions } = reqBody(request);
        const { role, error } = await Role.create({ label, permissions });
        if (role)
          await EventLogs.logEvent(
            "role_created",
            {
              role: role.name,
              label: role.label,
              permissions: role.permissions,
              createdBy: currUser.username,
            },
            currUser.id
          );
        response.status(200).json({ role, error });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/admin/roles/:id",
    [validatedRequest, strictMultiUserRoleValid([ROLES.admin])],
    async (request, response) => {
      try {
        const currUser = await userFromSession(request, response);
        const { label, permissions } = reqBody(request);
        const updates = {};
        if (label !== undefined) updates.label = label;
        if (permissions !== undefined) updates.permissions = permissions;
        const { role, error } = await Role.update(request.params.id, updates);
        if (role)
          await EventLogs.logEvent(
            "role_updated",
            {
              role: role.name,
              label: role.label,
              permissions: role.permissions,
              updatedBy: currUser.username,
            },
            currUser.id
          );
        response.status(200).json({ role, error });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  // Users who hold the deleted role become default users.
  app.delete(
    "/admin/roles/:id",
    [validatedRequest, strictMultiUserRoleValid([ROLES.admin])],
    async (request, response) => {
      try {
        const currUser = await userFromSession(request, response);
        const role = await Role.get({ id: Number(request.params.id) });
        const { success, movedUsers, error } = await Role.delete(
          request.params.id
        );
        if (success)
          await EventLogs.logEvent(
            "role_deleted",
            {
              role: role?.name,
              label: role?.label,
              usersMovedToDefault: movedUsers,
              deletedBy: currUser.username,
            },
            currUser.id
          );
        response.status(200).json({ success, movedUsers, error });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.get(
    "/admin/workspaces",
    [validatedRequest, strictPermissionValid(PERMISSIONS.workspacesViewAll)],
    async (_request, response) => {
      try {
        const workspaces = await Workspace.whereWithUsers();
        response.status(200).json({ workspaces });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.get(
    "/admin/workspaces/:workspaceId/users",
    [validatedRequest, strictPermissionValid(PERMISSIONS.workspacesMembers)],
    async (request, response) => {
      try {
        const { workspaceId } = request.params;
        const user = await userFromSession(request, response);
        if (!(await Workspace.userCanReach(user, workspaceId))) {
          response.sendStatus(401).end();
          return;
        }

        const users = await Workspace.workspaceUsers(workspaceId);
        response.status(200).json({ users });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/admin/workspaces/new",
    [validatedRequest, strictPermissionValid(PERMISSIONS.workspacesCreate)],
    async (request, response) => {
      try {
        const user = await userFromSession(request, response);
        const { name } = reqBody(request);
        const { workspace, message: error } = await Workspace.new(
          name,
          user.id
        );
        response.status(200).json({ workspace, error });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/admin/workspaces/:workspaceId/update-users",
    [validatedRequest, strictPermissionValid(PERMISSIONS.workspacesMembers)],
    async (request, response) => {
      try {
        const { workspaceId } = request.params;
        const { userIds } = reqBody(request);
        const user = await userFromSession(request, response);
        if (!(await Workspace.userCanReach(user, workspaceId))) {
          response.sendStatus(401).end();
          return;
        }

        const { success, error } = await Workspace.updateUsers(
          workspaceId,
          userIds
        );
        response.status(200).json({ success, error });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.delete(
    "/admin/workspaces/:id",
    [
      validatedRequest,
      strictPermissionValid(PERMISSIONS.workspacesManage),
      workspaceDeletionProtection,
    ],
    async (request, response) => {
      try {
        const { id } = request.params;
        const VectorDb = getVectorDbClass();
        const user = await userFromSession(request, response);
        if (!(await Workspace.userCanReach(user, id))) {
          response.sendStatus(401).end();
          return;
        }

        const workspace = await Workspace.get({ id: Number(id) });
        if (!workspace) {
          response.sendStatus(404).end();
          return;
        }

        await WorkspaceChats.delete({ workspaceId: Number(workspace.id) });
        await DocumentVectors.deleteForWorkspace(Number(workspace.id));
        await Document.delete({ workspaceId: Number(workspace.id) });
        await Workspace.delete({ id: Number(workspace.id) });
        try {
          await VectorDb["delete-namespace"]({ namespace: workspace.slug });
        } catch (e) {
          console.error(e.message);
        }

        response.status(200).json({ success: true, error: null });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  // System preferences but only by array of labels
  app.get(
    "/admin/system-preferences-for",
    [validatedRequest, flexPermissionValid(SYSTEM_SETTINGS_PERMISSIONS)],
    async (request, response) => {
      try {
        const user = await userFromSession(request, response);
        const requestedSettings = {};
        const labels = request.query.labels?.split(",") || [];
        const needEmbedder = [
          "text_splitter_chunk_size",
          "max_embed_chunk_size",
        ];
        const noRecord = [
          "max_embed_chunk_size",
          "agent_sql_connections",
          "imported_agent_skills",
          "feature_flags",
          "meta_page_title",
          "meta_page_favicon",
        ];

        for (const label of labels) {
          // Skip any settings that are not explicitly defined as public
          if (!SystemSettings.publicFields.includes(label)) continue;

          // Only admins read every setting. Anyone else reads the settings
          // their permissions cover (see utils/permissions/settingsAccess.js).
          if (!canAccessSystemSetting(user, label)) continue;

          // Only get the embedder if the setting actually needs it
          let embedder = needEmbedder.includes(label)
            ? getEmbeddingEngineSelection()
            : null;
          // Only get the record from db if the setting actually needs it
          let setting = noRecord.includes(label)
            ? null
            : await SystemSettings.get({ label });

          switch (label) {
            case "footer_data":
              requestedSettings[label] = setting?.value ?? JSON.stringify([]);
              break;
            case "support_email":
              requestedSettings[label] = setting?.value || null;
              break;
            case "text_splitter_chunk_size":
              requestedSettings[label] =
                setting?.value || embedder?.embeddingMaxChunkLength || null;
              break;
            case "text_splitter_chunk_overlap":
              requestedSettings[label] = setting?.value || null;
              break;
            case "max_embed_chunk_size":
              requestedSettings[label] =
                embedder?.embeddingMaxChunkLength || 1000;
              break;
            case "agent_search_provider":
              requestedSettings[label] = setting?.value || null;
              break;
            case "agent_sql_connections":
              requestedSettings[label] =
                await SystemSettings.agent_sql_connections();
              break;
            case "default_agent_skills":
              requestedSettings[label] = safeJsonParse(setting?.value, []);
              break;
            case "disabled_agent_skills":
              requestedSettings[label] = safeJsonParse(setting?.value, []);
              break;
            case "disabled_context_search_skills":
              requestedSettings[label] = safeJsonParse(setting?.value, []);
              break;
            case "disabled_filesystem_skills":
              requestedSettings[label] = safeJsonParse(setting?.value, []);
              break;
            case "disabled_create_files_skills":
              requestedSettings[label] = safeJsonParse(setting?.value, []);
              break;
            case "disabled_gmail_skills":
              requestedSettings[label] = safeJsonParse(setting?.value, []);
              break;
            case "disabled_outlook_skills":
              requestedSettings[label] = safeJsonParse(setting?.value, []);
              break;
            case "disabled_google_calendar_skills":
              requestedSettings[label] = safeJsonParse(setting?.value, []);
              break;
            case "imported_agent_skills":
              requestedSettings[label] = ImportedPlugin.listImportedPlugins();
              break;
            case "custom_app_name":
              requestedSettings[label] = setting?.value || null;
              break;
            case "feature_flags":
              requestedSettings[label] =
                (await SystemSettings.getFeatureFlags()) || {};
              break;
            case "meta_page_title":
              requestedSettings[label] =
                await SystemSettings.getValueOrFallback({ label }, null);
              break;
            case "meta_page_favicon":
              requestedSettings[label] =
                await SystemSettings.getValueOrFallback({ label }, null);
              break;
            case "memory_auto_extraction":
              requestedSettings[label] = setting?.value ?? "false";
              break;
            default:
              break;
          }
        }

        response.status(200).json({ settings: requestedSettings });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/admin/system-preferences",
    [validatedRequest, flexPermissionValid(SYSTEM_SETTINGS_PERMISSIONS)],
    async (request, response) => {
      try {
        const user = await userFromSession(request, response);
        // Only admins can update all supportedFields without restriction.
        // Anyone else can update the settings their permissions cover
        // (see utils/permissions/settingsAccess.js). Other keys are dropped.
        const updates = allowedUpdates(
          user,
          reqBody(request),
          canAccessSystemSetting
        );

        await SystemSettings.updateSettings(updates);
        response.status(200).json({ success: true, error: null });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.get(
    "/admin/retention-policy",
    [validatedRequest, strictMultiUserRoleValid([ROLES.admin])],
    async (_request, response) => {
      try {
        const policy = await SystemSettings.retentionPolicy();
        return response.status(200).json({ policy });
      } catch (e) {
        console.error(e);
        return response.sendStatus(500);
      }
    }
  );

  app.post(
    "/admin/retention-policy",
    [validatedRequest, strictMultiUserRoleValid([ROLES.admin])],
    async (request, response) => {
      try {
        const user = await userFromSession(request, response);
        const settings = validRetentionSettings(reqBody(request));
        if (settings.error)
          return response
            .status(400)
            .json({ success: false, error: settings.error });

        const { success, error } =
          await SystemSettings._updateSettings(settings);
        if (!success) return response.status(500).json({ success, error });

        await EventLogs.logEvent(
          "retention_policy_updated",
          SystemSettings.retentionPolicyFrom(settings),
          user?.id
        );
        return response.status(200).json({ success: true, error: null });
      } catch (e) {
        console.error(e);
        return response.sendStatus(500);
      }
    }
  );

  // How many rows the next run of the retention-policy job would remove
  // under the policy in the body, which does not have to be saved yet.
  app.post(
    "/admin/retention-policy/preview",
    [validatedRequest, strictMultiUserRoleValid([ROLES.admin])],
    async (request, response) => {
      try {
        const settings = validRetentionSettings(reqBody(request));
        if (settings.error)
          return response.status(400).json({ error: settings.error });

        const affected = await previewRetentionPolicy(
          SystemSettings.retentionPolicyFrom(settings)
        );
        return response.status(200).json({ affected, error: null });
      } catch (e) {
        console.error(e);
        return response.sendStatus(500);
      }
    }
  );

  app.get(
    "/admin/api-keys",
    [validatedRequest, strictPermissionValid(PERMISSIONS.apiKeysManage)],
    async (_request, response) => {
      try {
        const apiKeys = await ApiKey.whereWithUser({});
        return response.status(200).json({
          apiKeys,
          scopes: ApiKey.scopeList(),
          error: null,
        });
      } catch (error) {
        console.error(error);
        response.status(500).json({
          apiKey: null,
          error: "Could not find an API Keys.",
        });
      }
    }
  );

  app.post(
    "/admin/generate-api-key",
    [validatedRequest, strictPermissionValid(PERMISSIONS.apiKeysManage)],
    async (request, response) => {
      try {
        const user = await userFromSession(request, response);
        const {
          name = null,
          scopes = null,
          workspaceIds = null,
        } = reqBody(request);
        const { apiKey, error } = await ApiKey.create(user.id, name, {
          scopes,
          workspaceIds,
        });
        if (!apiKey) return response.status(400).json({ apiKey, error });
        await EventLogs.logEvent(
          "api_key_created",
          {
            createdBy: user?.username,
            name: apiKey?.name,
            scopes: ApiKey.scopesOf(apiKey),
          },
          user?.id
        );
        return response.status(200).json({
          apiKey,
          error,
        });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/admin/update-api-key/:id",
    [validatedRequest, strictPermissionValid(PERMISSIONS.apiKeysManage)],
    async (request, response) => {
      try {
        const { id } = request.params;
        if (!id || isNaN(Number(id))) return response.sendStatus(400);

        const user = await userFromSession(request, response);
        const { scopes = null, workspaceIds = null } = reqBody(request);
        const { apiKey, error } = await ApiKey.updateScopes(Number(id), {
          scopes,
          workspaceIds,
        });
        if (!apiKey) return response.status(400).json({ apiKey, error });
        await EventLogs.logEvent(
          "api_key_updated",
          {
            updatedBy: user?.username,
            name: apiKey.name,
            scopes: ApiKey.scopesOf(apiKey),
          },
          user?.id
        );
        return response.status(200).json({ apiKey, error });
      } catch (e) {
        console.error(e);
        response.sendStatus(500);
      }
    }
  );

  app.delete(
    "/admin/delete-api-key/:id",
    [validatedRequest, strictPermissionValid(PERMISSIONS.apiKeysManage)],
    async (request, response) => {
      try {
        const { id } = request.params;
        if (!id || isNaN(Number(id))) return response.sendStatus(400).end();
        await ApiKey.delete({ id: Number(id) });

        await EventLogs.logEvent(
          "api_key_deleted",
          { deletedBy: response.locals?.user?.username },
          response?.locals?.user?.id
        );
        return response.status(200).end();
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );
}

module.exports = { adminEndpoints };
