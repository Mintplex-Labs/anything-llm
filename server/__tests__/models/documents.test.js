const mockPrisma = {
  workspace_documents: {
    findFirst: jest.fn(),
    delete: jest.fn(),
  },
  document_vectors: {
    deleteMany: jest.fn(),
  },
};
const mockVectorDb = { deleteDocumentFromNamespace: jest.fn() };

jest.mock("../../utils/prisma", () => mockPrisma);
jest.mock("../../utils/helpers", () => ({
  getVectorDbClass: () => mockVectorDb,
}));
jest.mock("../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn() },
}));
jest.mock("../../models/telemetry", () => ({
  Telemetry: { sendTelemetry: jest.fn() },
}));
jest.mock("../../endpoints/utils", () => ({ getModelTag: jest.fn() }));

const { Document } = require("../../models/documents");
const { EventLogs } = require("../../models/eventLogs");

const workspace = { id: 1, slug: "sales", name: "Sales" };

describe("Document.removeDocuments", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("logs the number of documents actually removed from the workspace", async () => {
    mockPrisma.workspace_documents.findFirst.mockImplementation(
      async ({ where }) =>
        where.docpath === "custom-documents/held.json"
          ? { id: 10, docId: "doc-10", docpath: where.docpath }
          : null
    );

    await Document.removeDocuments(workspace, [
      "custom-documents/held.json",
      "custom-documents/not-in-workspace.json",
    ]);

    expect(mockVectorDb.deleteDocumentFromNamespace).toHaveBeenCalledWith(
      "sales",
      "doc-10"
    );
    expect(mockPrisma.workspace_documents.delete).toHaveBeenCalledTimes(1);
    expect(EventLogs.logEvent).toHaveBeenCalledTimes(1);
    expect(EventLogs.logEvent).toHaveBeenCalledWith(
      "workspace_documents_removed",
      { workspaceName: "Sales", numberOfDocuments: 1 },
      null
    );
  });

  it("does not log an event when the workspace holds none of the documents", async () => {
    mockPrisma.workspace_documents.findFirst.mockResolvedValue(null);

    await Document.removeDocuments(workspace, ["custom-documents/other.json"]);

    expect(mockPrisma.workspace_documents.delete).not.toHaveBeenCalled();
    expect(EventLogs.logEvent).not.toHaveBeenCalled();
  });

  it("does not count a document whose record could not be deleted", async () => {
    mockPrisma.workspace_documents.findFirst.mockResolvedValue({
      id: 10,
      docId: "doc-10",
    });
    mockPrisma.workspace_documents.delete.mockRejectedValueOnce(
      new Error("database is locked")
    );

    await Document.removeDocuments(workspace, ["custom-documents/held.json"]);

    expect(EventLogs.logEvent).not.toHaveBeenCalled();
  });
});
