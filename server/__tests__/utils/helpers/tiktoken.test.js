const { TokenManager } = require("../../../utils/helpers/tiktoken");

const tm = new TokenManager("gpt-4o");
const prompt = "alpha bravo charlie delta ".repeat(500);
const image =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk";

describe("TokenManager.statsFrom", () => {
  it("counts the text parts of an OpenAI-compatible multimodal message", () => {
    const withImage = tm.statsFrom([
      {
        role: "user",
        content: [
          { type: "text", text: prompt },
          { type: "image_url", image_url: { url: image, detail: "high" } },
        ],
      },
    ]);

    expect(withImage).toBe(tm.statsFrom([{ role: "user", content: prompt }]));
  });

  it("counts the text parts of an Anthropic-style multimodal message", () => {
    const withImage = tm.statsFrom([
      {
        role: "user",
        content: [
          { type: "text", text: prompt },
          {
            type: "image",
            source: {
              type: "base64",
              media_type: "image/png",
              data: image.split("base64,")[1],
            },
          },
        ],
      },
    ]);

    expect(withImage).toBe(tm.statsFrom([{ role: "user", content: prompt }]));
  });

  it("still counts string content", () => {
    expect(tm.statsFrom([{ role: "user", content: "hello world" }])).toBe(10);
  });
});

describe("TokenManager.tokensFromString", () => {
  afterEach(() => jest.restoreAllMocks());

  const longestRun = (text) =>
    Math.max(0, ...(text.match(/\S+|\s+/g) || []).map((run) => run.length));

  it.each([
    ["letters", "a".repeat(5_000)],
    ["spaces", " ".repeat(5_000)],
    ["newlines", "\n".repeat(5_000)],
    ["punctuation", "!".repeat(5_000)],
    ["accented letters", "é".repeat(5_000)],
    ["emoji", "😀".repeat(5_000)],
    ["letters inside other text", `start ${"x".repeat(5_000)} end`],
  ])(
    "encodes a long run of %s in short pieces that decode to the input",
    (_, text) => {
      const encode = jest.spyOn(tm.encoder, "encode");
      const tokens = tm.tokensFromString(text);

      expect(tm.bytesFromTokens(tokens)).toBe(text);
      for (const [piece] of encode.mock.calls)
        expect(longestRun(piece)).toBeLessThanOrEqual(32);
    }
  );

  it("encodes text without long runs exactly as the encoder does", () => {
    const text = `${prompt} 5d41402abc4b2a76b9719d911017c592\n\n`;
    expect(tm.tokensFromString(text)).toEqual(
      tm.encoder.encode(text, undefined, [])
    );
  });

  it("returns no tokens for an empty string", () => {
    expect(tm.tokensFromString("")).toEqual([]);
  });
});

describe("TokenManager.countFromString", () => {
  const long = "the quick brown fox jumps over the lazy dog ".repeat(100);

  afterEach(() => jest.restoreAllMocks());

  it("tokenizes a long string once and reuses its exact count", () => {
    const manager = new TokenManager("gpt-3.5-turbo");
    const text = `reuse ${long}`;
    const spy = jest.spyOn(manager, "tokensFromString");

    const counts = [1, 2, 3].map(() => manager.countFromString(text));

    expect(spy).toHaveBeenCalledTimes(1);
    expect(counts).toEqual(
      Array(3).fill(manager.tokensFromString(text).length)
    );
  });

  it("shares counts between managers of the same encoding only", () => {
    const text = `shared ${long}`;
    const first = new TokenManager("gpt-3.5-turbo");
    const sameEncoding = new TokenManager("gpt-4");
    const otherEncoding = new TokenManager("text-davinci-003");
    first.countFromString(text);

    const same = jest.spyOn(sameEncoding, "tokensFromString");
    const other = jest.spyOn(otherEncoding, "tokensFromString");
    sameEncoding.countFromString(text);
    const otherCount = otherEncoding.countFromString(text);

    expect(same).not.toHaveBeenCalled();
    expect(other).toHaveBeenCalledTimes(1);
    expect(otherCount).toBe(
      otherEncoding.encoder.encode(text, undefined, []).length
    );
  });

  it("always tokenizes short strings", () => {
    const manager = new TokenManager("gpt-3.5-turbo");
    const spy = jest.spyOn(manager, "tokensFromString");
    manager.countFromString("hello world");
    manager.countFromString("hello world");
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it("drops the oldest counts once 4M characters are stored", () => {
    const manager = new TokenManager("gpt-3.5-turbo");
    const chunk = "alpha bravo charlie delta ".repeat(40_000); // ~1M chars
    const oldest = `0${chunk}`;
    const expected = manager.countFromString(oldest);
    for (let i = 1; i <= 4; i++) manager.countFromString(`${i}${chunk}`);

    const spy = jest.spyOn(manager, "tokensFromString");
    expect(manager.countFromString(oldest)).toBe(expected);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
