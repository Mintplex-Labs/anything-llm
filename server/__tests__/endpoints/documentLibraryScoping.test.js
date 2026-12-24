/* eslint-env jest */
const fs = require("fs");
const os = require("os");
const path = require("path");
const express = require("express");

const tmpStorage = fs.mkdtempSync(path.join(os.tmpdir(), "doc-route-scope-"));
process.env.STORAGE_DIR = tmpStorage;

const mockDocumentUpload = {
  isScoped: jest.fn(),
  visibleDocpathsFor: jest.fn(),
  canManageAll: jest.fn(),
  canDeleteFolder: jest.fn(),
  move: jest.fn().mockResolvedValue(true),
  record: jest.fn().mockResolvedValue(true),
  recordMany: jest.fn().mockResolvedValue(true),
  normalizeDocpath: (p) => (p ? String(p).replace(/\\/g, "/") : null),
};
jest.mock("../../models/documentUploads", () => ({
  DocumentUpload: mockDocumentUpload,
  normalizeDocpath: mockDocumentUpload.normalizeDocpath,
}));

const mockPurge = {
  purgeDocument: jest.fn().mockResolvedValue(undefined),
  purgeDocuments: jest.fn().mockResolvedValue(undefined),
  purgeFolder: jest.fn().mockResolvedValue(undefined),
};
jest.mock("../../utils/files/purgeDocument", () => mockPurge);

jest.mock("pkce-challenge", () => ({
  default: async () => ({ code_verifier: "", code_challenge: "" }),
}));

const mockDocumentModel = {
  where: jest.fn().mockResolvedValue([]),
  removeDocuments: jest.fn().mockResolvedValue(true),
  addDocuments: jest
    .fn()
    .mockResolvedValue({ failedToEmbed: [], errors: [], embedded: [] }),
};
jest.mock("../../models/documents", () => ({ Document: mockDocumentModel }));

const mockWorkspaceModel = {
  get: jest.fn().mockResolvedValue({ id: 1, slug: "ws-1" }),
  getWithUser: jest.fn().mockResolvedValue({ id: 1, slug: "ws-1" }),
};
jest.mock("../../models/workspace", () => ({ Workspace: mockWorkspaceModel }));

const mockFiles = {
  ...jest.requireActual("../../utils/files"),
  listFolders: jest.fn(() => ({
    name: "documents",
    type: "folder",
    items: [],
  })),
  getDocumentsByFolder: jest.fn(async (folder) => ({
    folder,
    documents: [],
    totalCount: 0,
    hasMore: false,
    code: 200,
    error: null,
  })),
  searchDocuments: jest.fn(async () => []),
  getDocumentsByDocPaths: jest.fn(async () => []),
};
jest.mock("../../utils/files", () => mockFiles);

jest.mock("../../utils/middleware/validatedRequest", () => ({
  validatedRequest: (_req, _res, next) => next(),
}));

const { PERMISSIONS } = require("../../utils/permissions");
const { systemEndpoints } = require("../../endpoints/system");
const { documentEndpoints } = require("../../endpoints/document");
const { workspaceEndpoints } = require("../../endpoints/workspaces");

function buildRoutes() {
  const app = express.Router();
  systemEndpoints(app);
  documentEndpoints(app);
  workspaceEndpoints(app);
  const routes = {};
  for (const layer of app.stack) {
    if (!layer.route) continue;
    for (const method of Object.keys(layer.route.methods)) {
      routes[`${method.toUpperCase()} ${layer.route.path}`] =
        layer.route.stack[layer.route.stack.length - 1].handle;
    }
  }
  return routes;
}

function makeRes(user, multiUserMode = true) {
  const res = {
    locals: { user, multiUserMode },
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    sendStatus(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    end() {
      return this;
    },
  };
  return res;
}

describe("document library route scoping", () => {
  const routes = buildRoutes();
  const scopedUser = {
    id: 42,
    role: "uploader",
    permissions: [PERMISSIONS.documentsManage],
  };
  const manager = { id: 2, role: "manager" };

  beforeEach(() => {
    jest.clearAllMocks();
    mockDocumentUpload.isScoped.mockImplementation((user) =>
      Boolean(user && user.role !== "admin" && user.role !== "manager")
    );
    mockDocumentUpload.visibleDocpathsFor.mockImplementation(async (user) =>
      user && user.role !== "admin" && user.role !== "manager"
        ? new Set(["custom-documents/own.json", "ws-1/embedded.json"])
        : null
    );
  });

  afterAll(() => {
    fs.rmSync(tmpStorage, { recursive: true, force: true });
  });

  it("passes visibleDocpaths to local-files, search, and by-docpaths", async () => {
    const res1 = makeRes(scopedUser);
    await routes["GET /system/local-files"]({ query: {} }, res1);
    expect(mockFiles.listFolders).toHaveBeenCalledWith(
      new Set(["custom-documents/own.json", "ws-1/embedded.json"])
    );

    const res2 = makeRes(manager);
    await routes["GET /system/local-files"]({ query: {} }, res2);
    expect(mockFiles.listFolders).toHaveBeenLastCalledWith(null);

    await routes["GET /system/local-files/search"](
      { query: { q: "notes" } },
      makeRes(scopedUser)
    );
    expect(mockFiles.searchDocuments).toHaveBeenCalledWith(
      "notes",
      new Set(["custom-documents/own.json", "ws-1/embedded.json"])
    );

    await routes["POST /system/local-files/by-docpaths"](
      {
        body: { docpaths: ["custom-documents/own.json", "other/secret.json"] },
      },
      makeRes(scopedUser)
    );
    expect(mockFiles.getDocumentsByDocPaths).toHaveBeenCalledWith(
      ["custom-documents/own.json", "other/secret.json"],
      new Set(["custom-documents/own.json", "ws-1/embedded.json"])
    );
  });

  it("blocks scoped users from deleting unowned documents or mixed folders", async () => {
    mockDocumentUpload.canManageAll.mockResolvedValue(false);
    mockDocumentUpload.canDeleteFolder.mockResolvedValue(false);

    const resDoc = makeRes(scopedUser);
    await routes["DELETE /system/remove-document"](
      { body: { name: "ws-1/embedded.json" } },
      resDoc
    );
    expect(resDoc.statusCode).toBe(403);
    expect(mockPurge.purgeDocument).not.toHaveBeenCalled();

    const resDocs = makeRes(scopedUser);
    await routes["DELETE /system/remove-documents"](
      { body: { names: ["custom-documents/own.json", "other/secret.json"] } },
      resDocs
    );
    expect(resDocs.statusCode).toBe(403);
    expect(mockPurge.purgeDocuments).not.toHaveBeenCalled();

    const resFolder = makeRes(scopedUser);
    await routes["DELETE /system/remove-folder"](
      { body: { name: "other-folder" } },
      resFolder
    );
    expect(resFolder.statusCode).toBe(403);
    expect(mockPurge.purgeFolder).not.toHaveBeenCalled();

    const resRemoveAndUnembed = makeRes(scopedUser);
    await routes["DELETE /workspace/:slug/remove-and-unembed"](
      {
        params: { slug: "ws-1" },
        body: { documentLocation: "ws-1/embedded.json" },
      },
      resRemoveAndUnembed
    );
    expect(resRemoveAndUnembed.statusCode).toBe(403);
    expect(mockPurge.purgeDocument).not.toHaveBeenCalled();
  });

  it("allows scoped users to delete their own uploaded documents", async () => {
    mockDocumentUpload.canManageAll.mockResolvedValue(true);
    const res = makeRes(scopedUser);
    await routes["DELETE /system/remove-document"](
      { body: { name: "custom-documents/own.json" } },
      res
    );
    expect(res.statusCode).toBe(200);
    expect(mockPurge.purgeDocument).toHaveBeenCalledWith(
      "custom-documents/own.json"
    );
  });

  it("guards move-files for scoped users and moves ownership records on success", async () => {
    mockDocumentUpload.canManageAll.mockResolvedValue(false);
    const deniedRes = makeRes(scopedUser);
    await routes["POST /document/move-files"](
      {
        body: {
          files: [{ from: "other/doc.json", to: "reports/doc.json" }],
        },
      },
      deniedRes
    );
    expect(deniedRes.statusCode).toBe(403);

    // Prepare real files for the allowed move test.
    const docsDir = path.join(tmpStorage, "documents");
    fs.mkdirSync(path.join(docsDir, "custom-documents"), { recursive: true });
    fs.mkdirSync(path.join(docsDir, "reports"), { recursive: true });
    fs.writeFileSync(path.join(docsDir, "custom-documents", "own.json"), "{}");

    mockDocumentUpload.canManageAll.mockResolvedValue(true);
    let resolveMove;
    const movedDone = new Promise((resolve) => {
      resolveMove = resolve;
    });
    const okRes = makeRes(scopedUser);
    okRes.json = (payload) => {
      okRes.body = payload;
      resolveMove();
      return okRes;
    };
    await routes["POST /document/move-files"](
      {
        body: {
          files: [
            { from: "custom-documents/own.json", to: "reports/own.json" },
          ],
        },
      },
      okRes
    );
    await movedDone;
    expect(okRes.statusCode).toBe(200);
    expect(mockDocumentUpload.move).toHaveBeenCalledWith(
      "custom-documents/own.json",
      "reports/own.json"
    );
  });

  it("does not let a move overwrite a document already at the destination", async () => {
    const docsDir = path.join(tmpStorage, "documents");
    fs.mkdirSync(path.join(docsDir, "custom-documents"), { recursive: true });
    fs.mkdirSync(path.join(docsDir, "victim-folder"), { recursive: true });
    fs.writeFileSync(
      path.join(docsDir, "custom-documents", "mine.json"),
      '{"owner":"scoped"}'
    );
    fs.writeFileSync(
      path.join(docsDir, "victim-folder", "theirs.json"),
      '{"owner":"other"}'
    );

    mockDocumentUpload.canManageAll.mockResolvedValue(true);
    let resolveMove;
    const moveDone = new Promise((resolve) => {
      resolveMove = resolve;
    });
    const res = makeRes(scopedUser);
    res.json = (payload) => {
      res.body = payload;
      resolveMove();
      return res;
    };
    await routes["POST /document/move-files"](
      {
        body: {
          files: [
            {
              from: "custom-documents/mine.json",
              to: "victim-folder/theirs.json",
            },
          ],
        },
      },
      res
    );
    await moveDone;

    expect(res.statusCode).toBe(500);
    expect(
      fs.readFileSync(
        path.join(docsDir, "victim-folder", "theirs.json"),
        "utf8"
      )
    ).toBe('{"owner":"other"}');
    expect(
      fs.existsSync(path.join(docsDir, "custom-documents", "mine.json"))
    ).toBe(true);
  });

  it("allows scoped users to un-embed non-owned docs from their workspace while blocking adds of invisible docs", async () => {
    const unembedRes = makeRes(scopedUser);
    await routes["POST /workspace/:slug/update-embeddings"](
      {
        params: { slug: "ws-1" },
        body: { adds: [], deletes: ["ws-1/embedded.json"] },
      },
      unembedRes
    );
    expect(unembedRes.statusCode).toBe(200);
    expect(mockDocumentModel.removeDocuments).toHaveBeenCalledWith(
      { id: 1, slug: "ws-1" },
      ["ws-1/embedded.json"],
      scopedUser.id
    );

    mockDocumentModel.addDocuments.mockClear();
    const addForbiddenRes = makeRes(scopedUser);
    await routes["POST /workspace/:slug/update-embeddings"](
      {
        params: { slug: "ws-1" },
        body: { adds: ["other/secret.json"], deletes: [] },
      },
      addForbiddenRes
    );
    expect(addForbiddenRes.statusCode).toBe(403);
    expect(mockDocumentModel.addDocuments).not.toHaveBeenCalled();
  });
});
