/* eslint-env jest, node */

// `mockLLM` plays the agent loop: it gets the tool handler and a function that
// emits chat messages, and does what the LLM would do with them.
const mockLLM = jest.fn();
const mockCreated = jest.fn();

jest.mock("../../../models/workspaceChats.js", () => ({ WorkspaceChats: {} }));
jest.mock(
  "../../../utils/agents/aibitat/index.js",
  () =>
    class {
      constructor(config) {
        mockCreated(config);
      }
      onMessage(listener) {
        this.emit = listener;
      }
      function(tool) {
        this.tool = tool;
        return this;
      }
      agent() {
        return this;
      }
      async start({ content }) {
        await mockLLM({ submit: this.tool.handler, emit: this.emit, content });
      }
    }
);

const {
  groupByUserWorkspace,
  resolveLLM,
  buildObserverUserMessage,
  runObserver,
  buildReflectorUserMessage,
  runReflector,
} = require("../../../jobs/helpers/memory-extraction-utils");

const LLM = { provider: "openai", model: "test-model", userMessage: "hello" };

beforeEach(() => jest.clearAllMocks());

describe("groupByUserWorkspace", () => {
  it("returns no groups for no chats", () => {
    expect(groupByUserWorkspace([]).size).toBe(0);
  });

  it("keeps ids that concatenate to the same digits apart, and chats in order", () => {
    const chats = [
      { id: 1, user_id: 1, workspaceId: 23 },
      { id: 2, user_id: 12, workspaceId: 3 },
      { id: 3, user_id: null, workspaceId: 23 },
      { id: 4, user_id: 1, workspaceId: 23 },
    ];
    const ids = [...groupByUserWorkspace(chats).values()].map((group) =>
      group.map(({ id }) => id)
    );
    expect(ids).toEqual([[1, 4], [2], [3]]);
  });
});

describe("resolveLLM", () => {
  const { LLM_PROVIDER, OPEN_MODEL_PREF } = process.env;
  const restore = (key, value) =>
    value === undefined ? delete process.env[key] : (process.env[key] = value);
  beforeEach(() => {
    process.env.LLM_PROVIDER = "openai";
    process.env.OPEN_MODEL_PREF = "system-model";
  });
  afterAll(() => {
    restore("LLM_PROVIDER", LLM_PROVIDER);
    restore("OPEN_MODEL_PREF", OPEN_MODEL_PREF);
  });

  const chat = { chatProvider: "anthropic", chatModel: "chat-model" };
  const agent = { agentProvider: "ollama", agentModel: "agent-model" };
  const system = { provider: "openai", model: "system-model" };

  it.each([
    [
      "the chat model first",
      { ...chat, ...agent },
      { provider: "anthropic", model: "chat-model" },
    ],
    [
      "the agent model when the chat model is not set",
      { ...chat, chatModel: null, ...agent },
      { provider: "ollama", model: "agent-model" },
    ],
    ["the system default when neither is set", {}, system],
    [
      "the system default when both are only half set",
      { chatProvider: "anthropic", agentModel: "agent-model" },
      system,
    ],
  ])("uses %s", (_, workspace, expected) => {
    expect(resolveLLM(workspace)).toEqual(expected);
  });

  it.each(["LLM_PROVIDER", "OPEN_MODEL_PREF"])(
    "returns null when nothing is set and %s is missing",
    (key) => {
      delete process.env[key];
      expect(resolveLLM({})).toBeNull();
    }
  );
});

describe("buildObserverUserMessage", () => {
  it("lists each prompt with its answer", () => {
    const message = buildObserverUserMessage([
      { prompt: "hi", response: JSON.stringify({ text: "hello" }) },
      { prompt: "bye", response: "{broken" },
    ]);
    expect(message).toBe(
      "Recent conversations to analyze:\nUser: hi\nAssistant: hello\n\nUser: bye"
    );
  });

  it("cuts prompts and answers at 1500 characters", () => {
    const message = buildObserverUserMessage([
      {
        prompt: "p".repeat(1501),
        response: JSON.stringify({ text: "r".repeat(1500) }),
      },
    ]);
    expect(message).toContain(`User: ${"p".repeat(1500)}…`);
    expect(message.endsWith(`Assistant: ${"r".repeat(1500)}`)).toBe(true);
  });
});

describe("buildReflectorUserMessage", () => {
  const candidates = [
    { content: "likes tea", confidence: "high", reasoning: "said so" },
  ];

  it("lists candidates, existing memories with their ids, and free slots", () => {
    const message = buildReflectorUserMessage(
      candidates,
      [{ id: 7, content: "ws fact" }],
      [{ id: 8, content: "global fact" }],
      4
    );
    expect(message).toBe(
      [
        'Candidate observations from the Observer:\n1. "likes tea" (confidence: high) — said so',
        "Existing GLOBAL memories:\n- [ID: 8] global fact",
        "Available GLOBAL slots: 4",
        "Existing WORKSPACE memories:\n- [ID: 7] ws fact",
      ].join("\n\n")
    );
  });

  it.each([0, -1])("says global is full with %s slots left", (slots) => {
    const message = buildReflectorUserMessage(candidates, [], [], slots);
    expect(message).toContain("GLOBAL is full");
    expect(message).not.toContain("Available GLOBAL slots");
    expect(message).toContain("Existing WORKSPACE memories:\nNone.");
  });
});

const observation = (content, fields = {}) => ({
  content,
  confidence: "high",
  reasoning: "stated",
  ...fields,
});
const memory = (content, fields = {}) => ({
  content,
  scope: "WORKSPACE",
  action: "create",
  reasoning: "useful",
  ...fields,
});

describe.each([
  {
    name: "runObserver",
    run: runObserver,
    agent: "OBSERVER",
    argument: "observations",
    result: "candidates",
    valid: observation,
    invalid: [
      observation("unknown confidence", { confidence: "certain" }),
      observation("no confidence", { confidence: undefined }),
    ],
  },
  {
    name: "runReflector",
    run: runReflector,
    agent: "REFLECTOR",
    argument: "memories",
    result: "memories",
    valid: memory,
    invalid: [
      memory("unknown scope", { scope: "workspace" }),
      memory("unknown action", { action: "delete" }),
      memory("skipped", { action: "skip" }),
    ],
  },
])("$name", ({ run, agent, argument, result, valid, invalid }) => {
  const submits = (value) =>
    mockLLM.mockImplementation(({ submit }) => submit({ [argument]: value }));

  it("sends the message to the given model and returns what it submits", async () => {
    submits([valid("a fact")]);
    expect((await run(LLM))[result]).toEqual([valid("a fact")]);
    expect(mockCreated).toHaveBeenCalledWith(
      expect.objectContaining({ provider: "openai", model: "test-model" })
    );
    expect(mockLLM.mock.calls[0][0].content).toBe("hello");
  });

  it("drops malformed entries without letting them use up the limit of 3", async () => {
    submits([
      null,
      "a string",
      42,
      [],
      {},
      valid(""),
      valid(" \n\t"),
      valid(123),
      ...invalid,
      valid("one"),
      valid("two"),
      valid("three"),
      valid("four"),
    ]);
    expect((await run(LLM))[result].map(({ content }) => content)).toEqual([
      "one",
      "two",
      "three",
    ]);
  });

  it.each([undefined, null, "a fact", { 0: "a fact", length: 1 }])(
    "returns null when the submission is not a list (%p)",
    async (value) => {
      submits(value);
      expect((await run(LLM))[result]).toBeNull();
    }
  );

  it("tells an empty submission apart from none", async () => {
    submits([]);
    expect((await run(LLM))[result]).toEqual([]);
  });

  it("returns the model's last own words when it never calls the tool", async () => {
    mockLLM.mockImplementation(({ emit }) => {
      emit({ from: agent, content: "thinking" });
      emit({ from: agent, content: "nothing to save" });
      emit({ from: agent, content: "" });
      emit({ from: "USER", content: "hello" });
    });
    expect(await run(LLM)).toEqual({
      [result]: null,
      rawText: "nothing to save",
    });
  });

  it("passes on an LLM failure", async () => {
    mockLLM.mockRejectedValue(new Error("LLM is down"));
    await expect(run(LLM)).rejects.toThrow("LLM is down");
  });
});
