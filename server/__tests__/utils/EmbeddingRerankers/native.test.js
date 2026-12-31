/* eslint-env jest */
const fs = require("fs");
const os = require("os");
const path = require("path");

const mockModelFromPretrained = jest.fn();
const mockTokenizerFromPretrained = jest.fn();
const mockEnv = {
  remoteHost: "https://huggingface.co/",
  remotePathTemplate: "{model}/resolve/{revision}/",
};

const mockLoadTransformers = async () => ({
  AutoModelForSequenceClassification: {
    from_pretrained: mockModelFromPretrained,
  },
  AutoTokenizer: {
    from_pretrained: mockTokenizerFromPretrained,
  },
  env: mockEnv,
});

const mockManagerInit = jest.fn();
const mockManagerRerank = jest.fn();

jest.mock("../../../utils/RerankerWorkerManager", () => ({
  rerankerWorkerManager: {
    init: mockManagerInit,
    rerank: mockManagerRerank,
  },
}));

describe("NativeRerankerEngine", () => {
  let cacheDir;
  let altCacheDir;
  let batchSizes;
  let seenQueries;
  let mockModel;
  let mockTokenizer;

  beforeEach(() => {
    jest.resetModules();
    cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), "reranker-engine-test-"));
    altCacheDir = fs.mkdtempSync(
      path.join(os.tmpdir(), "reranker-engine-alt-")
    );
    batchSizes = [];
    seenQueries = [];
    mockEnv.remoteHost = "https://huggingface.co/";
    mockEnv.remotePathTemplate = "{model}/resolve/{revision}/";

    mockModelFromPretrained.mockReset();
    mockTokenizerFromPretrained.mockReset();

    mockModel = jest.fn(async (inputs) => {
      batchSizes.push(inputs.batch.length);
      const scores = inputs.batch.map((text) => Number(text.split("-")[1]));
      return {
        logits: {
          sigmoid: () => ({
            tolist: () => scores.map((s) => [s]),
          }),
        },
      };
    });

    mockTokenizer = Object.assign(
      jest.fn((queries, opts) => {
        seenQueries.push(...queries);
        return { batch: opts.text_pair };
      }),
      {
        encode: jest.fn((text) => text.split(/\s+/).filter(Boolean)),
        decode: jest.fn((tokens) => tokens.join(" ")),
      }
    );

    mockModelFromPretrained.mockResolvedValue(mockModel);
    mockTokenizerFromPretrained.mockResolvedValue(mockTokenizer);
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    fs.rmSync(cacheDir, { recursive: true, force: true });
    fs.rmSync(altCacheDir, { recursive: true, force: true });
  });

  test("batches scoring by maxBatchSize, sorts globally, slices topK, and limits query tokens", async () => {
    const {
      NativeRerankerEngine,
    } = require("../../../utils/EmbeddingRerankers/native/engine");
    const engine = new NativeRerankerEngine({
      cacheDir,
      maxQueryTokens: 3,
      loadTransformers: mockLoadTransformers,
    });

    const texts = Array.from({ length: 25 }, (_, i) => `doc-${i}`);
    const results = await engine.rerank("one two three four five", texts, {
      topK: 4,
    });

    expect(batchSizes).toEqual([10, 10, 5]);
    expect(seenQueries.every((q) => q === "one two three")).toBe(true);
    expect(results).toEqual([
      { index: 24, score: 24 },
      { index: 23, score: 23 },
      { index: 22, score: 22 },
      { index: 21, score: 21 },
    ]);

    // Second call reuses the loaded model/tokenizer without reloading.
    await engine.rerank("short query", ["doc-2", "doc-9"], { topK: 1 });
    expect(mockModelFromPretrained).toHaveBeenCalledTimes(1);
    expect(mockTokenizerFromPretrained).toHaveBeenCalledTimes(1);
  });

  test("clamps oversized maxBatchSize, handles topK edges, and ignores invalid numeric options", async () => {
    const {
      NativeRerankerEngine,
    } = require("../../../utils/EmbeddingRerankers/native/engine");
    const engine = new NativeRerankerEngine({
      cacheDir,
      maxQueryTokens: 2,
      loadTransformers: mockLoadTransformers,
    });
    const texts = Array.from({ length: 12 }, (_, i) => `doc-${i}`);

    expect(
      await engine.rerank("a b c", texts, { topK: 0, maxBatchSize: 50 })
    ).toEqual([]);
    expect(batchSizes).toEqual([10, 2]);
    expect(seenQueries.every((q) => q === "a b")).toBe(true);

    batchSizes = [];
    const all = await engine.rerank("a b c", texts, {
      topK: undefined,
      maxBatchSize: 4,
      maxQueryTokens: 0,
    });
    expect(batchSizes).toEqual([4, 4, 4]);
    expect(all).toHaveLength(12);
    expect(all[0]).toEqual({ index: 11, score: 11 });

    batchSizes = [];
    await engine.rerank("a b", texts, { topK: 1, maxBatchSize: -3 });
    expect(batchSizes).toEqual([10, 2]);

    batchSizes = [];
    await engine.rerank("a b", texts, { topK: 1, maxBatchSize: 1.5 });
    expect(batchSizes).toEqual([10, 2]);
  });

  test("deduplicates concurrent initClient calls and reloads when cacheDir changes", async () => {
    const {
      NativeRerankerEngine,
    } = require("../../../utils/EmbeddingRerankers/native/engine");
    const first = new NativeRerankerEngine({
      cacheDir,
      loadTransformers: mockLoadTransformers,
    });
    await Promise.all([first.initClient(), first.initClient()]);
    expect(mockModelFromPretrained).toHaveBeenCalledTimes(1);
    expect(mockTokenizerFromPretrained).toHaveBeenCalledTimes(1);

    const second = new NativeRerankerEngine({
      cacheDir: altCacheDir,
      loadTransformers: mockLoadTransformers,
    });
    await second.initClient();
    expect(mockModelFromPretrained).toHaveBeenCalledTimes(2);
    expect(mockTokenizerFromPretrained).toHaveBeenCalledTimes(2);
  });

  test("returns empty array without loading model when texts is empty", async () => {
    const {
      NativeRerankerEngine,
    } = require("../../../utils/EmbeddingRerankers/native/engine");
    const engine = new NativeRerankerEngine({
      cacheDir,
      loadTransformers: mockLoadTransformers,
    });
    expect(await engine.rerank("q", [])).toEqual([]);
    expect(mockModelFromPretrained).not.toHaveBeenCalled();
  });

  test("falls back from HF host to CDN host for model and tokenizer, and throws if fallback fails", async () => {
    const {
      NativeRerankerEngine,
    } = require("../../../utils/EmbeddingRerankers/native/engine");
    mockModelFromPretrained
      .mockRejectedValueOnce(new Error("HF down"))
      .mockResolvedValueOnce(mockModel);

    const engine = new NativeRerankerEngine({
      cacheDir,
      loadTransformers: mockLoadTransformers,
    });
    await engine.initClient();
    expect(mockModelFromPretrained).toHaveBeenCalledTimes(2);
    expect(mockEnv.remoteHost).toBe(
      "https://cdn.anythingllm.com/support/models/"
    );
    expect(mockEnv.remotePathTemplate).toBe("{model}/");
    expect(engine.host).toBe("cdn.anythingllm.com");

    jest.resetModules();
    const {
      NativeRerankerEngine: TokenizerFallbackEngine,
    } = require("../../../utils/EmbeddingRerankers/native/engine");
    mockEnv.remoteHost = "https://huggingface.co/";
    mockEnv.remotePathTemplate = "{model}/resolve/{revision}/";
    mockModelFromPretrained.mockReset().mockResolvedValue(mockModel);
    mockTokenizerFromPretrained
      .mockReset()
      .mockRejectedValueOnce(new Error("HF tokenizer down"))
      .mockResolvedValueOnce(mockTokenizer);

    const tokFallback = new TokenizerFallbackEngine({
      cacheDir,
      loadTransformers: mockLoadTransformers,
    });
    await tokFallback.initClient();
    expect(mockTokenizerFromPretrained).toHaveBeenCalledTimes(2);
    expect(mockEnv.remoteHost).toBe(
      "https://cdn.anythingllm.com/support/models/"
    );
    expect(mockEnv.remotePathTemplate).toBe("{model}/");

    jest.resetModules();
    const {
      NativeRerankerEngine: FreshEngine,
    } = require("../../../utils/EmbeddingRerankers/native/engine");
    mockEnv.remoteHost = "https://huggingface.co/";
    mockEnv.remotePathTemplate = "{model}/resolve/{revision}/";
    mockModelFromPretrained
      .mockReset()
      .mockRejectedValueOnce(new Error("HF down"))
      .mockRejectedValueOnce(new Error("CDN down"));

    const failing = new FreshEngine({
      cacheDir,
      loadTransformers: mockLoadTransformers,
    });
    await expect(failing.initClient()).rejects.toThrow("CDN down");
  });
});

describe("NativeEmbeddingReranker", () => {
  let cacheDir;

  beforeEach(() => {
    jest.resetModules();
    cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), "reranker-proxy-test-"));
    process.env.STORAGE_DIR = cacheDir;
    mockManagerInit.mockReset().mockResolvedValue({ host: "hf.worker.test" });
    mockManagerRerank.mockReset();
    mockModelFromPretrained.mockReset();
    mockTokenizerFromPretrained.mockReset();
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    delete process.env.STORAGE_DIR;
    jest.restoreAllMocks();
    fs.rmSync(cacheDir, { recursive: true, force: true });
  });

  test("delegates initClient, preload, and rerank to worker manager without loading transformers in parent", async () => {
    const {
      NativeEmbeddingReranker,
    } = require("../../../utils/EmbeddingRerankers/native");
    const reranker = new NativeEmbeddingReranker();
    expect(reranker.host).toBe("https://huggingface.co");

    await reranker.preload();
    expect(mockManagerInit).toHaveBeenCalledWith({
      model: reranker.model,
      cacheDir: reranker.cacheDir,
      maxQueryTokens: reranker.maxQueryTokens,
    });
    expect(reranker.host).toBe("hf.worker.test");

    const documents = [
      { text: "first", vector: new Float32Array([0.1, 0.2]), id: "d0" },
      { text: "second", vector: new Float32Array([0.3, 0.4]), id: "d1" },
    ];
    mockManagerRerank.mockResolvedValue({
      host: "cdn.anythingllm.com",
      results: [
        { index: 1, score: 0.9 },
        { index: 0, score: 0.2 },
      ],
    });

    const reranked = await reranker.rerank("query", documents);
    expect(mockManagerRerank).toHaveBeenCalledWith({
      query: "query",
      texts: ["first", "second"],
      topK: 4,
      model: reranker.model,
      cacheDir: reranker.cacheDir,
      maxQueryTokens: reranker.maxQueryTokens,
      maxBatchSize: NativeEmbeddingReranker.maxBatchSize,
    });
    // Only text strings are sent over IPC, never vectors or metadata.
    expect(Object.keys(mockManagerRerank.mock.calls[0][0])).not.toContain(
      "documents"
    );
    expect(reranked).toEqual([
      { rerank_corpus_id: 1, rerank_score: 0.9, ...documents[1] },
      { rerank_corpus_id: 0, rerank_score: 0.2, ...documents[0] },
    ]);
    expect(reranker.host).toBe("cdn.anythingllm.com");
    // Fresh instances share the updated worker host.
    expect(new NativeEmbeddingReranker().host).toBe("cdn.anythingllm.com");
    expect(mockModelFromPretrained).not.toHaveBeenCalled();
    expect(mockTokenizerFromPretrained).not.toHaveBeenCalled();
  });

  test("preload swallows worker initialization errors cleanly", async () => {
    const {
      NativeEmbeddingReranker,
    } = require("../../../utils/EmbeddingRerankers/native");
    mockManagerInit.mockRejectedValueOnce(new Error("worker failed"));
    const reranker = new NativeEmbeddingReranker();
    await expect(reranker.preload()).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalled();
  });

  test("skips worker IPC for empty document arrays and forwards explicit options", async () => {
    const {
      NativeEmbeddingReranker,
    } = require("../../../utils/EmbeddingRerankers/native");
    const reranker = new NativeEmbeddingReranker();
    expect(await reranker.rerank("q", [])).toEqual([]);
    expect(mockManagerRerank).not.toHaveBeenCalled();

    mockManagerRerank.mockResolvedValue({
      host: "hf.worker.test",
      results: [{ index: 0, score: 0.5 }],
    });
    await reranker.rerank("q", [{ text: "only" }], {});
    expect(mockManagerRerank.mock.calls[0][0].topK).toBeUndefined();
  });
});
