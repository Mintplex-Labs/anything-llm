jest.mock("../../../models/workspaceChats", () => ({
  WorkspaceChats: { new: jest.fn() },
}));
jest.mock("../../../models/workspaceParsedFiles", () => ({
  WorkspaceParsedFiles: { getContextFiles: jest.fn(async () => []) },
}));
jest.mock("../../../utils/helpers", () => ({
  getVectorDbClass: () => ({ namespaceCount: async () => 0 }),
  resolveProviderConnector: jest.fn(),
}));
jest.mock("../../../utils/helpers/modelPricing", () => ({
  addChatCostToMetrics: (metrics) => metrics,
}));
jest.mock("../../../utils/helpers/chat", () => ({
  fillSourceWindow: () => ({ contextTexts: [], sources: [] }),
}));
jest.mock("../../../utils/DocumentManager", () => ({
  DocumentManager: class {
    pinnedDocs = async () => [];
  },
}));
jest.mock("../../../utils/chats", () => ({
  recentChatHistory: async () => ({ rawHistory: [], chatHistory: [] }),
  chatPrompt: async () => "",
  fitChatMessages: async () => [],
  grepUserSlashCommands: async (message) => message,
}));
jest.mock("../../../utils/agents", () => ({
  AgentHandler: { isAgentInvocation: async () => false },
}));
jest.mock("../../../utils/telegramBot/chat/agent", () => ({}));
jest.mock("../../../utils/telegramBot/utils/media", () => ({}));
jest.mock("../../../utils/EncryptionManager", () => ({}));

const { WorkspaceChats } = require("../../../models/workspaceChats");
const { resolveProviderConnector } = require("../../../utils/helpers");
const {
  handleDefaultStreamResponseV2,
} = require("../../../utils/helpers/chat/responses");
const { streamResponse } = require("../../../utils/telegramBot/chat/stream");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** The text a Telegram message shows once its HTML is parsed. */
function visibleText(text, parseMode) {
  if (parseMode !== "HTML") return text;
  return text
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

/**
 * Streams `chunks` as the model's reply and returns the text of the messages
 * the user ends up with. The bot refuses what Telegram refuses: messages over
 * 4096 characters and broken surrogate pairs.
 */
async function replyInTelegram(chunks, { latency = 0 } = {}) {
  const messages = new Map();
  const deliver = async (id, text, parseMode) => {
    if (latency) await sleep(latency);
    if (text.length > 4096) throw new Error("message is too long");
    if (!text.isWellFormed()) throw new Error("text must be encoded in UTF-8");
    messages.set(id, visibleText(text, parseMode));
    return { message_id: id };
  };
  let lastId = 0;
  const bot = {
    sendChatAction: async () => {},
    sendMessage: (_chatId, text, opts = {}) =>
      deliver(++lastId, text, opts.parse_mode),
    editMessageText: (text, { message_id, parse_mode }) =>
      deliver(message_id, text, parse_mode),
  };

  resolveProviderConnector.mockResolvedValue({
    connector: {
      promptWindowLimit: () => 128_000,
      streamingEnabled: () => true,
      streamGetChatCompletion: async () =>
        Object.assign(
          (async function* () {
            for (const content of chunks) {
              yield { choices: [{ delta: { content }, finish_reason: null }] };
              await new Promise(setImmediate);
            }
            yield { choices: [{ delta: {}, finish_reason: "stop" }] };
          })(),
          { endMeasurement: () => {} }
        ),
      handleStream: handleDefaultStreamResponseV2,
    },
  });

  await streamResponse({
    ctx: { bot, log: () => {} },
    chatId: 1,
    workspace: { id: 1, slug: "test", chatMode: "chat" },
    message: "Hello",
  });
  return [...messages.values()];
}

describe("streamed Telegram replies", () => {
  beforeEach(() => jest.clearAllMocks());

  it("sends a reply that arrives as one chunk over the message limit", async () => {
    const reply = "A".repeat(5000) + "THE END";
    const messages = await replyInTelegram([reply]);

    expect(messages.join("")).toBe(reply);
    expect(WorkspaceChats.new.mock.calls[0][0].response.text).toBe(reply);
  });

  it("sends the whole reply when it finishes before the first message is delivered", async () => {
    const chunks = [..."ABCDEFGHI"].map((letter) => letter.repeat(1000));
    const messages = await replyInTelegram(chunks, { latency: 50 });

    expect(messages.join("")).toBe(chunks.join(""));
  });

  it("keeps the end of a message that is only too long once formatted", async () => {
    const items = Array.from({ length: 100 }, (_, i) => `**Item ${i}** & more`);
    const reply = items.join("\n").padEnd(3990, ".") + "THE END";
    const messages = await replyInTelegram(["Hi\n", reply]);

    expect(messages).toHaveLength(1);
    expect(messages[0].endsWith("THE END")).toBe(true);
  });

  it("does not cut an emoji in half where a message is split", async () => {
    const start = "A".repeat(3999);
    const messages = await replyInTelegram([start, "\u{1F600} THE END", "!"]);

    expect(messages).toEqual([start, "\u{1F600} THE END!"]);
  });

  it("still sends and formats a short reply as one message", async () => {
    const messages = await replyInTelegram(["Hello ", "**world**"]);

    expect(messages).toEqual(["Hello world"]);
  });
});
