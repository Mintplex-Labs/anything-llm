const Provider = require("../../../../../utils/agents/aibitat/providers/ai-provider.js");
const UnTooled = require("../../../../../utils/agents/aibitat/providers/helpers/untooled.js");
const InheritMultiple = require("../../../../../utils/agents/aibitat/providers/helpers/classes.js");
const { MODEL_PRICING } = require("../../../../../utils/helpers/modelPricing");

class TestProvider extends Provider {
  model = "test-model";

  constructor() {
    super(null);
  }
}

// Mirrors how the UnTooled providers (LM Studio, LocalAI, Cerebras, etc.) are
// declared - Provider's fields and methods arrive via the InheritMultiple mixin
// rather than a direct prototype chain.
class MixinProvider extends InheritMultiple([Provider, UnTooled]) {
  model = "mixin-model";
}

describe("UnTooled message formatting", () => {
  test("preserves images when appending tool results to a user message", () => {
    const provider = new MixinProvider();
    const image = "data:image/png;base64,aW1hZ2U=";
    const messages = [
      {
        role: "user",
        content: "Compare this image with the search result",
        attachments: [{ contentString: image }],
      },
      { role: "function", name: "web-search", content: "Search result" },
      { role: "function", name: "web-scraping", content: "Page content" },
    ];

    expect(provider.cleanMsgs(messages)).toEqual([
      {
        role: "user",
        content: [
          { type: "text", text: "Compare this image with the search result" },
          { type: "image_url", image_url: { url: image } },
          { type: "text", text: "Search result" },
          { type: "text", text: "Page content" },
        ],
      },
    ]);
    expect(messages[0].content).toBe(
      "Compare this image with the search result"
    );
  });
});

describe("Provider usage tracking", () => {
  test("recordUsage accumulates tokens across multiple completions", () => {
    const provider = new TestProvider();

    provider.resetUsage();
    provider.recordUsage({
      prompt_tokens: 100,
      completion_tokens: 20,
      total_tokens: 120,
    });

    provider.resetUsage();
    provider.recordUsage({
      prompt_tokens: 250,
      completion_tokens: 40,
      total_tokens: 290,
    });

    provider.resetUsage();
    provider.recordUsage({
      prompt_tokens: 400,
      completion_tokens: 60,
      total_tokens: 460,
    });

    // getUsage only reflects the most recent completion
    const last = provider.getUsage();
    expect(last.prompt_tokens).toBe(400);
    expect(last.completion_tokens).toBe(60);
    expect(last.total_tokens).toBe(460);

    // getCumulativeUsage reflects the sum of all completions
    const totals = provider.getCumulativeUsage();
    expect(totals.prompt_tokens).toBe(750);
    expect(totals.completion_tokens).toBe(120);
    expect(totals.total_tokens).toBe(870);
    // ...except the context size, which is the last completion on its own
    expect(totals.context_tokens).toBe(460);
    expect(totals.model).toBe("test-model");
    expect(totals.provider).toBe("TestProvider");
  });

  test("recordToolDefinitions reports the size of a run's tool definitions", () => {
    const provider = new TestProvider();
    expect(provider.getCumulativeUsage().tool_tokens).toBeUndefined();

    provider.recordToolDefinitions([
      {
        name: "web-browsing",
        description: "Search the web for up to date information.",
        parameters: { type: "object", properties: { query: {} } },
        handler: () => {},
      },
    ]);
    expect(provider.getCumulativeUsage().tool_tokens).toBeGreaterThan(10);

    provider.recordToolDefinitions([]);
    expect(provider.getCumulativeUsage().tool_tokens).toBeUndefined();
  });

  test("resetUsage does not clear the accumulated totals", () => {
    const provider = new TestProvider();

    provider.resetUsage();
    provider.recordUsage({
      prompt_tokens: 100,
      completion_tokens: 20,
      total_tokens: 120,
    });

    provider.resetUsage();
    expect(provider.getUsage().total_tokens).toBe(0);
    expect(provider.getCumulativeUsage().total_tokens).toBe(120);
  });

  test("resetCumulativeUsage zeroes the accumulated totals", () => {
    const provider = new TestProvider();

    provider.resetUsage();
    provider.recordUsage({
      prompt_tokens: 100,
      completion_tokens: 20,
      total_tokens: 120,
    });

    provider.resetCumulativeUsage();
    const totals = provider.getCumulativeUsage();
    expect(totals.prompt_tokens).toBe(0);
    expect(totals.completion_tokens).toBe(0);
    expect(totals.total_tokens).toBe(0);
    expect(totals.model).toBe(null);
    expect(totals.provider).toBe(null);
  });

  test("recordUsage normalizes Anthropic-style input/output token keys", () => {
    const provider = new TestProvider();

    provider.resetUsage();
    provider.recordUsage({ input_tokens: 30, output_tokens: 10 });

    provider.resetUsage();
    provider.recordUsage({ input_tokens: 50, output_tokens: 15 });

    const totals = provider.getCumulativeUsage();
    expect(totals.prompt_tokens).toBe(80);
    expect(totals.completion_tokens).toBe(25);
    expect(totals.total_tokens).toBe(105);
  });

  test("instances do not share an accumulator", () => {
    const providerA = new TestProvider();
    const providerB = new TestProvider();

    providerA.resetUsage();
    providerA.recordUsage({
      prompt_tokens: 100,
      completion_tokens: 20,
      total_tokens: 120,
    });

    expect(providerA.getCumulativeUsage().total_tokens).toBe(120);
    expect(providerB.getCumulativeUsage().total_tokens).toBe(0);
  });

  test("duration accumulates and outputTps is recomputed from run totals", () => {
    const provider = new TestProvider();

    provider.applyUsage({
      prompt_tokens: 100,
      completion_tokens: 30,
      total_tokens: 130,
      duration: 2,
    });
    provider.applyUsage({
      prompt_tokens: 200,
      completion_tokens: 30,
      total_tokens: 230,
      duration: 4,
    });

    const totals = provider.getCumulativeUsage();
    expect(totals.duration).toBe(6);
    // 60 tokens over 6 seconds - not an average of the per-call TPS values.
    expect(totals.outputTps).toBe(10);
  });

  test("negative and non-finite durations do not poison the TPS math", () => {
    const provider = new TestProvider();

    provider.applyUsage({
      prompt_tokens: 100,
      completion_tokens: 30,
      total_tokens: 130,
      duration: -5,
    });
    provider.applyUsage({
      prompt_tokens: 100,
      completion_tokens: 30,
      total_tokens: 130,
      duration: Infinity,
    });

    const totals = provider.getCumulativeUsage();
    expect(totals.duration).toBe(0);
    expect(totals.outputTps).toBe(0);
  });

  test("returned usage snapshots are copies, not live references", () => {
    const provider = new TestProvider();

    provider.resetUsage();
    provider.recordUsage({
      prompt_tokens: 100,
      completion_tokens: 20,
      total_tokens: 120,
    });

    const cumulative = provider.getCumulativeUsage();
    const last = provider.getUsage();
    cumulative.prompt_tokens = 999_999;
    last.prompt_tokens = 999_999;

    expect(provider.getCumulativeUsage().prompt_tokens).toBe(100);
    expect(provider.getUsage().prompt_tokens).toBe(100);
  });

  test("accumulation works through InheritMultiple mixin providers", () => {
    const providerA = new MixinProvider();
    const providerB = new MixinProvider();

    providerA.resetUsage();
    providerA.recordUsage({
      prompt_tokens: 100,
      completion_tokens: 10,
      total_tokens: 110,
    });

    providerA.resetUsage();
    providerA.recordUsage({
      prompt_tokens: 300,
      completion_tokens: 30,
      total_tokens: 330,
    });

    expect(providerA.getCumulativeUsage().total_tokens).toBe(440);
    expect(providerA.getUsage().total_tokens).toBe(330);
    expect(providerB.getCumulativeUsage().total_tokens).toBe(0);

    providerA.resetCumulativeUsage();
    expect(providerA.getCumulativeUsage().total_tokens).toBe(0);
  });
});

describe("Provider cost accumulation", () => {
  afterEach(() => jest.restoreAllMocks());

  test("cost is priced per-call and summed even when the model changes mid-run", () => {
    // Return a different rate per model so a sum over per-call breakdowns is
    // distinguishable from pricing the summed totals at the final model's rate.
    jest
      .spyOn(MODEL_PRICING, "getCostBreakdown")
      .mockImplementation((_slug, model, { prompt_tokens }) => {
        const rate = model === "expensive-model" ? 10 : 1;
        const inputCost = (prompt_tokens / 1_000_000) * rate;
        return { inputCost, outputCost: 0, totalCost: inputCost };
      });

    const provider = new TestProvider();
    provider.providerSlug = "openai";

    provider.resetUsage();
    provider.recordUsage({ prompt_tokens: 1_000_000, completion_tokens: 10 });

    provider.model = "expensive-model";
    provider.resetUsage();
    provider.recordUsage({ prompt_tokens: 1_000_000, completion_tokens: 10 });

    expect(provider.getUsage().totalCost).toBe(10);
    const totals = provider.getCumulativeUsage();
    expect(totals.inputCost).toBe(11);
    expect(totals.outputCost).toBe(0);
    expect(totals.totalCost).toBe(11);
  });

  test("unknown pricing records zero cost and flags it as not known", () => {
    const provider = new TestProvider();
    provider.providerSlug = null;
    provider.resetUsage();
    provider.recordUsage({ prompt_tokens: 100, completion_tokens: 10 });

    expect(provider.getUsage().totalCost).toBe(0);
    expect(provider.getUsage().costKnown).toBe(false);
    expect(provider.getCumulativeUsage().totalCost).toBe(0);
    expect(provider.getCumulativeUsage().costKnown).toBe(false);

    provider.resetCumulativeUsage();
    expect(provider.getCumulativeUsage().costKnown).toBeUndefined();
  });

  test("cached and reasoning tokens are priced and summed across calls", () => {
    const priced = jest
      .spyOn(MODEL_PRICING, "getCostBreakdown")
      .mockReturnValue({ inputCost: 1, outputCost: 2, totalCost: 3 });

    const provider = new TestProvider();
    provider.providerSlug = "anthropic";

    // Anthropic reports cached prompt tokens beside input_tokens.
    provider.resetUsage();
    provider.recordUsage({
      input_tokens: 100,
      output_tokens: 20,
      cache_read_input_tokens: 600,
      cache_creation_input_tokens: 300,
    });
    expect(priced).toHaveBeenLastCalledWith("anthropic", provider.model, {
      prompt_tokens: 1000,
      completion_tokens: 20,
      cache_read_tokens: 600,
      cache_write_tokens: 300,
    });
    expect(provider.getUsage()).toMatchObject({
      prompt_tokens: 1000,
      total_tokens: 1020,
      cache_read_tokens: 600,
      cache_write_tokens: 300,
    });

    // OpenAI reports them inside prompt_tokens and completion_tokens.
    provider.resetUsage();
    provider.recordUsage({
      prompt_tokens: 1000,
      completion_tokens: 50,
      prompt_tokens_details: { cached_tokens: 400 },
      completion_tokens_details: { reasoning_tokens: 30 },
    });
    expect(provider.getCumulativeUsage()).toMatchObject({
      prompt_tokens: 2000,
      completion_tokens: 70,
      cache_read_tokens: 1000,
      cache_write_tokens: 300,
      reasoning_tokens: 30,
    });
    expect(provider.getCumulativeUsage().costKnown).toBeUndefined();
  });

  test("a partially priceable run sums the priced calls", () => {
    jest
      .spyOn(MODEL_PRICING, "getCostBreakdown")
      .mockImplementation((_slug, model) =>
        model === "unknown-model"
          ? { inputCost: 0, outputCost: 0, totalCost: 0, costKnown: false }
          : { inputCost: 1, outputCost: 2, totalCost: 3 }
      );

    const provider = new TestProvider();
    provider.providerSlug = "openai";

    provider.resetUsage();
    provider.recordUsage({ prompt_tokens: 100, completion_tokens: 10 });

    provider.model = "unknown-model";
    provider.resetUsage();
    provider.recordUsage({ prompt_tokens: 100, completion_tokens: 10 });

    // The unpriced call contributes zero, but the priced call's cost survives.
    expect(provider.getUsage().totalCost).toBe(0);
    expect(provider.getCumulativeUsage().totalCost).toBe(3);
    expect(provider.getCumulativeUsage().costKnown).toBe(false);
  });
});

describe("Provider usage robustness against malformed payloads", () => {
  test.each([
    ["null", null],
    ["undefined", undefined],
    ["a string", "not-a-usage-object"],
    ["a number", 42],
    ["a boolean", true],
    ["an array", [100, 20, 120]],
    ["an empty object", {}],
  ])("recordUsage does not crash when the payload is %s", (_label, payload) => {
    const provider = new TestProvider();

    provider.resetUsage();
    expect(() => provider.recordUsage(payload)).not.toThrow();

    const totals = provider.getCumulativeUsage();
    expect(totals.prompt_tokens).toBe(0);
    expect(totals.completion_tokens).toBe(0);
    expect(totals.total_tokens).toBe(0);
  });

  test.each([
    ["null", null],
    ["undefined", undefined],
    ["a string", "not-a-usage-object"],
    ["an array", [100, 20, 120]],
  ])("applyUsage does not crash when the payload is %s", (_label, payload) => {
    const provider = new TestProvider();
    expect(() => provider.applyUsage(payload)).not.toThrow();
    expect(provider.getCumulativeUsage().total_tokens).toBe(0);
  });

  test("coerces numeric strings instead of concatenating them", () => {
    const provider = new TestProvider();

    provider.resetUsage();
    provider.recordUsage({
      prompt_tokens: "100",
      completion_tokens: "20",
      total_tokens: "120",
    });

    provider.resetUsage();
    provider.recordUsage({
      prompt_tokens: "50",
      completion_tokens: "5",
      total_tokens: "55",
    });

    const totals = provider.getCumulativeUsage();
    expect(totals.prompt_tokens).toBe(150);
    expect(totals.completion_tokens).toBe(25);
    expect(totals.total_tokens).toBe(175);
    expect(typeof totals.total_tokens).toBe("number");
  });

  test("treats negative, NaN, and non-finite token counts as zero", () => {
    const provider = new TestProvider();

    provider.resetUsage();
    provider.recordUsage({
      prompt_tokens: -100,
      completion_tokens: NaN,
      total_tokens: Infinity,
    });

    const totals = provider.getCumulativeUsage();
    expect(totals.prompt_tokens).toBe(0);
    expect(totals.completion_tokens).toBe(0);
    expect(totals.total_tokens).toBe(0);
  });

  test("treats non-numeric token values as zero", () => {
    const provider = new TestProvider();

    provider.resetUsage();
    provider.recordUsage({
      prompt_tokens: { nested: 100 },
      completion_tokens: "twenty",
      total_tokens: () => 120,
    });

    const totals = provider.getCumulativeUsage();
    expect(totals.prompt_tokens).toBe(0);
    expect(totals.completion_tokens).toBe(0);
    expect(totals.total_tokens).toBe(0);
  });

  test("garbage payloads between valid completions do not corrupt totals", () => {
    const provider = new TestProvider();

    provider.resetUsage();
    provider.recordUsage({
      prompt_tokens: 100,
      completion_tokens: 20,
      total_tokens: 120,
    });

    provider.resetUsage();
    provider.recordUsage(null);

    provider.resetUsage();
    provider.recordUsage({ prompt_tokens: "junk", completion_tokens: -5 });

    provider.resetUsage();
    provider.recordUsage({
      prompt_tokens: 50,
      completion_tokens: 10,
      total_tokens: 60,
    });

    const totals = provider.getCumulativeUsage();
    expect(totals.prompt_tokens).toBe(150);
    expect(totals.completion_tokens).toBe(30);
    expect(totals.total_tokens).toBe(180);
  });

  test("mixin providers survive malformed payloads too", () => {
    const provider = new MixinProvider();

    provider.resetUsage();
    expect(() => provider.recordUsage(null)).not.toThrow();
    expect(() => provider.recordUsage([1, 2, 3])).not.toThrow();

    provider.resetUsage();
    provider.recordUsage({
      prompt_tokens: 100,
      completion_tokens: 10,
      total_tokens: 110,
    });

    expect(provider.getCumulativeUsage().total_tokens).toBe(110);
  });
});
