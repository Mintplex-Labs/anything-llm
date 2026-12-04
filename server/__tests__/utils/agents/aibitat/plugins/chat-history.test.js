jest.mock("../../../../../models/workspaceChats", () => ({
  WorkspaceChats: {
    new: jest.fn(async () => ({ chat: { id: 42 } })),
    upsert: jest.fn(async () => ({})),
  },
}));

jest.mock("../../../../../models/workspaceThread", () => ({
  WorkspaceThread: {
    get: jest.fn(async () => null),
  },
}));

const { chatHistory } = require("../../../../../utils/agents/aibitat/plugins/chat-history");
const { WorkspaceChats } = require("../../../../../models/workspaceChats");

function createAibitat(prompt) {
  const listeners = [];
  return {
    handlerProps: {
      invocation: {
        workspace_id: 1,
        user_id: 7,
        thread_id: null,
        prompt,
      },
    },
    _chats: [],
    get chats() {
      return this._chats;
    },
    _trackedChatId: null,
    get trackedChatId() {
      return this._trackedChatId;
    },
    registerChatId(id) {
      this._trackedChatId = id;
    },
    clearTrackedChatId() {
      this._trackedChatId = null;
    },
    clearCitations() {},
    onAbort() {},
    onMessage(fn) {
      listeners.push(fn);
    },
    async emit(message) {
      this._chats.push({ state: "success", ...message });
      for (const fn of listeners) await fn(message);
    },
  };
}

async function runExchange(aibitat, userContent, reply = "done", typedPrompt) {
  const plugin = chatHistory.plugin();
  plugin.setup(aibitat);
  await aibitat.emit({
    from: "USER",
    to: "@agent",
    content: userContent,
    ...(typeof typedPrompt === "string" ? { typedPrompt } : {}),
  });
  await aibitat.emit({ from: "@agent", to: "USER", content: reply });
}

function savedPrompts() {
  const created = WorkspaceChats.new.mock.calls.map((call) => call[0].prompt);
  const updated = WorkspaceChats.upsert.mock.calls.map((call) => call[1].prompt);
  return { created, updated };
}

beforeEach(() => {
  WorkspaceChats.new.mockClear();
  WorkspaceChats.upsert.mockClear();
});

describe("chat-history @agent display prompt", () => {
  test("stores the typed @agent prompt while the loop text stays stripped", async () => {
    const aibitat = createAibitat("@agent   hello  ");
    await runExchange(aibitat, "hello", "done", "@agent   hello  ");

    expect(aibitat.chats[0].content).toBe("hello");
    expect(savedPrompts()).toEqual({
      created: ["@agent   hello  "],
      updated: ["@agent   hello  "],
    });
  });

  test("stores a bare @agent command instead of the greeting sent to the model", async () => {
    const aibitat = createAibitat("@agent");
    await runExchange(aibitat, "Hello!", "done", "@agent");

    expect(savedPrompts()).toEqual({
      created: ["@agent"],
      updated: ["@agent"],
    });
  });

  test("stores @agent with only trailing spaces instead of the greeting", async () => {
    const aibitat = createAibitat("@agent   ");
    await runExchange(aibitat, "Hello!", "done", "@agent   ");

    expect(savedPrompts()).toEqual({
      created: ["@agent   "],
      updated: ["@agent   "],
    });
  });

  test("keeps an earlier prompt when the live text is an @agent: marker", async () => {
    const aibitat = createAibitat("@agent rerun this");
    aibitat._chats.push(
      {
        from: "USER",
        to: "@agent",
        content: "earlier question",
        state: "success",
      },
      { from: "@agent", to: "USER", content: "ok", state: "success" }
    );
    await runExchange(aibitat, "@agent: rerun", "done", "@agent rerun this");

    expect(savedPrompts()).toEqual({
      created: ["earlier question"],
      updated: ["earlier question"],
    });
  });

  test("keeps the loop text when the invocation was not an @agent command", async () => {
    const aibitat = createAibitat("  weather today  ");
    await runExchange(aibitat, "weather today");

    expect(savedPrompts()).toEqual({
      created: ["weather today"],
      updated: ["weather today"],
    });
  });

  test("does not replace a later user turn with the original @agent invocation", async () => {
    const aibitat = createAibitat("@agent hello");
    await runExchange(aibitat, "thanks");

    expect(savedPrompts()).toEqual({
      created: ["thanks"],
      updated: ["thanks"],
    });
  });

  test("does not copy @agent onto a later turn with the same stripped text", async () => {
    const aibitat = createAibitat("@agent hello");
    const plugin = chatHistory.plugin();
    plugin.setup(aibitat);
    await aibitat.emit({
      from: "USER",
      to: "@agent",
      content: "hello",
      typedPrompt: "@agent hello",
    });
    await aibitat.emit({ from: "@agent", to: "USER", content: "done" });
    await aibitat.emit({ from: "USER", to: "@agent", content: "hello" });
    await aibitat.emit({ from: "@agent", to: "USER", content: "again" });

    expect(savedPrompts().created).toEqual(["@agent hello", "hello"]);
    expect(savedPrompts().updated).toEqual(["@agent hello", "hello"]);
  });
});
