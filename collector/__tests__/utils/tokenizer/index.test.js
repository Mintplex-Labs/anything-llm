const { Tiktoken, getEncoding } = require("js-tiktoken");
const { tokenizeString } = require("../../../utils/tokenizer");

const encoder = getEncoding("cl100k_base");
const longestRun = (text) =>
  Math.max(0, ...(text.match(/\S+|\s+/g) || []).map((run) => run.length));

describe("tokenizeString", () => {
  beforeAll(() => jest.spyOn(console, "log").mockImplementation(() => {}));
  afterEach(() => jest.restoreAllMocks());
  afterAll(() => jest.restoreAllMocks());

  it("counts the exact tokens of ordinary text", () => {
    const text =
      "Hello world, this is a test. 5d41402abc4b2a76b9719d911017c592";
    expect(tokenizeString(text)).toBe(encoder.encode(text).length);
  });

  it("returns 0 for an empty string", () => {
    expect(tokenizeString("")).toBe(0);
  });

  it("estimates input of 10 KB or more instead of encoding it", () => {
    const encode = jest.spyOn(Tiktoken.prototype, "encode");
    const text = "word ".repeat(2_100);

    expect(tokenizeString(text)).toBe(Math.ceil(text.length / 4));
    expect(encode).not.toHaveBeenCalled();
  });

  it.each([
    ["letters", "a".repeat(5_000)],
    ["spaces", " ".repeat(5_000)],
    ["punctuation", "!".repeat(5_000)],
    ["accented letters", "é".repeat(5_000)],
    ["emoji", "😀".repeat(2_500)],
    ["letters inside other text", `start ${"x".repeat(4_000)} end`],
  ])("encodes a long run of %s in short pieces", (_, text) => {
    const encode = jest.spyOn(Tiktoken.prototype, "encode");
    const count = tokenizeString(text);

    expect(count).toBeGreaterThan(0);
    expect(encode.mock.calls.map(([piece]) => piece).join("")).toBe(text);
    for (const [piece] of encode.mock.calls)
      expect(longestRun(piece)).toBeLessThanOrEqual(32);
  });

  it("estimates text the encoder rejects", () => {
    expect(tokenizeString("<|endoftext|>")).toBe(Math.ceil(13 / 4));
  });
});
