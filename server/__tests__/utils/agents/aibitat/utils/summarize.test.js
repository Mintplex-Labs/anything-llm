/* eslint-env jest, node */
jest.mock("../../../../../utils/helpers", () => ({
  ...jest.requireActual("../../../../../utils/helpers"),
  getLLMProvider: jest.fn(),
}));
// One token per character keeps the chunk sizes in the tests easy to follow.
jest.mock("../../../../../utils/helpers/tiktoken", () => ({
  TokenManager: jest.fn().mockImplementation(() => ({
    tokensFromString: (text = "") =>
      Array.from(String(text), (char) => char.codePointAt(0)),
    bytesFromTokens: (tokens = []) =>
      tokens.map((token) => String.fromCodePoint(token)).join(""),
    countFromString: (text = "") => String(text).length,
  })),
}));

const { getLLMProvider } = require("../../../../../utils/helpers");
const {
  summarizeContent,
} = require("../../../../../utils/agents/aibitat/utils/summarize");

// The tags local providers wrap a reasoning model's thinking in, built by
// concatenation so the test file never contains the bare special-token text.
const reason = (text) => "<" + "think>" + text + "</" + "think>";
const reasoning = (text) => "<" + "thinking>" + text;

describe("summarizeContent", () => {
  let llm;

  beforeEach(() => {
    jest.clearAllMocks();
    llm = {
      promptWindowLimit: () => 1_000,
      getChatCompletion: jest.fn(),
    };
    getLLMProvider.mockReturnValue(llm);
  });

  it("drops the reasoning a provider returns inline with a section's answer", async () => {
    llm.getChatCompletion.mockResolvedValueOnce({
      textResponse:
        reason("I should list the main points of this section first.") +
        "- Alpha\n- Beta",
    });

    expect(await summarizeContent({ content: "Short document." })).toBe(
      "- Alpha\n- Beta"
    );
  });

  it("drops a section whose answer is only unclosed reasoning", async () => {
    llm.getChatCompletion.mockResolvedValueOnce({
      textResponse: reasoning("Thinking about it and never answering..."),
    });

    expect(await summarizeContent({ content: "Short document." })).toBe("");
  });

  it("never carries reasoning into the prompts of later sections", async () => {
    llm.getChatCompletion
      .mockResolvedValueOnce({
        textResponse: reason("secret reasoning") + "- Point A",
      })
      .mockResolvedValueOnce({ textResponse: "- Point B" });

    const content = "x".repeat(500); // Two chunks at 45% of a 1,000 token window.
    expect(await summarizeContent({ content })).toBe("- Point A\n- Point B");

    expect(llm.getChatCompletion).toHaveBeenCalledTimes(2);
    const secondPrompt = llm.getChatCompletion.mock.calls[1][0][0].content;
    expect(secondPrompt).toContain("- Point A");
    expect(secondPrompt).not.toContain("secret reasoning");
  });

  it("keeps going when a connector returns no completion", async () => {
    llm.getChatCompletion
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ textResponse: "- Point B" });

    const content = "x".repeat(500);
    expect(await summarizeContent({ content })).toBe("- Point B");
  });
});
