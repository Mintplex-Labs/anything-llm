const { EmbedChats } = require("../models/embedChats");
const { EmbedConfig } = require("../models/embedConfig");
const { EventLogs } = require("../models/eventLogs");
const {
  reqBody,
  userFromSession,
  toBoundedInt,
  toValidNumber,
} = require("../utils/http");
const {
  validEmbedConfigId,
  scopedEmbedWorkspaceIds,
  canReachEmbedWorkspace,
} = require("../utils/middleware/embedMiddleware");
const {
  flexPermissionValid,
  PERMISSIONS,
} = require("../utils/middleware/multiUserProtected");
const { validatedRequest } = require("../utils/middleware/validatedRequest");
const {
  chatHistoryViewable,
} = require("../utils/middleware/chatHistoryViewable");

function embedManagementEndpoints(app) {
  if (!app) return;

  app.get(
    "/embeds",
    [validatedRequest, flexPermissionValid(PERMISSIONS.embedsManage)],
    async (request, response) => {
      try {
        const user = await userFromSession(request, response);
        const workspaceIds = await scopedEmbedWorkspaceIds(user, response);
        if (workspaceIds !== null && workspaceIds.length === 0) {
          response.status(200).json({ embeds: [] });
          return;
        }
        const clause =
          workspaceIds !== null ? { workspace_id: { in: workspaceIds } } : {};
        const embeds = await EmbedConfig.whereWithWorkspace(clause, null, {
          createdAt: "desc",
        });
        response.status(200).json({ embeds });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/embeds/new",
    [validatedRequest, flexPermissionValid(PERMISSIONS.embedsManage)],
    async (request, response) => {
      try {
        const user = await userFromSession(request, response);
        const data = reqBody(request);
        if (
          !(await canReachEmbedWorkspace(user, data?.workspace_id, response))
        ) {
          response.sendStatus(401).end();
          return;
        }
        const { embed, message: error } = await EmbedConfig.new(data, user?.id);
        await EventLogs.logEvent(
          "embed_created",
          { embedId: embed.id },
          user?.id
        );
        response.status(200).json({ embed, error });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/embed/update/:embedId",
    [
      validatedRequest,
      flexPermissionValid(PERMISSIONS.embedsManage),
      validEmbedConfigId,
    ],
    async (request, response) => {
      try {
        const user = await userFromSession(request, response);
        const { embedId } = request.params;
        const updates = reqBody(request);
        const embed = response.locals.embedConfig;
        if (
          !(await canReachEmbedWorkspace(user, embed?.workspace_id, response))
        ) {
          response.sendStatus(401).end();
          return;
        }
        const hasWorkspaceUpdate =
          updates != null &&
          typeof updates === "object" &&
          Object.hasOwn(updates, "workspace_id");
        if (
          hasWorkspaceUpdate &&
          toValidNumber(updates.workspace_id) !== embed?.workspace_id &&
          !(await canReachEmbedWorkspace(user, updates.workspace_id, response))
        ) {
          response.sendStatus(401).end();
          return;
        }
        const { success, error } = await EmbedConfig.update(embedId, updates);
        await EventLogs.logEvent("embed_updated", { embedId }, user?.id);
        response.status(200).json({ success, error });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.delete(
    "/embed/:embedId",
    [
      validatedRequest,
      flexPermissionValid(PERMISSIONS.embedsManage),
      validEmbedConfigId,
    ],
    async (request, response) => {
      try {
        const user = await userFromSession(request, response);
        const embed = response.locals.embedConfig;
        if (
          !(await canReachEmbedWorkspace(user, embed?.workspace_id, response))
        ) {
          response.sendStatus(401).end();
          return;
        }
        const { embedId } = request.params;
        await EmbedConfig.delete({ id: Number(embedId) });
        await EventLogs.logEvent("embed_deleted", { embedId }, user?.id);
        response.status(200).json({ success: true, error: null });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/embed/chats",
    [
      chatHistoryViewable,
      validatedRequest,
      flexPermissionValid(PERMISSIONS.embedsManage),
    ],
    async (request, response) => {
      try {
        const user = await userFromSession(request, response);
        const workspaceIds = await scopedEmbedWorkspaceIds(user, response);
        if (workspaceIds !== null && workspaceIds.length === 0) {
          response
            .status(200)
            .json({ chats: [], hasPages: false, totalChats: 0 });
          return;
        }
        const body = reqBody(request);
        const offset = toBoundedInt(body.offset, 0, { min: 0 });
        const limit = toBoundedInt(body.limit, 20, { min: 1 });
        const clause =
          workspaceIds !== null
            ? { embed_config: { workspace_id: { in: workspaceIds } } }
            : {};
        const embedChats = await EmbedChats.whereWithEmbedAndWorkspace(
          clause,
          limit,
          { id: "desc" },
          offset * limit
        );
        const totalChats = await EmbedChats.count(clause);
        const hasPages = totalChats > (offset + 1) * limit;
        response.status(200).json({ chats: embedChats, hasPages, totalChats });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.delete(
    "/embed/chats/:chatId",
    [validatedRequest, flexPermissionValid(PERMISSIONS.embedsManage)],
    async (request, response) => {
      try {
        const user = await userFromSession(request, response);
        const workspaceIds = await scopedEmbedWorkspaceIds(user, response);
        if (workspaceIds !== null && workspaceIds.length === 0) {
          response.status(200).json({ success: true, error: null });
          return;
        }
        const { chatId } = request.params;
        await EmbedChats.delete({
          id: Number(chatId),
          ...(workspaceIds !== null
            ? { embed_config: { workspace_id: { in: workspaceIds } } }
            : {}),
        });
        response.status(200).json({ success: true, error: null });
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );
}

module.exports = { embedManagementEndpoints };
