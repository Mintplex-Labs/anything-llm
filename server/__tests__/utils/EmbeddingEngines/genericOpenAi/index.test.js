const {
  GenericOpenAiEmbedder,
} = require("../../../../utils/EmbeddingEngines/genericOpenAi");

const originalEnv = process.env;

describe("GenericOpenAiEmbedder.embedChunks", () => {
  let embedder, create;
  beforeEach(() => {
    process.env = {
      ...originalEnv,
      EMBEDDING_BASE_PATH: "http://localhost:8080/v1",
      GENERIC_OPEN_AI_EMBEDDING_API_KEY: "test",
      GENERIC_OPEN_AI_EMBEDDING_MAX_CONCURRENT_CHUNKS: "2",
    };
    delete process.env.GENERIC_OPEN_AI_EMBEDDING_API_DELAY_MS;
    embedder = new GenericOpenAiEmbedder();
    create = jest.spyOn(embedder.openai.embeddings, "create");
  });

  afterEach(() => {
    jest.restoreAllMocks();
    process.env = originalEnv;
  });

  it("matches vectors to inputs using indices local to each request", async () => {
    create
      .mockResolvedValueOnce({
        data: [
          { index: 1, embedding: [2] },
          { index: 0, embedding: [1] },
        ],
      })
      .mockResolvedValueOnce({ data: [{ index: 0, embedding: [3] }] });

    const result = await embedder.embedChunks(["a", "b", "c"]);
    expect(result).toEqual([[1], [2], [3]]);
  });

  it("preserves response order when the provider omits indices", async () => {
    create.mockResolvedValueOnce({
      data: [{ embedding: [2] }, { embedding: [1] }],
    });
    expect(await embedder.embedChunks(["a", "b"])).toEqual([[2], [1]]);
  });

  it.each([
    ["missing row", [0]],
    ["duplicate index", [0, 0]],
    ["out-of-range index", [0, 2]],
    ["partially indexed batch", [0, undefined]],
  ])("rejects a %s before requesting the next batch", async (_, indices) => {
    create.mockResolvedValue({
      data: indices.map((index) => ({ index, embedding: [1] })),
    });
    await expect(embedder.embedChunks(["a", "b", "c"])).rejects.toThrow(
      /GenericOpenAI/
    );
    expect(create).toHaveBeenCalledTimes(1);
  });
});
