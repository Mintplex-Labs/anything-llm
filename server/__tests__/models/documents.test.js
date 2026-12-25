const mockRows = [];
const mockPrisma = {
  workspace_documents: {
    findMany: jest.fn(async ({ where }) =>
      mockRows.filter(
        (row) =>
          where.docpath.in.includes(row.docpath) &&
          where.workspaceId.in.includes(row.workspaceId)
      )
    ),
    create: jest.fn(async ({ data }) => {
      mockRows.push(data);
      return data;
    }),
  },
};
jest.mock("../../utils/prisma", () => mockPrisma);

const mockVectorDb = {
  addDocumentToNamespace: jest.fn(async () => ({
    vectorized: true,
    error: null,
  })),
};
jest.mock("../../utils/helpers", () => ({
  getVectorDbClass: () => mockVectorDb,
}));
jest.mock("../../utils/files", () => ({
  fileData: jest.fn(async () => ({ title: "Handbook", pageContent: "text" })),
}));
jest.mock("../../utils/EmbeddingWorkerManager", () => ({
  emitProgress: jest.fn(),
}));
jest.mock("../../models/telemetry", () => ({
  Telemetry: { sendTelemetry: jest.fn() },
}));
jest.mock("../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn() },
}));
jest.mock("../../endpoints/utils", () => ({ getModelTag: () => "test" }));

const { Document } = require("../../models/documents");

const PATH = "custom-documents/handbook.txt-1234.json";
const workspace = { id: 1, slug: "docs" };

describe("Document.addDocuments", () => {
  beforeEach(() => {
    mockRows.length = 0;
    jest.clearAllMocks();
  });

  it("embeds a new document", async () => {
    const result = await Document.addDocuments(workspace, [PATH]);
    expect(result).toEqual({ failedToEmbed: [], errors: [], embedded: [PATH] });
    expect(mockRows).toHaveLength(1);
    expect(mockVectorDb.addDocumentToNamespace).toHaveBeenCalledTimes(1);
  });

  it("does not embed a document the workspace already has", async () => {
    await Document.addDocuments(workspace, [PATH]);
    const result = await Document.addDocuments(workspace, [PATH]);

    expect(result).toEqual({ failedToEmbed: [], errors: [], embedded: [PATH] });
    expect(mockRows).toHaveLength(1);
    expect(mockVectorDb.addDocumentToNamespace).toHaveBeenCalledTimes(1);
  });

  it("embeds a path listed twice in one request only once", async () => {
    const result = await Document.addDocuments(workspace, [PATH, PATH]);

    expect(result.embedded).toEqual([PATH]);
    expect(mockRows).toHaveLength(1);
    expect(mockVectorDb.addDocumentToNamespace).toHaveBeenCalledTimes(1);
  });

  it("still embeds the document in another workspace", async () => {
    await Document.addDocuments(workspace, [PATH]);
    await Document.addDocuments({ id: 2, slug: "other" }, [PATH]);

    expect(mockRows.map((row) => row.workspaceId)).toEqual([1, 2]);
    expect(mockVectorDb.addDocumentToNamespace).toHaveBeenCalledTimes(2);
  });
});
