const { getEncodingNameForModel, getEncoding } = require("js-tiktoken");

/**
 * Encoders by encoding name, shared by every TokenManager. Building one takes
 * ~200ms and ~33MB, and most models fall back to cl100k_base.
 * @type {Map<string, import("js-tiktoken").Tiktoken>}
 */
const encoders = new Map();

/**
 * Token counts of long strings, by encoding. A chat counts its whole prompt
 * several times for each message and its history again on the next one.
 * The oldest counts are dropped once their strings reach `MAX_CACHED_CHARS`.
 * @type {Map<string, number>}
 */
const tokenCounts = new Map();
const MIN_CACHED_CHARS = 1_000;
const MAX_CACHED_CHARS = 4_000_000;
let cachedChars = 0;

/**
 * Longest run of whitespace or of non-whitespace characters that is encoded
 * in one piece. js-tiktoken merges a piece in time quadratic in its length, so
 * a single unbroken run such as 16,000 repeated letters, spaces or punctuation
 * marks would block the event loop for seconds. A split run still decodes to
 * the same text. A split run of letters or digits counts the same; a long run
 * of spaces or of one punctuation mark counts about one more token for every
 * 32 characters.
 */
const MAX_RUN_CHARS = 32;
const LONG_RUN = new RegExp(
  `\\S{${MAX_RUN_CHARS + 1},}|\\s{${MAX_RUN_CHARS + 1},}`
);
const LONG_RUNS = new RegExp(LONG_RUN.source, "g");

/**
 * Splits text so that no long run is encoded in one piece. Joined together,
 * the segments are the original text, and a cut never separates the two
 * halves of a surrogate pair.
 * @param {string} text
 * @returns {Generator<string>}
 */
function* segmentsOf(text) {
  let last = 0;
  for (const { 0: run, index } of text.matchAll(LONG_RUNS)) {
    if (index > last) yield text.slice(last, index);
    for (let start = 0; start < run.length; ) {
      let end = Math.min(start + MAX_RUN_CHARS, run.length);
      const code = run.charCodeAt(end - 1);
      if (end < run.length && code >= 0xd800 && code <= 0xdbff) end--;
      yield run.slice(start, end);
      start = end;
    }
    last = index + run.length;
  }
  if (last < text.length) yield text.slice(last);
}

/**
 * @class TokenManager
 *
 * @notice
 * We cannot do estimation of tokens here like we do in the collector
 * because we need to know the model to do it.
 * Chat compaction also cuts text by tokens and decodes it again, so we do the
 * actual tokenization and encoding here.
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
      const text = String(input);
      if (!LONG_RUN.test(text)) return this.encoder.encode(text, undefined, []);

      const tokens = [];
      for (const segment of segmentsOf(text))
        for (const token of this.encoder.encode(segment, undefined, []))
          tokens.push(token);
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
   * @param {string} input
   * @returns {number}
   */
  countFromString(input = "") {
    const text = String(input);
    if (text.length < MIN_CACHED_CHARS || text.length > MAX_CACHED_CHARS)
      return this.tokensFromString(text).length;

    const key = `${this.encoderName}:${text}`;
    let count = tokenCounts.get(key);
    if (count === undefined) {
      count = this.tokensFromString(text).length;
      cachedChars += key.length;
    } else tokenCounts.delete(key);
    tokenCounts.set(key, count);

    for (const [oldest] of tokenCounts) {
      if (cachedChars <= MAX_CACHED_CHARS) break;
      tokenCounts.delete(oldest);
      cachedChars -= oldest.length;
    }
    return count;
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
