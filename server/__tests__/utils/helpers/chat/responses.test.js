// `utils/http` reaches the auth stack on require; this suite exercises none of it.
jest.mock("jsonwebtoken", () => ({}));
// `utils/files` needs STORAGE_DIR and the prisma client at require time. Only
// its history attachment lookup is used here, and these fixtures have none.
jest.mock("../../../../utils/files", () => ({
  chatHistoryAttachments: () => [],
}));

const {
  convertToChatHistory,
  convertToPromptHistory,
} = require("../../../../utils/helpers/chat/responses");
const {
  REMOVED_PROMPT_NOTICE,
  REMOVED_RESPONSE_NOTICE,
} = require("../../../../utils/retention/notices");

function makeChat(id, extra = {}) {
  return {
    id,
    prompt: `prompt ${id}`,
    response: JSON.stringify({
      text: `reply ${id}`,
      type: "chat",
      sources: [{ text: "excerpt" }],
      metrics: { completion_tokens: 5 },
    }),
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    feedbackScore: null,
    truncatedAt: null,
    ...extra,
  };
}

function makeTruncatedChat(id, extra = {}) {
  return makeChat(id, {
    prompt: "",
    response: JSON.stringify({
      text: "",
      type: "chat",
      metrics: { completion_tokens: 5 },
    }),
    truncatedAt: new Date("2026-03-01T00:00:00.000Z"),
    ...extra,
  });
}

describe("convertToChatHistory", () => {
  it("returns both messages of a truncated chat with a notice and the retention flag", () => {
    const [user, assistant] = convertToChatHistory([
      makeTruncatedChat(4, { feedbackScore: true }),
    ]);

    expect(user).toMatchObject({
      role: "user",
      content: REMOVED_PROMPT_NOTICE,
      chatId: 4,
      attachments: [],
      retentionRemoved: true,
    });
    expect(assistant).toMatchObject({
      role: "assistant",
      type: "chat",
      content: REMOVED_RESPONSE_NOTICE,
      chatId: 4,
      sources: [],
      feedbackScore: true,
      metrics: { completion_tokens: 5 },
      retentionRemoved: true,
    });
  });

  it("does not flag a chat that was not truncated", () => {
    const [user, assistant] = convertToChatHistory([makeChat(1)]);

    expect(user.content).toBe("prompt 1");
    expect(user).not.toHaveProperty("retentionRemoved");
    expect(assistant.content).toBe("reply 1");
    expect(assistant).not.toHaveProperty("retentionRemoved");
  });
});

describe("convertToPromptHistory", () => {
  it("leaves truncated chats out of what is sent to the LLM", () => {
    const history = convertToPromptHistory([
      makeTruncatedChat(1),
      makeChat(2),
      makeTruncatedChat(3),
    ]);

    expect(history).toEqual([
      { role: "user", content: "prompt 2" },
      { role: "assistant", content: "reply 2" },
    ]);
  });

  it("never sends the notice, even if a truncated chat got text again", () => {
    const history = convertToPromptHistory([
      makeChat(1, { truncatedAt: new Date("2026-03-01T00:00:00.000Z") }),
    ]);

    expect(history).toEqual([]);
    expect(JSON.stringify(history)).not.toContain("retention policy");
  });
});
