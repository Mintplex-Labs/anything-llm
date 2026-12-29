const mockPrisma = {
  workspace_parsed_files: { findFirst: jest.fn(), deleteMany: jest.fn() },
};
jest.mock("../../utils/prisma", () => mockPrisma);
jest.mock("../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn() },
}));
jest.mock("../../models/documents", () => ({ Document: {} }));
jest.mock("../../utils/files", () => ({
  documentsPath: "/storage/documents",
  directUploadsPath: "/storage/direct-uploads",
}));
jest.mock("../../utils/http", () => ({
  safeJsonParse: (value, fallback) => {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  },
}));

const fs = require("fs");
const { WorkspaceParsedFiles } = require("../../models/workspaceParsedFiles");

describe("WorkspaceParsedFiles.moveToDocuments", () => {
  const workspace = { id: 3 };
  const parsedFile = {
    id: 7,
    metadata: JSON.stringify({ location: "direct-uploads/report-uuid.json" }),
  };
  let deleteSpy;

  beforeEach(() => {
    jest.spyOn(WorkspaceParsedFiles, "get").mockResolvedValue(parsedFile);
    deleteSpy = jest
      .spyOn(WorkspaceParsedFiles, "delete")
      .mockResolvedValue(true);
    jest.spyOn(fs, "existsSync").mockReturnValue(true);
    jest.spyOn(fs, "mkdirSync").mockImplementation(() => {});
    jest.spyOn(fs, "copyFileSync").mockImplementation(() => {});
    jest.spyOn(fs, "unlinkSync").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("keeps the record when the source file is missing so the move can be retried", async () => {
    fs.existsSync.mockReturnValueOnce(false);
    await expect(
      WorkspaceParsedFiles.moveToDocuments(null, 7, workspace)
    ).rejects.toThrow("Source file not found");
    expect(deleteSpy).not.toHaveBeenCalled();
  });

  it("keeps the record when the metadata has no location", async () => {
    WorkspaceParsedFiles.get.mockResolvedValue({ id: 7, metadata: "{}" });
    await expect(
      WorkspaceParsedFiles.moveToDocuments(null, 7, workspace)
    ).rejects.toThrow("No file location in metadata");
    expect(deleteSpy).not.toHaveBeenCalled();
  });

  it("keeps the record and the source file when the copy fails", async () => {
    fs.copyFileSync.mockImplementation(() => {
      throw new Error("EACCES: permission denied");
    });
    await expect(
      WorkspaceParsedFiles.moveToDocuments(null, 7, workspace)
    ).rejects.toThrow("EACCES");
    expect(fs.unlinkSync).not.toHaveBeenCalled();
    expect(deleteSpy).not.toHaveBeenCalled();
  });

  it("removes the record after a successful move", async () => {
    await expect(
      WorkspaceParsedFiles.moveToDocuments(null, 7, workspace)
    ).resolves.toBe("custom-documents/report-uuid.json");
    expect(fs.copyFileSync).toHaveBeenCalledWith(
      "/storage/direct-uploads/report-uuid.json",
      "/storage/documents/custom-documents/report-uuid.json"
    );
    expect(deleteSpy).toHaveBeenCalledTimes(1);
    expect(deleteSpy).toHaveBeenCalledWith({ id: 7, workspaceId: 3 });
  });
});
