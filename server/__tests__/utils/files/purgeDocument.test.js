const fs = require("fs");
const os = require("os");
const path = require("path");

const mockDocumentsPath = fs.mkdtempSync(path.join(os.tmpdir(), "purge-test-"));

jest.mock("../../../utils/files", () => ({
  purgeVectorCache: jest.fn().mockResolvedValue(true),
  purgeSourceDocument: jest.fn().mockResolvedValue(true),
  normalizePath: (filepath) => filepath,
  isWithin: () => true,
  documentsPath: mockDocumentsPath,
}));
jest.mock("../../../models/documents", () => ({
  Document: {
    where: jest.fn(),
    removeDocuments: jest.fn().mockResolvedValue(true),
  },
}));
jest.mock("../../../models/workspace", () => ({
  Workspace: { where: jest.fn() },
}));

const { Document } = require("../../../models/documents");
const { Workspace } = require("../../../models/workspace");
const {
  purgeDocument,
  purgeFolder,
} = require("../../../utils/files/purgeDocument");

const sales = { id: 1, slug: "sales" };
const support = { id: 2, slug: "support" };

describe("purgeDocument", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("only removes the document from the workspaces that hold it", async () => {
    Document.where.mockResolvedValue([{ workspaceId: 2 }]);
    Workspace.where.mockResolvedValue([support]);

    await purgeDocument("custom-documents/faq.json");

    expect(Document.where).toHaveBeenCalledWith(
      { docpath: { in: ["custom-documents/faq.json"] } },
      null,
      null,
      null,
      { workspaceId: true }
    );
    expect(Workspace.where).toHaveBeenCalledWith({ id: { in: [2] } });
    expect(Document.removeDocuments).toHaveBeenCalledTimes(1);
    expect(Document.removeDocuments).toHaveBeenCalledWith(support, [
      "custom-documents/faq.json",
    ]);
  });

  it("does not visit any workspace when no workspace holds the document", async () => {
    Document.where.mockResolvedValue([]);

    await purgeDocument("custom-documents/unused.json");

    expect(Workspace.where).not.toHaveBeenCalled();
    expect(Document.removeDocuments).not.toHaveBeenCalled();
  });
});

describe("purgeFolder", () => {
  const folder = "project-a";

  beforeEach(() => {
    jest.clearAllMocks();
    fs.mkdirSync(path.join(mockDocumentsPath, folder), { recursive: true });
    fs.writeFileSync(path.join(mockDocumentsPath, folder, "a.json"), "{}");
    fs.writeFileSync(path.join(mockDocumentsPath, folder, "b.json"), "{}");
  });

  afterAll(() => {
    fs.rmSync(mockDocumentsPath, { recursive: true, force: true });
  });

  it("only removes the folder's documents from the workspaces that hold them", async () => {
    Document.where.mockResolvedValue([
      { workspaceId: 1 },
      { workspaceId: 1 },
      { workspaceId: 2 },
    ]);
    Workspace.where.mockResolvedValue([sales, support]);

    await purgeFolder(folder);

    const [[clause]] = Document.where.mock.calls;
    expect(clause.docpath.in.sort()).toEqual([
      "project-a/a.json",
      "project-a/b.json",
    ]);
    expect(Workspace.where).toHaveBeenCalledWith({ id: { in: [1, 2] } });
    expect(Document.removeDocuments).toHaveBeenCalledTimes(2);
    expect(fs.existsSync(path.join(mockDocumentsPath, folder))).toBe(false);
  });
});
