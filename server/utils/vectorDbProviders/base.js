/* eslint-disable unused-imports/no-unused-vars */
const { NativeEmbeddingReranker } = require("../EmbeddingRerankers/native");

/* Base class for all Vector Database providers.
 * All vector database providers should extend this class and implement/override the necessary methods.
 */
class VectorDatabase {
  get name() {
    return "VectorDatabase";
  }

  constructor() {
    if (this.constructor === VectorDatabase) {
      throw new Error("VectorDatabase cannot be instantiated directly");
    }
  }

  /**
   * Connect to vector database client
   * @returns {Promise<{client: any}>}
   */
  async connect() {
    throw new Error("Must be implemented by provider");
  }

  /**
   * Heartbeat check for vector database client
   * @returns {Promise<{heartbeat: number}>}
   */
  async heartbeat() {
    throw new Error("Must be implemented by provider");
  }

  /**
   * Get total number of vectors across all namespaces
   * @returns {Promise<number>}
   */
  async totalVectors() {
    throw new Error("Must be implemented by provider");
  }

  /**
   * Get count of vectors in a specific namespace
   * @param {string} namespace - Namespace to count vectors in
   * @param {any} [existingClient] - Optional existing vector database client to reuse
   * @returns {Promise<number>}
   */
  async namespaceCount(namespace = null, existingClient = null) {
    throw new Error("Must be implemented by provider");
  }

  /**
   * Get namespace details
   * @param {any} client - Vector database client
   * @param {string} namespace - Namespace to get
   * @returns {Promise<any>}
   */
  async namespace(client, namespace = null) {
    throw new Error("Must be implemented by provider");
  }

  /**
   * Check if a namespace exists
   * @param {string} namespace - Namespace to check
   * @returns {Promise<boolean>}
   */
  async hasNamespace(namespace = null) {
    throw new Error("Must be implemented by provider");
  }

  /**
   * Check if a namespace exists with a client
   * @param {any} client - Vector database client
   * @param {string} namespace - Namespace to check
   * @returns {Promise<boolean>}
   */
  async namespaceExists(client, namespace = null) {
    throw new Error("Must be implemented by provider");
  }

  /**
   * Delete all vectors in a namespace
   * @param {any} client - Vector database client
   * @param {string} namespace - Namespace to delete vectors from
   * @returns {Promise<boolean>}
   */
  async deleteVectorsInNamespace(client, namespace = null) {
    throw new Error("Must be implemented by provider");
  }

  /**
   * Add a document to a namespace
   * @param {string} namespace - Namespace to add document to
   * @param {Object} documentData - Document data
   * @param {string} fullFilePath - Full file path
   * @param {boolean} skipCache - Skip cache
   * @returns {Promise<{vectorized: boolean, error: string|null}>}
   */
  async addDocumentToNamespace(
    namespace,
    documentData = {},
    fullFilePath = null,
    skipCache = false
  ) {
    throw new Error("Must be implemented by provider");
  }

  /**
   * Delete a document from namespace
   * @param {string} namespace - Namespace to delete document from
   * @param {string} docId - Document id
   * @returns {Promise<boolean>}
   */
  async deleteDocumentFromNamespace(namespace, docId) {
    throw new Error("Must be implemented by provider");
  }

  /**
   * Delete several documents from namespace
   * @param {string} namespace - Namespace to delete documents from
   * @param {string[]} docIds - Document ids
   * @returns {Promise<void>}
   */
  async deleteDocumentsFromNamespace(namespace, docIds = []) {
    for (const docId of docIds)
      await this.deleteDocumentFromNamespace(namespace, docId);
  }

  /**
   * Perform a similarity search
   * @param {Object} params - Search parameters
   * @param {string} params.namespace - Namespace to search in
   * @param {string} params.input - Input text to search for
   * @param {any} params.LLMConnector - LLM connector for embeddings
   * @param {number} params.similarityThreshold - Similarity threshold
   * @param {number} params.topN - Number of results to return
   * @param {string[]} params.filterIdentifiers - Identifiers to filter out
   * @param {boolean} [params.rerank] - Whether to rerank candidate results
   * @returns {Promise<{contextTexts: string[], sources: any[], message: string|boolean}>}
   */
  async performSimilaritySearch({
    namespace = null,
    input = "",
    LLMConnector = null,
    similarityThreshold = 0.25,
    topN = 4,
    filterIdentifiers = [],
    rerank = false,
  }) {
    throw new Error("Must be implemented by provider");
  }

  /**
   * Perform a similarity search followed by cross-encoder reranking.
   * Fetches an expanded candidate pool via the provider's similarityResponse(),
   * normalizes entries into { text, ...metadata } objects for the reranker, and
   * falls back to the original vector similarity scores if reranking fails.
   * @param {Object} params - Search and reranking parameters
   * @param {any} params.client - Vector database client
   * @param {string} params.namespace - Namespace to search in
   * @param {string} params.query - Plain-text query string for reranking
   * @param {number[]} params.queryVector - Query embedding vector
   * @param {number} [params.similarityThreshold] - Similarity threshold
   * @param {number} [params.topN] - Number of results to return
   * @param {string[]} [params.filterIdentifiers] - Document identifiers to filter out
   * @returns {Promise<{contextTexts: string[], sourceDocuments: any[], scores: number[]}>}
   */
  async rerankedSimilarityResponse({
    client,
    namespace,
    query,
    queryVector,
    topN = 4,
    similarityThreshold = 0.25,
    filterIdentifiers = [],
  }) {
    const result = {
      contextTexts: [],
      sourceDocuments: [],
      scores: [],
    };

    let totalEmbeddings = 0;
    try {
      totalEmbeddings =
        Number(await this.namespaceCount(namespace, client)) || 0;
    } catch (error) {
      this.logger(
        `[WARNING] Failed to fetch namespace count for reranking - using minimum candidate limit. Reason: ${error.message}`
      );
    }

    // Fetch 10% of the namespace, at least 10 and at least topN, capped at 50
    // so reranking stays bounded on large collections while still improving recall.
    const searchLimit = Math.min(
      50,
      Math.max(10, topN, Math.ceil(totalEmbeddings * 0.1))
    );
    const candidates = await this.similarityResponse({
      client,
      namespace,
      queryVector,
      similarityThreshold,
      topN: searchLimit,
      filterIdentifiers,
    });

    if (!candidates.contextTexts?.length) return result;

    const eligibleResults = candidates.contextTexts.map((text, i) => ({
      ...(candidates.sourceDocuments[i] || {}),
      text: text ?? "",
      _vectorScore:
        candidates.scores?.[i] ?? candidates.sourceDocuments[i]?.score ?? 0,
    }));

    // Vector search returns nearest first, so when the reranker is unavailable
    // (e.g. its model cannot be downloaded) the closest chunks are used as-is.
    let rerankResults;
    try {
      const reranker = new NativeEmbeddingReranker();
      rerankResults = await reranker.rerank(query, eligibleResults, {
        topK: topN,
      });
    } catch (error) {
      this.logger(
        `[WARNING] Reranking failed - falling back to vector similarity scores for this search. Reason: ${error.message}`
      );
      rerankResults = eligibleResults.slice(0, topN);
    }

    for (const item of rerankResults) {
      const { _vectorScore, ...rest } = item;
      const score =
        typeof item.rerank_score === "number"
          ? item.rerank_score
          : _vectorScore;

      result.contextTexts.push(rest.text);
      result.sourceDocuments.push({ ...rest, score });
      result.scores.push(score);
    }

    return result;
  }

  /**
   * Perform a similarity search and return raw results
   * @param {Object} params - Search parameters
   * @param {any} params.client - Vector database client
   * @param {string} params.namespace - Namespace to search in
   * @param {number[]} params.queryVector - Query vector
   * @param {number} params.similarityThreshold - Similarity threshold
   * @param {number} params.topN - Number of results to return
   * @param {string[]} params.filterIdentifiers - Identifiers to filter out
   * @returns {Promise<{contextTexts: string[], sourceDocuments: any[], scores: number[]}>}
   */
  async similarityResponse({
    client,
    namespace,
    queryVector,
    similarityThreshold = 0.25,
    topN = 4,
    filterIdentifiers = [],
  }) {
    throw new Error("Must be implemented by provider");
  }

  /**
   * Get namespace stats
   * @param {Object} reqBody - Request body
   * @param {string} reqBody.namespace - Namespace to get stats for
   * @returns {Promise<any>}
   */
  async "namespace-stats"(reqBody = {}) {
    throw new Error("Must be implemented by provider");
  }

  /**
   * Delete a namespace
   * @param {Object} reqBody - Request body
   * @param {string} reqBody.namespace - Namespace to delete
   * @returns {Promise<{message: string}>}
   */
  async "delete-namespace"(reqBody = {}) {
    throw new Error("Must be implemented by provider");
  }

  /**
   * Reset vector database (delete all data)
   * @returns {Promise<{reset: boolean}>}
   */
  async reset() {
    throw new Error("Must be implemented by provider");
  }

  /**
   * Curate sources from search results
   * @param {any[]} sources - Sources to curate
   * @returns {any[]}
   */
  curateSources(sources = []) {
    throw new Error("Must be implemented by provider");
  }

  logger(message = null, ...args) {
    console.log(`\x1b[36m[VectorDB::${this.name}]\x1b[0m ${message}`, ...args);
  }
}

module.exports = { VectorDatabase };
