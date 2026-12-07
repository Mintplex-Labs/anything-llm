const { toChunks, reportEmbeddingProgress } = require("../../helpers");

class CohereEmbedder {
  static baseURL = "https://api.cohere.com/v2/embed";

  constructor() {
    if (!process.env.COHERE_API_KEY)
      throw new Error("No Cohere API key was set.");
    this.className = "CohereEmbedder";
    this.apiKey = process.env.COHERE_API_KEY;
    this.model = process.env.EMBEDDING_MODEL_PREF || "embed-english-v3.0";

    // Limit of how many strings we can process in a single pass to stay with resource or network limits
    this.maxConcurrentChunks = 96; // Cohere's limit per request is 96
    this.embeddingMaxChunkLength = 1945; // https://docs.cohere.com/docs/embed-2 - assume a token is roughly 4 letters with some padding
  }

  log(text, ...args) {
    console.log(`\x1b[36m[${this.className}]\x1b[0m ${text}`, ...args);
  }

  /**
   * Embed a list of strings with Cohere's Embed API.
   * Cohere embeds search queries and stored documents differently, so each
   * request names its `input_type`. The OpenAI-compatible endpoint does not
   * accept `input_type`, which is why embeddings use the native API.
   * https://docs.cohere.com/reference/embed
   * @param {string[]} texts
   * @param {"search_query"|"search_document"} inputType
   * @returns {Promise<number[][]>}
   */
  async #embed(texts, inputType) {
    const response = await fetch(CohereEmbedder.baseURL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        texts,
        input_type: inputType,
        embedding_types: ["float"],
      }),
    });

    const body = await response.json().catch(() => null);
    if (!response.ok) {
      const detail = body?.message || response.statusText;
      throw new Error(`Cohere API error (${response.status}): ${detail}`);
    }
    if (!Array.isArray(body?.embeddings?.float))
      throw new Error("Cohere API returned no embeddings.");

    return body.embeddings.float;
  }

  async embedTextInput(textInput) {
    const result = await this.#embed(
      Array.isArray(textInput) ? textInput : [textInput],
      "search_query"
    );
    return result?.[0] || [];
  }

  async embedChunks(textChunks = []) {
    try {
      let chunksProcessed = 0;
      const batches = await Promise.all(
        toChunks(textChunks, this.maxConcurrentChunks).map(async (batch) => {
          const embeddings = await this.#embed(batch, "search_document");
          chunksProcessed += batch.length;
          reportEmbeddingProgress(chunksProcessed, textChunks.length);
          return embeddings;
        })
      );
      return batches.flat();
    } catch (error) {
      throw new Error(`Cohere Failed to embed: ${error.message}`);
    }
  }
}

module.exports = {
  CohereEmbedder,
};
