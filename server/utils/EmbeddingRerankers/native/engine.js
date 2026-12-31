const path = require("path");
const fs = require("fs");

class NativeRerankerEngine {
  // Memory per model call scales with batch size, and onnxruntime-node never
  // returns it to the OS - so the largest batch we ever run sets process RSS
  // for the life of the worker. Callers pass as many documents as they like.
  static maxBatchSize = 10;
  static defaultModel = "Xenova/ms-marco-MiniLM-L-6-v2";
  // The query and the document share the model's 512 token window, and only what
  // fits after the query is read from the document. Without a limit, a long query
  // fills the window and every document gets the same score.
  static defaultMaxQueryTokens = 256;

  static #model = null;
  static #tokenizer = null;
  static #transformers = null;
  static #initializationPromise = null;
  static #initializingKey = null;
  static #loadedKey = null;

  // This is a folder that Mintplex Labs hosts for those who cannot capture the HF model download
  // endpoint for various reasons. This endpoint is not guaranteed to be active or maintained
  // and may go offline at any time at Mintplex Labs's discretion.
  #fallbackHost = "https://cdn.anythingllm.com/support/models/";
  #loadTransformers;

  static resolveCacheDir(cacheDir) {
    return path.resolve(
      cacheDir ||
        (process.env.STORAGE_DIR
          ? path.resolve(process.env.STORAGE_DIR, "models")
          : path.resolve(__dirname, "../../../storage/models"))
    );
  }

  constructor({ model, cacheDir, maxQueryTokens, loadTransformers } = {}) {
    // An alternative model to the mixedbread-ai/mxbai-rerank-xsmall-v1 model (speed on CPU is much slower for this model @ 18docs = 6s)
    // Model Card: https://huggingface.co/Xenova/ms-marco-MiniLM-L-6-v2 (speed on CPU is much faster @ 18docs = 1.6s)
    this.model = model || NativeRerankerEngine.defaultModel;
    this.maxQueryTokens =
      Number.isInteger(maxQueryTokens) && maxQueryTokens > 0
        ? maxQueryTokens
        : NativeRerankerEngine.defaultMaxQueryTokens;
    this.cacheDir = NativeRerankerEngine.resolveCacheDir(cacheDir);
    this.modelPath = path.resolve(this.cacheDir, ...this.model.split("/"));
    // Make directory when it does not exist in existing installations
    if (!fs.existsSync(this.cacheDir))
      fs.mkdirSync(this.cacheDir, { recursive: true });

    this.modelDownloaded = fs.existsSync(this.modelPath);
    this.#loadTransformers =
      typeof loadTransformers === "function"
        ? loadTransformers
        : () => import("@xenova/transformers");
  }

  log(text, ...args) {
    console.log(`\x1b[36m[NativeEmbeddingReranker]\x1b[0m ${text}`, ...args);
  }

  get #cacheKey() {
    return `${this.model}::${this.cacheDir}`;
  }

  #isLoaded(key) {
    return Boolean(
      NativeRerankerEngine.#loadedKey === key &&
        NativeRerankerEngine.#transformers &&
        NativeRerankerEngine.#model &&
        NativeRerankerEngine.#tokenizer
    );
  }

  /**
   * This function will return the host of the current reranker suite.
   * If the reranker suite is not initialized, it will return the default HF host.
   * @returns {string} The host of the current reranker suite.
   */
  get host() {
    if (!NativeRerankerEngine.#transformers) return "https://huggingface.co";
    try {
      return new URL(NativeRerankerEngine.#transformers.env.remoteHost).host;
    } catch {
      return this.#fallbackHost;
    }
  }

  async initClient() {
    const key = this.#cacheKey;

    while (NativeRerankerEngine.#initializationPromise) {
      const sameKey = NativeRerankerEngine.#initializingKey === key;
      try {
        await NativeRerankerEngine.#initializationPromise;
      } catch (e) {
        if (sameKey) throw e;
      }
    }

    if (this.#isLoaded(key)) return;

    NativeRerankerEngine.#initializingKey = key;
    NativeRerankerEngine.#initializationPromise = (async () => {
      try {
        if (NativeRerankerEngine.#loadedKey !== key) {
          NativeRerankerEngine.#model = null;
          NativeRerankerEngine.#tokenizer = null;
          NativeRerankerEngine.#loadedKey = null;
        }
        const { AutoModelForSequenceClassification, AutoTokenizer, env } =
          await this.#loadTransformers();
        this.log("Loading reranker suite...");
        NativeRerankerEngine.#transformers = {
          AutoModelForSequenceClassification,
          AutoTokenizer,
          env,
        };
        // Attempt to load the model and tokenizer in this order:
        // 1. From local file system cache
        // 2. Download and cache from remote host (hf.co)
        // 3. Download and cache from fallback host (cdn.anythingllm.com)
        NativeRerankerEngine.#model =
          NativeRerankerEngine.#model ||
          (await this.#loadArtifact("model", (opts) =>
            NativeRerankerEngine.#transformers.AutoModelForSequenceClassification.from_pretrained(
              this.model,
              opts
            )
          ));
        NativeRerankerEngine.#tokenizer =
          NativeRerankerEngine.#tokenizer ||
          (await this.#loadArtifact("tokenizer", (opts) =>
            NativeRerankerEngine.#transformers.AutoTokenizer.from_pretrained(
              this.model,
              opts
            )
          ));
        NativeRerankerEngine.#loadedKey = key;
      } catch (e) {
        NativeRerankerEngine.#model = null;
        NativeRerankerEngine.#tokenizer = null;
        NativeRerankerEngine.#loadedKey = null;
        throw e;
      } finally {
        NativeRerankerEngine.#initializingKey = null;
        NativeRerankerEngine.#initializationPromise = null;
      }
    })();

    await NativeRerankerEngine.#initializationPromise;
  }

  async #loadArtifact(kind, loadFn) {
    try {
      const artifact = await loadFn({
        progress_callback: (p) => {
          if (!this.modelDownloaded && p.status === "progress") {
            this.log(
              `[${this.host}] Loading ${kind} ${this.model}... ${p?.progress}%`
            );
          }
        },
        cache_dir: this.cacheDir,
      });
      this.log(`Loaded ${kind} ${this.model}`);
      return artifact;
    } catch (e) {
      this.log(
        `Failed to load ${kind} ${this.model} from ${this.host}.`,
        e.message,
        e.stack
      );
      if (
        NativeRerankerEngine.#transformers.env.remoteHost === this.#fallbackHost
      ) {
        this.log(`Failed to load ${kind} ${this.model} from fallback host.`);
        throw e;
      }

      this.log(`Falling back to fallback host. ${this.#fallbackHost}`);
      NativeRerankerEngine.#transformers.env.remoteHost = this.#fallbackHost;
      NativeRerankerEngine.#transformers.env.remotePathTemplate = "{model}/";
      return await this.#loadArtifact(kind, loadFn);
    }
  }

  /**
   * Shortens a query that would not leave enough of the model's window for the documents.
   * @param {string} query
   * @param {number} maxQueryTokens
   * @returns {string}
   */
  #limitQuery(query, maxQueryTokens) {
    const tokenizer = NativeRerankerEngine.#tokenizer;
    const tokens = tokenizer.encode(query, null, { add_special_tokens: false });
    if (tokens.length <= maxQueryTokens) return query;
    return tokenizer.decode(tokens.slice(0, maxQueryTokens), {
      skip_special_tokens: true,
    });
  }

  /**
   * Scores document texts against a query in bounded batches.
   * @param {string} query
   * @param {string[]} texts
   * @param {{ topK?: number, maxQueryTokens?: number, maxBatchSize?: number }} [options]
   * @returns {Promise<{ index: number, score: number }[]>}
   */
  async rerank(query, texts, options = {}) {
    if (!Array.isArray(texts) || texts.length === 0) return [];
    await this.initClient();

    const model = NativeRerankerEngine.#model;
    const tokenizer = NativeRerankerEngine.#tokenizer;
    const maxQueryTokens =
      Number.isInteger(options.maxQueryTokens) && options.maxQueryTokens > 0
        ? options.maxQueryTokens
        : this.maxQueryTokens;
    const limitedQuery = this.#limitQuery(query, maxQueryTokens);
    const batchSize =
      Number.isInteger(options.maxBatchSize) && options.maxBatchSize > 0
        ? Math.min(options.maxBatchSize, NativeRerankerEngine.maxBatchSize)
        : NativeRerankerEngine.maxBatchSize;

    // Scored in batches to bound peak memory - see maxBatchSize
    const scored = [];
    for (let offset = 0; offset < texts.length; offset += batchSize) {
      const batch = texts.slice(offset, offset + batchSize);
      const inputs = tokenizer(new Array(batch.length).fill(limitedQuery), {
        text_pair: batch,
        padding: true,
        truncation: true,
      });
      const { logits } = await model(inputs);
      logits
        .sigmoid()
        .tolist()
        .forEach(([score], i) => {
          scored.push({
            // Offset so indices refer to the caller's array, not the batch
            index: offset + i,
            score,
          });
        });
    }

    // Sort once across all batches so topK is global, not per-batch
    return scored.sort((a, b) => b.score - a.score).slice(0, options.topK);
  }
}

module.exports = {
  NativeRerankerEngine,
};
