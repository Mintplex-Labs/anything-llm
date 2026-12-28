/* eslint-env jest, node */

/**
 * Persistence rules for API `@agent` chats (fixes #5060).
 *
 * Every read path scopes history by the exact triple
 * (user_id, thread_id, api_session_id) plus `include: true`:
 *   - recentChatHistory (LLM context for subsequent chats)
 *   - EphemeralAgentHandler.#chatHistory (agent memory)
 *   - GET /v1/workspace/:slug/thread/:threadSlug/chats
 *   - frontend thread/workspace history queries
 * So the agent save MUST persist the same triple it was invoked with,
 * exactly like the non-agent saves in the same file, or the turn is
 * invisible everywhere.
 *
 * The only parameter combinations the v1 endpoints can produce:
 *   POST /v1/workspace/:slug/chat & /stream-chat
 *     -> user: null, thread: null, sessionId: null | string
 *   POST /v1/workspace/:slug/thread/:threadSlug/chat & /stream-chat
 *     -> user: null | users, thread: workspace_threads, sessionId: never
 * Notably `user`/`thread` and `sessionId` are mutually exclusive — a
 * user-attributed row can never carry an api_session_id, which is what
 * keeps forWorkspaceByApiSessionId's `user_id: null` filter safe.
 */

jest.mock("../../../models/workspaceChats", () => ({
  WorkspaceChats: {
    new: jest.fn(),
    markThreadHistoryInvalidV2: jest.fn(),
  },
}));
jest.mock("../../../models/telemetry", () => ({
  Telemetry: {
    sendTelemetry: jest.fn(),
  },
}));
jest.mock("../../../utils/chats/index", () => ({
  chatPrompt: jest.fn(),
  sourceIdentifier: jest.fn(),
  recentChatHistory: jest.fn(),
  fitChatMessages: jest.fn(),
  grepAllSlashCommands: jest.fn(async (message) => message),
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
jest.mock("../../../models/workspaceParsedFiles", () => ({
  WorkspaceParsedFiles: {
    getContextFiles: jest.fn(),
  },
}));
jest.mock("../../../utils/DocumentManager", () => ({
  DocumentManager: jest.fn(),
}));
jest.mock("../../../utils/collectorApi", () => ({
  CollectorApi: jest.fn(),
}));
jest.mock("../../../utils/files", () => ({
  hotdirPath: "/tmp/anything-llm-test-hotdir",
  normalizePath: jest.fn((filePath) => filePath),
  isWithin: jest.fn(() => true),
  sanitizeFileName: jest.fn((filename) => filename),
}));
jest.mock("../../../utils/agents/ephemeral", () => {
  const waitForClose = jest.fn();
  const streamAgentEvents = jest.fn();
  const EphemeralAgentHandler = jest.fn().mockImplementation(function (args) {
    this.args = args;
    this.init = jest.fn().mockResolvedValue();
    this.createAIbitat = jest.fn().mockResolvedValue();
    this.startAgentCluster = jest.fn();
    this.getPendingOutputs = jest.fn().mockReturnValue([]);
  });
  EphemeralAgentHandler.isAgentInvocation = jest.fn();

  const EphemeralEventListener = jest.fn().mockImplementation(function () {
    this.waitForClose = waitForClose;
    this.streamAgentEvents = streamAgentEvents;
  });

  return {
    EphemeralAgentHandler,
    EphemeralEventListener,
    __mocks: {
      waitForClose,
      streamAgentEvents,
    },
  };
});

const { ApiChatHandler } = require("../../../utils/chats/apiChatHandler");
const {
  chatPrompt,
  recentChatHistory,
  fitChatMessages,
} = require("../../../utils/chats/index");
const { DocumentManager } = require("../../../utils/DocumentManager");
const { capabilityCache } = require("../../../utils/helpers/reasoningEffort");
const { WorkspaceChats } = require("../../../models/workspaceChats");
const { WorkspaceParsedFiles } = require("../../../models/workspaceParsedFiles");
const {
  getVectorDbClass,
  resolveProviderConnector,
} = require("../../../utils/helpers");
const { writeResponseChunk } = require("../../../utils/helpers/chat/responses");
const {
  EphemeralAgentHandler,
  __mocks: ephemeralMocks,
} = require("../../../utils/agents/ephemeral");

const workspace = { id: 1, slug: "workspace", chatMode: "chat" };
const attachments = [
  {
    name: "image.png",
    mime: "image/png",
    contentString: "data:image/png;base64,abc123",
  },
];
const agentResult = {
  thoughts: ["Look up the requested data"],
  textResponse: "Agent result",
  outputs: [],
  metrics: {},
  citations: [],
};

/**
 * Every (user, thread, sessionId) combination a v1 endpoint can actually
 * send into chatSync/streamChat. If an endpoint ever adds a new combination
 * it belongs in this table.
 */
const REAL_WORLD_CASES = [
  {
    name: "workspace chat, no sessionId (POST /v1/workspace/:slug/[stream-]chat)",
    user: null,
    thread: null,
    sessionId: null,
  },
  {
    name: "workspace chat with sessionId (POST /v1/workspace/:slug/[stream-]chat + sessionId)",
    user: null,
    thread: null,
    sessionId: "external-session",
  },
  {
    name: "thread chat, single-user (POST /v1/workspace/:slug/thread/:threadSlug/[stream-]chat)",
    user: null,
    thread: { id: 3 },
    sessionId: null,
  },
  {
    name: "thread chat, attributed user (POST /v1/workspace/:slug/thread/:threadSlug/[stream-]chat + userId)",
    user: { id: 2 },
    thread: { id: 3 },
    sessionId: null,
  },
];

/** The invocation args every case must hand to the ephemeral agent. */
function expectedAgentArgs({ user, thread, sessionId }) {
  return expect.objectContaining({
    workspace,
    prompt: "@agent summarize this",
    userId: user?.id || null,
    threadId: thread?.id || null,
    sessionId,
    attachments,
  });
}

/**
 * The persistence contract: identical scoping triple to the non-agent
 * saves, `include: true`, and the full agent response payload.
 */
function expectedSavePayload({ user, thread, sessionId }) {
  return expect.objectContaining({
    workspaceId: workspace.id,
    prompt: "@agent summarize this",
    include: true,
    threadId: thread?.id || null,
    apiSessionId: sessionId,
    user,
    response: expect.objectContaining({
      text: agentResult.textResponse,
      sources: agentResult.citations,
      attachments,
      type: "chat",
      thoughts: agentResult.thoughts,
    }),
  });
}

describe("ApiChatHandler @agent persistence", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    EphemeralAgentHandler.isAgentInvocation.mockResolvedValue(true);
    WorkspaceChats.new.mockResolvedValue({ chat: { id: 123 } });
    WorkspaceParsedFiles.getContextFiles.mockResolvedValue([]);
    DocumentManager.mockImplementation(() => ({
      pinnedDocs: async () => [],
    }));
    ephemeralMocks.waitForClose.mockResolvedValue(agentResult);
    ephemeralMocks.streamAgentEvents.mockResolvedValue(agentResult);
  });

  describe.each(REAL_WORLD_CASES)("$name", ({ user, thread, sessionId }) => {
    test("chatSync persists the agent turn with the invocation's scoping triple", async () => {
      const result = await ApiChatHandler.chatSync({
        workspace,
        message: "@agent summarize this",
        mode: "chat",
        user,
        thread,
        sessionId,
        attachments,
      });

      expect(EphemeralAgentHandler).toHaveBeenCalledWith(
        expectedAgentArgs({ user, thread, sessionId })
      );
      expect(WorkspaceChats.new).toHaveBeenCalledTimes(1);
      expect(WorkspaceChats.new).toHaveBeenCalledWith(
        expectedSavePayload({ user, thread, sessionId })
      );
      expect(result).toEqual(
        expect.objectContaining({
          type: "textResponse",
          textResponse: agentResult.textResponse,
          thoughts: agentResult.thoughts,
          close: true,
          error: null,
        })
      );
    });

    test("streamChat persists the agent turn with the invocation's scoping triple", async () => {
      const response = {}; // express response — writeResponseChunk is mocked
      await ApiChatHandler.streamChat({
        response,
        workspace,
        message: "@agent summarize this",
        mode: "chat",
        user,
        thread,
        sessionId,
        attachments,
      });

      expect(EphemeralAgentHandler).toHaveBeenCalledWith(
        expectedAgentArgs({ user, thread, sessionId })
      );
      expect(WorkspaceChats.new).toHaveBeenCalledTimes(1);
      expect(WorkspaceChats.new).toHaveBeenCalledWith(
        expectedSavePayload({ user, thread, sessionId })
      );
      expect(writeResponseChunk).toHaveBeenCalledWith(
        response,
        expect.objectContaining({
          type: "finalizeResponseStream",
          textResponse: agentResult.textResponse,
          thoughts: agentResult.thoughts,
          close: true,
          error: false,
        })
      );
    });
  });

  describe("query-mode refusal, no embeddings", () => {
    // Same contract as the agent saves above: a refusal row is still a turn,
    // and must carry the scoping triple it was invoked with or it is orphaned.
    test.each(REAL_WORLD_CASES)(
      "chatSync keeps the scoping triple on the refusal row ($name)",
      async ({ user, thread, sessionId }) => {
        EphemeralAgentHandler.isAgentInvocation.mockResolvedValue(false);
        resolveProviderConnector.mockResolvedValue({
          connector: { promptWindowLimit: () => 8000 },
          routingMetadata: null,
        });
        getVectorDbClass.mockReturnValue({
          hasNamespace: jest.fn().mockResolvedValue(false),
          namespaceCount: jest.fn().mockResolvedValue(0),
        });

        await ApiChatHandler.chatSync({
          workspace,
          message: "anything",
          mode: "query",
          user,
          thread,
          sessionId,
        });

        expect(WorkspaceChats.new).toHaveBeenCalledWith(
          expect.objectContaining({
            workspaceId: workspace.id,
            include: false,
            threadId: thread?.id || null,
            apiSessionId: sessionId,
            user,
          })
        );
      }
    );
  });

  describe("cross-cutting rules", () => {
    test("agent chats are never saved with include: false", async () => {
      for (const c of REAL_WORLD_CASES) {
        await ApiChatHandler.chatSync({
          workspace,
          message: "@agent summarize this",
          mode: "chat",
          user: c.user,
          thread: c.thread,
          sessionId: c.sessionId,
          attachments,
        });
      }
      expect(WorkspaceChats.new).toHaveBeenCalledTimes(REAL_WORLD_CASES.length);
      for (const call of WorkspaceChats.new.mock.calls) {
        expect(call[0].include).toBe(true);
      }
    });

    test("a user-attributed save never carries an apiSessionId (multi-user vs session scoping)", async () => {
      for (const c of REAL_WORLD_CASES) {
        await ApiChatHandler.chatSync({
          workspace,
          message: "@agent summarize this",
          mode: "chat",
          user: c.user,
          thread: c.thread,
          sessionId: c.sessionId,
          attachments,
        });
      }
      for (const call of WorkspaceChats.new.mock.calls) {
        const { user, apiSessionId } = call[0];
        expect(Boolean(user && apiSessionId)).toBe(false);
      }
    });

    test("agent outputs from pending outputs are merged into the saved response", async () => {
      const pendingOutput = { type: "file", payload: { name: "report.csv" } };
      ephemeralMocks.waitForClose.mockResolvedValue({
        ...agentResult,
        outputs: [{ type: "text", payload: "inline" }],
      });
      EphemeralAgentHandler.mockImplementationOnce(function (args) {
        this.args = args;
        this.init = jest.fn().mockResolvedValue();
        this.createAIbitat = jest.fn().mockResolvedValue();
        this.startAgentCluster = jest.fn();
        this.getPendingOutputs = jest.fn().mockReturnValue([pendingOutput]);
      });

      await ApiChatHandler.chatSync({
        workspace,
        message: "@agent summarize this",
        mode: "chat",
        user: null,
        thread: null,
        sessionId: null,
        attachments,
      });

      expect(WorkspaceChats.new).toHaveBeenCalledWith(
        expect.objectContaining({
          response: expect.objectContaining({
            outputs: [{ type: "text", payload: "inline" }, pendingOutput],
          }),
        })
      );
    });
  });

  describe("document attachments", () => {
    const fs = require("fs");
    const { CollectorApi } = require("../../../utils/collectorApi");
    const documentAttachment = {
      name: "report.pdf",
      mime: "application/anythingllm-document",
      contentString: Buffer.from("pdf-bytes").toString("base64"),
    };
    const parsedDocument = {
      id: "doc-1",
      title: "report.pdf",
      pageContent: "Quarterly revenue was up 12%.",
    };

    beforeEach(() => {
      const realExistsSync = fs.existsSync.bind(fs);
      jest
        .spyOn(fs, "existsSync")
        .mockImplementation((filePath) =>
          filePath === "/tmp/anything-llm-test-hotdir"
            ? true
            : realExistsSync(filePath)
        );
      jest.spyOn(fs, "writeFileSync").mockImplementation(() => {});
      CollectorApi.mockImplementation(function () {
        this.online = jest.fn().mockResolvedValue(true);
        this.parseDocument = jest
          .fn()
          .mockResolvedValue({ success: true, documents: [parsedDocument] });
      });
    });

    afterEach(() => jest.restoreAllMocks());

    test.each(["chatSync", "streamChat"])(
      "%s hands the agent parsed document text and saves only the images",
      async (handler) => {
        await ApiChatHandler[handler]({
          response: {},
          workspace,
          message: "@agent summarize this",
          mode: "chat",
          attachments: [...attachments, documentAttachment],
        });

        expect(EphemeralAgentHandler).toHaveBeenCalledWith(
          expect.objectContaining({
            attachments,
            parsedDocuments: [parsedDocument],
          })
        );
        expect(WorkspaceChats.new).toHaveBeenCalledWith(
          expect.objectContaining({
            response: expect.objectContaining({ attachments }),
          })
        );
      }
    );

    test("the query-mode refusal saves only the images", async () => {
      EphemeralAgentHandler.isAgentInvocation.mockResolvedValue(false);
      CollectorApi.mockImplementation(function () {
        this.online = jest.fn().mockResolvedValue(true);
        this.parseDocument = jest.fn().mockResolvedValue({
          success: false,
          reason: "parse failed",
          documents: [],
        });
      });
      resolveProviderConnector.mockResolvedValue({
        connector: { promptWindowLimit: () => 8000 },
        routingMetadata: null,
      });
      getVectorDbClass.mockReturnValue({
        hasNamespace: jest.fn().mockResolvedValue(false),
        namespaceCount: jest.fn().mockResolvedValue(0),
      });

      await ApiChatHandler.chatSync({
        workspace,
        message: "anything",
        mode: "query",
        attachments: [...attachments, documentAttachment],
      });

      expect(WorkspaceChats.new).toHaveBeenCalledWith(
        expect.objectContaining({
          include: false,
          response: expect.objectContaining({ attachments }),
        })
      );
    });
  });

  describe("query mode with non-vector context and no embeddings", () => {
    const fs = require("fs");
    const { CollectorApi } = require("../../../utils/collectorApi");
    const documentAttachment = {
      name: "report.pdf",
      mime: "application/anythingllm-document",
      contentString: Buffer.from("pdf-bytes").toString("base64"),
    };
    const parsedDocument = {
      id: "doc-1",
      title: "report.pdf",
      pageContent: "Quarterly revenue was up 12%.",
    };

    function createConnector({ streaming = false } = {}) {
      return {
        model: "test-model",
        promptWindowLimit: () => 8000,
        streamingEnabled: () => streaming,
        getChatCompletion: jest.fn(async () => ({
          textResponse: "Answer from context.",
          metrics: {},
        })),
        streamGetChatCompletion: jest.fn(async () => ({ metrics: {} })),
        handleStream: jest.fn(async () => "Answer from context."),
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

    beforeEach(() => {
      jest.clearAllMocks();
      jest.spyOn(console, "log").mockImplementation(() => {});
      const realExistsSync = fs.existsSync.bind(fs);
      jest
        .spyOn(fs, "existsSync")
        .mockImplementation((filePath) =>
          filePath === "/tmp/anything-llm-test-hotdir"
            ? true
            : realExistsSync(filePath)
        );
      jest.spyOn(fs, "writeFileSync").mockImplementation(() => {});
      EphemeralAgentHandler.isAgentInvocation.mockResolvedValue(false);
      WorkspaceChats.new.mockResolvedValue({ chat: { id: 123 } });
      WorkspaceParsedFiles.getContextFiles.mockResolvedValue([]);
      DocumentManager.mockImplementation(() => ({
        pinnedDocs: async () => [],
      }));
      recentChatHistory.mockResolvedValue({ rawHistory: [], chatHistory: [] });
      chatPrompt.mockResolvedValue("system prompt");
      fitChatMessages.mockResolvedValue([{ role: "user", content: "q" }]);
      CollectorApi.mockImplementation(function () {
        this.online = jest.fn().mockResolvedValue(true);
        this.parseDocument = jest
          .fn()
          .mockResolvedValue({ success: true, documents: [parsedDocument] });
      });
    });

    afterEach(() => jest.restoreAllMocks());

    test.each(["chatSync", "streamChat"])(
      "%s answers from parsed document attachment without calling vector search",
      async (handler) => {
        const connector = createConnector({ streaming: false });
        const vectorDb = setupEmptyVectorDb();
        resolveProviderConnector.mockResolvedValue({
          connector,
          routingMetadata: null,
        });

        const result = await ApiChatHandler[handler]({
          response: { on: jest.fn() },
          workspace,
          message: "What happened to revenue?",
          mode: "query",
          attachments: [...attachments, documentAttachment],
        });

        expect(vectorDb.performSimilaritySearch).not.toHaveBeenCalled();
        expect(WorkspaceParsedFiles.getContextFiles).not.toHaveBeenCalled();
        expect(fitChatMessages).toHaveBeenCalledWith(
          expect.objectContaining({
            promptArgs: expect.objectContaining({
              contextTexts: [parsedDocument.pageContent],
            }),
          })
        );
        expect(connector.getChatCompletion).toHaveBeenCalledTimes(1);
        expect(WorkspaceChats.new).toHaveBeenCalledWith(
          expect.objectContaining({
            response: expect.objectContaining({
              text: "Answer from context.",
              attachments,
              sources: [
                expect.objectContaining({
                  id: parsedDocument.id,
                  title: parsedDocument.title,
                }),
              ],
            }),
          })
        );
        if (handler === "chatSync") {
          expect(result.textResponse).toBe("Answer from context.");
          expect(result.sources).toEqual([
            expect.objectContaining({
              id: parsedDocument.id,
              title: parsedDocument.title,
            }),
          ]);
        }
      }
    );

    test("streamChat answers from browser extension contextDocuments", async () => {
      const connector = createConnector({ streaming: true });
      const vectorDb = setupEmptyVectorDb();
      resolveProviderConnector.mockResolvedValue({
        connector,
        routingMetadata: null,
      });
      const contextDoc = {
        title: "Docs Page",
        url: "https://example.com/docs",
        pageContent: "Title: Docs Page\nURL: https://example.com/docs\n\nHelpful text.",
      };

      await ApiChatHandler.streamChat({
        response: { on: jest.fn() },
        workspace,
        message: "Summarize this page",
        mode: "query",
        contextDocuments: [contextDoc],
      });

      expect(vectorDb.performSimilaritySearch).not.toHaveBeenCalled();
      expect(fitChatMessages).toHaveBeenCalledWith(
        expect.objectContaining({
          promptArgs: expect.objectContaining({
            contextTexts: [contextDoc.pageContent],
          }),
        })
      );
      expect(connector.streamGetChatCompletion).toHaveBeenCalledTimes(1);
      expect(connector.handleStream).toHaveBeenCalledTimes(1);
    });

    test.each(["chatSync", "streamChat"])(
      "%s answers from thread-attached parsed files",
      async (handler) => {
        const connector = createConnector({ streaming: false });
        const vectorDb = setupEmptyVectorDb();
        const thread = { id: 7 };
        const user = { id: 2 };
        const threadFile = {
          title: "notes.txt",
          pageContent: "Important thread note.",
        };
        WorkspaceParsedFiles.getContextFiles.mockResolvedValue([threadFile]);
        resolveProviderConnector.mockResolvedValue({
          connector,
          routingMetadata: null,
        });

        await ApiChatHandler[handler]({
          response: { on: jest.fn() },
          workspace,
          message: "What is in the note?",
          mode: "query",
          user,
          thread,
        });

        expect(WorkspaceParsedFiles.getContextFiles).toHaveBeenCalledWith(
          workspace,
          thread,
          user
        );
        expect(vectorDb.performSimilaritySearch).not.toHaveBeenCalled();
        expect(fitChatMessages).toHaveBeenCalledWith(
          expect.objectContaining({
            promptArgs: expect.objectContaining({
              contextTexts: [threadFile.pageContent],
            }),
          })
        );
        expect(connector.getChatCompletion).toHaveBeenCalledTimes(1);
      }
    );

    test.each(["chatSync", "streamChat"])(
      "%s answers from pinned documents",
      async (handler) => {
        const connector = createConnector({ streaming: false });
        const vectorDb = setupEmptyVectorDb();
        const pinnedDoc = {
          title: "pinned.md",
          pageContent: "Pinned policy content.",
        };
        DocumentManager.mockImplementation(() => ({
          pinnedDocs: async () => [pinnedDoc],
        }));
        resolveProviderConnector.mockResolvedValue({
          connector,
          routingMetadata: null,
        });

        await ApiChatHandler[handler]({
          response: { on: jest.fn() },
          workspace,
          message: "What is the policy?",
          mode: "query",
        });

        expect(vectorDb.performSimilaritySearch).not.toHaveBeenCalled();
        expect(fitChatMessages).toHaveBeenCalledWith(
          expect.objectContaining({
            promptArgs: expect.objectContaining({
              contextTexts: [pinnedDoc.pageContent],
            }),
          })
        );
        expect(connector.getChatCompletion).toHaveBeenCalledTimes(1);
      }
    );

    test.each(["chatSync", "streamChat"])(
      "%s still refuses when workspace has no embeddings and no attached or pinned docs",
      async (handler) => {
        const connector = createConnector({ streaming: false });
        const vectorDb = setupEmptyVectorDb();
        const customWorkspace = {
          ...workspace,
          queryRefusalResponse: "Custom refusal message.",
        };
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
        });
        resolveProviderConnector.mockResolvedValue({
          connector,
          routingMetadata: null,
        });

        const result = await ApiChatHandler[handler]({
          response: { on: jest.fn() },
          workspace: customWorkspace,
          message: "anything",
          mode: "query",
          user: { id: 2 },
          thread: { id: 3 },
        });

        expect(vectorDb.performSimilaritySearch).not.toHaveBeenCalled();
        expect(recentChatHistory).not.toHaveBeenCalled();
        expect(connector.getChatCompletion).not.toHaveBeenCalled();
        expect(WorkspaceChats.new).toHaveBeenCalledWith(
          expect.objectContaining({
            workspaceId: customWorkspace.id,
            include: false,
            threadId: 3,
            apiSessionId: null,
            user: { id: 2 },
            response: expect.objectContaining({
              text: "Custom refusal message.",
              sources: [],
            }),
          })
        );
        if (handler === "chatSync") {
          expect(result.textResponse).toBe("Custom refusal message.");
        } else {
          expect(writeResponseChunk).toHaveBeenCalledWith(
            expect.anything(),
            expect.objectContaining({
              type: "textResponse",
              textResponse: "Custom refusal message.",
              sources: [],
              close: true,
            })
          );
        }
      }
    );

    test.each(["chatSync", "streamChat"])(
      "%s does not backfill stale scored history citations when workspace has no embeddings",
      async (handler) => {
        const connector = createConnector({ streaming: false });
        const vectorDb = setupEmptyVectorDb();
        const thread = { id: 9 };
        const threadFile = {
          title: "attached.txt",
          pageContent: "Current attached file.",
        };
        WorkspaceParsedFiles.getContextFiles.mockResolvedValue([threadFile]);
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
        });
        resolveProviderConnector.mockResolvedValue({
          connector,
          routingMetadata: null,
        });

        await ApiChatHandler[handler]({
          response: { on: jest.fn() },
          workspace,
          message: "Check attached file",
          mode: "query",
          thread,
        });

        expect(vectorDb.performSimilaritySearch).not.toHaveBeenCalled();
        expect(fitChatMessages).toHaveBeenCalledWith(
          expect.objectContaining({
            promptArgs: expect.objectContaining({
              contextTexts: [threadFile.pageContent],
            }),
          })
        );
      }
    );
  });
});

describe("ApiChatHandler reasoning effort", () => {
  /** An LLM connector whose model supports only the given levels. */
  function connectorSupporting(reasoningOptions, { streaming = false } = {}) {
    return {
      model: "test-model",
      promptWindowLimit: () => 8000,
      getModelCapabilities: jest.fn(async () => ({
        reasoning: reasoningOptions.length > 0,
        reasoningOptions,
      })),
      streamingEnabled: () => streaming,
      getChatCompletion: jest.fn(async () => ({
        textResponse: "hello",
        metrics: {},
      })),
      streamGetChatCompletion: jest.fn(async () => ({ metrics: {} })),
      handleStream: jest.fn(async () => "hello"),
    };
  }

  function useConnector(connector) {
    resolveProviderConnector.mockResolvedValue({
      connector,
      routingMetadata: null,
    });
  }

  beforeEach(() => {
    jest.clearAllMocks();
    capabilityCache.clear();
    jest.spyOn(console, "log").mockImplementation(() => {});
    EphemeralAgentHandler.isAgentInvocation.mockResolvedValue(false);
    WorkspaceChats.new.mockResolvedValue({ chat: { id: 123 } });
    getVectorDbClass.mockReturnValue({
      hasNamespace: jest.fn().mockResolvedValue(false),
      namespaceCount: jest.fn().mockResolvedValue(0),
    });
    recentChatHistory.mockResolvedValue({ rawHistory: [], chatHistory: [] });
    WorkspaceParsedFiles.getContextFiles.mockResolvedValue([]);
    DocumentManager.mockImplementation(() => ({
      pinnedDocs: async () => [],
    }));
    chatPrompt.mockResolvedValue("system prompt");
    fitChatMessages.mockResolvedValue([{ role: "user", content: "hi" }]);
  });

  afterEach(() => jest.restoreAllMocks());

  /** Sends one chat through each developer API path and returns the options the LLM got. */
  const PATHS = {
    chatSync: async (args) => {
      await ApiChatHandler.chatSync({ workspace, message: "hi", ...args });
    },
    "streamChat, streaming": async (args, connector) => {
      connector.streamingEnabled = () => true;
      await ApiChatHandler.streamChat({
        response: { on: jest.fn() },
        workspace,
        message: "hi",
        ...args,
      });
    },
    "streamChat, not streaming": async (args) => {
      await ApiChatHandler.streamChat({
        response: { on: jest.fn() },
        workspace,
        message: "hi",
        ...args,
      });
    },
  };

  function sentOptions(connector) {
    const call =
      connector.getChatCompletion.mock.calls[0] ??
      connector.streamGetChatCompletion.mock.calls[0];
    return call[1];
  }

  describe.each(Object.keys(PATHS))("%s", (path) => {
    it("sends a reasoning effort the model supports", async () => {
      const connector = connectorSupporting(["low", "high"]);
      useConnector(connector);
      await PATHS[path]({ mode: "chat", reasoningEffort: "low" }, connector);
      expect(sentOptions(connector).reasoningEffort).toBe("low");
    });

    it.each([
      ["a level the model does not support", "max"],
      ["an unknown value", "ultra"],
      ["a value that is not a string", 3],
    ])("drops %s", async (_, reasoningEffort) => {
      const connector = connectorSupporting(["low", "high"]);
      useConnector(connector);
      await PATHS[path]({ mode: "chat", reasoningEffort }, connector);
      expect(sentOptions(connector).reasoningEffort).toBeNull();
    });

    it("sends no effort through the model router", async () => {
      const connector = connectorSupporting(["low", "high"]);
      useConnector(connector);
      await PATHS[path](
        {
          workspace: { ...workspace, chatProvider: "anythingllm-router" },
          mode: "chat",
          reasoningEffort: "low",
        },
        connector
      );
      expect(sentOptions(connector).reasoningEffort).toBeNull();
      expect(connector.getModelCapabilities).not.toHaveBeenCalled();
    });

    it("behaves as before when no effort is sent", async () => {
      const connector = connectorSupporting(["low", "high"]);
      useConnector(connector);
      await PATHS[path]({ mode: "chat" }, connector);
      expect(sentOptions(connector).reasoningEffort).toBeNull();
      expect(connector.getModelCapabilities).not.toHaveBeenCalled();
    });
  });

  it.each(["chatSync", "streamChat"])(
    "%s hands the requested effort to the agent, which validates it",
    async (method) => {
      EphemeralAgentHandler.isAgentInvocation.mockResolvedValue(true);
      ephemeralMocks.waitForClose.mockResolvedValue(agentResult);
      ephemeralMocks.streamAgentEvents.mockResolvedValue(agentResult);
      await ApiChatHandler[method]({
        response: {},
        workspace,
        message: "@agent hi",
        mode: "chat",
        reasoningEffort: "low",
      });
      expect(EphemeralAgentHandler).toHaveBeenCalledWith(
        expect.objectContaining({ reasoningEffort: "low" })
      );
    }
  );
});
