/* eslint-env jest */
const { CohereEmbedder } = require("../../../utils/EmbeddingEngines/cohere");

function embedResponse(vectors) {
  return {
    ok: true,
    status: 200,
    statusText: "OK",
    json: async () => ({ embeddings: { float: vectors } }),
  };
}

function requestBodies() {
  return global.fetch.mock.calls.map(([, init]) => JSON.parse(init.body));
}

describe("CohereEmbedder", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env.COHERE_API_KEY = "test-key";
    process.env.EMBEDDING_MODEL_PREF = "embed-english-v3.0";
  });

  afterEach(() => {
    global.fetch = originalFetch;
    delete process.env.COHERE_API_KEY;
    delete process.env.EMBEDDING_MODEL_PREF;
  });

  it("embeds a search query with the search_query input type", async () => {
    global.fetch = jest.fn().mockResolvedValue(embedResponse([[0.1, 0.2]]));

    const vector = await new CohereEmbedder().embedTextInput(
      "how do I reset my password?"
    );

    expect(vector).toEqual([0.1, 0.2]);
    expect(global.fetch.mock.calls[0][0]).toBe(
      "https://api.cohere.com/v2/embed"
    );
    expect(requestBodies()).toEqual([
      {
        model: "embed-english-v3.0",
        texts: ["how do I reset my password?"],
        input_type: "search_query",
        embedding_types: ["float"],
      },
    ]);
  });

  it("embeds document chunks with the search_document input type in batches of 96", async () => {
    global.fetch = jest.fn().mockImplementation(async (_url, init) => {
      const { texts } = JSON.parse(init.body);
      return embedResponse(texts.map((text) => [text.length]));
    });
    const chunks = Array.from({ length: 100 }, (_, i) => "x".repeat(i + 1));

    const vectors = await new CohereEmbedder().embedChunks(chunks);

    expect(vectors).toEqual(chunks.map((chunk) => [chunk.length]));
    expect(requestBodies().map((body) => body.texts.length)).toEqual([96, 4]);
    expect(requestBodies().map((body) => body.input_type)).toEqual([
      "search_document",
      "search_document",
    ]);
  });

  it("surfaces the Cohere API error message", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      statusText: "Bad Request",
      json: async () => ({ message: "invalid input_type" }),
    });

    await expect(new CohereEmbedder().embedChunks(["a"])).rejects.toThrow(
      "Cohere Failed to embed: Cohere API error (400): invalid input_type"
    );
  });
});
