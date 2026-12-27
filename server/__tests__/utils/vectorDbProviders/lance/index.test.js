process.env.STORAGE_DIR = __dirname;

const mockRerank = jest.fn();
jest.mock("../../../../utils/EmbeddingRerankers/native", () => ({
  NativeEmbeddingReranker: jest.fn(() => ({ rerank: mockRerank })),
}));

const { LanceDb } = require("../../../../utils/vectorDbProviders/lance");

describe("LanceDb.performSimilaritySearch with reranking", () => {
  const db = new LanceDb();
  const namespace = "documents";

  beforeAll(async () => {
    jest.spyOn(db, "uri", "get").mockReturnValue("memory://");
    const { client } = await db.connect();
    await client.createTable(namespace, [{ text: "B", vector: [1, 0] }]);
  });

  afterAll(async () => {
    const { client } = await db.connect();
    client.close();
  });

  beforeEach(() => {
    mockRerank.mockReset();
  });

  function search(vector) {
    return db.performSimilaritySearch({
      namespace,
      input: "query",
      LLMConnector: { embedTextInput: async () => vector },
      rerank: true,
      similarityThreshold: 0.25,
      topN: 4,
    });
  }

  it("returns the matching chunk with its rerank score", async () => {
    mockRerank.mockImplementation(async (_, [chunk]) => [
      { ...chunk, rerank_score: 0.81 },
    ]);

    await expect(search([1, 0])).resolves.toEqual({
      contextTexts: ["B"],
      sources: [expect.objectContaining({ text: "B", score: 0.81 })],
      message: false,
    });
  });

  it("skips reranking when no chunk clears the threshold", async () => {
    await expect(search([0, 1])).resolves.toEqual({
      contextTexts: [],
      sources: [],
      message: false,
    });
    expect(mockRerank).not.toHaveBeenCalled();
  });

  it("falls back to vector similarity scores when the reranker fails", async () => {
    mockRerank.mockRejectedValue(new Error("inference failed"));

    await expect(search([1, 0])).resolves.toEqual({
      contextTexts: ["B"],
      sources: [expect.objectContaining({ text: "B", score: 1 })],
      message: false,
    });
  });
});
