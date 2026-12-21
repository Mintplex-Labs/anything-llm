process.env.STORAGE_DIR = __dirname;

jest.mock("../../../../utils/files", () => ({
  ...jest.requireActual("../../../../utils/files"),
  cachedVectorInformation: jest.fn(),
}));

const { cachedVectorInformation } = require("../../../../utils/files");
const { DocumentVectors } = require("../../../../models/vectors");
const { Chroma } = require("../../../../utils/vectorDbProviders/chroma");

describe("Chroma.addDocumentToNamespace", () => {
  afterEach(() => jest.restoreAllMocks());

  it("keeps the source ID separate from the new vector ID on a cache hit", async () => {
    const chroma = new Chroma();
    const chunk = {
      id: "old-vector",
      values: [0.1, 0.2],
      metadata: { id: "cached-source", text: "cached text" },
    };
    cachedVectorInformation.mockResolvedValue({
      exists: true,
      chunks: [[chunk]],
    });
    jest.spyOn(chroma, "connect").mockResolvedValue({
      client: { getOrCreateCollection: jest.fn().mockResolvedValue({}) },
    });
    const write = jest.spyOn(chroma, "smartAdd").mockResolvedValue(true);
    const link = jest.spyOn(DocumentVectors, "bulkInsert").mockResolvedValue();

    const result = await chroma.addDocumentToNamespace(
      "workspace",
      { id: "source", docId: "new-link", pageContent: "cached text" },
      "custom-documents/example.json"
    );

    expect(result.vectorized).toBe(true);
    const submission = write.mock.calls[0][1];
    const [vectorId] = submission.ids;
    expect(submission.metadatas).toEqual([
      { id: "source", text: "cached text" },
    ]);
    expect(submission.documents).toEqual(["cached text"]);
    expect(vectorId).not.toBe(chunk.id);
    expect(vectorId).not.toBe("source");
    expect(link).toHaveBeenCalledWith([{ docId: "new-link", vectorId }]);
  });
});
