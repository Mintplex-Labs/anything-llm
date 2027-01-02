const path = require("path");
const { Telemetry } = require("../../models/telemetry");
const { DocumentUpload } = require("../../models/documentUploads");
const { CollectorApi } = require("../../utils/collectorApi");
const {
  flexPermissionValid,
  PERMISSIONS,
} = require("../../utils/middleware/multiUserProtected");
const { validatedRequest } = require("../../utils/middleware/validatedRequest");
const {
  isSupportedRepoProvider,
} = require("../../utils/middleware/isSupportedRepoProviders");

async function recordExtensionUploads(responseFromProcessor, userId) {
  if (!userId || !responseFromProcessor?.success) return;

  if (
    Array.isArray(responseFromProcessor.documents) &&
    responseFromProcessor.documents.length > 0
  ) {
    await DocumentUpload.recordMany(
      responseFromProcessor.documents.map((doc) => doc?.location),
      userId
    );
    return;
  }

  const data = responseFromProcessor.data;
  if (Array.isArray(data?.docpaths) && data.docpaths.length > 0) {
    await DocumentUpload.recordMany(data.docpaths, userId);
    return;
  }

  if (Array.isArray(data) && data.length > 0) {
    const locations = data.map((item) => item?.location).filter(Boolean);
    if (locations.length > 0) {
      await DocumentUpload.recordMany(locations, userId);
      return;
    }
  }

  if (typeof data?.destination === "string" && data.destination.trim()) {
    await DocumentUpload.recordFolder(path.basename(data.destination), userId);
  }
}

function extensionEndpoints(app) {
  if (!app) return;

  app.post(
    "/ext/:repo_platform/branches",
    [
      validatedRequest,
      flexPermissionValid(PERMISSIONS.documentsManage),
      isSupportedRepoProvider,
    ],
    async (request, response) => {
      try {
        const { repo_platform } = request.params;
        const responseFromProcessor =
          await new CollectorApi().forwardExtensionRequest({
            endpoint: `/ext/${repo_platform}-repo/branches`,
            method: "POST",
            body: request.body,
          });
        response.status(200).json(responseFromProcessor);
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/ext/:repo_platform/repo",
    [
      validatedRequest,
      flexPermissionValid(PERMISSIONS.documentsManage),
      isSupportedRepoProvider,
    ],
    async (request, response) => {
      try {
        const { repo_platform } = request.params;
        const responseFromProcessor =
          await new CollectorApi().forwardExtensionRequest({
            endpoint: `/ext/${repo_platform}-repo`,
            method: "POST",
            body: request.body,
          });
        await recordExtensionUploads(
          responseFromProcessor,
          response.locals?.user?.id
        );
        await Telemetry.sendTelemetry("extension_invoked", {
          type: `${repo_platform}_repo`,
        });
        response.status(200).json(responseFromProcessor);
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/ext/youtube/transcript",
    [validatedRequest, flexPermissionValid(PERMISSIONS.documentsManage)],
    async (request, response) => {
      try {
        const responseFromProcessor =
          await new CollectorApi().forwardExtensionRequest({
            endpoint: "/ext/youtube-transcript",
            method: "POST",
            body: request.body,
          });
        await recordExtensionUploads(
          responseFromProcessor,
          response.locals?.user?.id
        );
        await Telemetry.sendTelemetry("extension_invoked", {
          type: "youtube_transcript",
        });
        response.status(200).json(responseFromProcessor);
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/ext/confluence",
    [validatedRequest, flexPermissionValid(PERMISSIONS.documentsManage)],
    async (request, response) => {
      try {
        const responseFromProcessor =
          await new CollectorApi().forwardExtensionRequest({
            endpoint: "/ext/confluence",
            method: "POST",
            body: request.body,
          });
        await recordExtensionUploads(
          responseFromProcessor,
          response.locals?.user?.id
        );
        await Telemetry.sendTelemetry("extension_invoked", {
          type: "confluence",
        });
        response.status(200).json(responseFromProcessor);
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );
  app.post(
    "/ext/website-depth",
    [validatedRequest, flexPermissionValid(PERMISSIONS.documentsManage)],
    async (request, response) => {
      try {
        const responseFromProcessor =
          await new CollectorApi().forwardExtensionRequest({
            endpoint: "/ext/website-depth",
            method: "POST",
            body: request.body,
          });
        await recordExtensionUploads(
          responseFromProcessor,
          response.locals?.user?.id
        );
        await Telemetry.sendTelemetry("extension_invoked", {
          type: "website_depth",
        });
        response.status(200).json(responseFromProcessor);
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );
  app.post(
    "/ext/drupalwiki",
    [validatedRequest, flexPermissionValid(PERMISSIONS.documentsManage)],
    async (request, response) => {
      try {
        const responseFromProcessor =
          await new CollectorApi().forwardExtensionRequest({
            endpoint: "/ext/drupalwiki",
            method: "POST",
            body: request.body,
          });
        await recordExtensionUploads(
          responseFromProcessor,
          response.locals?.user?.id
        );
        await Telemetry.sendTelemetry("extension_invoked", {
          type: "drupalwiki",
        });
        response.status(200).json(responseFromProcessor);
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/ext/obsidian/vault",
    [validatedRequest, flexPermissionValid(PERMISSIONS.documentsManage)],
    async (request, response) => {
      try {
        const responseFromProcessor =
          await new CollectorApi().forwardExtensionRequest({
            endpoint: "/ext/obsidian/vault",
            method: "POST",
            body: request.body,
          });
        await recordExtensionUploads(
          responseFromProcessor,
          response.locals?.user?.id
        );
        await Telemetry.sendTelemetry("extension_invoked", {
          type: "obsidian_vault",
        });
        response.status(200).json(responseFromProcessor);
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );

  app.post(
    "/ext/paperless-ngx",
    [validatedRequest, flexPermissionValid(PERMISSIONS.documentsManage)],
    async (request, response) => {
      try {
        const responseFromProcessor =
          await new CollectorApi().forwardExtensionRequest({
            endpoint: "/ext/paperless-ngx",
            method: "POST",
            body: request.body,
          });
        await recordExtensionUploads(
          responseFromProcessor,
          response.locals?.user?.id
        );
        await Telemetry.sendTelemetry("extension_invoked", {
          type: "paperless_ngx",
        });
        response.status(200).json(responseFromProcessor);
      } catch (e) {
        console.error(e);
        response.sendStatus(500).end();
      }
    }
  );
}

module.exports = { extensionEndpoints };
