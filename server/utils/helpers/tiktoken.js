const { getEncodingNameForModel, getEncoding } = require("js-tiktoken");

/**
 * Encoders by encoding name, shared by every TokenManager. Building one takes
 * ~200ms and ~33MB, and most models fall back to cl100k_base.
 * @type {Map<string, import("js-tiktoken").Tiktoken>}
 */
const encoders = new Map();

/**
 * @class TokenManager
 *
 * @notice
 * We cannot do estimation of tokens here like we do in the collector
 * because we need to know the model to do it.
 * Other issues are we also do reverse tokenization here for the chat history during cannonballing.
 * So here we are stuck doing the actual tokenization and encoding until we figure out what to do with prompt overflows.
 */
class TokenManager {
  constructor(model = "gpt-3.5-turbo") {
    this.model = model;
    this.encoderName = this.#getEncodingFromModel(model);
  }

  get encoder() {
    return TokenManager.#encoderFor(this.encoderName);
  }

  static #encoderFor(encoderName) {
    if (!encoders.has(encoderName)) {
      encoders.set(encoderName, getEncoding(encoderName));
      TokenManager.prototype.log("Initialized encoder:", encoderName);
    }
    return encoders.get(encoderName);
  }

  log(text, ...args) {
    if (process.env.NODE_ENV === "test") return;
    console.log(`\x1b[35m[TokenManager]\x1b[0m ${text}`, ...args);
  }

  #getEncodingFromModel(model) {
    try {
      return getEncodingNameForModel(model);
    } catch {
      return "cl100k_base";
    }
  }

  /**
   * Pass in an empty array of disallowedSpecials to handle all tokens as text and to be tokenized.
   * @param {string} input
   * @returns {number[]}
   */
  tokensFromString(input = "") {
    try {
      const tokens = this.encoder.encode(String(input), undefined, []);
      return tokens;
    } catch (e) {
      console.error(e);
      return [];
    }
  }

  /**
   * Converts an array of tokens back to a string.
   * @param {number[]} tokens
   * @returns {string}
   */
  bytesFromTokens(tokens = []) {
    const bytes = this.encoder.decode(tokens);
    return bytes;
  }

  /**
   * Counts the number of tokens in a string.
   * With a limit, only a prefix long enough to reach it is tokenized (a token is rarely
   * over 8 characters), so a count at or above the limit may be short of the full count.
   * @param {string} input
   * @param {number|null} limit
   * @returns {number}
   */
  countFromString(input = "", limit = null) {
    const text = String(input);
    const sample = limit > 0 ? text.slice(0, limit * 8) : text;
    const count = this.tokensFromString(sample).length;
    if (sample.length === text.length || count >= limit) return count;
    return this.tokensFromString(text).length;
  }

  /**
   * Estimates the number of tokens in a string or array of strings.
   * @param {string | string[]} input
   * @returns {number}
   */
  statsFrom(input) {
    if (typeof input === "string") return this.countFromString(input);

    // What is going on here?
    // https://github.com/openai/openai-cookbook/blob/main/examples/How_to_count_tokens_with_tiktoken.ipynb Item 6.
    // The only option is to estimate. From repeated testing using the static values in the code we are always 2 off,
    // which means as of Nov 1, 2023 the additional factor on ln: 476 changed from 3 to 5.
    if (Array.isArray(input)) {
      const perMessageFactorTokens = input.length * 3;
      const tokensFromContent = input.reduce(
        (a, b) => a + this.countFromContent(b.content),
        0
      );
      const diffCoefficient = 5;
      return perMessageFactorTokens + tokensFromContent + diffCoefficient;
    }

    throw new Error("Not a supported tokenized format.");
  }

  /**
   * Messages with attachments carry an array of content parts. Only the text
   * parts are counted, because the token cost of an image depends on the provider.
   * @param {string | object[]} content
   * @returns {number}
   */
  countFromContent(content) {
    if (!Array.isArray(content)) return this.countFromString(content);
    return content.reduce((a, part) => a + this.countFromString(part?.text), 0);
  }
}

module.exports = {
  TokenManager,
};
