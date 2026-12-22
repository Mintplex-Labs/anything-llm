/* eslint-env jest */
const mockVectorDB = { performSimilaritySearch: jest.fn() };
const mockRerank = jest.fn();
jest.mock("../../../../../utils/helpers", () => ({
  getVectorDbClass: () => mockVectorDB,
  resolveProviderConnector: jest.fn().mockResolvedValue({ connector: {} }),
}));
jest.mock("../../../../../utils/EmbeddingRerankers/native/index.js", () => ({
  NativeEmbeddingReranker: jest.fn(() => ({ rerank: mockRerank })),
}));
jest.mock("../../../../../models/systemSettings", () => ({
  SystemSettings: {
    getValueOrFallback: jest.fn(),
    isMultiUserMode: jest.fn(),
  },
}));
jest.mock("../../../../../models/memory", () => ({
  Memory: {
    MAX_INJECTED_WORKSPACE_LIMIT: 5,
    globalForUser: jest.fn(),
    forUserWorkspace: jest.fn(),
    updateLastUsed: jest.fn(),
    create: jest.fn(),
  },
}));

const { Memory } = require("../../../../../models/memory");
const { SystemSettings } = require("../../../../../models/systemSettings");
const {
  contextSearch,
} = require("../../../../../utils/agents/aibitat/plugins/context-search");

const WORKSPACE = { id: 7, slug: "my-workspace", topN: 2 };

function load(name, invocation = {}) {
  let fn;
  const aibitat = {
    introspect: jest.fn(),
    addCitation: jest.fn(),
    handlerProps: {
      log: jest.fn(),
      invocation: { workspace: WORKSPACE, user_id: 3, ...invocation },
    },
    function: (config) => (fn = config),
  };
  contextSearch.plugin
    .find((child) => child.name === name)
    .plugin()
    .setup(aibitat);
  return { fn, aibitat };
}

function disable(...names) {
  SystemSettings.getValueOrFallback.mockResolvedValue(JSON.stringify(names));
}

beforeEach(() => {
  jest.clearAllMocks();
  disable();
  SystemSettings.isMultiUserMode.mockResolvedValue(true);
  mockVectorDB.performSimilaritySearch.mockResolvedValue({
    contextTexts: ["PTO is 20 days"],
    sources: [{ title: "handbook.pdf" }],
  });
  Memory.globalForUser.mockResolvedValue([{ id: 1, content: "Likes tea" }]);
  Memory.forUserWorkspace.mockResolvedValue([
    { id: 2, content: "Ships in March" },
  ]);
  mockRerank.mockResolvedValue([
    { rerank_corpus_id: 1, rerank_score: 0.9 },
    { rerank_corpus_id: 0, rerank_score: 0.00001 },
  ]);
  Memory.create.mockResolvedValue({ memory: { id: 9 }, message: null });
});

describe("context-search", () => {
  it("returns documents and the memories that match the query", async () => {
    const { fn, aibitat } = load("context-search");

    const result = await fn.handler({ query: "When do we ship?" });

    expect(mockVectorDB.performSimilaritySearch).toHaveBeenCalledWith(
      expect.objectContaining({ namespace: "my-workspace", topN: 2 })
    );
    expect(Memory.globalForUser).toHaveBeenCalledWith(3);
    expect(Memory.forUserWorkspace).toHaveBeenCalledWith(3, 7);
    expect(result).toContain("PTO is 20 days");
    expect(result).toContain("Ships in March");
    expect(result).not.toContain("Likes tea");
    expect(aibitat.addCitation).toHaveBeenCalledWith([
      { title: "handbook.pdf" },
    ]);
  });

  it("only searches the sources that are on", async () => {
    disable("search-memories");
    const result = await load("context-search").fn.handler({ query: "ship" });
    expect(result).toContain("PTO is 20 days");
    expect(Memory.globalForUser).not.toHaveBeenCalled();

    disable("search-documents");
    mockVectorDB.performSimilaritySearch.mockClear();
    const memories = await load("context-search").fn.handler({ query: "ship" });
    expect(memories).toContain("Ships in March");
    expect(mockVectorDB.performSimilaritySearch).not.toHaveBeenCalled();
  });

  it("suggests a web search when a document search succeeds with no matches", async () => {
    disable("search-memories");
    mockVectorDB.performSimilaritySearch.mockResolvedValue({
      contextTexts: [],
      sources: [],
      message: false,
    });

    const result = await load("context-search").fn.handler({ query: "PTO" });

    expect(result).toContain("search the web");
  });

  it("reports a document search failure instead of suggesting a web search", async () => {
    disable("search-memories");
    mockVectorDB.performSimilaritySearch.mockResolvedValue({
      contextTexts: [],
      sources: [],
      message: "Failed to rerank search results.",
    });

    const result = await load("context-search").fn.handler({ query: "PTO" });

    expect(result).toContain("Failed to rerank search results.");
    expect(result).not.toContain("search the web");
  });

  it("still returns documents when memories cannot be ranked", async () => {
    mockRerank.mockRejectedValue(new Error("no model"));

    const result = await load("context-search").fn.handler({ query: "PTO" });

    expect(result).toContain("PTO is 20 days");
  });

  it("does not read memories in multi-user mode when there is no user", async () => {
    await load("context-search", { user_id: null }).fn.handler({ query: "a" });

    expect(Memory.globalForUser).not.toHaveBeenCalled();
  });
});

describe("save-memory", () => {
  it("saves to the user's memories in this workspace", async () => {
    const result = await load("save-memory").fn.handler({
      content: " User likes tea ",
    });

    expect(Memory.create).toHaveBeenCalledWith({
      userId: 3,
      workspaceId: 7,
      scope: "workspace",
      content: "User likes tea",
    });
    expect(result).toContain("Saved");
  });

  it("says nothing was saved when the workspace is out of space", async () => {
    Memory.create.mockResolvedValue({
      memory: null,
      message: "Maximum workspace memory limit (20) reached.",
    });

    const result = await load("save-memory").fn.handler({ content: "a fact" });

    expect(result).toContain("Nothing was saved");
    expect(result).toContain("limit (20) reached");
  });

  it.each([
    ["it is turned off", () => disable("save-memory"), {}],
    ["there is no user in multi-user mode", () => {}, { user_id: null }],
    ["there is no workspace", () => {}, { workspace: null }],
  ])("does not save when %s", async (_, arrange, invocation) => {
    arrange();

    const result = await load("save-memory", invocation).fn.handler({
      content: "a fact",
    });

    expect(result).toContain("Nothing was saved");
    expect(Memory.create).not.toHaveBeenCalled();
  });
});

describe("enabledTools", () => {
  const SEARCH = "context-search#context-search";
  const SAVE = "context-search#save-memory";

  it.each([
    [[], [SEARCH, SAVE]],
    [["search-documents"], [SEARCH, SAVE]],
    [["save-memory"], [SEARCH]],
    [["search-documents", "search-memories"], [SAVE]],
    [["search-documents", "search-memories", "save-memory"], []],
  ])("loads the right tools when %j is off", async (disabled, expected) => {
    disable(...disabled);

    expect(await contextSearch.enabledTools()).toEqual(expected);
  });
});
