/* eslint-env jest, node */

jest.mock("../../../../../utils/helpers", () => ({
  ...jest.requireActual("../../../../../utils/helpers"),
  getLLMProvider: jest.fn(),
}));

const { getLLMProvider } = require("../../../../../utils/helpers");
const { TokenManager } = require("../../../../../utils/helpers/tiktoken");
const {
  summarizeContent,
} = require("../../../../../utils/agents/aibitat/utils/summarize");

// Same encoding the utility resolves for a null model.
const tokenManager = new TokenManager(null);

// The budget the accumulated key points must stay within:
// 20% of the context window, floored at 256 tokens.
const keyPointBudget = (contextWindow) =>
  Math.max(256, Math.floor(contextWindow * 0.2));

/** Plain text of at least `targetTokens` tokens, every word carrying the label. */
function textWithTokens(label, targetTokens) {
  const words = [];
  for (let i = 0; tokenManager.countFromString(words.join(" ")) < targetTokens; i++)
    words.push(`${label}${i}`);
  return words.join(" ");
}

/** Bullet lines of at least `targetTokens` tokens. */
function bulletsWithTokens(label, targetTokens) {
  const lines = [];
  for (let i = 0; tokenManager.countFromString(lines.join("\n")) < targetTokens; i++)
    lines.push(`- ${label} fact ${i} with some detail`);
  return lines.join("\n");
}

/**
 * A connector that answers every section prompt with the next scripted
 * reply and every condensing prompt with a dedicated reply (or a thrown
 * error). The section replies are handed out in order, independent of the
 * chunk boundaries.
 * @param {{replies: string[], condensed?: string|Error, contextWindow?: number}} script
 */
function scriptedLlm({ replies, condensed = null, contextWindow = 8_192 }) {
  let next = 0;
  const condenseCalls = [];
  const llm = {
    promptWindowLimit: () => contextWindow,
    getChatCompletion: jest.fn(async (messages) => {
      const prompt = messages[0].content;
      if (prompt.includes("Condense them")) {
        condenseCalls.push(prompt);
        if (condensed instanceof Error) throw condensed;
        return { textResponse: condensed };
      }
      if (next >= replies.length)
        throw new Error("no more scripted section replies");
      return { textResponse: replies[next++] };
    }),
  };
  return { llm, condenseCalls };
}

const aibitat = () => ({ introspect: jest.fn() });

beforeEach(() => {
  getLLMProvider.mockReset();
});

describe("summarizeContent", () => {
  it("returns the points unchanged for a document that fits one section", async () => {
    const reply = bulletsWithTokens("s1", 100);
    const { llm } = scriptedLlm({ replies: [reply] });
    getLLMProvider.mockReturnValue(llm);

    const result = await summarizeContent({
      provider: "test",
      model: null,
      content: textWithTokens("alpha", 500),
      aibitat: aibitat(),
    });

    expect(llm.getChatCompletion).toHaveBeenCalledTimes(1);
    expect(result).toBe(reply);
  });

  it("strips reasoning blocks out of the accumulated key points", async () => {
    const { llm } = scriptedLlm({
      replies: [
        `<think>lengthy deliberation about section one</think>\n${bulletsWithTokens("s1", 150)}`,
        bulletsWithTokens("s2", 150),
      ],
      contextWindow: 8_192,
    });
    getLLMProvider.mockReturnValue(llm);

    // Two sections worth of content so both scripted replies are used.
    const result = await summarizeContent({
      provider: "test",
      model: null,
      content: `${textWithTokens("alpha", 2_000)} ${textWithTokens("beta", 2_000)}`,
      aibitat: aibitat(),
    });

    expect(llm.getChatCompletion).toHaveBeenCalledTimes(2);
    expect(result).not.toContain("<think");
    expect(result).not.toContain("deliberation");
    expect(result).toContain("s1 fact 0");
    expect(result).toContain("s2 fact 0");
  });

  it("records nothing for a section that returns reasoning only", async () => {
    const sectionTwo = bulletsWithTokens("s2", 150);
    const { llm } = scriptedLlm({
      // No closing tag: the model stopped mid-thought and never answered.
      replies: ["<think>unclosed reasoning that never answers", sectionTwo],
      contextWindow: 8_192,
    });
    getLLMProvider.mockReturnValue(llm);

    const result = await summarizeContent({
      provider: "test",
      model: null,
      content: `${textWithTokens("alpha", 2_000)} ${textWithTokens("beta", 2_000)}`,
      aibitat: aibitat(),
    });

    expect(llm.getChatCompletion).toHaveBeenCalledTimes(2);
    expect(result).toBe(sectionTwo);
  });

  it("condenses accumulated points once they pass the budget", async () => {
    const { llm, condenseCalls } = scriptedLlm({
      replies: [
        bulletsWithTokens("s1", 380),
        bulletsWithTokens("s2", 380),
        bulletsWithTokens("s3", 380),
      ],
      condensed: "- merged key points from earlier sections",
      contextWindow: 2_048,
    });
    getLLMProvider.mockReturnValue(llm);

    const result = await summarizeContent({
      provider: "test",
      model: null,
      content: `${textWithTokens("alpha", 1_100)} ${textWithTokens("beta", 1_100)}`,
      aibitat: aibitat(),
    });

    const budget = keyPointBudget(2_048);
    expect(tokenManager.countFromString(result)).toBeLessThanOrEqual(budget);
    // The condensing pass saw the points of every section read so far.
    expect(condenseCalls).toHaveLength(1);
    expect(condenseCalls[0]).toContain("s1 fact 0");
    expect(condenseCalls[0]).toContain("s2 fact 0");
    // The condensed digest replaced the overflowed points, the last
    // section's points stayed verbatim.
    expect(result).toContain("merged key points");
    expect(result).toContain("s3 fact 0");
    expect(result).not.toContain("s1 fact 0");
  });

  it("keeps the oldest points when condensing fails", async () => {
    const { llm } = scriptedLlm({
      replies: [
        bulletsWithTokens("s1", 380),
        bulletsWithTokens("s2", 380),
        bulletsWithTokens("s3", 380),
      ],
      condensed: new Error("condensing call failed"),
      contextWindow: 2_048,
    });
    getLLMProvider.mockReturnValue(llm);

    const result = await summarizeContent({
      provider: "test",
      model: null,
      content: `${textWithTokens("alpha", 1_100)} ${textWithTokens("beta", 1_100)}`,
      aibitat: aibitat(),
    });

    const budget = keyPointBudget(2_048);
    expect(tokenManager.countFromString(result)).toBeLessThanOrEqual(budget);
    // The oldest points survive so every section stays represented.
    expect(result).toContain("s1 fact 0");
    expect(result).not.toContain("s3 fact 0");
  });
});
