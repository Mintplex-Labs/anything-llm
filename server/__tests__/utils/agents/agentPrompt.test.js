const {
  agentLoopPrompt,
  stripStoredAgentPrefix,
} = require("../../../utils/agents/agentPrompt");

describe("agentLoopPrompt", () => {
  test("removes the command and surrounding whitespace for the model", () => {
    expect(agentLoopPrompt("@agent   hello  ")).toBe("hello");
  });

  test("turns a bare or whitespace-only command into a greeting", () => {
    expect(agentLoopPrompt("@agent")).toBe("Hello!");
    expect(agentLoopPrompt("@agent   ")).toBe("Hello!");
    expect(agentLoopPrompt("")).toBe("Hello!");
  });

  test("trims a prompt that was not an @agent command", () => {
    expect(agentLoopPrompt("  weather today  ")).toBe("weather today");
  });
});

describe("stripStoredAgentPrefix", () => {
  test("strips a stored @agent prefix and leaves other prompts untouched", () => {
    expect(stripStoredAgentPrefix("@agent   hello  ")).toBe("hello");
    expect(stripStoredAgentPrefix("@agent")).toBe("Hello!");
    expect(stripStoredAgentPrefix("  weather today  ")).toBe(
      "  weather today  "
    );
  });
});
