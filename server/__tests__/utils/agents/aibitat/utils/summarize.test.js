/* eslint-env jest, node */
jest.mock("../../../../../utils/helpers", () => ({
  ...jest.requireActual("../../../../../utils/helpers"),
  getLLMProvider: jest.fn(),
}));
jest.mock("../../../../../utils/helpers/tiktoken", () => ({
  TokenManager: jest.fn().mockImplementation(() => ({
    tokensFromString: (text = "") => Array.from(text),
    bytesFromTokens: (tokens = []) => tokens.join(""),
    countFromString: (text = "") => String(text).length,
  })),
}));

const { getLLMProvider } = require("../../../../../utils/helpers");
const {
  summarizeContent,
} = require("../../../../../utils/agents/aibitat/utils/summarize");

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
      textResponse: "<think>planning</think>- Alpha\n- Beta",
    });

    expect(await summarizeContent({ content: "Short document." })).toBe(
      "- Alpha\n- Beta"
    );
  });

  it("drops a section whose answer is only unclosed reasoning", async () => {
    llm.getChatCompletion.mockResolvedValueOnce({
      textResponse: "<thinking>unfinished",
    });

    expect(await summarizeContent({ content: "Short document." })).toBe("");
  });

  it("never carries reasoning into the prompts of later sections", async () => {
    llm.getChatCompletion
      .mockResolvedValueOnce({
        textResponse: "<think>draft</think>- Point A",
      })
      .mockResolvedValueOnce({ textResponse: "- Point B" });

    const content = "x".repeat(500);
    expect(await summarizeContent({ content })).toBe("- Point A\n- Point B");

    expect(llm.getChatCompletion).toHaveBeenCalledTimes(2);
    const secondPrompt = llm.getChatCompletion.mock.calls[1][0][0].content;
    expect(secondPrompt).toContain("- Point A");
    expect(secondPrompt).not.toContain("draft");
  });

  it("does not add blank lines for empty middle or trailing sections", async () => {
    llm.getChatCompletion
      .mockResolvedValueOnce({ textResponse: "- Point A" })
      .mockResolvedValueOnce({ textResponse: "<thought>draft</thought>" })
      .mockResolvedValueOnce({ textResponse: "- Point C" })
      .mockResolvedValueOnce(null);

    const content = "x".repeat(1_400);
    expect(await summarizeContent({ content })).toBe("- Point A\n- Point C");
    expect(llm.getChatCompletion).toHaveBeenCalledTimes(4);
  });

  it("keeps going when a connector returns no completion", async () => {
    llm.getChatCompletion
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ textResponse: "- Point B" });

    const content = "x".repeat(500);
    expect(await summarizeContent({ content })).toBe("- Point B");
  });
});
