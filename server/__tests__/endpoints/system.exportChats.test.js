/* eslint-env jest */

jest.mock("dotenv", () => ({ config: jest.fn() }), { virtual: true });
jest.mock("uuid", () => ({ v4: jest.fn(() => "test-uuid") }), {
  virtual: true,
});

jest.mock("../../utils/files", () => ({
  normalizePath: jest.fn(),
  isWithin: jest.fn(),
  listFolders: jest.fn(),
  getDocumentsByFolder: jest.fn(),
  searchDocuments: jest.fn(),
  getDocumentsByDocPaths: jest.fn(),
}));
jest.mock("../../utils/files/purgeDocument", () => ({
  purgeDocument: jest.fn(),
  purgeFolder: jest.fn(),
}));
jest.mock("../../utils/helpers", () => ({ getVectorDbClass: jest.fn() }));
jest.mock("../../utils/helpers/updateENV", () => ({
  updateENV: jest.fn(),
  dumpENV: jest.fn(),
}));
jest.mock("../../utils/files/multer", () => ({
  handleAssetUpload: jest.fn(),
  handlePfpUpload: jest.fn(),
  handleAudioUpload: jest.fn(),
}));
jest.mock("../../utils/files/logo", () => ({
  getDefaultFilename: jest.fn(),
  determineLogoFilepath: jest.fn(),
  fetchLogo: jest.fn(),
  validFilename: jest.fn(),
  renameLogoFile: jest.fn(),
  removeCustomLogo: jest.fn(),
  LOGO_FILENAME: "logo.png",
  isDefaultFilename: jest.fn(),
}));
jest.mock("../../models/telemetry", () => ({
  Telemetry: { sendTelemetry: jest.fn() },
}));
jest.mock("../../models/apiKeys", () => ({ ApiKey: {} }));
jest.mock("../../utils/helpers/customModels", () => ({
  getCustomModels: jest.fn(),
}));
jest.mock("../../models/workspaceChats", () => ({ WorkspaceChats: {} }));
jest.mock("../../models/workspaceThread", () => ({ WorkspaceThread: {} }));
jest.mock("../../models/workspaceParsedFiles", () => ({
  WorkspaceParsedFiles: {},
}));
jest.mock("../../utils/files/pfp", () => ({
  fetchPfp: jest.fn(),
  determinePfpFilepath: jest.fn(),
}));
jest.mock("../../utils/collectorApi", () => ({ CollectorApi: jest.fn() }));
jest.mock("../../utils/PasswordRecovery", () => ({
  recoverAccount: jest.fn(),
  resetPassword: jest.fn(),
  generateRecoveryCodes: jest.fn(),
}));
jest.mock("../../models/slashCommandsPresets", () => ({
  SlashCommandPresets: {},
}));
jest.mock("../../utils/EncryptionManager", () => ({
  EncryptionManager: jest.fn().mockImplementation(() => ({})),
}));
jest.mock("../../models/browserExtensionApiKey", () => ({
  BrowserExtensionApiKey: {},
}));
jest.mock("../../models/mobileDevice", () => ({ MobileDevice: {} }));
jest.mock("../../utils/middleware/simpleSSOEnabled", () => ({
  simpleSSOEnabled: jest.fn(),
  simpleSSOLoginDisabled: jest.fn(),
}));
jest.mock("../../models/temporaryAuthToken", () => ({
  TemporaryAuthToken: {},
}));
jest.mock("../../models/systemPromptVariables", () => ({
  SystemPromptVariables: {},
}));
jest.mock("../../utils/chats", () => ({ isReservedCommand: jest.fn() }));
jest.mock("../../models/agentSkillWhitelist", () => ({
  AgentSkillWhitelist: {},
}));
jest.mock("../../models/memory", () => ({ Memory: {} }));
jest.mock("../../utils/helpers/dummyHashCompare", () => ({
  dummyHashCompare: jest.fn(),
}));

const mockState = {
  multiUserMode: false,
  user: null,
};

jest.mock("../../models/systemSettings", () => ({
  SystemSettings: {
    isMultiUserMode: jest.fn(async () => mockState.multiUserMode),
  },
}));
jest.mock("../../models/user", () => ({
  User: {
    get: jest.fn(async () => mockState.user),
  },
}));
jest.mock("../../utils/http", () => ({
  reqBody: jest.fn((req) => req.body),
  makeJWT: jest.fn(),
  userFromSession: jest.fn(
    async (_req, res) => res?.locals?.user ?? mockState.user
  ),
  multiUserMode: jest.fn((res) => res?.locals?.multiUserMode),
  queryParams: jest.fn((req) => req.query),
  toBoundedInt: jest.fn(),
}));
jest.mock("../../utils/middleware/validatedRequest", () => ({
  validatedRequest: jest.fn(async (_req, res, next) => {
    res.locals.multiUserMode = mockState.multiUserMode;
    if (mockState.multiUserMode) res.locals.user = mockState.user;
    next();
  }),
}));

const mockExportChatsAsType = jest.fn(async (type = "jsonl") => ({
  contentType: "application/jsonl",
  data: `exported-${type}`,
}));
jest.mock("../../utils/helpers/chat/convertTo", () => ({
  exportChatsAsType: mockExportChatsAsType,
}));

const mockLogEvent = jest.fn().mockResolvedValue();
jest.mock("../../models/eventLogs", () => ({
  EventLogs: { logEvent: mockLogEvent },
}));

const { systemEndpoints } = require("../../endpoints/system");
const { ROLES } = require("../../utils/middleware/multiUserProtected");

function getExportChatsPipeline() {
  const routes = {};
  const app = {
    get: (routePath, ...args) => {
      routes[routePath] = args;
    },
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  };
  systemEndpoints(app);
  const [middlewares, handler] = routes["/system/export-chats"];
  return [...middlewares, handler];
}

async function runExportRequest(query = {}) {
  const pipeline = getExportChatsPipeline();
  const request = { query, header: jest.fn() };
  const response = {
    locals: {},
    statusCode: null,
    headers: {},
    body: undefined,
    ended: false,
    setHeader: jest.fn((name, value) => {
      response.headers[name] = value;
    }),
    status: jest.fn((code) => {
      response.statusCode = code;
      return response;
    }),
    sendStatus: jest.fn((code) => {
      response.statusCode = code;
      return response;
    }),
    send: jest.fn((payload) => {
      response.body = payload;
      return response;
    }),
    end: jest.fn(() => {
      response.ended = true;
      return response;
    }),
  };

  let idx = 0;
  async function next() {
    const fn = pipeline[idx++];
    if (!fn) return;
    await fn(request, response, next);
  }
  await next();
  return response;
}

describe("GET /system/export-chats", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.DISABLE_VIEW_CHAT_HISTORY;
    mockState.multiUserMode = false;
    mockState.user = null;
  });

  test("rejects embed chat export with 401 for manager in multi-user mode", async () => {
    mockState.multiUserMode = true;
    mockState.user = { id: 2, role: ROLES.manager };

    const res = await runExportRequest({ type: "jsonl", chatType: "embed" });

    expect(res.statusCode).toBe(401);
    expect(mockExportChatsAsType).not.toHaveBeenCalled();
    expect(mockLogEvent).not.toHaveBeenCalled();
  });

  test("rejects embed chat export with 401 for default user in multi-user mode", async () => {
    mockState.multiUserMode = true;
    mockState.user = { id: 3, role: ROLES.default };

    const res = await runExportRequest({ type: "json", chatType: "embed" });

    expect(res.statusCode).toBe(401);
    expect(mockExportChatsAsType).not.toHaveBeenCalled();
    expect(mockLogEvent).not.toHaveBeenCalled();
  });

  test("allows embed chat export for admin in multi-user mode", async () => {
    mockState.multiUserMode = true;
    mockState.user = { id: 1, role: ROLES.admin };

    const res = await runExportRequest({ type: "jsonl", chatType: "embed" });

    expect(res.statusCode).toBe(200);
    expect(res.body).toBe("exported-jsonl");
    expect(mockExportChatsAsType).toHaveBeenCalledWith("jsonl", "embed");
    expect(mockLogEvent).toHaveBeenCalledWith(
      "exported_chats",
      { type: "jsonl", chatType: "embed" },
      1
    );
  });

  test("allows workspace chat export for manager in multi-user mode", async () => {
    mockState.multiUserMode = true;
    mockState.user = { id: 2, role: ROLES.manager };

    const res = await runExportRequest({ type: "csv", chatType: "workspace" });

    expect(res.statusCode).toBe(200);
    expect(res.body).toBe("exported-csv");
    expect(mockExportChatsAsType).toHaveBeenCalledWith("csv", "workspace");
    expect(mockLogEvent).toHaveBeenCalledWith(
      "exported_chats",
      { type: "csv", chatType: "workspace" },
      2
    );
  });

  test("allows default workspace export when chatType is omitted for manager", async () => {
    mockState.multiUserMode = true;
    mockState.user = { id: 2, role: ROLES.manager };

    const res = await runExportRequest({ type: "jsonl" });

    expect(res.statusCode).toBe(200);
    expect(mockExportChatsAsType).toHaveBeenCalledWith("jsonl", "workspace");
  });

  test("allows embed chat export in single-user mode", async () => {
    mockState.multiUserMode = false;
    mockState.user = null;

    const res = await runExportRequest({ type: "jsonl", chatType: "embed" });

    expect(res.statusCode).toBe(200);
    expect(mockExportChatsAsType).toHaveBeenCalledWith("jsonl", "embed");
    expect(mockLogEvent).toHaveBeenCalledWith(
      "exported_chats",
      { type: "jsonl", chatType: "embed" },
      undefined
    );
  });
});
