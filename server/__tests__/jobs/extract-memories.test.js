/* eslint-env jest, node */

/**
 * Runs the real job, its helpers, and the real WorkspaceChats and Memory models
 * over in-memory tables. Only the agent loop is scripted: `mockObserve` and
 * `mockReflect` get the prompt that would be sent to the LLM and return what the
 * LLM would submit through its tool (undefined = it never called the tool).
 */
const MINUTE = 60 * 1000;
const WORKSPACE = 1;
const OTHER_WORKSPACE = 2;
const USER_A = 10;
const USER_B = 20;

const mockTables = { chats: [], memories: [], workspaces: [] };
const mockSettings = { enabled: true, multiUser: false };
const mockObserve = jest.fn();
const mockReflect = jest.fn();
const mockGetWorkspace = jest.fn();
const mockLog = jest.fn();
let mockConclude;

// Prisma `where` semantics for the clauses these models use.
const mockMatches = (row, where = {}) =>
  Object.entries(where).every(([field, value]) => {
    if (value === undefined) return true;
    if (field === "OR") return value.some((clause) => mockMatches(row, clause));
    if (value !== null && typeof value === "object") {
      if ("in" in value) return value.in.includes(row[field]);
      if ("not" in value) return row[field] !== value.not;
      throw new Error(`Unsupported filter on ${field}`);
    }
    return row[field] === value;
  });

const mockTable = (name) => ({
  findMany: async ({ where, take, orderBy }) => {
    const [field, direction] = Object.entries(orderBy)[0];
    return mockTables[name]
      .filter((row) => mockMatches(row, where))
      .sort((a, b) => (a[field] - b[field]) * (direction === "desc" ? -1 : 1))
      .slice(0, take)
      .map((row) => ({ ...row }));
  },
  count: async ({ where }) =>
    mockTables[name].filter((row) => mockMatches(row, where)).length,
  createMany: async ({ data }) => {
    for (const row of data)
      mockTables[name].push({ id: mockTables[name].length + 1, ...row });
  },
  updateMany: async ({ where, data }) => {
    const rows = mockTables[name].filter((row) => mockMatches(row, where));
    rows.forEach((row) => Object.assign(row, data));
    return { count: rows.length };
  },
});

jest.mock("../../utils/prisma", () => {
  const prisma = {
    workspace_chats: mockTable("chats"),
    memories: mockTable("memories"),
  };
  prisma.$transaction = (callback) => callback(prisma);
  return prisma;
});
jest.mock("../../jobs/helpers/index.js", () => ({
  log: mockLog,
  conclude: () => mockConclude(),
}));
jest.mock("../../models/systemSettings.js", () => ({
  SystemSettings: {
    autoMemoriesEnabled: async () => {
      if (mockSettings.enabled instanceof Error) throw mockSettings.enabled;
      return mockSettings.enabled;
    },
    isMultiUserMode: async () => mockSettings.multiUser,
  },
}));
jest.mock("../../models/workspace.js", () => ({
  Workspace: { get: mockGetWorkspace },
}));
jest.mock(
  "../../utils/agents/aibitat/index.js",
  () =>
    class {
      onMessage() {}
      function(tool) {
        this.tool = tool;
        return this;
      }
      agent() {
        return this;
      }
      async start({ content }) {
        const isObserver = this.tool.name === "submit-observations";
        const submitted = (isObserver ? mockObserve : mockReflect)(content);
        if (submitted !== undefined)
          this.tool.handler({
            [isObserver ? "observations" : "memories"]: submitted,
          });
      }
    }
);

let clock;
/** Adds chats one second apart. The last one added is the most recent. */
function addChats(count, label, fields = {}) {
  return Array.from({ length: count }, (_, i) => {
    const chat = {
      id: mockTables.chats.length + 1,
      workspaceId: WORKSPACE,
      user_id: null,
      thread_id: null,
      api_session_id: null,
      include: true,
      memoryProcessed: null,
      prompt: `${label}-${i + 1}`,
      response: JSON.stringify({ text: "ok" }),
      createdAt: new Date((clock += 1000)),
      ...fields,
    };
    mockTables.chats.push(chat);
    return chat;
  });
}

function addMemories(count, fields = {}) {
  return Array.from({ length: count }, () => {
    const id = mockTables.memories.length + 1;
    const memory = {
      id,
      userId: null,
      workspaceId: WORKSPACE,
      scope: "workspace",
      content: `existing-${id}`,
      createdAt: new Date(id),
      ...fields,
    };
    mockTables.memories.push(memory);
    return memory;
  });
}

const candidate = (content) => ({
  content,
  confidence: "high",
  reasoning: "stated",
});
const memory = (content, fields = {}) => ({
  content,
  scope: "WORKSPACE",
  action: "create",
  reasoning: "useful",
  ...fields,
});

/** The user prompts the observer was shown, one array for each time it ran. */
const observed = () =>
  mockObserve.mock.calls.map(([prompt]) =>
    [...prompt.matchAll(/^User: (.*)$/gm)].map(([, text]) => text)
  );
const labels = (label, from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => `${label}-${from + i}`);
const processed = (chats) => chats.map((chat) => chat.memoryProcessed);
const savedMemories = () =>
  mockTables.memories.map(({ userId, workspaceId, scope, content }) => ({
    userId,
    workspaceId,
    scope,
    content,
  }));

async function runJob() {
  jest.resetModules();
  const concluded = new Promise((resolve) => (mockConclude = resolve));
  require("../../jobs/extract-memories");
  await concluded;
}

const originalThreshold = process.env.MEMORY_IDLE_THRESHOLD_MS;
beforeEach(() => {
  jest.clearAllMocks();
  delete process.env.MEMORY_IDLE_THRESHOLD_MS;
  clock = Date.now() - 24 * 60 * MINUTE;
  Object.assign(mockSettings, { enabled: true, multiUser: false });
  mockTables.chats = [];
  mockTables.memories = [];
  mockTables.workspaces = [WORKSPACE, OTHER_WORKSPACE].map((id) => ({
    id,
    name: `workspace-${id}`,
    chatProvider: "openai",
    chatModel: "test-model",
  }));
  mockGetWorkspace.mockImplementation(
    async ({ id }) => mockTables.workspaces.find((ws) => ws.id === id) ?? null
  );
  mockObserve.mockReturnValue([candidate("a fact")]);
  mockReflect.mockReturnValue([memory("a fact")]);
});
afterAll(() => {
  if (originalThreshold === undefined)
    delete process.env.MEMORY_IDLE_THRESHOLD_MS;
  else process.env.MEMORY_IDLE_THRESHOLD_MS = originalThreshold;
});

describe("saving memories", () => {
  it("saves what the reflector approved and marks the chats as processed", async () => {
    const chats = addChats(5, "owner");
    mockReflect.mockReturnValue([
      memory("works on billing"),
      memory("is called Sam", { scope: "GLOBAL" }),
    ]);
    await runJob();

    expect(observed()).toEqual([labels("owner", 1, 5)]);
    expect(mockReflect.mock.calls[0][0]).toContain('"a fact"');
    expect(savedMemories()).toEqual([
      {
        userId: null,
        workspaceId: WORKSPACE,
        scope: "workspace",
        content: "works on billing",
      },
      {
        userId: null,
        workspaceId: null,
        scope: "global",
        content: "is called Sam",
      },
    ]);
    expect(processed(chats)).toEqual(Array(5).fill(true));
  });

  it("does not review the same chats again on the next run", async () => {
    addChats(5, "owner");
    await runJob();
    await runJob();
    expect(mockObserve).toHaveBeenCalledTimes(1);
    expect(mockTables.memories).toHaveLength(1);
  });

  it("updates an existing memory of the same user", async () => {
    const [existing] = addMemories(1);
    addChats(5, "owner");
    mockReflect.mockReturnValue([
      memory("revised", { action: "update", updateId: existing.id }),
    ]);
    await runJob();
    expect(mockTables.memories).toHaveLength(1);
    expect(existing.content).toBe("revised");
  });

  it("does nothing when automatic extraction is off", async () => {
    mockSettings.enabled = false;
    const chats = addChats(5, "owner");
    await runJob();
    expect(mockObserve).not.toHaveBeenCalled();
    expect(processed(chats)).toEqual(Array(5).fill(null));
  });
});

describe("whose chats are reviewed", () => {
  it.each([false, true])(
    "ignores API session chats (multi-user mode: %s)",
    async (multiUser) => {
      mockSettings.multiUser = multiUser;
      const chats = [
        ...addChats(5, "alice", { api_session_id: "alice" }),
        ...addChats(5, "empty-session", { api_session_id: "" }),
      ];
      await runJob();
      expect(mockObserve).not.toHaveBeenCalled();
      expect(mockTables.memories).toEqual([]);
      expect(processed(chats)).toEqual(Array(10).fill(null));
    }
  );

  it("keeps newer API session chats from crowding out the owner's chats", async () => {
    addChats(5, "owner");
    addChats(25, "alice", { api_session_id: "alice" });
    await runJob();
    expect(observed()).toEqual([labels("owner", 1, 5)]);
  });

  it("does not count API session chats toward the minimum", async () => {
    addChats(4, "owner");
    addChats(5, "alice", { api_session_id: "alice" });
    await runJob();
    expect(mockObserve).not.toHaveBeenCalled();
  });

  it("does not let an active API session hold back the owner's chats", async () => {
    addChats(5, "owner");
    addChats(1, "alice", { api_session_id: "alice", createdAt: new Date() });
    await runJob();
    expect(observed()).toEqual([labels("owner", 1, 5)]);
  });

  it("ignores chats without a user in multi-user mode", async () => {
    mockSettings.multiUser = true;
    const anonymous = addChats(5, "anonymous");
    addChats(5, "user-a", { user_id: USER_A });
    await runJob();
    expect(observed()).toEqual([labels("user-a", 1, 5)]);
    expect(savedMemories().map(({ userId }) => userId)).toEqual([USER_A]);
    expect(processed(anonymous)).toEqual(Array(5).fill(null));
  });

  it("reviews each user and workspace separately, even when their chats interleave", async () => {
    mockSettings.multiUser = true;
    for (let i = 0; i < 5; i++) {
      addChats(1, `a${i}`, { user_id: USER_A });
      addChats(1, `b${i}`, { user_id: USER_B });
      addChats(1, `a-other${i}`, {
        user_id: USER_A,
        workspaceId: OTHER_WORKSPACE,
      });
    }
    mockObserve.mockImplementation((prompt) => [
      candidate(prompt.match(/User: (\S+)0-1/)[1]),
    ]);
    mockReflect.mockImplementation((prompt) => [
      memory(prompt.match(/1\. "(\S+)"/)[1]),
    ]);
    await runJob();

    expect(
      savedMemories().map(({ userId, workspaceId, content }) => [
        userId,
        workspaceId,
        content,
      ])
    ).toEqual([
      [USER_A, WORKSPACE, "a"],
      [USER_B, WORKSPACE, "b"],
      [USER_A, OTHER_WORKSPACE, "a-other"],
    ]);
  });

  it("only shows the reflector the memories of the user being reviewed", async () => {
    mockSettings.multiUser = true;
    addMemories(1, { userId: USER_A, content: "fact about A" });
    addMemories(1, { userId: USER_B, content: "secret of B" });
    addMemories(1, {
      userId: USER_B,
      content: "global secret of B",
      scope: "global",
      workspaceId: null,
    });
    addChats(5, "user-a", { user_id: USER_A });
    await runJob();
    const [prompt] = mockReflect.mock.calls[0];
    expect(prompt).toContain("fact about A");
    expect(prompt).not.toContain("secret of B");
  });

  it("does not let the LLM overwrite a memory of another user", async () => {
    mockSettings.multiUser = true;
    const [other] = addMemories(1, { userId: USER_B, content: "B's memory" });
    addChats(5, "user-a", { user_id: USER_A });
    mockReflect.mockReturnValue([
      memory("overwritten", { action: "update", updateId: other.id }),
    ]);
    await runJob();
    expect(savedMemories().map(({ content }) => content)).toEqual([
      "B's memory",
    ]);
  });
});

describe("when chats are reviewed", () => {
  it("waits for a fifth chat", async () => {
    const chats = addChats(4, "owner");
    await runJob();
    expect(mockObserve).not.toHaveBeenCalled();
    expect(processed(chats)).toEqual(Array(4).fill(null));

    addChats(1, "fifth");
    await runJob();
    expect(observed()).toEqual([[...labels("owner", 1, 4), "fifth-1"]]);
  });

  it.each([
    { minutes: 19, reviews: 0 },
    { minutes: 21, reviews: 1 },
  ])(
    "runs $reviews time(s) when the last chat was $minutes minutes ago",
    async ({ minutes, reviews }) => {
      const chats = addChats(4, "owner");
      chats.push(
        ...addChats(1, "last", {
          createdAt: new Date(Date.now() - minutes * MINUTE),
        })
      );
      await runJob();
      expect(mockObserve).toHaveBeenCalledTimes(reviews);
      expect(processed(chats)).toEqual(Array(5).fill(reviews ? true : null));
    }
  );

  it("does not wait for idle chats when the threshold is 0", async () => {
    process.env.MEMORY_IDLE_THRESHOLD_MS = "0";
    addChats(5, "owner", { createdAt: new Date() });
    await runJob();
    expect(mockObserve).toHaveBeenCalledTimes(1);
  });
});

describe("which chats the observer is shown", () => {
  it("shows the latest 20, oldest first, and marks the older ones too", async () => {
    const chats = addChats(25, "owner");
    await runJob();
    expect(observed()).toEqual([labels("owner", 6, 25)]);
    expect(processed(chats)).toEqual(Array(25).fill(true));
  });

  it("never shows chats the user has reset", async () => {
    addChats(5, "reset", { include: false });
    addChats(5, "owner");
    await runJob();
    expect(observed()).toEqual([labels("owner", 1, 5)]);
  });

  it("does not count reset chats toward the minimum", async () => {
    addChats(5, "reset", { include: false });
    addChats(4, "owner");
    await runJob();
    expect(mockObserve).not.toHaveBeenCalled();
  });

  it("leaves out chats that are reset while the job is running", async () => {
    const chats = addChats(6, "owner");
    mockGetWorkspace.mockImplementation(async () => {
      chats[0].include = false;
      return mockTables.workspaces[0];
    });
    await runJob();
    expect(observed()).toEqual([labels("owner", 2, 6)]);
  });

  it.each([
    ["not JSON", "{broken"],
    ["null", "null"],
    ["missing text", "{}"],
    ["empty text", JSON.stringify({ text: "" })],
    ["text that is not a string", JSON.stringify({ text: { a: 1 } })],
  ])("leaves out a chat whose response is %s", async (_, response) => {
    addChats(1, "unanswered", { response });
    addChats(4, "owner");
    await runJob();
    expect(observed()).toEqual([labels("owner", 1, 4)]);
  });

  it("skips the LLM when no chat has an answer", async () => {
    const chats = addChats(5, "unanswered", { response: "{}" });
    await runJob();
    expect(mockObserve).not.toHaveBeenCalled();
    expect(processed(chats)).toEqual(Array(5).fill(true));
  });
});

describe("memory limits", () => {
  const fillGlobal = () =>
    addMemories(5, { scope: "global", workspaceId: null });

  it("skips the LLM when there is no room for any memory", async () => {
    fillGlobal();
    addMemories(20);
    const chats = addChats(5, "owner");
    await runJob();
    expect(mockObserve).not.toHaveBeenCalled();
    expect(processed(chats)).toEqual(Array(5).fill(true));
  });

  it("drops global memories the LLM returns when only the workspace has room", async () => {
    fillGlobal();
    addMemories(19);
    addChats(5, "owner");
    mockReflect.mockReturnValue([
      memory("global", { scope: "GLOBAL" }),
      memory("fits"),
      memory("does not fit"),
    ]);
    await runJob();
    expect(mockReflect.mock.calls[0][0]).toContain("GLOBAL is full");
    expect(
      savedMemories()
        .slice(24)
        .map(({ content }) => content)
    ).toEqual(["fits"]);
  });
});

describe("failures", () => {
  it.each([
    ["never calls its tool", undefined],
    ["submits nothing", []],
    ["submits something other than a list", "a fact"],
    ["submits only malformed entries", [null, "a fact", { content: " " }]],
  ])("saves nothing when the observer %s", async (_, submitted) => {
    const chats = addChats(5, "owner");
    mockObserve.mockReturnValue(submitted);
    await runJob();
    expect(mockReflect).not.toHaveBeenCalled();
    expect(mockTables.memories).toEqual([]);
    expect(processed(chats)).toEqual(Array(5).fill(true));
  });

  it.each([
    ["never calls its tool", undefined],
    ["submits nothing", []],
    ["skips every candidate", [memory("a fact", { action: "skip" })]],
    ["submits only malformed entries", [null, memory("a", { scope: "ALL" })]],
  ])("saves nothing when the reflector %s", async (_, submitted) => {
    const chats = addChats(5, "owner");
    mockReflect.mockReturnValue(submitted);
    await runJob();
    expect(mockReflect).toHaveBeenCalledTimes(1);
    expect(mockTables.memories).toEqual([]);
    expect(processed(chats)).toEqual(Array(5).fill(true));
  });

  it("carries on with the next user when the LLM fails for one", async () => {
    mockSettings.multiUser = true;
    addChats(5, "user-a", { user_id: USER_A });
    addChats(5, "user-b", { user_id: USER_B });
    mockObserve.mockImplementationOnce(() => {
      throw new Error("LLM is down");
    });
    await runJob();
    expect(mockLog).toHaveBeenCalledWith(
      `Error processing user ${USER_A}, workspace ${WORKSPACE}: LLM is down`
    );
    expect(savedMemories().map(({ userId }) => userId)).toEqual([USER_B]);
  });

  it("skips the LLM when the workspace no longer exists", async () => {
    mockTables.workspaces = [];
    const chats = addChats(5, "owner");
    await runJob();
    expect(mockLog).toHaveBeenCalledWith(
      `Workspace ${WORKSPACE} not found. Marking processed.`
    );
    expect(mockObserve).not.toHaveBeenCalled();
    expect(processed(chats)).toEqual(Array(5).fill(true));
  });

  it("skips the workspace when no LLM is configured", async () => {
    const provider = process.env.LLM_PROVIDER;
    delete process.env.LLM_PROVIDER;
    try {
      mockTables.workspaces = [{ id: WORKSPACE, name: "no-llm" }];
      const chats = addChats(5, "owner");
      await runJob();
      expect(mockLog).toHaveBeenCalledWith(
        `No LLM configured for workspace ${WORKSPACE}. Marking processed.`
      );
      expect(mockObserve).not.toHaveBeenCalled();
      expect(processed(chats)).toEqual(Array(5).fill(true));
    } finally {
      if (provider !== undefined) process.env.LLM_PROVIDER = provider;
    }
  });

  it("concludes when the job itself fails", async () => {
    jest.spyOn(console, "error").mockImplementationOnce(() => {});
    mockSettings.enabled = new Error("no database");
    await runJob();
    expect(mockLog).toHaveBeenCalledWith("errored with no database");
  });
});
