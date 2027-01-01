/**
 * Longest run of whitespace or of non-whitespace characters that is encoded
 * in one piece. js-tiktoken merges a piece in time quadratic in its length, so
 * a single unbroken run such as 5,000 repeated letters, spaces or punctuation
 * marks takes seconds even under `MAX_KB_ESTIMATE`. A split run of letters or
 * digits counts the same; a long run of spaces or of one punctuation mark
 * counts about one more token for every 32 characters.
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

class TikTokenTokenizer {
  static MAX_KB_ESTIMATE = 10;
  static DIVISOR = 4;

  constructor() {
    if (TikTokenTokenizer.instance) {
      this.log(
        "Singleton instance already exists. Returning existing instance."
      );
      return TikTokenTokenizer.instance;
    }

    TikTokenTokenizer.instance = this;
    this.log("Initialized new TikTokenTokenizer instance.");
  }

  #encoder = null;

  get encoder() {
    if (!this.#encoder) {
      const { getEncoding } = require("js-tiktoken");
      this.#encoder = getEncoding("cl100k_base");
      this.log("Initialized cl100k_base encoder.");
    }
    return this.#encoder;
  }

  log(text, ...args) {
    console.log(`\x1b[35m[TikTokenTokenizer]\x1b[0m ${text}`, ...args);
  }

  /**
   * Check if the input is too long to encode
   * this is more of a rough estimate and a sanity check to prevent
   * CPU issues from encoding too large of strings
   * Assumes 1 character = 2 bytes in JS
   * @param {string} input
   * @returns {boolean}
   */
  #isTooLong(input) {
    const bytesEstimate = input.length * 2;
    const kbEstimate = Math.floor(bytesEstimate / 1024);
    return kbEstimate >= TikTokenTokenizer.MAX_KB_ESTIMATE;
  }

  /**
   * Encode a string into tokens for rough token count estimation.
   * @param {string} input
   * @returns {number}
   */
  tokenizeString(input = "") {
    try {
      if (this.#isTooLong(input)) {
        this.log("Input will take too long to encode - estimating");
        return Math.ceil(input.length / TikTokenTokenizer.DIVISOR);
      }

      if (!LONG_RUN.test(input)) return this.encoder.encode(input).length;

      let count = 0;
      for (const segment of segmentsOf(input))
        count += this.encoder.encode(segment).length;
      return count;
    } catch (e) {
      this.log("Could not tokenize string! Estimating...", e.message, e.stack);
      return Math.ceil(input?.length / TikTokenTokenizer.DIVISOR) || 0;
    }
  }
}

const tokenizer = new TikTokenTokenizer();
module.exports = {
  /**
   * Encode a string into tokens for rough token count estimation.
   * @param {string} input
   * @returns {number}
   */
  tokenizeString: (input) => tokenizer.tokenizeString(input),
};
