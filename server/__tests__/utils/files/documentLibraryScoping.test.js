/* eslint-env jest */
const { EventEmitter } = require("events");
const fs = require("fs");
const os = require("os");
const path = require("path");

const tmpStorage = fs.mkdtempSync(
  path.join(os.tmpdir(), "doc-library-scope-")
);
process.env.STORAGE_DIR = tmpStorage;

const mockSpawn = jest.fn();
jest.mock("child_process", () => ({
  ...jest.requireActual("child_process"),
  spawn: (...args) => mockSpawn(...args),
}));
jest.mock("@vscode/ripgrep", () => ({ rgPath: "mock-rg" }), { virtual: true });

jest.mock("../../../models/documents", () => ({
  Document: {
    where: jest.fn().mockResolvedValue([]),
    removeDocuments: jest.fn().mockResolvedValue(true),
  },
}));
jest.mock("../../../models/documentSyncQueue", () => ({
  DocumentSyncQueue: {
    enabled: jest.fn().mockResolvedValue(false),
    canWatch: jest.fn().mockReturnValue(false),
  },
}));
const mockDocumentUpload = {
  delete: jest.fn().mockResolvedValue(true),
  deleteByFolder: jest.fn().mockResolvedValue(true),
  normalizeDocpath: (p) =>
    p ? path.posix.normalize(String(p).trim().replace(/\\/g, "/")).replace(/^\/+/, "") : null,
};
jest.mock("../../../models/documentUploads", () => ({
  DocumentUpload: mockDocumentUpload,
  normalizeDocpath: mockDocumentUpload.normalizeDocpath,
}));
jest.mock("../../../models/workspace", () => ({
  Workspace: {
    where: jest.fn().mockResolvedValue([]),
  },
}));

const {
  listFolders,
  getDocumentsByFolder,
  getDocumentsByDocPaths,
  searchDocuments,
} = require("../../../utils/files");
const {
  purgeDocuments,
  purgeFolder,
} = require("../../../utils/files/purgeDocument");

const docsDir = path.join(tmpStorage, "documents");

function writeDoc(folder, filename, title = filename, content = title) {
  const dir = path.join(docsDir, folder);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, filename),
    JSON.stringify({
      id: `${folder}-${filename}`,
      url: `file:///${folder}/${filename}`,
      title,
      docAuthor: "tester",
      description: "desc",
      docSource: "test",
      chunkSource: `${folder}/${filename}`,
      published: "2026-01-01",
      wordCount: 5,
      pageContent: content,
      token_count_estimate: 10,
    })
  );
}

describe("document library scoping helpers", () => {
  beforeAll(() => {
    writeDoc("custom-documents", "own.json", "Own Doc", "shared-keyword");
    writeDoc("custom-documents", "other.json", "Other Doc", "shared-keyword");
    writeDoc("team-a", "a1.json", "Team A 1", "shared-keyword");
    writeDoc("team-a", "a2.json", "Team A 2", "shared-keyword");
    writeDoc("team-b", "secret.json", "Team B Secret", "shared-keyword");
    fs.mkdirSync(path.join(docsDir, "empty-folder"), { recursive: true });
  });

  afterAll(() => {
    fs.rmSync(tmpStorage, { recursive: true, force: true });
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("listFolders returns all folders when unrestricted and filters empty/hidden folders when scoped", () => {
    const all = listFolders(null);
    expect(all.items.map((f) => [f.name, f.fileCount])).toEqual([
      ["custom-documents", 2],
      ["empty-folder", 0],
      ["team-a", 2],
      ["team-b", 1],
    ]);

    const visible = new Set(["custom-documents/own.json", "team-a/a1.json"]);
    const scoped = listFolders(visible);
    expect(scoped.items.map((f) => [f.name, f.fileCount])).toEqual([
      ["custom-documents", 1],
      ["team-a", 1],
    ]);
  });

  it("getDocumentsByFolder filters before pagination and reports accurate totals", async () => {
    const visible = new Set(["team-a/a2.json"]);
    const result = await getDocumentsByFolder(
      "team-a",
      { offset: 0, limit: 1 },
      visible
    );
    expect(result.code).toBe(200);
    expect(result.totalCount).toBe(1);
    expect(result.hasMore).toBe(false);
    expect(result.documents.map((d) => d.name)).toEqual(["a2.json"]);

    const hidden = await getDocumentsByFolder(
      "team-b",
      { offset: 0, limit: 10 },
      visible
    );
    expect(hidden.code).toBe(200);
    expect(hidden.totalCount).toBe(0);
    expect(hidden.documents).toEqual([]);
  });

  it("getDocumentsByDocPaths returns only visible docpaths when scoped", async () => {
    const visible = new Set(["custom-documents/own.json", "team-a/a1.json"]);
    const docs = await getDocumentsByDocPaths(
      [
        "custom-documents\\own.json",
        "team-b/secret.json",
        "custom-documents/other.json",
      ],
      visible
    );
    expect(docs.map((d) => d.docpath)).toEqual(["custom-documents\\own.json"]);
  });

  it("searchDocuments short-circuits empty visible sets and hides non-visible matches", async () => {
    expect(await searchDocuments("shared-keyword", new Set())).toEqual([]);
    expect(mockSpawn).not.toHaveBeenCalled();

    const hits = [
      path.join(docsDir, "custom-documents", "other.json"),
      path.join(docsDir, "custom-documents", "own.json"),
      path.join(docsDir, "team-a", "a1.json"),
      path.join(docsDir, "team-b", "secret.json"),
    ];
    mockSpawn.mockImplementation(() => {
      const child = new EventEmitter();
      child.stdout = new EventEmitter();
      child.stdout.setEncoding = jest.fn();
      child.stderr = { resume: jest.fn() };
      child.kill = jest.fn();
      process.nextTick(() => {
        child.stdout.emit("data", hits.join("\n") + "\n");
        child.emit("close", 0);
      });
      return child;
    });

    const visible = new Set(["custom-documents/own.json", "team-a/a1.json"]);
    const results = await searchDocuments("shared-keyword", visible);
    const returnedPaths = results
      .flatMap((folder) =>
        folder.items.map((item) => `${folder.name}/${item.name}`)
      )
      .sort();
    expect(returnedPaths).toEqual([
      "custom-documents/own.json",
      "team-a/a1.json",
    ]);
  });

  it("searchDocuments filters visible paths before applying the 50-result cap", async () => {
    const hiddenHits = Array.from({ length: 55 }, (_, i) => {
      const name = `hidden-${String(i).padStart(2, "0")}.json`;
      return path.join(docsDir, "aaa-hidden", name);
    });
    const visibleHit = path.join(docsDir, "team-a", "a1.json");
    mockSpawn.mockImplementation(() => {
      const child = new EventEmitter();
      child.stdout = new EventEmitter();
      child.stdout.setEncoding = jest.fn();
      child.stderr = { resume: jest.fn() };
      child.kill = jest.fn();
      process.nextTick(() => {
        child.stdout.emit("data", [...hiddenHits, visibleHit].join("\n") + "\n");
        child.emit("close", 0);
      });
      return child;
    });

    const results = await searchDocuments(
      "shared-keyword",
      new Set(["team-a/a1.json"])
    );
    expect(results.map((f) => [f.name, f.items.map((i) => i.name)])).toEqual([
      ["team-a", ["a1.json"]],
    ]);
  });

  it("cleans up DocumentUpload records when purging documents or folders", async () => {
    writeDoc("to-purge", "p1.json", "Purge 1");
    await purgeDocuments(["to-purge/p1.json"]);
    expect(mockDocumentUpload.delete).toHaveBeenCalledWith(["to-purge/p1.json"]);

    writeDoc("folder-to-purge", "f1.json", "Folder Purge 1");
    await purgeFolder("folder-to-purge");
    expect(mockDocumentUpload.deleteByFolder).toHaveBeenCalledWith(
      "folder-to-purge"
    );
  });
});
