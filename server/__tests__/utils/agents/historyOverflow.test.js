/* eslint-env jest, node */
jest.mock("../../../utils/helpers", () => ({ getLLMProvider: jest.fn() }));
jest.mock("../../../utils/chats/compaction", () => ({
  autoCompact: jest.fn(),
  keptHistoryTokens: jest.fn(() => 1_000),
  // The real rule, without the summary budget: past 85% of the window, and
  // not because of what is fixed.
  shouldCompact: ({ contextWindow, promptTokens, fixedTokens }) =>
    promptTokens >= contextWindow * 0.85 && fixedTokens < contextWindow * 0.85,
}));
jest.mock("../../../models/workspace", () => ({
  Workspace: {
    compactsOnOverflow: (workspace) =>
      workspace?.messageHistoryOverflow !== "prune",
  },
}));

const { getLLMProvider } = require("../../../utils/helpers");
const { autoCompact } = require("../../../utils/chats/compaction");
const {
  fitAgentChatHistory,
} = require("../../../utils/agents/historyOverflow");

const words = (count, word) => Array(count).fill(word).join(" ");
const workspace = { id: 1 };
const conversation = { workspace, thread: { id: 5 }, user: { id: 10 } };

/** An agent that holds `exchanges` past exchanges of ~1,000 tokens and the message being answered. */
function agentWith(exchanges) {
  const chats = [];
  for (let i = 1; i <= exchanges; i++)
    chats.push(
      { from: "USER", to: "@agent", content: `question ${i}` },
      { from: "@agent", to: "USER", content: words(500, `reply${i}`) }
    );
  chats.push({ from: "USER", to: "@agent", content: "And then?" });
  return {
    provider: "openai",
    model: "gpt-4o",
    _chats: chats,
    socket: { send: jest.fn() },
  };
}

const messagesOf = (aibitat) => [
  { role: "system", content: "You are an agent." },
  ...aibitat._chats.map((chat) => ({
    role: chat.from === "USER" ? "user" : "assistant",
    content: chat.content,
  })),
];

const fit = (aibitat, overrides = {}) =>
  fitAgentChatHistory({
    aibitat,
    messages: messagesOf(aibitat),
    functions: [],
    conversation,
    reloadChats: jest.fn(),
    ...overrides,
  });

describe("fitAgentChatHistory", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "log").mockImplementation(() => {});
    getLLMProvider.mockReturnValue({
      model: "gpt-4o",
      promptWindowLimit: () => 4_000,
    });
  });
  afterEach(() => jest.restoreAllMocks());

  it("leaves a conversation that fits the context window alone", async () => {
    const aibitat = agentWith(2);
    expect(await fit(aibitat)).toBe(false);
    expect(autoCompact).not.toHaveBeenCalled();
    expect(aibitat._chats).toHaveLength(5);
  });

  it("compacts a conversation that does not fit and reloads the agent's chats", async () => {
    const aibitat = agentWith(6);
    const reloadChats = jest.fn();
    autoCompact.mockImplementation(async ({ onEvent }) => {
      onEvent({ type: "chatCompactionPending", auto: true });
      onEvent({ type: "chatCompaction", auto: true, lastChatId: 5 });
      return { id: 1, lastChatId: 5 };
    });

    expect(await fit(aibitat, { reloadChats })).toBe(true);
    expect(autoCompact).toHaveBeenCalledWith(
      expect.objectContaining({
        conversation,
        keepTokens: 1_000,
        user: conversation.user,
      })
    );
    expect(reloadChats).toHaveBeenCalledTimes(1);
    // The chat UI hears about it over the agent's socket.
    expect(aibitat.socket.send.mock.calls).toEqual([
      ["chatCompactionPending", { type: "chatCompactionPending", auto: true }],
      ["chatCompaction", { type: "chatCompaction", auto: true, lastChatId: 5 }],
    ]);
  });

  it("counts the tool definitions as part of the prompt", async () => {
    const aibitat = agentWith(2);
    autoCompact.mockResolvedValue({ id: 1, lastChatId: 2 });
    const functions = [
      {
        name: "search",
        description: words(2_500, "search"),
        parameters: {},
        handler: () => {},
      },
    ];
    expect(await fit(aibitat, { functions })).toBe(true);
  });

  it.each([
    [
      "the workspace is set to prune",
      {
        conversation: {
          ...conversation,
          workspace: { id: 1, messageHistoryOverflow: "prune" },
        },
      },
    ],
    ["the conversation has no summaries (API session)", { conversation: null }],
  ])("drops the oldest chats when %s", async (_, overrides) => {
    const aibitat = agentWith(6);
    const pending = aibitat._chats.at(-1);

    expect(await fit(aibitat, overrides)).toBe(true);
    expect(autoCompact).not.toHaveBeenCalled();
    // 75% of the window is 3,000 tokens: two ~1,000 token exchanges still fit.
    expect(aibitat._chats.map((chat) => chat.content.split(" ")[0])).toEqual([
      "question",
      "reply5",
      "question",
      "reply6",
      "And",
    ]);
    expect(aibitat._chats.at(-1)).toBe(pending);
  });

  it("drops the oldest chats when compacting did nothing", async () => {
    const aibitat = agentWith(6);
    const reloadChats = jest.fn();
    autoCompact.mockResolvedValue(null);

    expect(await fit(aibitat, { reloadChats })).toBe(true);
    expect(reloadChats).not.toHaveBeenCalled();
    expect(aibitat._chats).toHaveLength(5);
  });

  it("builds the chat connector once per model and waits for its context window", async () => {
    const assertModelContextLimits = jest.fn().mockResolvedValue();
    getLLMProvider.mockReturnValue({
      model: "gpt-4o",
      promptWindowLimit: () => 4_000,
      assertModelContextLimits,
    });
    const aibitat = agentWith(2);

    await fit(aibitat);
    await fit(aibitat);
    expect(getLLMProvider).toHaveBeenCalledTimes(1);
    expect(assertModelContextLimits).toHaveBeenCalledTimes(2);

    // A routed workspace moved to another model.
    aibitat.defaultProvider = { provider: "openai", model: "gpt-4o-mini" };
    await fit(aibitat);
    expect(getLLMProvider).toHaveBeenCalledTimes(2);
    expect(getLLMProvider).toHaveBeenLastCalledWith({
      provider: "openai",
      model: "gpt-4o-mini",
    });
  });

  it("does nothing when the model's context window is unknown", async () => {
    getLLMProvider.mockReturnValue({ promptWindowLimit: () => null });
    const aibitat = agentWith(6);
    expect(await fit(aibitat)).toBe(false);
    expect(aibitat._chats).toHaveLength(13);
  });
});

describe("fitAgentChatHistory in the middle of a turn", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "log").mockImplementation(() => {});
    getLLMProvider.mockReturnValue({
      model: "gpt-4o",
      promptWindowLimit: () => 4_000,
    });
  });
  afterEach(() => jest.restoreAllMocks());

  const toolResult = {
    role: "function",
    name: "web-search",
    content: words(1_500, "result"),
  };

  it("compacts the history when tool results fill the window", async () => {
    const aibitat = agentWith(2);
    const messages = [...messagesOf(aibitat), toolResult];
    autoCompact.mockResolvedValue({ id: 1, lastChatId: 2 });
    const { keptHistoryTokens } = require("../../../utils/chats/compaction");

    expect(
      await fit(aibitat, { messages, turnStart: messages.length - 2 })
    ).toBe(true);
    // The tool result counts as fixed: it stays whatever is done to the history.
    const fixedTokens = keptHistoryTokens.mock.calls[0][1];
    expect(fixedTokens).toBeGreaterThan(1_500);
  });

  it("does nothing when there is no history in front of the turn", async () => {
    const aibitat = agentWith(0);
    const messages = [
      ...messagesOf(aibitat),
      toolResult,
      toolResult,
      toolResult,
    ];
    expect(await fit(aibitat, { messages, turnStart: 1 })).toBe(false);
    expect(autoCompact).not.toHaveBeenCalled();
  });
});
