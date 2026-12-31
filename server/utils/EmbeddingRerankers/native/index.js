const path = require("path");
const fs = require("fs");
const { rerankerWorkerManager } = require("../../RerankerWorkerManager");

class NativeEmbeddingReranker {
  // Memory per model call scales with batch size, and onnxruntime-node never
  // returns it to the OS - so the largest batch we ever run sets process RSS
  // for the life of the worker. Callers pass as many documents as they like.
  static maxBatchSize = 10;

  static #host = "https://huggingface.co";

  constructor() {
    // An alternative model to the mixedbread-ai/mxbai-rerank-xsmall-v1 model (speed on CPU is much slower for this model @ 18docs = 6s)
    // Model Card: https://huggingface.co/Xenova/ms-marco-MiniLM-L-6-v2 (speed on CPU is much faster @ 18docs = 1.6s)
    this.model = "Xenova/ms-marco-MiniLM-L-6-v2";
    // The query and the document share the model's 512 token window, and only what
    // fits after the query is read from the document. Without a limit, a long query
    // fills the window and every document gets the same score.
    this.maxQueryTokens = 256;
    this.cacheDir = path.resolve(
      process.env.STORAGE_DIR
        ? path.resolve(process.env.STORAGE_DIR, `models`)
        : path.resolve(__dirname, `../../../storage/models`)
    );
    this.modelPath = path.resolve(this.cacheDir, ...this.model.split("/"));
    // Make directory when it does not exist in existing installations
    if (!fs.existsSync(this.cacheDir))
      fs.mkdirSync(this.cacheDir, { recursive: true });

    this.modelDownloaded = fs.existsSync(this.modelPath);
    this.log("Initialized");
  }

  log(text, ...args) {
    console.log(`\x1b[36m[NativeEmbeddingReranker]\x1b[0m ${text}`, ...args);
  }

  /**
   * This function will return the host of the current reranker suite.
   * If the reranker suite is not initialized, it will return the default HF host.
   * @returns {string} The host of the current reranker suite.
   */
  get host() {
    return NativeEmbeddingReranker.#host;
  }

  /**
   * This function will preload the reranker suite and tokenizer in the worker process.
   * This is useful for reducing the latency of the first rerank call and pre-downloading the models and such
   * to avoid having to wait for the models to download on the first rerank call.
   */
  async preload() {
    try {
      this.log(`Preloading reranker suite...`);
      await this.initClient();
      this.log(
        `Preloaded reranker suite. Reranking is available as a service now.`
      );
      return;
    } catch (e) {
      console.error(e);
      this.log(
        `Failed to preload reranker suite. Reranking will be available on the first rerank call.`
      );
      return;
    }
  }

  async initClient() {
    const { host } = await rerankerWorkerManager.init({
      model: this.model,
      cacheDir: this.cacheDir,
      maxQueryTokens: this.maxQueryTokens,
    });
    if (host) NativeEmbeddingReranker.#host = host;
  }

  /**
   * Reranks a list of documents based on the query.
   * @param {string} query - The query to rerank the documents against.
   * @param {{text: string}[]} documents - The list of document text snippets to rerank. Should be output from a vector search.
   * @param {Object} options - The options for the reranking.
   * @param {number} options.topK - The number of top documents to return.
   * @returns {Promise<any[]>} - The reranked list of documents.
   */
  async rerank(query, documents, options = { topK: 4 }) {
    if (!Array.isArray(documents) || documents.length === 0) return [];

    const start = Date.now();
    this.log(`Reranking ${documents.length} documents...`);

    const texts = documents.map((doc) => doc.text);
    const { results, host } = await rerankerWorkerManager.rerank({
      query,
      texts,
      topK: options?.topK,
      model: this.model,
      cacheDir: this.cacheDir,
      maxQueryTokens: this.maxQueryTokens,
      maxBatchSize: NativeEmbeddingReranker.maxBatchSize,
    });
    if (host) NativeEmbeddingReranker.#host = host;

    const reranked = results.map(({ index, score }) => ({
      rerank_corpus_id: index,
      rerank_score: score,
      ...documents[index],
    }));

    this.log(
      `Reranking ${documents.length} documents to top ${options?.topK} took ${Date.now() - start}ms`
    );
    return reranked;
  }
}

module.exports = {
  NativeEmbeddingReranker,
};
