jest.mock("@anthropic-ai/sdk", () =>
  jest.fn().mockImplementation(() => ({
    models: { retrieve: jest.fn().mockResolvedValue({ max_tokens: 1024 }) },
    messages: { stream: jest.fn() },
  }))
);

const { AnthropicLLM } = require("../../../../utils/AiProviders/anthropic");
const { TokenManager } = require("../../../../utils/helpers/tiktoken");

const ORIGINAL_ENV = process.env;
const tm = new TokenManager("claude-sonnet-4-6");

function words(label, count) {
  return Array.from({ length: count }, (_, i) => `${label}${i}`).join(" ");
}

/**
 * An AnthropicLLM with a small context window so the compressor has to run.
 * @param {number} window
 */
function smallWindowLLM(window = 2_000) {
  const llm = new AnthropicLLM(null, "claude-sonnet-4-6");
  llm.promptWindowLimit = () => window;
  llm.limits = {
    history: window * 0.15,
    system: window * 0.15,
    user: window * 0.7,
  };
  return llm;
}

beforeEach(() => {
  process.env = { ...ORIGINAL_ENV, ANTHROPIC_API_KEY: "test-key" };
});

afterEach(() => {
  process.env = ORIGINAL_ENV;
});

describe("AnthropicLLM.compressMessages", () => {
  it("compresses retrieved context that overflows the window", async () => {
    const llm = smallWindowLLM(2_000);
    // A pinned document far larger than the whole window.
    const contextTexts = [`START_OF_DOC ${words("doc", 6_000)} END_OF_DOC`];

    const messages = await llm.compressMessages(
      {
        systemPrompt: "You are a helpful assistant.",
        contextTexts,
        chatHistory: [],
        userPrompt: "What does the document say?",
      },
      []
    );

    const [system, ...rest] = messages;
    expect(system.role).toBe("system");
    expect(system.content).toContain("You are a helpful assistant.");
    expect(system.content).toContain("START_OF_DOC");
    expect(system.content).toContain("END_OF_DOC");
    expect(system.content).toContain("--prompt truncated for brevity--");
    // The system prompt + context must fit inside the system budget.
    expect(tm.countFromString(system.content)).toBeLessThan(
      llm.limits.system * 1.1
    );
    expect(tm.statsFrom(messages)).toBeLessThan(llm.promptWindowLimit());
    expect(rest.at(-1)).toEqual({
      role: "user",
      content: "What does the document say?",
    });
  });

  it("leaves prompts that fit the window untouched", async () => {
    const llm = smallWindowLLM(10_000);
    const promptArgs = {
      systemPrompt: "You are a helpful assistant.",
      contextTexts: ["short context"],
      chatHistory: [
        { role: "user", content: "hi" },
        { role: "assistant", content: "hello" },
      ],
      userPrompt: "What does the document say?",
    };

    const messages = await llm.compressMessages(promptArgs, []);
    expect(messages).toEqual(llm.constructPrompt(promptArgs));
  });

  it("keeps a leading system message when an oversized user prompt takes the whole window", async () => {
    const llm = smallWindowLLM(2_000);
    const messages = await llm.compressMessages(
      {
        systemPrompt: "You are a helpful assistant.",
        contextTexts: [],
        chatHistory: [],
        userPrompt: words("user", 4_000),
      },
      []
    );

    expect(messages[0].role).toBe("system");
    expect(messages.at(-1).role).toBe("user");
    expect(messages.at(-1).content).toContain(
      "--prompt truncated for brevity--"
    );
    expect(tm.statsFrom(messages)).toBeLessThan(llm.promptWindowLimit());
  });

  it("keeps the current image attachment when compressing", async () => {
    const llm = smallWindowLLM(2_000);
    const messages = await llm.compressMessages(
      {
        systemPrompt: "You are a helpful assistant.",
        contextTexts: [words("doc", 6_000)],
        chatHistory: [],
        userPrompt: "Describe the image.",
        attachments: [
          {
            name: "image.png",
            mime: "image/png",
            contentString: "data:image/png;base64,AAAA",
          },
        ],
      },
      []
    );

    expect(messages.at(-1)).toEqual({
      role: "user",
      content: [
        { type: "text", text: "Describe the image." },
        {
          type: "image",
          source: { type: "base64", media_type: "image/png", data: "AAAA" },
        },
      ],
    });
  });
});
