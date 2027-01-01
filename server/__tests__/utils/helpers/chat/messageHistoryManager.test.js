/* eslint-env jest, node */
// `utils/http` reaches the auth stack on require; this suite exercises none of it.
jest.mock("jsonwebtoken", () => ({}));
// `utils/files` needs STORAGE_DIR and the prisma client at require time. Only
// its history attachment lookup is used here: uploaded images are kept and
// generated images are left out of these fixtures.
jest.mock("../../../../utils/files", () => ({
  chatHistoryAttachments: (response = {}) =>
    (response?.attachments || []).filter((attachment) =>
      attachment?.mime?.toLowerCase().startsWith("image/")
    ),
}));
// The compaction helpers load these models, which need the prisma client.
jest.mock("../../../../models/workspaceChats", () => ({ WorkspaceChats: {} }));
jest.mock("../../../../models/workspaceChatSummary", () => ({
  WorkspaceChatSummary: {},
}));

const {
  messageHistoryManager,
  RESPONSE_TOKEN_RESERVE,
  PRUNED_WINDOW_SHARE,
} = require("../../../../utils/helpers/chat/messageHistoryManager");
const {
  convertToPromptHistory,
  formatChatHistory,
} = require("../../../../utils/helpers/chat/responses");
const { TokenManager } = require("../../../../utils/helpers/tiktoken");
const {
  formatHistoryMessage,
} = require("../../../../endpoints/api/openai/helpers");
const { appendChatSummary } = require("../../../../utils/chats/compaction");
const {
  summaryTokenBudget,
} = require("../../../../utils/chats/compaction/summarize");

const tm = new TokenManager("gpt-4o");
const IMAGE = {
  name: "photo.png",
  mime: "image/png",
  // Far more "tokens" than any window below, if it were ever counted as text.
  contentString: `data:image/png;base64,${"QUJD".repeat(20_000)}`,
};

/** A string of roughly `n` tokens that starts with a label to find it by. */
function textOf(label, n) {
  return `${label} ${"alpha bravo charlie delta ".repeat(Math.ceil(n / 4))}`;
}

/** A stored chat, as `recentChatHistory` reads it. */
function chatRecord(n, { size = 40, ...response } = {}) {
  return {
    id: n,
    prompt: textOf(`USER TURN ${n}:`, size),
    response: JSON.stringify({
      text: textOf(`ASSISTANT TURN ${n}:`, size),
      sources: [],
      attachments: [],
      ...response,
    }),
  };
}

/** The history of `count` stored chats, oldest first, as the chat handlers pass it. */
function historyOf(count, options = {}) {
  return convertToPromptHistory(
    Array.from({ length: count }, (_, i) => chatRecord(i + 1, options))
  );
}

/** The text of a message, whatever shape the provider gave its content. */
function textIn(message) {
  if (!Array.isArray(message.content)) return String(message.content ?? "");
  return message.content.map((part) => part.text ?? "").join("");
}

/** eg: ["user:3", "assistant:3", "user:4"] for every message with a turn label. */
function turnsIn(messages) {
  return messages
    .map((m) => [m.role, textIn(m).match(/TURN (\d+)/)?.[1]])
    .filter(([, turn]) => turn)
    .map(([role, turn]) => `${role}:${turn}`);
}

/**
 * A provider that builds messages the way the OpenAI-compatible providers do.
 * `window` can be changed after the fact to size it off a built prompt.
 */
function fakeLLM(window = 100_000) {
  const generateContent = ({ userPrompt, attachments = [] }) => {
    if (!attachments.length) return userPrompt;
    return [
      { type: "text", text: userPrompt },
      ...attachments.map((attachment) => ({
        type: "image_url",
        image_url: { url: attachment.contentString },
      })),
    ];
  };
  const llm = {
    model: "gpt-4o",
    window,
    promptWindowLimit: () => llm.window,
    constructPrompt: jest.fn(
      ({
        systemPrompt = "",
        contextTexts = [],
        chatHistory = [],
        userPrompt = "",
        attachments = [],
      }) => [
        {
          role: "system",
          content: `${systemPrompt}${contextTexts
            .map((text, i) => `\n[CONTEXT ${i}]:\n${text}\n[END CONTEXT ${i}]`)
            .join("")}`,
        },
        ...formatChatHistory(chatHistory, generateContent),
        { role: "user", content: generateContent({ userPrompt, attachments }) },
      ]
    ),
  };
  return llm;
}

/**
 * Sets the window so the prompt built from `promptArgs` is `overBy` tokens
 * over what may be sent. With 0 it is exactly on the limit, which is over.
 */
function overflowBy(llm, promptArgs, overBy) {
  const promptTokens = tm.statsFrom(llm.constructPrompt(promptArgs));
  llm.window = promptTokens + RESPONSE_TOKEN_RESERVE - overBy;
  llm.constructPrompt.mockClear?.();
  return llm;
}

/**
 * What the oldest exchange of a history counts for. A prompt that is this far
 * over has to lose that exchange and the one after it.
 */
function oldestExchangeTokens(chatHistory) {
  return tm.statsFrom(chatHistory.slice(0, 2)) - 5;
}

/** Whether the messages leave the reply its room in the window of `llm`. */
function fits(llm, messages) {
  return (
    tm.statsFrom(messages) < llm.promptWindowLimit() - RESPONSE_TOKEN_RESERVE
  );
}

let logged;
beforeEach(() => {
  logged = [];
  jest
    .spyOn(console, "log")
    .mockImplementation((...args) => logged.push(args.join(" ")));
});
afterEach(() => console.log.mockRestore());

const managerLogs = () =>
  logged.filter((line) => line.includes("[MessageHistoryManager]"));

describe("messageHistoryManager", () => {
  describe("a prompt that fits the window", () => {
    it("is returned exactly as the provider built it", () => {
      const llm = fakeLLM();
      const promptArgs = {
        systemPrompt: "You are helpful.",
        contextTexts: ["a chunk"],
        chatHistory: historyOf(4),
        userPrompt: "USER TURN 5: a question",
      };

      const messages = messageHistoryManager(llm, promptArgs);

      expect(llm.constructPrompt).toHaveBeenCalledTimes(1);
      expect(messages).toBe(llm.constructPrompt.mock.results[0].value);
      expect(turnsIn(messages)).toHaveLength(9);
      expect(managerLogs()).toEqual([]);
    });

    it("needs one token more than the reply reserve left in the window", () => {
      const promptArgs = {
        systemPrompt: "You are helpful.",
        chatHistory: historyOf(3),
        userPrompt: "USER TURN 4: a question",
      };

      const roomy = overflowBy(fakeLLM(), promptArgs, -1);
      expect(turnsIn(messageHistoryManager(roomy, promptArgs))).toHaveLength(7);

      const full = overflowBy(fakeLLM(), promptArgs, 0);
      expect(turnsIn(messageHistoryManager(full, promptArgs))).toEqual([
        "user:2",
        "assistant:2",
        "user:3",
        "assistant:3",
        "user:4",
      ]);
    });

    it("does not count images as text", () => {
      const llm = fakeLLM(8_000);
      const chatHistory = historyOf(2);
      chatHistory[0].attachments = [IMAGE];

      const messages = messageHistoryManager(llm, {
        systemPrompt: "You are helpful.",
        chatHistory,
        userPrompt: "USER TURN 3: what is in these?",
        attachments: [IMAGE],
      });

      expect(turnsIn(messages)).toHaveLength(5);
      expect(managerLogs()).toEqual([]);
    });
  });

  describe("a prompt that is over the window", () => {
    const promptArgs = () => ({
      systemPrompt: "SYSTEM: You are helpful.",
      contextTexts: ["CHUNK ONE", "CHUNK TWO"],
      chatHistory: historyOf(6),
      userPrompt: "USER TURN 7: the current question",
    });

    it("drops the oldest exchanges and keeps the rest in order", () => {
      const args = promptArgs();
      const llm = overflowBy(
        fakeLLM(),
        args,
        oldestExchangeTokens(args.chatHistory)
      );

      const messages = messageHistoryManager(llm, args);

      expect(turnsIn(messages)).toEqual([
        "user:3",
        "assistant:3",
        "user:4",
        "assistant:4",
        "user:5",
        "assistant:5",
        "user:6",
        "assistant:6",
        "user:7",
      ]);
      expect(fits(llm, messages)).toBe(true);
    });

    it("keeps as much history as fits", () => {
      const args = promptArgs();
      const llm = overflowBy(
        fakeLLM(),
        args,
        oldestExchangeTokens(args.chatHistory)
      );

      const messages = messageHistoryManager(llm, args);
      const withOneMore = llm.constructPrompt({
        ...args,
        chatHistory: args.chatHistory.slice(2),
      });

      expect(turnsIn(messages)).toHaveLength(9);
      expect(turnsIn(withOneMore)).toHaveLength(11);
      expect(fits(llm, withOneMore)).toBe(false);
    });

    it("sends every message it keeps whole", () => {
      const args = promptArgs();
      const llm = overflowBy(
        fakeLLM(),
        args,
        oldestExchangeTokens(args.chatHistory)
      );
      const original = llm.constructPrompt(args);

      const messages = messageHistoryManager(llm, args);

      expect(messages[0]).toEqual(original[0]);
      expect(messages).toEqual([original[0], ...original.slice(5)]);
    });

    it("leaves the system prompt and its context alone", () => {
      const args = promptArgs();
      const llm = overflowBy(
        fakeLLM(),
        args,
        oldestExchangeTokens(args.chatHistory)
      );

      const [system] = messageHistoryManager(llm, args);

      expect(system.role).toBe("system");
      expect(system.content).toBe(
        "SYSTEM: You are helpful.\n[CONTEXT 0]:\nCHUNK ONE\n[END CONTEXT 0]\n[CONTEXT 1]:\nCHUNK TWO\n[END CONTEXT 1]"
      );
    });

    it("does not change the arguments it was given", () => {
      const args = promptArgs();
      const before = JSON.parse(JSON.stringify(args));
      const llm = overflowBy(
        fakeLLM(),
        args,
        oldestExchangeTokens(args.chatHistory)
      );

      messageHistoryManager(llm, args);

      expect(args).toEqual(before);
      expect(args.chatHistory).toHaveLength(12);
    });

    it("logs what it dropped", () => {
      const args = promptArgs();
      const llm = overflowBy(
        fakeLLM(),
        args,
        oldestExchangeTokens(args.chatHistory)
      );
      const promptTokens = tm.statsFrom(llm.constructPrompt(args));

      const messages = messageHistoryManager(llm, args);

      expect(managerLogs()).toHaveLength(1);
      expect(managerLogs()[0]).toContain(`Prompt of ~${promptTokens} tokens`);
      expect(managerLogs()[0]).toContain(
        `${llm.window - RESPONSE_TOKEN_RESERVE} token budget of gpt-4o`
      );
      expect(managerLogs()[0]).toContain(
        `Dropped the 4 oldest of 12 history messages to get under ${llm.window - RESPONSE_TOKEN_RESERVE} tokens -> ~${tm.statsFrom(messages)} tokens.`
      );
    });

    it("drops a long old exchange and keeps the short ones after it", () => {
      const chatHistory = convertToPromptHistory([
        chatRecord(1, { size: 2_000 }),
        chatRecord(2),
        chatRecord(3),
      ]);
      const args = { systemPrompt: "SYSTEM", chatHistory, userPrompt: "now" };
      const llm = overflowBy(fakeLLM(), args, 10);

      const messages = messageHistoryManager(llm, args);

      expect(turnsIn(messages)).toEqual([
        "user:2",
        "assistant:2",
        "user:3",
        "assistant:3",
      ]);
    });

    it("drops everything before a long recent exchange that has to go", () => {
      // Turn 3 is the only one that is too long, but an older exchange is
      // never sent while a newer one is missing.
      const chatHistory = convertToPromptHistory([
        chatRecord(1),
        chatRecord(2),
        chatRecord(3, { size: 2_000 }),
        chatRecord(4),
      ]);
      const args = { systemPrompt: "SYSTEM", chatHistory, userPrompt: "now" };
      const llm = fakeLLM(1_500);

      const messages = messageHistoryManager(llm, args);

      expect(turnsIn(messages)).toEqual(["user:4", "assistant:4"]);
      expect(fits(llm, messages)).toBe(true);
    });
  });

  describe("how far it prunes", () => {
    // Exchanges of ~1.5k tokens each.
    const longChat = (exchanges, size = 500) => ({
      systemPrompt: "SYSTEM: You are helpful.",
      chatHistory: historyOf(exchanges, { size }),
      userPrompt: "USER TURN 99: the current question",
    });

    it("prunes down to a share of the window, not to its edge", () => {
      const llm = fakeLLM(16_000);
      const args = longChat(40);
      const target = 16_000 * PRUNED_WINDOW_SHARE;

      const messages = messageHistoryManager(llm, args);
      const kept = messages.length - 2;
      const withOneMore = llm.constructPrompt({
        ...args,
        chatHistory: args.chatHistory.slice(-(kept + 2)),
      });

      expect(tm.statsFrom(messages)).toBeLessThan(target);
      expect(tm.statsFrom(withOneMore)).toBeGreaterThanOrEqual(target);
      expect(managerLogs()[0]).toContain("to get under 12000 tokens");
    });

    it("leaves a prompt alone that is over that share but fits the window", () => {
      const llm = fakeLLM(16_000);
      const args = longChat(9);
      const promptTokens = tm.statsFrom(llm.constructPrompt(args));
      expect(promptTokens).toBeGreaterThan(16_000 * PRUNED_WINDOW_SHARE);
      expect(promptTokens).toBeLessThan(16_000 - RESPONSE_TOKEN_RESERVE);
      llm.constructPrompt.mockClear();

      const messages = messageHistoryManager(llm, args);

      expect(llm.constructPrompt).toHaveBeenCalledTimes(1);
      expect(turnsIn(messages)).toHaveLength(19);
      expect(managerLogs()).toEqual([]);
    });

    it("prunes to the reply reserve on a window too small for the share", () => {
      // 75% of 2,000 is more than what the reply reserve leaves.
      const llm = fakeLLM(2_000);
      const args = longChat(4, 200);

      const messages = messageHistoryManager(llm, args);

      expect(turnsIn(messages)).toEqual([
        "user:3",
        "assistant:3",
        "user:4",
        "assistant:4",
        "user:99",
      ]);
      expect(tm.statsFrom(messages)).toBeLessThan(1_400);
      expect(fits(llm, messages)).toBe(true);
      expect(managerLogs()[0]).toContain("to get under 1400 tokens");
    });

    it("keeps the history that fits when the rest is over the share by itself", () => {
      const llm = fakeLLM(16_000);
      const args = {
        systemPrompt: "SYSTEM",
        // ~13.5k tokens, over the 12k the share allows.
        contextTexts: [textOf("PINNED DOCUMENT", 9_000)],
        chatHistory: historyOf(6, { size: 200 }),
        userPrompt: "USER TURN 7: and the second one?",
      };

      const messages = messageHistoryManager(llm, args);

      expect(fits(llm, messages)).toBe(true);
      expect(turnsIn(messages).slice(-3)).toEqual([
        "user:6",
        "assistant:6",
        "user:7",
      ]);
      expect(turnsIn(messages).length).toBeLessThan(13);
      expect(managerLogs()).toHaveLength(1);
      expect(managerLogs()[0]).toContain("to get under 15400 tokens");
    });

    it("drops all history when the rest only just fits the window", () => {
      const llm = fakeLLM(16_000);
      const args = {
        systemPrompt: "SYSTEM",
        contextTexts: [textOf("PINNED DOCUMENT", 10_000)],
        chatHistory: historyOf(4, { size: 500 }),
        userPrompt: "USER TURN 5: summarize it",
      };

      const messages = messageHistoryManager(llm, args);

      expect(messages).toHaveLength(2);
      expect(fits(llm, messages)).toBe(true);
      expect(managerLogs()).toHaveLength(1);
    });
  });

  describe("a prompt that is over the window without its history", () => {
    it("sends an oversized user message whole, with the system prompt", () => {
      const llm = fakeLLM(1_000);
      const userPrompt = textOf("USER TURN 3: a pasted document", 5_000);

      const messages = messageHistoryManager(llm, {
        systemPrompt: "SYSTEM: You are helpful.",
        contextTexts: ["CHUNK ONE"],
        chatHistory: historyOf(2),
        userPrompt,
        attachments: [IMAGE],
      });

      expect(messages).toHaveLength(2);
      expect(messages[0].content).toContain("SYSTEM: You are helpful.");
      expect(messages[0].content).toContain("CHUNK ONE");
      expect(messages[1].content[0].text).toBe(userPrompt);
      expect(messages[1].content[1].image_url.url).toBe(IMAGE.contentString);
      expect(managerLogs()).toHaveLength(2);
      expect(managerLogs()[1]).toContain("still over budget");
    });

    it("sends an oversized system prompt whole", () => {
      const llm = fakeLLM(1_000);
      const pinnedDocument = textOf("PINNED DOCUMENT", 5_000);

      const messages = messageHistoryManager(llm, {
        systemPrompt: "SYSTEM: You are helpful.",
        contextTexts: [pinnedDocument],
        chatHistory: historyOf(2),
        userPrompt: "USER TURN 3: summarize it",
      });

      expect(messages).toHaveLength(2);
      expect(messages[0].content).toContain(pinnedDocument);
      expect(messages[1].content).toBe("USER TURN 3: summarize it");
      expect(managerLogs()[1]).toContain("still over budget");
    });

    it("returns the prompt as built when there is no history to drop", () => {
      const llm = fakeLLM(1_000);

      const messages = messageHistoryManager(llm, {
        systemPrompt: "SYSTEM",
        userPrompt: textOf("USER TURN 1:", 5_000),
      });

      expect(llm.constructPrompt).toHaveBeenCalledTimes(1);
      expect(messages).toBe(llm.constructPrompt.mock.results[0].value);
      expect(managerLogs()[0]).toContain("Dropped the 0 oldest of 0");
      expect(managerLogs()[1]).toContain("still over budget");
    });
  });

  describe("image attachments", () => {
    it("keeps the images of the history it keeps and of the current message", () => {
      const chatHistory = convertToPromptHistory([
        chatRecord(1, { attachments: [{ ...IMAGE, name: "old.png" }] }),
        chatRecord(2),
        chatRecord(3, { attachments: [IMAGE] }),
      ]);
      const args = {
        systemPrompt: "SYSTEM",
        chatHistory,
        userPrompt: "USER TURN 4: and this one?",
        attachments: [IMAGE],
      };
      const llm = overflowBy(
        fakeLLM(),
        args,
        oldestExchangeTokens(args.chatHistory)
      );

      const messages = messageHistoryManager(llm, args);

      expect(turnsIn(messages)).toEqual(["user:3", "assistant:3", "user:4"]);
      const [, keptUser, , currentUser] = messages;
      for (const message of [keptUser, currentUser]) {
        expect(message.content).toHaveLength(2);
        expect(message.content[1]).toEqual({
          type: "image_url",
          image_url: { url: IMAGE.contentString },
        });
      }
      expect(keptUser.content[0].text).toBe(chatHistory[4].content);
      // The images of the dropped messages go with them.
      const images = messages.flatMap((m) =>
        Array.isArray(m.content) ? m.content.filter((p) => p.image_url) : []
      );
      expect(images).toHaveLength(2);
    });

    it("does not leave the provider any raw attachments to send", () => {
      const chatHistory = convertToPromptHistory([
        chatRecord(1),
        chatRecord(2, { attachments: [IMAGE] }),
      ]);
      const args = { systemPrompt: "SYSTEM", chatHistory, userPrompt: "now" };
      const llm = overflowBy(fakeLLM(), args, 10);

      const messages = messageHistoryManager(llm, args);

      expect(turnsIn(messages)).toEqual(["user:2", "assistant:2"]);
      for (const message of messages)
        expect(message).not.toHaveProperty("attachments");
    });
  });

  describe("history saved by an agent", () => {
    const survey = {
      questions: [{ question: "Which quarter?" }],
      result: { answers: [{ answer: "Q3" }] },
    };

    it("keeps a kept reply's clarifying questions whole", () => {
      const chatHistory = convertToPromptHistory([
        chatRecord(1, { clarifyingQuestions: [survey] }),
        chatRecord(2, { clarifyingQuestions: [survey], outputs: [] }),
        chatRecord(3),
      ]);
      const args = { systemPrompt: "SYSTEM", chatHistory, userPrompt: "now" };
      const llm = overflowBy(fakeLLM(), args, 10);

      const messages = messageHistoryManager(llm, args);

      expect(turnsIn(messages)).toEqual([
        "user:2",
        "assistant:2",
        "user:3",
        "assistant:3",
      ]);
      expect(messages[2].content).toBe(chatHistory[3].content);
      expect(messages[2].content).toMatch(
        /<clarifying_questions>\nQ: Which quarter\?\nA: Q3\n<\/clarifying_questions>$/
      );
    });

    it("leaves out a turn saved with an error", () => {
      const chatHistory = convertToPromptHistory([
        chatRecord(1),
        chatRecord(2, { error: "The agent model failed to respond: 503" }),
        chatRecord(3),
      ]);

      expect(turnsIn(chatHistory)).toEqual([
        "user:1",
        "assistant:1",
        "user:3",
        "assistant:3",
      ]);
    });

    it("works on history that leaves out chats which cannot be sent", () => {
      const chatHistory = convertToPromptHistory([
        chatRecord(1),
        // An agent turn that was stopped before it replied.
        { id: 2, prompt: "USER TURN 2: stopped", response: '{"text":""}' },
        { id: 3, prompt: null, response: '{"text":"ASSISTANT TURN 3:"}' },
        chatRecord(4),
        chatRecord(5),
      ]);
      const args = { systemPrompt: "SYSTEM", chatHistory, userPrompt: "now" };
      const llm = overflowBy(fakeLLM(), args, 10);

      const messages = messageHistoryManager(llm, args);

      expect(turnsIn(messages)).toEqual([
        "user:4",
        "assistant:4",
        "user:5",
        "assistant:5",
      ]);
    });
  });

  describe("a compacted conversation", () => {
    it("keeps the summary whole and drops from the chats after it", () => {
      const summary = {
        summary: textOf("SUMMARY: the user is planning a launch.", 300),
      };
      const systemPrompt = appendChatSummary(
        "SYSTEM: You are helpful.",
        summary
      );
      // Only the chats after the summary are read as history.
      const chatHistory = convertToPromptHistory([
        chatRecord(11),
        chatRecord(12),
        chatRecord(13),
      ]);
      const args = {
        systemPrompt,
        contextTexts: ["CHUNK ONE"],
        chatHistory,
        userPrompt: "USER TURN 14: what is next?",
      };
      const llm = overflowBy(fakeLLM(), args, 10);

      const messages = messageHistoryManager(llm, args);

      expect(turnsIn(messages)).toEqual([
        "user:12",
        "assistant:12",
        "user:13",
        "assistant:13",
        "user:14",
      ]);
      expect(messages[0].content).toContain(
        `<conversation_summary>\nThe earlier part of this conversation was replaced by the summary below to save space. Treat it as what was said before the messages that follow.\n\n${summary.summary}\n</conversation_summary>`
      );
      expect(messages[0].content).toContain("CHUNK ONE");
    });

    it("keeps the summary when every chat after it has to go", () => {
      const summary = { summary: textOf("SUMMARY:", 300) };
      const args = {
        systemPrompt: appendChatSummary("SYSTEM", summary),
        chatHistory: historyOf(3, { size: 400 }),
        userPrompt: "USER TURN 4: what is next?",
      };
      const llm = fakeLLM(1_200);

      const messages = messageHistoryManager(llm, args);

      expect(messages).toHaveLength(2);
      expect(messages[0].content).toContain(summary.summary);
      expect(fits(llm, messages)).toBe(true);
    });
  });

  describe("a long chat on a 16k window", () => {
    it("keeps going with the summary, the context and the newest exchanges", () => {
      const llm = fakeLLM(16_000);
      // A summary as large as compaction lets one get for this window.
      const summaryText = textOf("SUMMARY:", summaryTokenBudget(llm) - 10);
      expect(tm.countFromString(summaryText)).toBeGreaterThan(1_500);
      const args = {
        systemPrompt: appendChatSummary("SYSTEM: You are helpful.", {
          summary: summaryText,
        }),
        contextTexts: [1, 2, 3, 4].map((n) => textOf(`CHUNK ${n}`, 250)),
        // 20 long exchanges after the summary, ~20k tokens by themselves.
        chatHistory: historyOf(20, { size: 500 }),
        userPrompt: "USER TURN 21: and what about the next step?",
      };
      expect(tm.statsFrom(llm.constructPrompt(args))).toBeGreaterThan(20_000);

      const messages = messageHistoryManager(llm, args);

      expect(tm.statsFrom(messages)).toBeLessThan(16_000 * PRUNED_WINDOW_SHARE);
      expect(messages[0].content).toContain(summaryText);
      expect(messages[0].content).toContain("CHUNK 4");
      const turns = turnsIn(messages);
      expect(turns.at(-1)).toBe("user:21");
      expect(turns.slice(-3, -1)).toEqual(["user:20", "assistant:20"]);
      // What is left of the 12k is recent conversation: 5 whole exchanges.
      expect(turns).toHaveLength(11);
      expect(turns[0]).toMatch(/^user:/);
    });
  });

  describe("history that is not in user and assistant pairs", () => {
    // The OpenAI compatible endpoint passes on the history of the request.
    const message = (role, turn) => ({
      role,
      content: textOf(`${role.toUpperCase()} TURN ${turn}:`, 40),
    });

    it("starts the history it keeps on a user message", () => {
      const chatHistory = [
        message("user", 1),
        message("assistant", 1),
        message("assistant", 2),
        message("user", 3),
        message("assistant", 3),
      ];
      const args = { systemPrompt: "SYSTEM", chatHistory, userPrompt: "now" };
      // Dropping the first message is enough to fit.
      const llm = overflowBy(fakeLLM(), args, 10);

      const messages = messageHistoryManager(llm, args);

      expect(turnsIn(messages)).toEqual(["user:3", "assistant:3"]);
    });

    it("keeps a trailing user message that was not answered", () => {
      const chatHistory = [
        message("user", 1),
        message("assistant", 1),
        message("user", 2),
      ];
      const args = { systemPrompt: "SYSTEM", chatHistory, userPrompt: "now" };
      const llm = overflowBy(fakeLLM(), args, 10);

      expect(turnsIn(messageHistoryManager(llm, args))).toEqual(["user:2"]);
    });

    it("drops history that has no user message left to start on", () => {
      const chatHistory = [message("user", 1), message("assistant", 1)];
      chatHistory.push(message("assistant", 2));
      const args = { systemPrompt: "SYSTEM", chatHistory, userPrompt: "now" };
      const llm = overflowBy(fakeLLM(), args, 10);

      const messages = messageHistoryManager(llm, args);

      expect(messages.map((m) => m.role)).toEqual(["system", "user"]);
    });

    it("counts the text of history given as content parts", () => {
      const chatHistory = [
        {
          role: "user",
          content: [{ type: "text", text: textOf("USER TURN 1:", 40) }],
        },
        message("assistant", 1),
        message("user", 2),
        message("assistant", 2),
      ];
      const args = { systemPrompt: "SYSTEM", chatHistory, userPrompt: "now" };
      const llm = overflowBy(fakeLLM(), args, 10);

      const messages = messageHistoryManager(llm, args);

      expect(turnsIn(messages)).toEqual(["user:2", "assistant:2"]);
    });
  });
});

describe("providers", () => {
  const ENV = { ...process.env };
  afterEach(() => (process.env = { ...ENV }));

  const promptArgs = () => ({
    systemPrompt: "SYSTEM: You are helpful.",
    contextTexts: ["CHUNK ONE"],
    chatHistory: convertToPromptHistory([
      chatRecord(1, { attachments: [IMAGE] }),
      chatRecord(2),
      chatRecord(3, { attachments: [IMAGE] }),
    ]),
    userPrompt: "USER TURN 4: and this one?",
    attachments: [IMAGE],
  });

  /** Gives the provider a window that only the last exchange fits in. */
  function shrinkWindow(llm, args) {
    const promptTokens = tm.statsFrom(llm.constructPrompt(args));
    const overBy = oldestExchangeTokens(args.chatHistory);
    llm.promptWindowLimit = () =>
      promptTokens + RESPONSE_TOKEN_RESERVE - overBy;
    return llm;
  }

  it("OpenAI: keeps its content parts for the history it keeps", async () => {
    process.env.OPEN_AI_KEY = "sk-test";
    const { OpenAiLLM } = require("../../../../utils/AiProviders/openAi");
    const args = promptArgs();
    const llm = shrinkWindow(new OpenAiLLM(null, "gpt-4o"), args);

    const messages = await llm.compressMessages(args);

    expect(messages).toEqual(
      llm.constructPrompt({ ...args, chatHistory: args.chatHistory.slice(4) })
    );
    expect(turnsIn(messages)).toEqual(["user:3", "assistant:3", "user:4"]);
    expect(messages[1].content[1]).toEqual({
      type: "input_image",
      image_url: IMAGE.contentString,
    });
    expect(fits(llm, messages)).toBe(true);
  });

  it("Anthropic: keeps its content parts for the history it keeps", async () => {
    process.env.ANTHROPIC_API_KEY = "sk-test";
    const { AnthropicLLM } = require("../../../../utils/AiProviders/anthropic");
    jest.spyOn(AnthropicLLM, "fetchModelMaxTokens").mockResolvedValue(4096);
    const args = promptArgs();
    const llm = shrinkWindow(new AnthropicLLM(null, "claude-sonnet-4-6"), args);

    const messages = await llm.compressMessages(args);

    expect(messages).toEqual(
      llm.constructPrompt({ ...args, chatHistory: args.chatHistory.slice(4) })
    );
    expect(turnsIn(messages)).toEqual(["user:3", "assistant:3", "user:4"]);
    expect(messages[0].content).toContain("[CONTEXT 0]:\nCHUNK ONE");
    expect(messages[1].content[1].type).toBe("image");
    expect(messages.at(-1).content[1].type).toBe("image");
    expect(fits(llm, messages)).toBe(true);
  });

  it("Ollama: keeps the images it puts beside the content", async () => {
    process.env.OLLAMA_BASE_PATH = "http://127.0.0.1:11434";
    const { OllamaAILLM } = require("../../../../utils/AiProviders/ollama");
    jest.spyOn(OllamaAILLM.contextWindows, "ensure").mockResolvedValue();
    const args = promptArgs();
    const llm = shrinkWindow(new OllamaAILLM(null, "llama3:latest"), args);

    const messages = await llm.compressMessages(args);

    expect(messages).toEqual(
      llm.constructPrompt({ ...args, chatHistory: args.chatHistory.slice(4) })
    );
    expect(turnsIn(messages)).toEqual(["user:3", "assistant:3", "user:4"]);
    expect(messages[1].images).toHaveLength(1);
    expect(messages.at(-1).images).toHaveLength(1);
    expect(fits(llm, messages)).toBe(true);
  });

  it("Ollama: fits a history whose saved reasoning it does not send", async () => {
    // Ollama strips the <think> blocks of earlier replies when it builds the
    // prompt, so dropping such a reply frees less than its stored text.
    process.env.OLLAMA_BASE_PATH = "http://127.0.0.1:11434";
    const { OllamaAILLM } = require("../../../../utils/AiProviders/ollama");
    jest.spyOn(OllamaAILLM.contextWindows, "ensure").mockResolvedValue();
    const thinking = `<think>${textOf("reasoning", 400)}</think>`;
    const args = {
      systemPrompt: "SYSTEM: You are helpful.",
      chatHistory: convertToPromptHistory(
        [1, 2, 3, 4, 5, 6].map((n) =>
          chatRecord(n, {
            text: `${thinking}${textOf(`ASSISTANT TURN ${n}:`, 40)}`,
          })
        )
      ),
      userPrompt: "USER TURN 7: and now?",
    };
    const llm = new OllamaAILLM(null, "qwen3:latest");
    const promptTokens = tm.statsFrom(llm.constructPrompt(args));
    // Three of the six exchanges have to go.
    const overBy = oldestExchangeTokens(llm.constructPrompt(args).slice(1)) * 2;
    llm.promptWindowLimit = () =>
      promptTokens + RESPONSE_TOKEN_RESERVE - overBy;

    const messages = await llm.compressMessages(args);

    expect(fits(llm, messages)).toBe(true);
    expect(turnsIn(messages)).toEqual([
      "user:4",
      "assistant:4",
      "user:5",
      "assistant:5",
      "user:6",
      "assistant:6",
      "user:7",
    ]);
    expect(textIn(messages[2])).not.toContain("<think>");
  });

  it("Bedrock: keeps the system prompt it emulates for a model without one", async () => {
    process.env.AWS_BEDROCK_LLM_API_KEY = "test";
    process.env.AWS_BEDROCK_LLM_REGION = "us-east-1";
    const { AWSBedrockLLM } = require("../../../../utils/AiProviders/bedrock");
    const args = promptArgs();
    const llm = shrinkWindow(
      new AWSBedrockLLM(null, "amazon.titan-text-express-v1"),
      args
    );

    const messages = await llm.compressMessages(args);

    expect(messages).toEqual(
      llm.constructPrompt({ ...args, chatHistory: args.chatHistory.slice(4) })
    );
    expect(messages.slice(0, 2).map((m) => m.role)).toEqual([
      "user",
      "assistant",
    ]);
    expect(messages[0].content).toContain("SYSTEM: You are helpful.");
    expect(messages[0].content).toContain("CHUNK ONE");
    expect(turnsIn(messages)).toEqual(["user:3", "assistant:3", "user:4"]);
    expect(messages[2].content[1].type).toBe("image_url");
    expect(fits(llm, messages)).toBe(true);
  });

  it("keeps both messages of a provider that emulates the system prompt", () => {
    // What Gemini builds for a model without system prompt support.
    const llm = fakeLLM();
    const build = llm.constructPrompt.getMockImplementation();
    llm.constructPrompt = jest.fn((args) => {
      const [system, ...rest] = build(args);
      return [
        { role: "user", content: system.content },
        { role: "assistant", content: "Okay." },
        ...rest,
      ];
    });
    const args = {
      ...promptArgs(),
      chatHistory: historyOf(3),
      attachments: [],
    };
    overflowBy(llm, args, oldestExchangeTokens(args.chatHistory));

    const messages = messageHistoryManager(llm, args);

    expect(messages.slice(0, 2)).toEqual([
      {
        role: "user",
        content:
          "SYSTEM: You are helpful.\n[CONTEXT 0]:\nCHUNK ONE\n[END CONTEXT 0]",
      },
      { role: "assistant", content: "Okay." },
    ]);
    expect(turnsIn(messages)).toEqual(["user:3", "assistant:3", "user:4"]);
  });
});

describe("shapes that have broken the prompt before", () => {
  it.each([
    ["a promise", Promise.resolve(8_000)],
    ["NaN", NaN],
    ["undefined", undefined],
    ["null", null],
    ["zero", 0],
    ["a negative number", -1],
  ])("sends the prompt as built when the window is %s", (_, window) => {
    const llm = fakeLLM();
    llm.window = window;
    const args = {
      systemPrompt: "SYSTEM",
      chatHistory: historyOf(20, { size: 500 }),
      userPrompt: "USER TURN 21: still here?",
    };

    const messages = messageHistoryManager(llm, args);

    expect(llm.constructPrompt).toHaveBeenCalledTimes(1);
    expect(turnsIn(messages)).toHaveLength(41);
    expect(managerLogs()).toHaveLength(1);
    expect(managerLogs()[0]).toContain("did not report a context window");
  });

  it("reads a window given as a numeric string", () => {
    const llm = fakeLLM("16000");
    const args = {
      systemPrompt: "SYSTEM",
      chatHistory: historyOf(20, { size: 500 }),
      userPrompt: "USER TURN 21: still here?",
    };

    const messages = messageHistoryManager(llm, args);

    expect(tm.statsFrom(messages)).toBeLessThan(12_000);
    expect(turnsIn(messages).at(-2)).toBe("assistant:20");
  });

  it("does not read a `Context:` in the prompt or a chunk as a place to cut", () => {
    const args = {
      systemPrompt:
        "Context: you answer questions.\nContext:\n[CONTEXT 0]: never.",
      contextTexts: [
        "Context: a chunk that says Context:\n[CONTEXT 0]:",
        "CHUNK TWO",
      ],
      chatHistory: historyOf(4),
      userPrompt: "Context: what now?",
    };
    const llm = overflowBy(fakeLLM(), args, 10);
    const [system] = llm.constructPrompt(args);
    llm.constructPrompt.mockClear();

    const messages = messageHistoryManager(llm, args);

    expect(messages[0]).toEqual(system);
    expect(messages.at(-1).content).toBe("Context: what now?");
    expect(turnsIn(messages)).toHaveLength(6);
  });

  it("counts the text of history messages that carry an image", () => {
    const chatHistory = convertToPromptHistory(
      [1, 2, 3, 4, 5, 6].map((n) => chatRecord(n, { attachments: [IMAGE] }))
    );
    const args = { systemPrompt: "SYSTEM", chatHistory, userPrompt: "now" };
    const llm = overflowBy(fakeLLM(), args, oldestExchangeTokens(chatHistory));

    const messages = messageHistoryManager(llm, args);

    expect(turnsIn(messages)).toEqual([
      "user:3",
      "assistant:3",
      "user:4",
      "assistant:4",
      "user:5",
      "assistant:5",
      "user:6",
      "assistant:6",
    ]);
    expect(fits(llm, messages)).toBe(true);
  });

  it("prunes a history taken from an OpenAI compatible request", () => {
    // What the endpoint passes on: every message but the system one and the
    // last user one, with content parts turned into text and attachments.
    const part = (text) => ({ type: "text", text });
    const image = {
      type: "image_url",
      image_url: { url: IMAGE.contentString },
    };
    const chatHistory = [
      { role: "user", content: [part(textOf("USER TURN 1:", 40)), image] },
      { role: "assistant", content: textOf("ASSISTANT TURN 1:", 40) },
      {
        role: "user",
        content: [part(textOf("USER TURN 2:", 40)), null, image],
      },
      // A reply that was only a tool call, and its result.
      { role: "assistant", content: null, tool_calls: [{ id: "call_1" }] },
      { role: "tool", tool_call_id: "call_1", content: "TOOL TURN 2: 42" },
      { role: "assistant", content: textOf("ASSISTANT TURN 2:", 40) },
      { role: "user", content: textOf("USER TURN 3:", 40) },
      { role: "assistant", content: [part(textOf("ASSISTANT TURN 3:", 40))] },
    ].map(formatHistoryMessage);
    const args = { systemPrompt: "SYSTEM", chatHistory, userPrompt: "now" };
    const llm = overflowBy(fakeLLM(), args, 10);

    const messages = messageHistoryManager(llm, args);

    expect(turnsIn(messages)).toEqual([
      "user:2",
      "tool:2",
      "assistant:2",
      "user:3",
      "assistant:3",
    ]);
    expect(messages[1].content[1].image_url.url).toBe(IMAGE.contentString);
    expect(messages[2]).toEqual(chatHistory[3]);
    expect(fits(llm, messages)).toBe(true);
  });
});

describe("random chats", () => {
  /** A seeded generator, so a failure can be run again. */
  function random(seed) {
    let state = seed;
    return () => {
      state = (state * 1664525 + 1013904223) % 4294967296;
      return state / 4294967296;
    };
  }

  it.each([2_048, 4_096, 8_192, 16_384])(
    "always keeps the newest history, whole and in a row, on a %i window",
    (window) => {
      const next = random(window);
      const between = (min, max) => Math.floor(min + next() * (max - min));
      // Long turns grow with the window, so every window gets chats over it.
      const scale = window / 4_096;

      let pruned = 0;
      for (let chat = 0; chat < 12; chat++) {
        const records = Array.from({ length: between(0, 21) }, (_, i) => {
          // Mostly short turns, with the odd very long reply or pasted text.
          const size =
            next() < 0.2
              ? Math.round(between(300, 1_200) * scale)
              : between(5, 150);
          return chatRecord(i + 1, {
            size,
            ...(next() < 0.15 ? { attachments: [IMAGE] } : {}),
          });
        });
        const args = {
          systemPrompt: textOf("SYSTEM:", between(10, 600)),
          contextTexts: Array.from({ length: between(0, 5) }, (_, i) =>
            textOf(`CHUNK ${i}`, between(50, 300))
          ),
          chatHistory: convertToPromptHistory(records),
          userPrompt: textOf("USER TURN 99:", between(5, 400)),
        };
        const llm = fakeLLM(window);
        const unpruned = llm.constructPrompt(args);
        const budget = window - RESPONSE_TOKEN_RESERVE;
        const fixedTokens = tm.statsFrom(
          llm.constructPrompt({ ...args, chatHistory: [] })
        );

        const messages = messageHistoryManager(llm, args);
        const history = messages.slice(1, -1);

        // The system prompt and the current message are never changed.
        expect(messages[0]).toEqual(unpruned[0]);
        expect(messages.at(-1)).toEqual(unpruned.at(-1));
        // What is kept is the end of the history, message for message.
        expect(history).toEqual(
          history.length ? unpruned.slice(1, -1).slice(-history.length) : []
        );
        if (history.length) expect(history[0].role).toBe("user");
        // A prompt that fit is not touched, and one that can fit does.
        if (tm.statsFrom(unpruned) < budget) expect(messages).toEqual(unpruned);
        if (fixedTokens < budget) expect(fits(llm, messages)).toBe(true);
        // History is only given up when the prompt was over the window.
        if (history.length < args.chatHistory.length)
          expect(tm.statsFrom(unpruned)).toBeGreaterThanOrEqual(budget);
        if (history.length < args.chatHistory.length) pruned++;
      }
      // Enough of the chats were over the window for this to mean something.
      expect(pruned).toBeGreaterThan(3);
    }
  );
});
