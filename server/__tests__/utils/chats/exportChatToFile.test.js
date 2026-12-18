/* eslint-env jest */
const {
  extractThoughtChain,
  stripThoughtChain,
  chatHistoryToJSON,
} = require("../../../utils/chats/exportChatToFile");

describe("chat export thought chain handling", () => {
  it("strips a complete think block and keeps the answer", () => {
    const text = "<think>working it out</think>The answer is 4.";
    expect(stripThoughtChain(text)).toBe("The answer is 4.");
    expect(extractThoughtChain(text)).toBe("working it out");
  });

  it("treats an unclosed think block as reasoning to the end", () => {
    const text = "<think>still working it out when generation stopped";
    expect(stripThoughtChain(text)).toBe("");
    expect(extractThoughtChain(text)).toBe(
      "still working it out when generation stopped"
    );
  });

  it("keeps answer text before an unclosed think block", () => {
    const text = "Partial answer.<think>more reasoning";
    expect(stripThoughtChain(text)).toBe("Partial answer.");
    expect(extractThoughtChain(text)).toBe("more reasoning");
  });

  it("keeps a reasoning-only message in the JSON export", () => {
    const exported = JSON.parse(
      chatHistoryToJSON(
        [
          { role: "user", content: "What is 2 + 2?" },
          { role: "assistant", content: "<think>counting on my fingers" },
        ],
        { workspaceName: "Test", threadName: null }
      )
    );
    expect(exported.messages).toEqual([
      { role: "user", content: "What is 2 + 2?" },
      {
        role: "assistant",
        content: "",
        reasoning: "counting on my fingers",
      },
    ]);
  });
});
