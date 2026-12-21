/* eslint-env jest */
const express = require("express");
const bodyParser = require("body-parser");

jest.mock("../../../utils/middleware/validApiKey", () => ({
  validApiKey: (request, response, next) => {
    response.locals.workspace = {
      id: 1,
      slug: request.params.slug,
      similarityThreshold: 0.25,
      topN: 4,
      vectorSearchMode: request.header("x-test-search-mode") ?? "default",
    };
    next();
  },
}));

jest.mock("../../../utils/helpers", () => ({
  getVectorDbClass: jest.fn(),
  getEmbeddingEngineSelection: jest.fn(),
  resolveProviderConnector: jest.fn(),
}));

jest.mock("../../../utils/http", () => ({
  reqBody: (request) => request.body,
  multiUserMode: (response) => response?.locals?.multiUserMode,
  toBoundedInt: (value, fallback, { min = -Infinity, max = Infinity } = {}) => {
    const parsed = Number.parseInt(value, 10);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(max, Math.max(min, parsed));
  },
}));

jest.mock("../../../models/documents", () => ({ Document: {} }));
jest.mock("../../../models/telemetry", () => ({ Telemetry: {} }));
jest.mock("../../../models/vectors", () => ({ DocumentVectors: {} }));
jest.mock("../../../models/workspace", () => ({ Workspace: {} }));
jest.mock("../../../models/apiKeys", () => ({ ApiKey: {} }));
jest.mock("../../../models/workspaceChats", () => ({ WorkspaceChats: {} }));
jest.mock("../../../models/eventLogs", () => ({ EventLogs: {} }));
jest.mock("../../../utils/chats/stream", () => ({ VALID_CHAT_MODE: [] }));
jest.mock("../../../utils/helpers/chat/responses", () => ({
  convertToChatHistory: jest.fn(),
  writeResponseChunk: jest.fn(),
}));
jest.mock("../../../utils/chats/apiChatHandler", () => ({
  ApiChatHandler: {},
}));
jest.mock("../../../endpoints/utils", () => ({ getModelTag: jest.fn() }));
jest.mock("../../../utils/middleware/workspaceDeletionProtection", () => ({
  workspaceDeletionProtection: (_request, _response, next) => next(),
}));

const {
  getVectorDbClass,
  getEmbeddingEngineSelection,
  resolveProviderConnector,
} = require("../../../utils/helpers");
const { apiWorkspaceEndpoints } = require("../../../endpoints/api/workspace");

const SOURCE = {
  id: "chunk-1",
  text: "The lighthouse uses a violet signal during fog.",
  url: null,
  title: "doc.txt",
  docAuthor: "no author specified",
  description: "no description found",
  docSource: "file",
  chunkSource: "doc.txt",
  published: "1/1/2026, 12:00:00 AM",
  wordCount: 8,
  token_count_estimate: 9,
  _distance: 0.1,
  score: 0.9,
};

describe("Developer API /v1/workspace/:slug/vector-search", () => {
  let apiServer;
  let baseUrl;
  let vectorDb;
  let embedder;

  const call = async (slug, body, headers = {}) => {
    const res = await fetch(`${baseUrl}/api/v1/workspace/${slug}/vector-search`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {}
    return { status: res.status, json };
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
    embedder = { embedTextInput: jest.fn(async () => [0.1, 0.2]) };
    vectorDb = {
      hasNamespace: jest.fn().mockResolvedValue(true),
      namespaceCount: jest.fn().mockResolvedValue(3),
      performSimilaritySearch: jest
        .fn()
        .mockResolvedValue({ sources: [SOURCE] }),
    };
    getVectorDbClass.mockReturnValue(vectorDb);
    getEmbeddingEngineSelection.mockReturnValue(embedder);
    resolveProviderConnector.mockRejectedValue(
      new Error("No OpenAI API key was set.")
    );

    const app = express();
    app.use(bodyParser.json());
    const router = express.Router();
    apiWorkspaceEndpoints(router);
    app.use("/api", router);
    apiServer = await new Promise((resolve) => {
      const server = app.listen(0, () => resolve(server));
    });
    baseUrl = `http://127.0.0.1:${apiServer.address().port}`;
  });

  afterEach(async () => {
    await new Promise((resolve) => apiServer.close(resolve));
    jest.restoreAllMocks();
  });

  it("searches with the embedding engine when the chat provider has no credentials", async () => {
    const res = await call("test-workspace", {
      query: "What signal does the lighthouse use during fog?",
      topN: 1,
    });

    expect(res.status).toBe(200);
    expect(res.json.results).toEqual([
      {
        id: SOURCE.id,
        text: SOURCE.text,
        metadata: {
          url: SOURCE.url,
          title: SOURCE.title,
          author: SOURCE.docAuthor,
          description: SOURCE.description,
          docSource: SOURCE.docSource,
          chunkSource: SOURCE.chunkSource,
          published: SOURCE.published,
          wordCount: SOURCE.wordCount,
          tokenCount: SOURCE.token_count_estimate,
        },
        distance: SOURCE._distance,
        score: SOURCE.score,
      },
    ]);
    expect(resolveProviderConnector).not.toHaveBeenCalled();
    expect(getEmbeddingEngineSelection).toHaveBeenCalledTimes(1);
    expect(vectorDb.performSimilaritySearch).toHaveBeenCalledWith({
      namespace: "test-workspace",
      input: "What signal does the lighthouse use during fog?",
      LLMConnector: embedder,
      similarityThreshold: 0.25,
      topN: 1,
      rerank: false,
    });
  });

  it("keeps rerank mode enabled for workspaces configured to rerank", async () => {
    const res = await call(
      "rerank-workspace",
      { query: "lighthouse", topN: 2, scoreThreshold: 0.5 },
      { "x-test-search-mode": "rerank" }
    );

    expect(res.status).toBe(200);
    expect(vectorDb.performSimilaritySearch).toHaveBeenCalledWith(
      expect.objectContaining({
        namespace: "rerank-workspace",
        LLMConnector: embedder,
        similarityThreshold: 0.5,
        topN: 2,
        rerank: true,
      })
    );
  });

  it("returns early without resolving an embedder when the workspace has no vectors", async () => {
    vectorDb.hasNamespace.mockResolvedValue(false);

    const res = await call("empty-workspace", { query: "lighthouse" });

    expect(res.status).toBe(200);
    expect(res.json).toEqual({
      results: [],
      message: "No embeddings found for this workspace.",
    });
    expect(getEmbeddingEngineSelection).not.toHaveBeenCalled();
    expect(vectorDb.performSimilaritySearch).not.toHaveBeenCalled();
  });
});
