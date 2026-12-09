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
const { WorkspaceChats } = require("../../../models/workspaceChats");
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
    const { DocumentManager } = require("../../../utils/DocumentManager");
    const { recentChatHistory } = require("../../../utils/chats/index");
    const { hotdirPath } = require("../../../utils/files");
    const existsSync = fs.existsSync;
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
      jest
        .spyOn(fs, "existsSync")
        .mockImplementation(
          (filePath) => filePath === hotdirPath || existsSync(filePath)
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

    test.each([
      ["chatSync", "data:text/plain;charset=utf-8;base64,"],
      ["streamChat", "data:text/plain;charset=utf-8;base64,"],
      ["chatSync", "data:text/plain;base64,"],
      ["chatSync", ""],
    ])(
      "%s keeps text from a document attachment with prefix %p",
      async (handler, prefix) => {
        const text = "Café closes at 18:00.";
        CollectorApi.mockImplementationOnce(function () {
          this.online = async () => true;
          this.parseDocument = async () => ({
            success: true,
            documents: [
              {
                pageContent: fs.writeFileSync.mock.lastCall[1].toString("utf8"),
              },
            ],
          });
        });
        EphemeralAgentHandler.isAgentInvocation.mockResolvedValue(false);
        DocumentManager.mockImplementationOnce(() => ({
          pinnedDocs: async () => [],
        }));
        recentChatHistory.mockResolvedValueOnce({
          rawHistory: [],
          chatHistory: [],
        });
        getVectorDbClass.mockReturnValue({
          hasNamespace: async () => false,
          namespaceCount: async () => 0,
        });
        const compressMessages = jest.fn();
        resolveProviderConnector.mockResolvedValue({
          connector: {
            promptWindowLimit: () => 8192,
            compressMessages,
            streamingEnabled: () => true,
            getChatCompletion: async () => ({ textResponse: "18:00" }),
            streamGetChatCompletion: async () => ({}),
            handleStream: async () => "18:00",
          },
        });

        await ApiChatHandler[handler]({
          response: {},
          workspace,
          message: "When does the café close?",
          attachments: [
            {
              ...documentAttachment,
              name: "hours.txt",
              contentString: prefix + Buffer.from(text).toString("base64"),
            },
          ],
        });

        expect(compressMessages.mock.lastCall[0].contextTexts).toEqual([text]);
      }
    );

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
          response: expect.objectContaining({ attachments }),
        })
      );
    });
  });
});

describe("ApiChatHandler chat history limit", () => {
  const { recentChatHistory } = require("../../../utils/chats/index");
  const historyLoaded = new Error("history loaded");

  beforeEach(() => {
    jest.clearAllMocks();
    EphemeralAgentHandler.isAgentInvocation.mockResolvedValue(false);
    resolveProviderConnector.mockResolvedValue({
      connector: { promptWindowLimit: () => 8000 },
      routingMetadata: null,
    });
    getVectorDbClass.mockReturnValue({
      hasNamespace: jest.fn().mockResolvedValue(false),
      namespaceCount: jest.fn().mockResolvedValue(0),
    });
    // Stop the chat once the history is requested, the limit is all we check.
    recentChatHistory.mockRejectedValue(historyLoaded);
  });

  test.each([
    ["chatSync", (args) => ApiChatHandler.chatSync(args)],
    [
      "streamChat",
      (args) => ApiChatHandler.streamChat({ response: {}, ...args }),
    ],
  ])(
    "%s sends no prior messages when the history limit is 0",
    async (_, chat) => {
      await expect(
        chat({
          workspace: { ...workspace, openAiHistory: 0 },
          message: "hello",
          mode: "chat",
        })
      ).rejects.toBe(historyLoaded);

      expect(recentChatHistory).toHaveBeenCalledWith(
        expect.objectContaining({ messageLimit: 0 })
      );
    }
  );

  test("falls back to 20 messages when the workspace has no history limit", async () => {
    await expect(
      ApiChatHandler.chatSync({ workspace, message: "hello", mode: "chat" })
    ).rejects.toBe(historyLoaded);

    expect(recentChatHistory).toHaveBeenCalledWith(
      expect.objectContaining({ messageLimit: 20 })
    );
  });
});
