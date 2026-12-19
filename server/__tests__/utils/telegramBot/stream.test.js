jest.mock("../../../models/workspaceChats", () => ({
  WorkspaceChats: { new: jest.fn() },
}));
jest.mock("../../../utils/helpers", () => ({
  getVectorDbClass: jest.fn(),
  resolveProviderConnector: jest.fn(),
}));
jest.mock("../../../utils/helpers/modelPricing", () => ({
  addChatCostToMetrics: jest.fn((metrics) => metrics),
}));
jest.mock("../../../utils/DocumentManager", () => ({
  DocumentManager: jest.fn(),
}));
jest.mock("../../../utils/chats", () => ({}));
jest.mock("../../../utils/helpers/chat", () => ({}));
jest.mock("../../../utils/agents", () => ({ AgentHandler: {} }));
jest.mock("../../../utils/http", () => ({ safeJsonParse: JSON.parse }));
jest.mock("../../../utils/EncryptionManager", () => ({}));
jest.mock("../../../utils/telegramBot/utils/media", () => ({
  sendVoiceResponse: jest.fn(),
}));
jest.mock("../../../utils/telegramBot/chat/agent", () => ({
  handleAgentResponse: jest.fn(),
}));

const { generateResponse } = require("../../../utils/telegramBot/chat/stream");

function fakeBot() {
  const sent = [];
  const bot = {
    sendMessage: jest.fn(async (_chatId, text) => {
      if (text.length > 4096) throw new Error("message is too long");
      if (Buffer.from(text).toString("utf8") !== text)
        throw new Error("invalid Unicode");
      sent.push(text);
      return { message_id: sent.length };
    }),
  };
  return { bot, sent };
}

function nonStreamingConnector(textResponse) {
  return {
    streamingEnabled: () => false,
    getChatCompletion: jest.fn(async () => ({
      textResponse,
      metrics: {},
    })),
  };
}

async function run(textResponse) {
  const { bot, sent } = fakeBot();
  const result = await generateResponse({
    LLMConnector: nonStreamingConnector(textResponse),
    messages: [],
    workspace: {},
    ctx: { bot },
    chatId: 123,
  });
  return { result, sent };
}

describe("Telegram generateResponse without streaming", () => {
  it("splits a reply longer than one Telegram message", async () => {
    const reply = "A".repeat(4500) + "B".repeat(3000) + "THE END";
    const { result, sent } = await run(reply);

    expect(result.completeText).toBe(reply);
    expect(sent.length).toBeGreaterThan(1);
    sent.forEach((text) => expect(text.length).toBeLessThanOrEqual(4096));
    expect(sent.join("")).toBe(reply);
  });

  it("does not cut a surrogate pair at a chunk boundary", async () => {
    const reply = "A".repeat(3999) + "😀" + "B".repeat(200);
    const { sent } = await run(reply);

    expect(sent[0]).toBe("A".repeat(3999));
    expect(sent.join("")).toBe(reply);
  });

  it("still sends a short reply as one message", async () => {
    const { sent } = await run("hello");

    expect(sent).toEqual(["hello"]);
  });
});
