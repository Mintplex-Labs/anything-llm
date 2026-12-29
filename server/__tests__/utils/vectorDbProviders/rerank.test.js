process.env.STORAGE_DIR = __dirname;

const mockRerank = jest.fn();
jest.mock("../../../utils/EmbeddingRerankers/native", () => ({
  NativeEmbeddingReranker: jest.fn(() => ({ rerank: mockRerank })),
}));

const { VectorDatabase } = require("../../../utils/vectorDbProviders/base");
const { AstraDB } = require("../../../utils/vectorDbProviders/astra");
const { Chroma } = require("../../../utils/vectorDbProviders/chroma");
const { Milvus } = require("../../../utils/vectorDbProviders/milvus");
const { PGVector } = require("../../../utils/vectorDbProviders/pgvector");
const { Pinecone } = require("../../../utils/vectorDbProviders/pinecone");
const { QDrant } = require("../../../utils/vectorDbProviders/qdrant");
const { Weaviate } = require("../../../utils/vectorDbProviders/weaviate");
const { Zilliz } = require("../../../utils/vectorDbProviders/zilliz");

function makeConnector() {
  return { embedTextInput: jest.fn().mockResolvedValue([1, 0]) };
}

class StubVectorDb extends VectorDatabase {
  constructor(countValue = 5, candidates = null) {
    super();
    this.countValue = countValue;
    this.candidates = candidates;
    this.namespaceCount = jest.fn(async () => {
      if (this.countValue instanceof Error) throw this.countValue;
      return this.countValue;
    });
    this.similarityResponse = jest.fn(async () => {
      return (
        this.candidates || {
          contextTexts: ["first", "second"],
          sourceDocuments: [
            { id: "doc-1", text: "first", score: 0.9 },
            { id: "doc-2", text: "second", score: 0.7 },
          ],
          scores: [0.9, 0.7],
        }
      );
    });
  }

  get name() {
    return "StubVectorDb";
  }
}

describe("VectorDatabase.rerankedSimilarityResponse", () => {
  beforeEach(() => {
    mockRerank.mockReset();
  });

  it.each([
    [5, 4, 10],
    [250, 4, 25],
    [10000, 4, 50],
    [5, 15, 15],
    [new Error("count unavailable"), 4, 10],
  ])(
    "scales candidate limit for totalEmbeddings=%p, topN=%d -> %d",
    async (countValue, topN, expectedLimit) => {
      const db = new StubVectorDb(countValue);
      const client = { marker: true };
      mockRerank.mockImplementation(async (_, docs) =>
        docs.map((doc) => ({ ...doc, rerank_score: 0.8 }))
      );

      await db.rerankedSimilarityResponse({
        client,
        namespace: "workspace",
        query: "hello",
        queryVector: [1, 0],
        topN,
        similarityThreshold: 0.3,
        filterIdentifiers: ["pinned-1"],
      });

      expect(db.namespaceCount).toHaveBeenCalledWith("workspace", client);
      expect(db.similarityResponse).toHaveBeenCalledWith({
        client,
        namespace: "workspace",
        queryVector: [1, 0],
        similarityThreshold: 0.3,
        topN: expectedLimit,
        filterIdentifiers: ["pinned-1"],
      });
    }
  );

  it("skips reranking when no candidates are returned", async () => {
    const db = new StubVectorDb(5, {
      contextTexts: [],
      sourceDocuments: [],
      scores: [],
    });

    await expect(
      db.rerankedSimilarityResponse({
        client: {},
        namespace: "workspace",
        query: "hello",
        queryVector: [1, 0],
      })
    ).resolves.toEqual({
      contextTexts: [],
      sourceDocuments: [],
      scores: [],
    });
    expect(mockRerank).not.toHaveBeenCalled();
  });

  it("preserves a rerank_score of 0 without overwriting it with the vector score", async () => {
    const db = new StubVectorDb(5);
    mockRerank.mockImplementation(async (_, [first]) => [
      { ...first, rerank_score: 0 },
    ]);

    const result = await db.rerankedSimilarityResponse({
      client: {},
      namespace: "workspace",
      query: "hello",
      queryVector: [1, 0],
      topN: 1,
    });

    expect(result.scores).toEqual([0]);
    expect(result.sourceDocuments[0].score).toBe(0);
    expect("_vectorScore" in result.sourceDocuments[0]).toBe(false);
  });

  it("falls back to vector similarity scores sliced to topN when reranking fails", async () => {
    const db = new StubVectorDb(5);
    mockRerank.mockRejectedValue(new Error("model failed"));

    const result = await db.rerankedSimilarityResponse({
      client: {},
      namespace: "workspace",
      query: "hello",
      queryVector: [1, 0],
      topN: 1,
    });

    expect(result).toEqual({
      contextTexts: ["first"],
      sourceDocuments: [{ id: "doc-1", text: "first", score: 0.9 }],
      scores: [0.9],
    });
    expect("_vectorScore" in result.sourceDocuments[0]).toBe(false);
  });
});

function setupProvider(providerName) {
  let lastLimit = null;
  const mockDocs = [
    { id: "doc-1", text: "chunk one", score: 0.8 },
    { id: "doc-2", text: "chunk two", score: 0.6 },
  ];

  switch (providerName) {
    case "AstraDB": {
      const db = new AstraDB();
      const collection = {
        countDocuments: jest.fn().mockResolvedValue(2),
        find: jest.fn((_, opts) => {
          lastLimit = opts.limit;
          return {
            toArray: jest.fn().mockResolvedValue([
              {
                $similarity: 0.9,
                metadata: { id: "doc-1", text: "chunk one" },
              },
              {
                $similarity: 0.8,
                metadata: { id: "doc-2", text: "chunk two" },
              },
            ]),
          };
        }),
      };
      const client = { collection: jest.fn().mockResolvedValue(collection) };
      jest.spyOn(db, "connect").mockResolvedValue({ client });
      jest.spyOn(db, "namespaceExists").mockResolvedValue(true);
      return {
        db,
        getLastLimit: () => lastLimit,
        extraAssertions: () => {
          expect(db.connect).toHaveBeenCalledTimes(1);
        },
      };
    }

    case "Chroma": {
      const db = new Chroma();
      const collection = {
        count: jest.fn().mockResolvedValue(2),
        query: jest.fn(async ({ nResults }) => {
          lastLimit = nResults;
          return {
            ids: [["doc-1", "doc-2"]],
            distances: [[0.2, 0.4]],
            documents: [["chunk one", "chunk two"]],
            metadatas: [[{ id: "doc-1" }, { id: "doc-2" }]],
          };
        }),
      };
      const client = { getCollection: jest.fn().mockResolvedValue(collection) };
      jest.spyOn(db, "connect").mockResolvedValue({ client });
      jest.spyOn(db, "namespaceExists").mockResolvedValue(true);
      jest.spyOn(db, "namespace").mockResolvedValue({ vectorCount: 2 });
      return {
        db,
        getLastLimit: () => lastLimit,
        extraAssertions: () => {
          expect(db.connect).toHaveBeenCalledTimes(1);
        },
      };
    }

    case "Milvus":
    case "Zilliz": {
      const db = providerName === "Milvus" ? new Milvus() : new Zilliz();
      const client = {
        listCollections: jest
          .fn()
          .mockResolvedValue({ collection_names: ["anythingllm_workspace"] }),
        count: jest.fn().mockResolvedValue({ data: 2 }),
        search: jest.fn(async ({ limit }) => {
          lastLimit = limit;
          return {
            results: mockDocs.map((d) => ({
              score: d.score,
              metadata: { id: d.id, text: d.text },
            })),
          };
        }),
      };
      jest.spyOn(db, "connect").mockResolvedValue({ client });
      jest.spyOn(db, "namespaceExists").mockResolvedValue(true);
      return {
        db,
        getLastLimit: () => lastLimit,
        extraAssertions: () => {
          expect(db.connect).toHaveBeenCalledTimes(1);
        },
      };
    }

    case "PGVector": {
      const db = new PGVector();
      const dbTableExistsSpy = jest.spyOn(db, "dbTableExists");
      const client = {
        query: jest.fn(async (sql, params) => {
          if (sql.includes("COUNT(id)")) {
            return { rows: [{ count: 2 }] };
          }
          lastLimit = params[2];
          return {
            rows: [
              { _distance: 0.2, metadata: { id: "doc-1", text: "chunk one" } },
              { _distance: 0.4, metadata: { id: "doc-2", text: "chunk two" } },
            ],
          };
        }),
        end: jest.fn().mockResolvedValue(),
      };
      jest.spyOn(db, "connect").mockResolvedValue(client);
      jest.spyOn(db, "namespaceExists").mockResolvedValue(true);
      return {
        db,
        getLastLimit: () => lastLimit,
        extraAssertions: () => {
          expect(db.connect).toHaveBeenCalledTimes(1);
          expect(dbTableExistsSpy).not.toHaveBeenCalled();
          expect(client.end).toHaveBeenCalledTimes(1);
        },
      };
    }

    case "PineconeDB": {
      const db = new Pinecone();
      const pineconeNamespace = {
        query: jest.fn(async ({ topK }) => {
          lastLimit = topK;
          return {
            matches: mockDocs.map((d) => ({
              score: d.score,
              metadata: { id: d.id, text: d.text },
            })),
          };
        }),
      };
      const pineconeIndex = {
        describeIndexStats: jest.fn().mockResolvedValue({
          namespaces: { workspace: { recordCount: 2 } },
        }),
        namespace: jest.fn().mockReturnValue(pineconeNamespace),
      };
      jest.spyOn(db, "connect").mockResolvedValue({ pineconeIndex });
      jest.spyOn(db, "namespaceExists").mockResolvedValue(true);
      return {
        db,
        getLastLimit: () => lastLimit,
        extraAssertions: () => {
          expect(db.connect).toHaveBeenCalledTimes(1);
        },
      };
    }

    case "QDrant": {
      const db = new QDrant();
      const client = {
        getCollection: jest.fn().mockResolvedValue({}),
        count: jest.fn().mockResolvedValue({ count: 2 }),
        search: jest.fn(async (_, { limit }) => {
          lastLimit = limit;
          return mockDocs.map((d) => ({
            id: d.id,
            score: d.score,
            payload: { text: d.text },
          }));
        }),
      };
      jest.spyOn(db, "connect").mockResolvedValue({ client });
      jest.spyOn(db, "namespaceExists").mockResolvedValue(true);
      return {
        db,
        getLastLimit: () => lastLimit,
        extraAssertions: () => {
          expect(db.connect).toHaveBeenCalledTimes(1);
        },
      };
    }

    case "Weaviate": {
      const db = new Weaviate();
      const collection = {
        length: jest.fn().mockResolvedValue(2),
        query: {
          nearVector: jest.fn(async (_, { limit }) => {
            lastLimit = limit;
            return {
              objects: [
                {
                  uuid: "doc-1",
                  properties: { text: "chunk one" },
                  metadata: { distance: 0.2 },
                },
                {
                  uuid: "doc-2",
                  properties: { text: "chunk two" },
                  metadata: { distance: 0.4 },
                },
              ],
            };
          }),
        },
      };
      const client = { collections: { get: jest.fn().mockReturnValue(collection) } };
      jest.spyOn(db, "connect").mockResolvedValue({ client });
      jest.spyOn(db, "namespaceExists").mockResolvedValue(true);
      return {
        db,
        getLastLimit: () => lastLimit,
        extraAssertions: () => {
          expect(db.connect).toHaveBeenCalledTimes(1);
        },
      };
    }

    default:
      throw new Error(`Unknown provider: ${providerName}`);
  }
}

const PROVIDERS = [
  "AstraDB",
  "Chroma",
  "Milvus",
  "Zilliz",
  "PGVector",
  "PineconeDB",
  "QDrant",
  "Weaviate",
];

describe.each(PROVIDERS)("%s reranking support", (providerName) => {
  beforeEach(() => {
    mockRerank.mockReset();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("expands candidate limit, reranks normalized docs, and returns reordered scores", async () => {
    const { db, getLastLimit, extraAssertions } = setupProvider(providerName);
    mockRerank.mockImplementation(async (_, docs) => [
      { ...docs[1], rerank_score: 0.95 },
      { ...docs[0], rerank_score: 0.42 },
    ]);

    const result = await db.performSimilaritySearch({
      namespace: "workspace",
      input: "find chunk two",
      LLMConnector: makeConnector(),
      similarityThreshold: 0.25,
      topN: 2,
      rerank: true,
    });

    expect(getLastLimit()).toBe(10);
    expect(mockRerank).toHaveBeenCalledWith(
      "find chunk two",
      [
        expect.objectContaining({ text: "chunk one" }),
        expect.objectContaining({ text: "chunk two" }),
      ],
      { topK: 2 }
    );
    expect(result.contextTexts).toEqual(["chunk two", "chunk one"]);
    expect(result.sources[0]).toEqual(
      expect.objectContaining({ text: "chunk two", score: 0.95 })
    );
    expect(result.sources[1]).toEqual(
      expect.objectContaining({ text: "chunk one", score: 0.42 })
    );
    expect(result.message).toBe(false);
    extraAssertions();
  });

  it("falls back to vector similarity scores when reranking fails", async () => {
    const { db, getLastLimit, extraAssertions } = setupProvider(providerName);
    mockRerank.mockRejectedValue(new Error("reranker offline"));

    const result = await db.performSimilaritySearch({
      namespace: "workspace",
      input: "find chunk one",
      LLMConnector: makeConnector(),
      similarityThreshold: 0.25,
      topN: 2,
      rerank: true,
    });

    expect(getLastLimit()).toBe(10);
    expect(result.contextTexts).toEqual(["chunk one", "chunk two"]);
    expect(result.sources[0].score).toBeCloseTo(0.8);
    expect(result.sources[1].score).toBeCloseTo(0.6);
    expect("_vectorScore" in result.sources[0]).toBe(false);
    extraAssertions();
  });

  it("skips reranking and uses topN directly when rerank is false", async () => {
    const { db, getLastLimit, extraAssertions } = setupProvider(providerName);

    const result = await db.performSimilaritySearch({
      namespace: "workspace",
      input: "find chunk one",
      LLMConnector: makeConnector(),
      similarityThreshold: 0.25,
      topN: 2,
      rerank: false,
    });

    expect(getLastLimit()).toBe(2);
    expect(mockRerank).not.toHaveBeenCalled();
    expect(result.contextTexts).toEqual(["chunk one", "chunk two"]);
    extraAssertions();
  });
});
