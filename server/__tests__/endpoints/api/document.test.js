/* eslint-env jest */
process.env.STORAGE_DIR = "/tmp/anythingllm-document-api-test";

jest.mock("uuid", () => ({ v4: () => "test-uuid", v5: () => "test-uuid-v5" }), {
  virtual: true,
});
jest.mock("../../../models/telemetry", () => ({ Telemetry: {} }));
jest.mock("../../../utils/middleware/validApiKey", () => ({
  validApiKey: (_request, _response, next) => next(),
}));
jest.mock("../../../utils/middleware/apiKeyScopes", () => ({
  validUploadWorkspaces: (_request, _response, next) => next(),
}));
jest.mock("../../../utils/files/multer", () => ({
  handleAPIFileUpload: (_request, _response, next) => next(),
}));
jest.mock("../../../utils/http", () => ({
  reqBody: (request) => request.body ?? {},
  safeJsonParse: (value, fallback) => {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  },
  queryParams: (request) => request.query ?? {},
}));
jest.mock("../../../models/eventLogs", () => ({ EventLogs: {} }));
jest.mock("../../../utils/collectorApi", () => ({ CollectorApi: {} }));
jest.mock("../../../models/documents", () => ({ Document: {} }));
jest.mock("../../../models/documentSyncQueue", () => ({
  DocumentSyncQueue: {},
}));
jest.mock("../../../utils/files/purgeDocument", () => ({
  purgeFolder: jest.fn(async () => {}),
}));
jest.mock("../../../utils/agents/aibitat/plugins/create-files/lib", () => ({}));

const { purgeFolder } = require("../../../utils/files/purgeDocument");
const { apiDocumentEndpoints } = require("../../../endpoints/api/document");

function removeFolderHandler() {
  const routes = {};
  const app = {};
  for (const method of ["get", "post", "put", "patch", "delete"]) {
    app[method] = (route, ...handlers) => {
      routes[`${method} ${route}`] = handlers[handlers.length - 1];
    };
  }
  apiDocumentEndpoints(app);
  return routes["delete /v1/document/remove-folder"];
}

async function callRemoveFolder(body) {
  const response = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    sendStatus(code) {
      this.statusCode = code;
      return this;
    },
    end() {
      return this;
    },
  };
  await removeFolderHandler()({ body }, response);
  return response;
}

describe("Developer API DELETE /v1/document/remove-folder", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => jest.restoreAllMocks());

  it.each([
    ["a missing name", {}],
    ["a non-string name", { name: 123 }],
    ["an empty name", { name: "" }],
    ["a name with a path separator", { name: "reports/2026" }],
  ])("answers 400 for %s and removes nothing", async (_label, body) => {
    const response = await callRemoveFolder(body);

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(purgeFolder).not.toHaveBeenCalled();
  });

  it("removes a named folder", async () => {
    const response = await callRemoveFolder({ name: "reports" });

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "Folder removed successfully",
    });
    expect(purgeFolder).toHaveBeenCalledWith("reports");
  });

  it("normalizes surrounding separators like create-folder does", async () => {
    const response = await callRemoveFolder({ name: "/reports/" });

    expect(response.statusCode).toBe(200);
    expect(purgeFolder).toHaveBeenCalledWith("reports");
  });
});
