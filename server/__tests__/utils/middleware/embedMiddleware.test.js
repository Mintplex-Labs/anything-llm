const mockPrisma = {
  embed_chats: {
    create: jest.fn(),
    count: jest.fn(),
  },
  embed_configs: {
    findFirst: jest.fn(),
  },
};

jest.mock("../../../utils/prisma", () => mockPrisma);
jest.mock("jsonwebtoken", () => ({}));
jest.mock("../../../utils/chats/stream", () => ({
  VALID_CHAT_MODE: ["automatic", "chat", "query"],
}));

const { canRespond } = require("../../../utils/middleware/embedMiddleware");
const { EmbedChats } = require("../../../models/embedChats");

const SESSION_ID = "11111111-1111-4111-8111-111111111111";

function mockEmbed(overrides = {}) {
  return {
    id: 42,
    enabled: true,
    allowlist_domains: null,
    chat_mode: "chat",
    max_chats_per_day: 5,
    max_chats_per_session: 5,
    ...overrides,
  };
}

function mockResponse(embed = mockEmbed()) {
  const response = {
    locals: { embedConfig: embed },
    status: jest.fn(),
    json: jest.fn(),
    sendStatus: jest.fn(),
    end: jest.fn(),
  };
  response.status.mockReturnValue(response);
  response.sendStatus.mockReturnValue(response);
  return response;
}

describe("canRespond message validation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPrisma.embed_chats.count.mockResolvedValue(0);
  });

  it.each([
    ["content-block array", [{ type: "input_text", text: "hello" }]],
    ["array-like object", { length: 1 }],
    ["number", 123],
    ["null", null],
    ["empty string", ""],
    ["whitespace-only string", "   \t\n  "],
  ])("rejects %s with 400 before checking quotas", async (_label, message) => {
    const request = { headers: {}, body: { sessionId: SESSION_ID, message } };
    const response = mockResponse();
    const next = jest.fn();

    await canRespond(request, response, next);

    expect(next).not.toHaveBeenCalled();
    expect(mockPrisma.embed_chats.count).not.toHaveBeenCalled();
    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "abort",
        textResponse: null,
        sources: [],
        close: true,
        error: "Message is empty.",
      })
    );
  });

  it("rejects a non-string message sent as a raw JSON string body", async () => {
    const request = {
      headers: {},
      body: JSON.stringify({
        sessionId: SESSION_ID,
        message: [{ type: "input_text", text: "hello" }],
      }),
    };
    const response = mockResponse();
    const next = jest.fn();

    await canRespond(request, response, next);

    expect(next).not.toHaveBeenCalled();
    expect(mockPrisma.embed_chats.count).not.toHaveBeenCalled();
    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({ type: "abort", error: "Message is empty." })
    );
  });

  it("checks message before chat_mode and rejects invalid modes for valid strings", async () => {
    const next = jest.fn();
    const invalidMsgRes = mockResponse(mockEmbed({ chat_mode: "bogus" }));
    await canRespond(
      { headers: {}, body: { sessionId: SESSION_ID, message: ["hi"] } },
      invalidMsgRes,
      next
    );
    expect(invalidMsgRes.status).toHaveBeenCalledWith(400);
    expect(invalidMsgRes.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: "Message is empty." })
    );

    const invalidModeRes = mockResponse(mockEmbed({ chat_mode: "bogus" }));
    await canRespond(
      { headers: {}, body: { sessionId: SESSION_ID, message: "hello" } },
      invalidModeRes,
      next
    );
    expect(next).not.toHaveBeenCalled();
    expect(invalidModeRes.status).toHaveBeenCalledWith(400);
    expect(invalidModeRes.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: "bogus is not a valid mode." })
    );
  });

  it("allows a non-empty string message within quota", async () => {
    const request = {
      headers: {},
      body: { sessionId: SESSION_ID, message: "hello world" },
    };
    const response = mockResponse();
    const next = jest.fn();

    await canRespond(request, response, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(response.status).not.toHaveBeenCalled();
    expect(mockPrisma.embed_chats.count).toHaveBeenCalledTimes(2);
  });
});

describe("EmbedChats.new prompt normalization", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPrisma.embed_chats.create.mockImplementation(async ({ data }) => ({
      id: 1,
      ...data,
    }));
  });

  it("keeps a string prompt unchanged", async () => {
    const result = await EmbedChats.new({
      embedId: 42,
      prompt: "hello",
      response: { text: "world" },
      sessionId: SESSION_ID,
    });

    expect(result.message).toBeNull();
    expect(mockPrisma.embed_chats.create.mock.calls[0][0].data.prompt).toBe(
      "hello"
    );
  });

  it.each([
    [
      "content-block array",
      [{ type: "input_text", text: "hello" }],
      '[{"type":"input_text","text":"hello"}]',
    ],
    ["object", { length: 1 }, '{"length":1}'],
    ["null", null, ""],
    ["undefined", undefined, ""],
  ])(
    "normalizes %s prompt to a string for Prisma",
    async (_l, prompt, expected) => {
      const result = await EmbedChats.new({
        embedId: 42,
        prompt,
        response: { text: "ok" },
        sessionId: SESSION_ID,
      });

      expect(result.message).toBeNull();
      expect(mockPrisma.embed_chats.create.mock.calls[0][0].data.prompt).toBe(
        expected
      );
    }
  );
});
