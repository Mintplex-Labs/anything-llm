/* eslint-env jest */
const fs = require("fs");
const os = require("os");
const path = require("path");

const tmpStorage = fs.mkdtempSync(path.join(os.tmpdir(), "doc-uploads-test-"));
process.env.STORAGE_DIR = tmpStorage;

const mockPrisma = {
  document_uploads: {
    upsert: jest.fn(),
    findMany: jest.fn(),
    updateMany: jest.fn(),
    deleteMany: jest.fn(),
  },
  workspace_documents: {
    findMany: jest.fn(),
  },
};

jest.mock("../../utils/prisma", () => mockPrisma);

const mockWorkspace = {
  whereWithUser: jest.fn(),
};
jest.mock("../../models/workspace", () => ({ Workspace: mockWorkspace }));

const { PERMISSIONS } = require("../../utils/permissions");
const { DocumentUpload, normalizeDocpath } = require("../../models/documentUploads");

describe("DocumentUpload", () => {
  const scopedUser = {
    id: 42,
    role: "custom-uploader",
    permissions: [PERMISSIONS.documentsManage],
  };
  const viewAllUser = {
    id: 43,
    role: "custom-librarian",
    permissions: [PERMISSIONS.documentsManage, PERMISSIONS.documentsViewAll],
  };
  const manager = { id: 2, role: "manager" };
  const admin = { id: 1, role: "admin" };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    fs.rmSync(tmpStorage, { recursive: true, force: true });
  });

  describe("normalizeDocpath", () => {
    it("normalizes slashes and strips leading relative segments", () => {
      expect(normalizeDocpath("folder\\file.json")).toBe("folder/file.json");
      expect(normalizeDocpath("/folder/file.json")).toBe("folder/file.json");
      expect(normalizeDocpath("../folder/file.json")).toBe("folder/file.json");
      expect(normalizeDocpath("  custom-documents/a.json  ")).toBe(
        "custom-documents/a.json"
      );
    });

    it("returns null for empty or invalid values", () => {
      expect(normalizeDocpath("")).toBeNull();
      expect(normalizeDocpath(".")).toBeNull();
      expect(normalizeDocpath("..")).toBeNull();
      expect(normalizeDocpath(null)).toBeNull();
    });
  });

  describe("isScoped", () => {
    it("is unrestricted for single-user mode, admin, manager, and documents.viewAll", () => {
      expect(DocumentUpload.isScoped(null)).toBe(false);
      expect(DocumentUpload.isScoped(undefined)).toBe(false);
      expect(DocumentUpload.isScoped(admin)).toBe(false);
      expect(DocumentUpload.isScoped(manager)).toBe(false);
      expect(DocumentUpload.isScoped(viewAllUser)).toBe(false);
    });

    it("is scoped for users without documents.viewAll", () => {
      expect(DocumentUpload.isScoped(scopedUser)).toBe(true);
      expect(DocumentUpload.isScoped({ id: 9, role: "default" })).toBe(true);
    });
  });

  describe("record and recordMany", () => {
    it("does nothing when userId is missing (single-user or Dev API)", async () => {
      expect(await DocumentUpload.record("custom-documents/a.json", null)).toBe(
        false
      );
      expect(
        await DocumentUpload.recordMany(["custom-documents/a.json"], undefined)
      ).toBe(false);
      expect(mockPrisma.document_uploads.upsert).not.toHaveBeenCalled();
    });

    it("upserts normalized docpaths for authenticated uploads", async () => {
      mockPrisma.document_uploads.upsert.mockResolvedValue({});
      expect(
        await DocumentUpload.record("custom-documents\\doc.json", 42)
      ).toBe(true);
      expect(mockPrisma.document_uploads.upsert).toHaveBeenCalledWith({
        where: { docpath: "custom-documents/doc.json" },
        update: { userId: 42 },
        create: { docpath: "custom-documents/doc.json", userId: 42 },
      });
    });

    it("deduplicates docpaths in recordMany", async () => {
      mockPrisma.document_uploads.upsert.mockResolvedValue({});
      await DocumentUpload.recordMany(
        ["folder/a.json", "folder\\a.json", "folder/b.json"],
        42
      );
      expect(mockPrisma.document_uploads.upsert).toHaveBeenCalledTimes(2);
    });
  });

  describe("move, delete, and deleteByFolder", () => {
    it("moves ownership record with normalized paths", async () => {
      mockPrisma.document_uploads.updateMany.mockResolvedValue({ count: 1 });
      await DocumentUpload.move("custom-documents\\a.json", "reports/a.json");
      expect(mockPrisma.document_uploads.updateMany).toHaveBeenCalledWith({
        where: { docpath: "custom-documents/a.json" },
        data: { docpath: "reports/a.json" },
      });
    });

    it("deletes ownership records for docpaths and folders", async () => {
      mockPrisma.document_uploads.deleteMany.mockResolvedValue({ count: 1 });
      await DocumentUpload.delete(["folder/a.json", "folder\\b.json"]);
      expect(mockPrisma.document_uploads.deleteMany).toHaveBeenCalledWith({
        where: { docpath: { in: ["folder/a.json", "folder/b.json"] } },
      });

      await DocumentUpload.deleteByFolder("reports");
      expect(mockPrisma.document_uploads.deleteMany).toHaveBeenCalledWith({
        where: { docpath: { startsWith: "reports/" } },
      });
    });
  });

  describe("visibleDocpathsFor", () => {
    it("returns null for unrestricted users", async () => {
      expect(await DocumentUpload.visibleDocpathsFor(null)).toBeNull();
      expect(await DocumentUpload.visibleDocpathsFor(admin)).toBeNull();
      expect(await DocumentUpload.visibleDocpathsFor(manager)).toBeNull();
      expect(await DocumentUpload.visibleDocpathsFor(viewAllUser)).toBeNull();
    });

    it("returns own uploads plus documents embedded in member workspaces", async () => {
      mockPrisma.document_uploads.findMany.mockResolvedValue([
        { docpath: "custom-documents/own.json" },
      ]);
      mockWorkspace.whereWithUser.mockResolvedValue([{ id: 10 }, { id: 11 }]);
      mockPrisma.workspace_documents.findMany.mockResolvedValue([
        { docpath: "shared/ws-doc.json" },
        { docpath: "custom-documents/own.json" },
      ]);

      const visible = await DocumentUpload.visibleDocpathsFor(scopedUser);
      expect(visible).toBeInstanceOf(Set);
      expect([...visible].sort()).toEqual([
        "custom-documents/own.json",
        "shared/ws-doc.json",
      ]);
      expect(mockWorkspace.whereWithUser).toHaveBeenCalledWith(scopedUser);
      expect(mockPrisma.workspace_documents.findMany).toHaveBeenCalledWith({
        where: { workspaceId: { in: [10, 11] } },
        select: { docpath: true },
        distinct: ["docpath"],
      });
    });

    it("returns only own uploads when the user belongs to no workspaces", async () => {
      mockPrisma.document_uploads.findMany.mockResolvedValue([
        { docpath: "custom-documents/own.json" },
      ]);
      mockWorkspace.whereWithUser.mockResolvedValue([]);

      const visible = await DocumentUpload.visibleDocpathsFor(scopedUser);
      expect([...visible]).toEqual(["custom-documents/own.json"]);
      expect(mockPrisma.workspace_documents.findMany).not.toHaveBeenCalled();
    });
  });

  describe("canManageAll", () => {
    it("allows unrestricted users to manage any docpaths", async () => {
      expect(
        await DocumentUpload.canManageAll(manager, ["other/secret.json"])
      ).toBe(true);
      expect(
        await DocumentUpload.canManageAll(admin, ["other/secret.json"])
      ).toBe(true);
      expect(
        await DocumentUpload.canManageAll(null, ["other/secret.json"])
      ).toBe(true);
      expect(mockPrisma.document_uploads.findMany).not.toHaveBeenCalled();
    });

    it("allows scoped users only when every docpath is uploaded by them", async () => {
      mockPrisma.document_uploads.findMany.mockResolvedValue([
        { docpath: "custom-documents/own-1.json" },
        { docpath: "custom-documents/own-2.json" },
      ]);
      expect(
        await DocumentUpload.canManageAll(scopedUser, [
          "custom-documents/own-1.json",
          "custom-documents/own-2.json",
        ])
      ).toBe(true);

      expect(
        await DocumentUpload.canManageAll(scopedUser, [
          "custom-documents/own-1.json",
          "custom-documents/not-owned.json",
        ])
      ).toBe(false);
    });

    it("rejects empty arrays and invalid paths for scoped users", async () => {
      expect(await DocumentUpload.canManageAll(scopedUser, [])).toBe(false);
      expect(await DocumentUpload.canManageAll(scopedUser, [".."])).toBe(false);
    });
  });

  describe("canDeleteFolder", () => {
    const docsDir = path.join(tmpStorage, "documents");

    beforeEach(() => {
      fs.rmSync(docsDir, { recursive: true, force: true });
      fs.mkdirSync(path.join(docsDir, "own-folder"), { recursive: true });
      fs.mkdirSync(path.join(docsDir, "mixed-folder"), { recursive: true });
      fs.mkdirSync(path.join(docsDir, "empty-folder"), { recursive: true });
      fs.mkdirSync(path.join(docsDir, "custom-documents"), { recursive: true });
      fs.writeFileSync(path.join(docsDir, "own-folder", "a.json"), "{}");
      fs.writeFileSync(path.join(docsDir, "mixed-folder", "a.json"), "{}");
      fs.writeFileSync(path.join(docsDir, "mixed-folder", "b.json"), "{}");
    });

    it("allows unrestricted users to delete any folder", async () => {
      expect(await DocumentUpload.canDeleteFolder(admin, "mixed-folder")).toBe(
        true
      );
      expect(
        await DocumentUpload.canDeleteFolder(manager, "mixed-folder")
      ).toBe(true);
    });

    it("allows scoped users to delete folders containing only their uploads or empty folders", async () => {
      mockPrisma.document_uploads.findMany.mockResolvedValue([
        { docpath: "own-folder/a.json" },
      ]);
      expect(
        await DocumentUpload.canDeleteFolder(scopedUser, "own-folder")
      ).toBe(true);
      expect(
        await DocumentUpload.canDeleteFolder(scopedUser, "empty-folder")
      ).toBe(true);
    });

    it("denies scoped users deleting mixed folders, custom-documents, or missing folders", async () => {
      mockPrisma.document_uploads.findMany.mockResolvedValue([
        { docpath: "mixed-folder/a.json" },
      ]);
      expect(
        await DocumentUpload.canDeleteFolder(scopedUser, "mixed-folder")
      ).toBe(false);
      expect(
        await DocumentUpload.canDeleteFolder(scopedUser, "custom-documents")
      ).toBe(false);
      expect(
        await DocumentUpload.canDeleteFolder(scopedUser, "does-not-exist")
      ).toBe(false);
    });
  });
});
