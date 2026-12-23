// `utils/http` reaches the auth stack on require; this suite exercises none of it.
jest.mock("jsonwebtoken", () => ({}));
jest.mock("../../../utils/prisma", () => {
  const delegate = () => ({
    findMany: jest.fn().mockResolvedValue([]),
    updateMany: jest.fn((args) => args),
    deleteMany: jest.fn(({ where }) => ({ count: where?.id?.in?.length ?? 0 })),
    count: jest.fn().mockResolvedValue(0),
  });
  return {
    workspace_chats: delegate(),
    embed_chats: delegate(),
    event_logs: delegate(),
    workspace_chat_summaries: delegate(),
    $transaction: jest.fn(async (updates) => updates.map(() => ({ count: 1 }))),
  };
});

const prisma = require("../../../utils/prisma");
const {
  cutoffDate,
  truncatedResponse,
  enforceRetentionPolicy,
  previewRetentionPolicy,
} = require("../../../utils/retention");

const NOW = new Date("2026-06-15T12:00:00.000Z");

function makePolicy({ chats = {}, eventLogs = {} } = {}) {
  return {
    chats: { enabled: false, days: 30, mode: "truncate", ...chats },
    eventLogs: { enabled: false, days: 30, ...eventLogs },
  };
}

function makeChat(id, extra = {}) {
  return {
    id,
    workspaceId: 1,
    thread_id: null,
    user_id: 7,
    api_session_id: null,
    response: JSON.stringify({
      text: "secret reply",
      type: "chat",
      sources: [{ text: "document excerpt" }],
      attachments: [
        { name: "a.png", contentString: "data:image/png;base64,AA" },
      ],
      outputs: [{ payload: { storageFilename: "file-1.pdf" } }],
      clarifyingQuestions: [{ questions: [] }],
      metrics: { prompt_tokens: 10, completion_tokens: 20 },
    }),
    ...extra,
  };
}

afterEach(() => jest.clearAllMocks());

describe("cutoffDate", () => {
  it.each([
    ["1 day", 1, "2026-06-14T12:00:00.000Z"],
    ["1 week", 7, "2026-06-08T12:00:00.000Z"],
    ["1 month", 30, "2026-05-16T12:00:00.000Z"],
    ["1 year", 365, "2025-06-15T12:00:00.000Z"],
  ])("is %s before now", (_label, days, expected) => {
    expect(cutoffDate(days, NOW).toISOString()).toBe(expected);
  });
});

describe("truncatedResponse", () => {
  it("keeps only the type and metrics and blanks the text", () => {
    expect(JSON.parse(truncatedResponse(makeChat(1).response))).toEqual({
      text: "",
      type: "chat",
      metrics: { prompt_tokens: 10, completion_tokens: 20 },
    });
  });

  it("falls back to empty metrics when the response has none", () => {
    expect(
      JSON.parse(truncatedResponse(JSON.stringify({ text: "hi" })))
    ).toEqual({ text: "", metrics: {} });
  });

  it.each([["not json"], [""], [null], ["null"]])(
    "wipes a response that cannot be read (%p)",
    (response) => {
      expect(JSON.parse(truncatedResponse(response))).toEqual({
        text: "",
        metrics: {},
      });
    }
  );
});

describe("enforceRetentionPolicy", () => {
  it("touches nothing when both sections are disabled", async () => {
    const summary = await enforceRetentionPolicy(makePolicy(), NOW);

    expect(prisma.workspace_chats.findMany).not.toHaveBeenCalled();
    expect(prisma.embed_chats.findMany).not.toHaveBeenCalled();
    expect(prisma.event_logs.findMany).not.toHaveBeenCalled();
    expect(summary).toEqual({
      workspaceChats: { truncated: 0, deleted: 0 },
      embedChats: { truncated: 0, deleted: 0 },
      eventLogs: { deleted: 0 },
      errors: [],
    });
  });

  it("truncates expired workspace chats that are not truncated yet, hidden ones included", async () => {
    prisma.workspace_chats.findMany.mockResolvedValueOnce([makeChat(5)]);

    const summary = await enforceRetentionPolicy(
      makePolicy({ chats: { enabled: true, days: 30 } }),
      NOW
    );

    expect(prisma.workspace_chats.findMany.mock.calls[0][0].where).toEqual({
      createdAt: { lt: new Date("2026-05-16T12:00:00.000Z") },
      truncatedAt: null,
      id: { gt: 0 },
    });
    expect(prisma.workspace_chats.updateMany).toHaveBeenCalledWith({
      where: { id: 5 },
      data: {
        prompt: "",
        response: JSON.stringify({
          text: "",
          type: "chat",
          metrics: { prompt_tokens: 10, completion_tokens: 20 },
        }),
        truncatedAt: NOW,
        memoryProcessed: true,
      },
    });
    expect(prisma.workspace_chats.deleteMany).not.toHaveBeenCalled();
    expect(summary.workspaceChats).toEqual({ truncated: 1, deleted: 0 });
  });

  it("clears the connection information of a truncated embed chat", async () => {
    prisma.embed_chats.findMany.mockResolvedValueOnce([
      { id: 9, response: JSON.stringify({ text: "hi", type: "chat" }) },
    ]);

    await enforceRetentionPolicy(makePolicy({ chats: { enabled: true } }), NOW);

    expect(prisma.embed_chats.updateMany).toHaveBeenCalledWith({
      where: { id: 9 },
      data: {
        prompt: "",
        response: JSON.stringify({ text: "", type: "chat", metrics: {} }),
        connection_information: null,
        truncatedAt: NOW,
      },
    });
  });

  it("deletes the summaries covering an affected chat, once per conversation from its oldest chat", async () => {
    prisma.workspace_chats.findMany.mockResolvedValueOnce([
      makeChat(5),
      makeChat(6),
      makeChat(8, { thread_id: 3 }),
      makeChat(9, { user_id: null, api_session_id: "session" }),
    ]);

    await enforceRetentionPolicy(makePolicy({ chats: { enabled: true } }), NOW);

    expect(prisma.workspace_chat_summaries.deleteMany).toHaveBeenCalledWith({
      where: {
        OR: [
          { workspaceId: 1, threadId: null, userId: 7, lastChatId: { gte: 5 } },
          { workspaceId: 1, threadId: 3, userId: 7, lastChatId: { gte: 8 } },
        ],
      },
    });
  });

  it("hard deletes every expired chat in delete mode, truncated ones included", async () => {
    prisma.workspace_chats.findMany.mockResolvedValueOnce([
      makeChat(5),
      makeChat(6),
    ]);
    prisma.embed_chats.findMany.mockResolvedValueOnce([{ id: 2 }]);

    const summary = await enforceRetentionPolicy(
      makePolicy({ chats: { enabled: true, mode: "delete" } }),
      NOW
    );

    expect(prisma.workspace_chats.findMany.mock.calls[0][0].where).toEqual({
      createdAt: { lt: new Date("2026-05-16T12:00:00.000Z") },
      id: { gt: 0 },
    });
    expect(prisma.workspace_chat_summaries.deleteMany).toHaveBeenCalled();
    expect(prisma.workspace_chats.deleteMany).toHaveBeenCalledWith({
      where: { id: { in: [5, 6] } },
    });
    expect(prisma.workspace_chats.updateMany).not.toHaveBeenCalled();
    expect(summary.workspaceChats).toEqual({ truncated: 0, deleted: 2 });
    expect(summary.embedChats).toEqual({ truncated: 0, deleted: 1 });
  });

  it("deletes event logs by when they occurred and leaves chats alone", async () => {
    prisma.event_logs.findMany.mockResolvedValueOnce([{ id: 1 }, { id: 2 }]);

    const summary = await enforceRetentionPolicy(
      makePolicy({ eventLogs: { enabled: true, days: 7 } }),
      NOW
    );

    expect(prisma.event_logs.findMany.mock.calls[0][0].where).toEqual({
      occurredAt: { lt: new Date("2026-06-08T12:00:00.000Z") },
      id: { gt: 0 },
    });
    expect(prisma.workspace_chats.findMany).not.toHaveBeenCalled();
    expect(summary.eventLogs).toEqual({ deleted: 2 });
  });

  it("keeps paging by id until a batch comes back short", async () => {
    const fullBatch = Array.from({ length: 500 }, (_, i) => ({ id: i + 1 }));
    prisma.event_logs.findMany
      .mockResolvedValueOnce(fullBatch)
      .mockResolvedValueOnce([{ id: 501 }]);

    const summary = await enforceRetentionPolicy(
      makePolicy({ eventLogs: { enabled: true } }),
      NOW
    );

    expect(prisma.event_logs.findMany).toHaveBeenCalledTimes(2);
    expect(prisma.event_logs.findMany.mock.calls[1][0].where.id).toEqual({
      gt: 500,
    });
    expect(summary.eventLogs).toEqual({ deleted: 501 });
  });

  it("reports a table that fails and still processes the others", async () => {
    prisma.workspace_chats.findMany.mockRejectedValueOnce(new Error("locked"));
    prisma.event_logs.findMany.mockResolvedValueOnce([{ id: 1 }]);

    const summary = await enforceRetentionPolicy(
      makePolicy({ chats: { enabled: true }, eventLogs: { enabled: true } }),
      NOW
    );

    expect(summary.errors).toEqual(["workspace_chats: locked"]);
    expect(summary.eventLogs).toEqual({ deleted: 1 });
  });
});

describe("previewRetentionPolicy", () => {
  it("leaves already truncated chats out of a truncate preview but counts them for delete", async () => {
    await previewRetentionPolicy(makePolicy({ chats: { enabled: true } }), NOW);
    await previewRetentionPolicy(
      makePolicy({ chats: { enabled: true, mode: "delete" } }),
      NOW
    );

    const [truncate, del] = prisma.workspace_chats.count.mock.calls;
    expect(truncate[0].where).toHaveProperty("truncatedAt", null);
    expect(del[0].where).not.toHaveProperty("truncatedAt");
  });
});
