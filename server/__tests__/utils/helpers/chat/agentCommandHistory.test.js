jest.mock("jsonwebtoken", () => ({}));
jest.mock("../../../../utils/files", () => ({
  generatedImageAttachments: () => [],
  chatHistoryAttachments: () => [],
}));

const {
  convertToChatHistory,
  convertToPromptHistory,
} = require("../../../../utils/helpers/chat/responses");

function record(prompt, text = "answer") {
  return {
    id: 1,
    prompt,
    createdAt: "2026-12-04T00:00:00.000Z",
    response: JSON.stringify({ text, type: "chat", attachments: [] }),
  };
}

describe("@agent prefix in saved history", () => {
  test("shows the typed command and strips it from model history", () => {
    const row = record("@agent   hello  ");

    expect(convertToChatHistory([row])[0].content).toBe("@agent   hello  ");
    expect(convertToPromptHistory([row])[0].content).toBe("hello");
  });

  test("replays a bare @agent command as the greeting the loop uses", () => {
    const row = record("@agent");

    expect(convertToChatHistory([row])[0].content).toBe("@agent");
    expect(convertToPromptHistory([row])[0].content).toBe("Hello!");
  });

  test("replays a command that is only whitespace after @agent as a greeting", () => {
    const row = record("@agent   ");

    expect(convertToChatHistory([row])[0].content).toBe("@agent   ");
    expect(convertToPromptHistory([row])[0].content).toBe("Hello!");
  });

  test("leaves a prompt without the command unchanged for the model", () => {
    const row = record("  weather today  ");

    expect(convertToPromptHistory([row])[0].content).toBe("  weather today  ");
    expect(convertToChatHistory([row])[0].content).toBe("  weather today  ");
  });
});
