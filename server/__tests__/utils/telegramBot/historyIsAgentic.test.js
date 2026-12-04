const {
  historyIsAgentic,
} = require("../../../utils/telegramBot/chat/historyIsAgentic");

describe("historyIsAgentic", () => {
  test("reads the saved @agent prompt, not the stripped model text", () => {
    const saved = [{ prompt: "@agent find docs" }];
    const replayed = [{ role: "user", content: "find docs" }];

    expect(historyIsAgentic("chat", saved)).toBe(true);
    expect(historyIsAgentic("chat", replayed)).toBe(false);
    expect(historyIsAgentic("chat", [{ prompt: "find docs" }])).toBe(false);
    expect(historyIsAgentic("automatic", saved)).toBe(false);
  });
});