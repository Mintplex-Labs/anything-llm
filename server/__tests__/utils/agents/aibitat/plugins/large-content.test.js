/* eslint-env jest */
jest.mock("../../../../../utils/helpers", () => ({
  getLLMProvider: jest.fn(),
  stripThinkingFromText: (text) => text,
}));
jest.mock("../../../../../utils/http", () => ({
  safeJsonParse: (text, fallback = null) => {
    try {
      return JSON.parse(text);
    } catch {
      return fallback;
    }
  },
}));
jest.mock("../../../../../utils/collectorApi", () => ({
  CollectorApi: jest.fn(),
}));
jest.mock("../../../../../models/documents", () => ({
  Document: { where: jest.fn(), content: jest.fn() },
}));
jest.mock("../../../../../utils/agents/aibitat/providers/ai-provider", () => ({
  contextLimit: jest.fn(() => 8_192),
}));
jest.mock("../../../../../utils/agents/aibitat/utils/summarize", () => ({
  ...jest.requireActual("../../../../../utils/agents/aibitat/utils/summarize"),
  summarizeContent: jest.fn(async () => "- the key points"),
}));

const { CollectorApi } = require("../../../../../utils/collectorApi");
const { Document } = require("../../../../../models/documents");
const {
  summarizeContent,
} = require("../../../../../utils/agents/aibitat/utils/summarize");
const {
  webScraping,
} = require("../../../../../utils/agents/aibitat/plugins/web-scraping.js");
const {
  docSummarizer,
} = require("../../../../../utils/agents/aibitat/plugins/summarize.js");
const { TokenManager } = require("../../../../../utils/helpers/tiktoken");

const CONTEXT_WINDOW = 8_192;
const words = (count) => Array(count).fill("the").join(" ");

function setupPlugin(plugin) {
  let fn;
  const aibitat = {
    provider: "ollama",
    model: "llama3.1:8b",
    introspect: jest.fn(),
    addCitation: jest.fn(),
    handlerProps: { log: jest.fn(), invocation: { workspace_id: 1 } },
    function: (config) => (fn = config),
  };
  plugin.plugin.call(plugin).setup(aibitat);
  fn.super = aibitat;
  fn.caller = "@agent";
  return fn;
}

describe("agent tools that return a whole page or document", () => {
  beforeEach(() => jest.clearAllMocks());

  // ~7,000 tokens: under the 8,192 token window, but with the system prompt,
  // tool definitions and the question it cannot be sent to the model.
  const largeContent = words(7_000);
  const smallContent = words(500);

  it("the test content is under the window but fills most of it", () => {
    const tokens = new TokenManager("llama3.1:8b").countFromString(
      largeContent
    );
    expect(tokens).toBeLessThan(CONTEXT_WINDOW);
    expect(tokens).toBeGreaterThan(CONTEXT_WINDOW * 0.8);
  });

  it("web-scraping summarizes a page too large to send with the prompt", async () => {
    CollectorApi.mockImplementation(() => ({
      getLinkContent: async () => ({ success: true, content: largeContent }),
    }));
    const fn = setupPlugin(webScraping);

    const result = await fn.scrape("https://example.com/long-article");

    expect(summarizeContent).toHaveBeenCalledTimes(1);
    expect(result).toBe("- the key points");
  });

  it("web-scraping returns a page that fits as it is", async () => {
    CollectorApi.mockImplementation(() => ({
      getLinkContent: async () => ({ success: true, content: smallContent }),
    }));
    const fn = setupPlugin(webScraping);

    const result = await fn.scrape("https://example.com/short-article");

    expect(summarizeContent).not.toHaveBeenCalled();
    expect(result).toBe(smallContent);
  });

  it("document-summarizer summarizes a document too large to send with the prompt", async () => {
    Document.where.mockResolvedValue([
      { docId: "doc-1", metadata: JSON.stringify({ title: "manual.txt" }) },
    ]);
    Document.content.mockResolvedValue({
      title: "manual.txt",
      content: largeContent,
    });
    const fn = setupPlugin(docSummarizer);

    const result = await fn.summarizeDoc("manual.txt");

    expect(summarizeContent).toHaveBeenCalledTimes(1);
    expect(result).toBe("- the key points");
  });

  it("document-summarizer returns a document that fits as it is", async () => {
    Document.where.mockResolvedValue([
      { docId: "doc-1", metadata: JSON.stringify({ title: "notes.txt" }) },
    ]);
    Document.content.mockResolvedValue({
      title: "notes.txt",
      content: smallContent,
    });
    const fn = setupPlugin(docSummarizer);

    const result = await fn.summarizeDoc("notes.txt");

    expect(summarizeContent).not.toHaveBeenCalled();
    expect(result).toBe(smallContent);
  });
});
