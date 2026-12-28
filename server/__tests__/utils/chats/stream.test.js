/* eslint-env jest, node */

process.env.STORAGE_DIR = process.env.STORAGE_DIR || require("os").tmpdir();

jest.mock("../../../models/workspaceChats", () => ({
  WorkspaceChats: {
    new: jest.fn(),
    upsert: jest.fn(),
  },
}));
jest.mock("../../../models/workspaceParsedFiles", () => ({
  WorkspaceParsedFiles: {
    getContextFiles: jest.fn(),
  },
}));
jest.mock("../../../utils/DocumentManager", () => ({
  DocumentManager: jest.fn(),
}));
jest.mock("../../../utils/helpers", () => ({
  getVectorDbClass: jest.fn(),
  resolveProviderConnector: jest.fn(),
}));
jest.mock("../../../utils/helpers/chat/responses", () => ({
  writeResponseChunk: jest.fn(),
}));
jest.mock("../../../utils/helpers/abortSignals", () => ({
  abortConnectorOnClientDisconnect: jest.fn(),
}));
jest.mock("../../../utils/chats/agents", () => ({
  grepAgents: jest.fn(),
}));
jest.mock("../../../utils/chats/index", () => ({
  grepCommand: jest.fn(async (message) => message),
  VALID_COMMANDS: {},
  chatPrompt: jest.fn(),
  fitChatMessages: jest.fn(),
  recentChatHistory: jest.fn(),
  sourceIdentifier: jest.fn((doc) => doc?.id || doc?.title || "id"),
}));

const { streamChatWithWorkspace } = require("../../../utils/chats/stream");
const { WorkspaceChats } = require("../../../models/workspaceChats");
const { WorkspaceParsedFiles } = require("../../../models/workspaceParsedFiles");
const { DocumentManager } = require("../../../utils/DocumentManager");
const {
  getVectorDbClass,
  resolveProviderConnector,
} = require("../../../utils/helpers");
const { writeResponseChunk } = require("../../../utils/helpers/chat/responses");
const { grepAgents } = require("../../../utils/chats/agents");
const {
  chatPrompt,
  fitChatMessages,
  recentChatHistory,
} = require("../../../utils/chats/index");

const workspace = {
  id: 1,
  slug: "ws-query",
  chatMode: "query",
};

function createConnector() {
  return {
    model: "test-model",
    promptWindowLimit: () => 8000,
    streamingEnabled: () => false,
    getChatCompletion: jest.fn(async () => ({
      textResponse: "Answer from attached context.",
      metrics: {},
    })),
    streamGetChatCompletion: jest.fn(async () => ({ metrics: {} })),
    handleStream: jest.fn(async () => "Answer from attached context."),
  };
}

function setupEmptyVectorDb() {
  const vectorDb = {
    hasNamespace: jest.fn().mockResolvedValue(false),
    namespaceCount: jest.fn().mockResolvedValue(0),
    performSimilaritySearch: jest.fn(),
  };
  getVectorDbClass.mockReturnValue(vectorDb);
  return vectorDb;
}

describe("streamChatWithWorkspace query mode with no embeddings", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "log").mockImplementation(() => {});
    grepAgents.mockResolvedValue(false);
    WorkspaceChats.new.mockResolvedValue({ chat: { id: 10 } });
    WorkspaceChats.upsert.mockResolvedValue({ chat: { id: 10 } });
    WorkspaceParsedFiles.getContextFiles.mockResolvedValue([]);
    DocumentManager.mockImplementation(() => ({
      pinnedDocs: async () => [],
    }));
    recentChatHistory.mockResolvedValue({
      rawHistory: [],
      chatHistory: [],
      summary: null,
    });
    chatPrompt.mockResolvedValue("system prompt");
    fitChatMessages.mockResolvedValue([{ role: "user", content: "q" }]);
  });

  afterEach(() => jest.restoreAllMocks());

  test("answers from attached parsed files without calling vector search", async () => {
    const connector = createConnector();
    const vectorDb = setupEmptyVectorDb();
    const response = { on: jest.fn() };
    const thread = { id: 5 };
    const user = { id: 2 };
    const parsedFile = {
      title: "notes.txt",
      pageContent: "Attached file content.",
    };
    WorkspaceParsedFiles.getContextFiles.mockResolvedValue([parsedFile]);
    resolveProviderConnector.mockResolvedValue({
      connector,
      routingMetadata: null,
      prefetchedContext: null,
    });

    await streamChatWithWorkspace(
      response,
      workspace,
      "What is in the note?",
      "query",
      user,
      thread
    );

    expect(vectorDb.performSimilaritySearch).not.toHaveBeenCalled();
    expect(WorkspaceParsedFiles.getContextFiles).toHaveBeenCalledWith(
      workspace,
      thread,
      user
    );
    expect(fitChatMessages).toHaveBeenCalledWith(
      expect.objectContaining({
        promptArgs: expect.objectContaining({
          contextTexts: [parsedFile.pageContent],
        }),
      })
    );
    expect(connector.getChatCompletion).toHaveBeenCalledTimes(1);
    expect(WorkspaceChats.upsert).toHaveBeenCalledWith(
      10,
      expect.objectContaining({
        include: true,
        response: expect.objectContaining({
          text: "Answer from attached context.",
          sources: [expect.objectContaining({ title: "notes.txt" })],
        }),
      })
    );
  });

  test("reuses router prefetchedContext parsedFiles without re-querying storage", async () => {
    const connector = createConnector();
    const vectorDb = setupEmptyVectorDb();
    const response = { on: jest.fn() };
    const parsedFile = {
      title: "prefetched.txt",
      pageContent: "Prefetched file content.",
    };
    resolveProviderConnector.mockResolvedValue({
      connector,
      routingMetadata: null,
      prefetchedContext: {
        rawHistory: [],
        chatHistory: [],
        summary: null,
        pinnedDocs: [],
        parsedFiles: [parsedFile],
        systemPrompt: "prefetched system prompt",
      },
    });

    await streamChatWithWorkspace(
      response,
      workspace,
      "Summarize prefetched file",
      "query"
    );

    expect(vectorDb.performSimilaritySearch).not.toHaveBeenCalled();
    expect(WorkspaceParsedFiles.getContextFiles).not.toHaveBeenCalled();
    expect(fitChatMessages).toHaveBeenCalledWith(
      expect.objectContaining({
        promptArgs: expect.objectContaining({
          systemPrompt: "prefetched system prompt",
          contextTexts: [parsedFile.pageContent],
        }),
      })
    );
    expect(connector.getChatCompletion).toHaveBeenCalledTimes(1);
  });

  test("answers from pinned documents without calling vector search", async () => {
    const connector = createConnector();
    const vectorDb = setupEmptyVectorDb();
    const response = { on: jest.fn() };
    const pinnedDoc = {
      id: "pin-1",
      title: "policy.md",
      pageContent: "Pinned policy text.",
    };
    DocumentManager.mockImplementation(() => ({
      pinnedDocs: async () => [pinnedDoc],
    }));
    resolveProviderConnector.mockResolvedValue({
      connector,
      routingMetadata: null,
      prefetchedContext: null,
    });

    await streamChatWithWorkspace(
      response,
      workspace,
      "What is the policy?",
      "query"
    );

    expect(vectorDb.performSimilaritySearch).not.toHaveBeenCalled();
    expect(fitChatMessages).toHaveBeenCalledWith(
      expect.objectContaining({
        promptArgs: expect.objectContaining({
          contextTexts: [pinnedDoc.pageContent],
        }),
      })
    );
    expect(connector.getChatCompletion).toHaveBeenCalledTimes(1);
    expect(WorkspaceChats.upsert).toHaveBeenCalledWith(
      10,
      expect.objectContaining({
        include: true,
        response: expect.objectContaining({
          sources: [expect.objectContaining({ id: "pin-1", title: "policy.md" })],
        }),
      })
    );
  });

  test("still refuses when there are no embeddings, pinned docs, or attached files", async () => {
    const connector = createConnector();
    const vectorDb = setupEmptyVectorDb();
    const response = { on: jest.fn() };
    const thread = { id: 8 };
    const user = { id: 3 };
    const customWorkspace = {
      ...workspace,
      queryRefusalResponse: "No documents available.",
    };
    resolveProviderConnector.mockResolvedValue({
      connector,
      routingMetadata: null,
      prefetchedContext: null,
    });

    await streamChatWithWorkspace(
      response,
      customWorkspace,
      "Tell me something",
      "query",
      user,
      thread
    );

    expect(vectorDb.performSimilaritySearch).not.toHaveBeenCalled();
    expect(recentChatHistory).not.toHaveBeenCalled();
    expect(connector.getChatCompletion).not.toHaveBeenCalled();
    expect(writeResponseChunk).toHaveBeenCalledWith(
      response,
      expect.objectContaining({
        type: "textResponse",
        textResponse: "No documents available.",
        sources: [],
        close: true,
      })
    );
    expect(WorkspaceChats.new).toHaveBeenCalledWith(
      expect.objectContaining({
        workspaceId: customWorkspace.id,
        include: false,
        threadId: thread.id,
        user,
        response: expect.objectContaining({
          text: "No documents available.",
          sources: [],
        }),
      })
    );
  });

  test("does not backfill stale scored history citations when workspace has no embeddings", async () => {
    const connector = createConnector();
    const vectorDb = setupEmptyVectorDb();
    const response = { on: jest.fn() };
    const parsedFile = {
      title: "attached.txt",
      pageContent: "Current attached file.",
    };
    WorkspaceParsedFiles.getContextFiles.mockResolvedValue([parsedFile]);
    recentChatHistory.mockResolvedValue({
      rawHistory: [
        {
          response: JSON.stringify({
            sources: [
              {
                text: "stale deleted chunk",
                score: 0.9,
                title: "deleted.txt",
              },
            ],
          }),
        },
      ],
      chatHistory: [],
      summary: null,
    });
    resolveProviderConnector.mockResolvedValue({
      connector,
      routingMetadata: null,
      prefetchedContext: null,
    });

    await streamChatWithWorkspace(
      response,
      workspace,
      "Check attached file",
      "query"
    );

    expect(vectorDb.performSimilaritySearch).not.toHaveBeenCalled();
    expect(fitChatMessages).toHaveBeenCalledWith(
      expect.objectContaining({
        promptArgs: expect.objectContaining({
          contextTexts: [parsedFile.pageContent],
        }),
      })
    );
  });
});
