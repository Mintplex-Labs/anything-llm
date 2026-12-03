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

describe("TokenManager encoder cache", () => {
  function loadWithSpy() {
    let TokenManager, getEncoding;
    jest.isolateModules(() => {
      const jsTiktoken = require("js-tiktoken");
      getEncoding = jest.spyOn(jsTiktoken, "getEncoding");
      ({ TokenManager } = require("../../../utils/helpers/tiktoken"));
    });
    return { TokenManager, getEncoding };
  }

  afterEach(() => jest.restoreAllMocks());

  it("builds each encoding once, no matter how often the model changes", () => {
    const { TokenManager, getEncoding } = loadWithSpy();
    const models = ["llama3.1:8b", "gpt-3.5-turbo", "claude-3-5-sonnet"];
    for (let i = 0; i < 3; i++)
      for (const model of models) new TokenManager(model).countFromString("x");

    expect(getEncoding).toHaveBeenCalledTimes(1);
    expect(getEncoding).toHaveBeenCalledWith("cl100k_base");
  });

  it("shares the encoder between models that use the same encoding", () => {
    const { TokenManager } = loadWithSpy();
    const a = new TokenManager("llama3.1:8b");
    const b = new TokenManager("gpt-3.5-turbo");
    expect(a.encoderName).toBe("cl100k_base");
    expect(a.encoder).toBe(b.encoder);
    expect(a.model).toBe("llama3.1:8b");
    expect(b.model).toBe("gpt-3.5-turbo");
  });

  it("keeps a separate encoder per encoding", () => {
    const { TokenManager, getEncoding } = loadWithSpy();
    const cl100k = new TokenManager("gpt-3.5-turbo");
    const p50k = new TokenManager("text-davinci-003");
    expect(p50k.encoderName).toBe("p50k_base");
    expect(p50k.encoder).not.toBe(cl100k.encoder);
    expect(getEncoding).toHaveBeenCalledTimes(2);
    expect(p50k.countFromString("hello world")).toBeGreaterThan(0);
  });
});
