/* eslint-env jest, node */
const { EventEmitter } = require("events");

jest.mock("../../../models/workspaceChats", () => ({
  WorkspaceChats: { where: jest.fn() },
}));
jest.mock("../../../models/workspaceChatSummary", () => ({
  WorkspaceChatSummary: {
    latest: jest.fn(),
    forConversation: jest.fn(),
    create: jest.fn(),
  },
}));
// Reads attachments of stored chats off disk. None of these chats has any.
jest.mock("../../../utils/files", () => ({
  chatHistoryAttachments: () => [],
}));
jest.mock("../../../utils/helpers", () => ({
  ...jest.requireActual("../../../utils/helpers"),
  resolveProviderConnector: jest.fn(),
}));

const { WorkspaceChats } = require("../../../models/workspaceChats");
const {
  WorkspaceChatSummary,
} = require("../../../models/workspaceChatSummary");
const { resolveProviderConnector } = require("../../../utils/helpers");
const { TokenManager } = require("../../../utils/helpers/tiktoken");
const {
  convertToPromptHistory,
  handleDefaultStreamResponseV2,
} = require("../../../utils/helpers/chat/responses");
const {
  compactChat,
  compactOverflowingChat,
  afterSummary,
  appendChatSummary,
  withSummaryMarkers,
} = require("../../../utils/chats/compaction");

const workspace = { id: 1, slug: "workspace-one" };
const thread = { id: 5 };
const user = { id: 10 };

const chat = (id, prompt, text, clarifyingQuestions) => ({
  id,
  prompt,
  response: JSON.stringify({ text, clarifyingQuestions }),
});

/** The SSE response of the chat request, recording the chunks sent to the client. */
function fakeResponse() {
  const response = new EventEmitter();
  response.chunks = [];
  response.write = (data) =>
    response.chunks.push(JSON.parse(data.replace(/^data: /, "")));
  return response;
}

/** An OpenAI-style stream of the given text, one token per word. */
function streamOf(text) {
  const tokens = text.split(/(?<= )/);
  const stream = (async function* () {
    for (const [i, content] of tokens.entries())
      yield {
        choices: [
          {
            delta: { content },
            finish_reason: i === tokens.length - 1 ? "stop" : null,
          },
        ],
      };
  })();
  stream.endMeasurement = jest.fn();
  return stream;
}

/**
 * A connector that streams the given replies in order, through the stream
 * handler most providers use.
 * @param {(string|object)[]} replies - text, or a ready-made stream
 */
function fakeConnector(replies, { promptWindowLimit = 8_000 } = {}) {
  const queue = [...replies];
  const connector = {
    model: "gpt-4o",
    streamingEnabled: () => true,
    promptWindowLimit: () => promptWindowLimit,
    constructPrompt: ({ systemPrompt, userPrompt }) => [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    streamGetChatCompletion: jest.fn(async () => {
      const reply = queue.shift();
      return typeof reply === "string" ? streamOf(reply) : reply;
    }),
    handleStream: handleDefaultStreamResponseV2,
  };
  resolveProviderConnector.mockResolvedValue({ connector });
  return connector;
}

const sentPrompt = (connector, call = 0) =>
  connector.streamGetChatCompletion.mock.calls[call][0][1].content;

describe("compactChat", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
    WorkspaceChatSummary.latest.mockResolvedValue(null);
    WorkspaceChatSummary.create.mockImplementation(async (_scope, data) => ({
      summary: { id: 3, createdAt: new Date(), ...data },
      message: null,
    }));
  });
  afterEach(() => jest.restoreAllMocks());

  it("leaves a turn saved with an error out of the summary", async () => {
    WorkspaceChats.where.mockResolvedValue([
      chat(7, "Where is the Eiffel Tower?", "It is in Paris."),
      {
        id: 8,
        prompt: "This one failed",
        response: JSON.stringify({
          text: "The agent model failed to respond: 503",
          error: "The agent model failed to respond: 503",
        }),
      },
    ]);
    const connector = fakeConnector(["The user asked about the Eiffel Tower."]);

    await compactChat(
      workspace,
      "/compact",
      "uuid-1",
      user,
      thread,
      fakeResponse()
    );

    const prompt = sentPrompt(connector);
    expect(prompt).toContain("Assistant: It is in Paris.");
    expect(prompt).not.toContain("This one failed");
    expect(prompt).not.toContain("failed to respond");
  });

  it("saves a streamed summary that covers every chat of the conversation", async () => {
    WorkspaceChats.where.mockResolvedValue([
      chat(7, "Where is the Eiffel Tower?", "It is in Paris."),
      chat(8, "How tall is it?", "<think>metres</think>About 330 metres."),
      chat(9, "This one never got a reply", ""),
    ]);
    const connector = fakeConnector([
      "<think>short</think>The user asked about the Eiffel Tower.",
    ]);
    const response = fakeResponse();

    const result = await compactChat(
      workspace,
      "/compact",
      "uuid-1",
      user,
      thread,
      response
    );

    expect(WorkspaceChats.where).toHaveBeenCalledWith(
      {
        workspaceId: 1,
        user_id: 10,
        thread_id: 5,
        api_session_id: null,
        include: true,
      },
      null,
      { id: "asc" }
    );
    const prompt = sentPrompt(connector);
    expect(prompt).toContain("User: How tall is it?");
    expect(prompt).toContain("Assistant: About 330 metres.");
    expect(prompt).not.toContain("never got a reply");

    expect(WorkspaceChatSummary.create).toHaveBeenCalledWith(
      { workspace, thread, user },
      expect.objectContaining({
        summary: "The user asked about the Eiffel Tower.",
        lastChatId: 9, // the unanswered chat is above the break too
        chatCount: 2,
      })
    );
    const saved = WorkspaceChatSummary.create.mock.calls[0][1];
    expect(saved.originalTokens).toBeGreaterThan(saved.summaryTokens);

    expect(result).toMatchObject({
      uuid: "uuid-1",
      type: "chatCompaction",
      close: true,
      summary: {
        type: "chatCompaction",
        content: "The user asked about the Eiffel Tower.",
        chatCount: 2,
      },
    });
    // The summary is not streamed to the chat window.
    expect(response.chunks).toEqual([
      { uuid: "uuid-1", type: "chatCompactionPending", close: false },
    ]);
  });

  it("includes saved clarifications once and counts them as part of the reply", async () => {
    const chats = [
      chat(1, "Plan a trip", "<think>private</think>Ready.", [
        {
          questions: [{ question: "Where?" }],
          result: { answers: [{ answer: ["Rome", "Paris"] }] },
        },
        { questions: [{ question: "When?" }], result: { skipped: true } },
      ]),
    ];
    WorkspaceChats.where.mockResolvedValue(chats);
    const connector = fakeConnector(["A trip to Rome and Paris."]);

    const result = await compactChat(
      workspace,
      "/compact",
      "uuid-1",
      user,
      thread,
      fakeResponse()
    );

    const prompt = sentPrompt(connector);
    expect(prompt).toContain(
      "Assistant: Ready.\n\n" +
        "<clarifying_questions>\nQ: Where?\nA: Rome, Paris\n</clarifying_questions>\n\n" +
        "<clarifying_questions>\n[user let the agent decide]\n</clarifying_questions>"
    );
    expect(prompt.match(/<clarifying_questions>/g)).toHaveLength(2);
    expect(prompt).not.toContain("private");
    expect(result.summary.originalTokens).toBe(
      new TokenManager(connector.model).statsFrom(convertToPromptHistory(chats))
    );
  });

  it("extends the previous summary with only the chats after it", async () => {
    WorkspaceChatSummary.latest.mockResolvedValue({
      id: 2,
      summary: "They talked about Paris.",
      lastChatId: 9,
      chatCount: 3,
      originalTokens: 900,
    });
    WorkspaceChats.where.mockResolvedValue([
      chat(12, "And Rome?", "Rome has the Colosseum."),
    ]);
    const connector = fakeConnector(["They talked about Paris and Rome."]);

    await compactChat(
      workspace,
      "/compact",
      "uuid-1",
      null,
      null,
      fakeResponse()
    );

    expect(WorkspaceChats.where.mock.calls[0][0]).toMatchObject({
      id: { gt: 9 },
      user_id: null,
      thread_id: null,
    });
    expect(sentPrompt(connector)).toContain(
      "<previous_summary>\nThey talked about Paris.\n</previous_summary>"
    );
    const saved = WorkspaceChatSummary.create.mock.calls[0][1];
    expect(saved).toMatchObject({ lastChatId: 12, chatCount: 4 });
    expect(saved.originalTokens).toBeGreaterThan(900);
  });

  it("summarizes a conversation that does not fit the context window piece by piece", async () => {
    const longReply = "word ".repeat(120).trim();
    WorkspaceChats.where.mockResolvedValue([
      chat(1, "First question", longReply),
      chat(2, "Second question", longReply),
      chat(3, "Third question", longReply),
    ]);
    const connector = fakeConnector(
      ["Summary one.", "Summary two.", "Summary three."],
      { promptWindowLimit: 250 } // room for one chat per completion
    );
    const response = fakeResponse();

    const result = await compactChat(
      workspace,
      "/compact",
      "uuid-1",
      null,
      null,
      response
    );

    expect(connector.streamGetChatCompletion).toHaveBeenCalledTimes(3);
    expect(sentPrompt(connector, 0)).not.toContain("<previous_summary>");
    expect(sentPrompt(connector, 1)).toContain("Summary one.");
    expect(sentPrompt(connector, 2)).toContain("Summary two.");
    expect(sentPrompt(connector, 2)).toContain("Third question");
    expect(result.summary.content).toBe("Summary three.");
    expect(
      response.chunks.filter((chunk) => chunk.steps).map((c) => c.step)
    ).toEqual([1, 2, 3]);
  });

  it("tells the model how long the summary may be", async () => {
    WorkspaceChats.where.mockResolvedValue([chat(1, "Hello", "Hi there.")]);
    // 10% of the window, but never more than 2,000 tokens: 1,200 words.
    const connector = fakeConnector(["A summary."], {
      promptWindowLimit: 200_000,
    });

    await compactChat(
      workspace,
      "/compact",
      "uuid-1",
      null,
      null,
      fakeResponse()
    );

    const [systemMessage] = connector.streamGetChatCompletion.mock.calls[0][0];
    expect(systemMessage.content).toContain("must be under 1200 words");
  });

  it("has an oversized summary shortened, and cuts it when it is still too long", async () => {
    WorkspaceChats.where.mockResolvedValue([chat(1, "Hello", "Hi there.")]);
    // A 3,000 token window allows a 300 token summary.
    const tooLong = "word ".repeat(900).trim();
    const stillTooLong = "term ".repeat(500).trim();
    const connector = fakeConnector([tooLong, stillTooLong], {
      promptWindowLimit: 3_000,
    });

    const result = await compactChat(
      workspace,
      "/compact",
      "uuid-1",
      null,
      null,
      fakeResponse()
    );

    expect(connector.streamGetChatCompletion).toHaveBeenCalledTimes(2);
    expect(sentPrompt(connector, 1)).toContain("over the word limit");
    const saved = WorkspaceChatSummary.create.mock.calls[0][1];
    expect(saved.summary.startsWith("term term")).toBe(true);
    expect(saved.summary.endsWith("[...cut short]")).toBe(true);
    expect(saved.summaryTokens).toBeLessThanOrEqual(310);
    expect(result.type).toBe("chatCompaction");
  });

  it("keeps a shortened summary that fits", async () => {
    WorkspaceChats.where.mockResolvedValue([chat(1, "Hello", "Hi there.")]);
    fakeConnector(["word ".repeat(900).trim(), "A short summary."], {
      promptWindowLimit: 3_000,
    });

    await compactChat(
      workspace,
      "/compact",
      "uuid-1",
      null,
      null,
      fakeResponse()
    );

    expect(WorkspaceChatSummary.create.mock.calls[0][1].summary).toBe(
      "A short summary."
    );
  });

  it("saves nothing when the request is stopped while the summary is streaming", async () => {
    WorkspaceChats.where.mockResolvedValue([chat(1, "Hello", "Hi there.")]);
    const response = fakeResponse();
    let release;
    const stalled = (async function* () {
      yield { choices: [{ delta: { content: "A partial " } }] };
      // The user presses stop while the model is still writing.
      response.emit("close");
      await new Promise((resolve) => (release = resolve));
    })();
    stalled.endMeasurement = jest.fn();
    fakeConnector([stalled]);

    const result = await compactChat(
      workspace,
      "/compact",
      "uuid-1",
      null,
      null,
      response
    );
    release();

    expect(result).toEqual({
      uuid: "uuid-1",
      type: "chatCompactionCancelled",
      close: true,
    });
    expect(WorkspaceChatSummary.create).not.toHaveBeenCalled();
  });

  it("treats the provider request being aborted as a stop, not a failure", async () => {
    const longReply = "word ".repeat(120).trim();
    WorkspaceChats.where.mockResolvedValue([
      chat(1, "First question", longReply),
      chat(2, "Second question", longReply),
    ]);
    const connector = fakeConnector([], { promptWindowLimit: 250 });
    connector.streamGetChatCompletion = jest.fn(async () => {
      const error = new Error("Request was aborted.");
      error.name = "AbortError";
      throw error;
    });

    const result = await compactChat(
      workspace,
      "/compact",
      "uuid-1",
      null,
      null,
      fakeResponse()
    );

    expect(result.type).toBe("chatCompactionCancelled");
    expect(connector.streamGetChatCompletion).toHaveBeenCalledTimes(1);
    expect(WorkspaceChatSummary.create).not.toHaveBeenCalled();
  });

  it("reports a failed stream and saves nothing", async () => {
    WorkspaceChats.where.mockResolvedValue([chat(1, "Hello", "Hi there.")]);
    const failing = (async function* () {
      yield { choices: [{ delta: { content: "A partial " } }] };
      throw new Error("model overloaded");
    })();
    failing.endMeasurement = jest.fn();
    fakeConnector([failing]);

    const result = await compactChat(
      workspace,
      "/compact",
      "uuid-1",
      null,
      null,
      fakeResponse()
    );

    expect(result).toMatchObject({
      type: "abort",
      error: "The chat could not be summarized: model overloaded",
    });
    expect(WorkspaceChatSummary.create).not.toHaveBeenCalled();
  });

  it("reports a failed stream from a provider that sends its error as a text chunk", async () => {
    const { OllamaAILLM } = require("../../../utils/AiProviders/ollama");
    WorkspaceChats.where.mockResolvedValue([chat(1, "Hello", "Hi there.")]);
    const failing = (async function* () {
      yield { message: { content: "A partial " } };
      throw new Error("model runner has unexpectedly stopped");
    })();
    failing.endMeasurement = jest.fn();
    const connector = fakeConnector([failing]);
    connector.handleStream = OllamaAILLM.prototype.handleStream;

    const result = await compactChat(
      workspace,
      "/compact",
      "uuid-1",
      null,
      null,
      fakeResponse()
    );

    expect(result).toMatchObject({
      type: "abort",
      error:
        "The chat could not be summarized: Ollama:streaming - could not stream chat. model runner has unexpectedly stopped",
    });
    expect(WorkspaceChatSummary.create).not.toHaveBeenCalled();
  });

  it("does not call the model when there is nothing to summarize", async () => {
    WorkspaceChats.where.mockResolvedValue([chat(1, "No reply yet", "")]);
    fakeConnector([]);

    const result = await compactChat(
      workspace,
      "/compact",
      "uuid-1",
      null,
      null,
      fakeResponse()
    );

    expect(result).toMatchObject({ type: "textResponse", close: true });
    expect(resolveProviderConnector).not.toHaveBeenCalled();
    expect(WorkspaceChatSummary.create).not.toHaveBeenCalled();
  });
});

describe("compactOverflowingChat", () => {
  const words = (count, word) => Array(count).fill(word).join(" ");
  // Six chats of ~1,000 tokens each: more than a 4,000 token window holds.
  const longChats = [1, 2, 3, 4, 5, 6].map((id) =>
    chat(id, `question ${id}`, words(500, `reply${id}`))
  );
  // The five chats that get summarized do not fit one request, so the summary
  // is made in steps. The same text is returned for each of them.
  const summaryOf = (text) => Array(5).fill(text);
  const asHistory = (chats) =>
    chats.flatMap(({ prompt, response }) => [
      { role: "user", content: prompt },
      { role: "assistant", content: JSON.parse(response).text },
    ]);

  /** A connector whose prompt has the chat history in it, as the real ones do. */
  function chatConnector(replies, options) {
    const connector = fakeConnector(replies, options);
    connector.constructPrompt = ({
      systemPrompt,
      chatHistory = [],
      userPrompt,
    }) => [
      { role: "system", content: systemPrompt },
      ...chatHistory,
      { role: "user", content: userPrompt },
    ];
    return connector;
  }

  const compact = (LLMConnector, overrides = {}) =>
    compactOverflowingChat({
      workspace,
      thread,
      user,
      LLMConnector,
      promptArgs: {
        systemPrompt: "You are helpful.",
        chatHistory: asHistory(longChats),
        userPrompt: "And then?",
      },
      rawHistory: longChats,
      ...overrides,
    });

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "log").mockImplementation(() => {});
    WorkspaceChatSummary.latest.mockResolvedValue(null);
    WorkspaceChats.where.mockResolvedValue(longChats);
    WorkspaceChatSummary.create.mockImplementation(async (_, data) => ({
      summary: { id: 1, createdAt: new Date(), ...data },
      message: null,
    }));
  });
  afterEach(() => jest.restoreAllMocks());

  it("does nothing while the prompt fits the context window", async () => {
    const connector = chatConnector([], { promptWindowLimit: 100_000 });
    expect(await compact(connector)).toBeNull();
    expect(connector.streamGetChatCompletion).not.toHaveBeenCalled();
    expect(WorkspaceChatSummary.create).not.toHaveBeenCalled();
  });

  it("summarizes the older chats and keeps the most recent ones as they are", async () => {
    const connector = chatConnector(
      summaryOf("They went through replies one to five."),
      { promptWindowLimit: 4_000 }
    );
    const result = await compact(connector);
    const sent = connector.streamGetChatCompletion.mock.calls
      .map(([messages]) => messages[1].content)
      .join("\n");

    // Half the window is ~2,000 tokens, less the summary: one ~1,000 token chat stays.
    expect(WorkspaceChatSummary.create).toHaveBeenCalledWith(
      { workspace, thread, user },
      expect.objectContaining({
        summary: "They went through replies one to five.",
        lastChatId: 5,
        // The marker goes below the last chat there was, not the last one summarized.
        markerChatId: 6,
        chatCount: 5,
      })
    );
    expect(sent).toContain("reply1");
    expect(sent).toContain("reply5");
    expect(sent).not.toContain("reply6");
    expect(result.summary.lastChatId).toBe(5);
    expect(result.rawHistory).toEqual([longChats[5]]);
    expect(result.chatHistory).toEqual(asHistory([longChats[5]]));
  });

  it("summarizes a recent chat when its clarification exceeds the keep budget", async () => {
    const chats = [
      ...longChats.slice(0, 2),
      chat(3, "Plan the trip", "Ready.", [
        {
          questions: [{ question: "Which itinerary?" }],
          result: { answers: [{ answer: words(1_800, "train") }] },
        },
      ]),
      chat(4, "Next?", "Book tickets."),
    ];
    WorkspaceChats.where.mockResolvedValue(chats);
    const connector = chatConnector(summaryOf("Trip planned."), {
      promptWindowLimit: 4_000,
    });

    const result = await compact(connector, {
      promptArgs: {
        systemPrompt: "You are helpful.",
        chatHistory: convertToPromptHistory(chats),
        userPrompt: "And then?",
      },
      rawHistory: chats,
    });

    const sent = connector.streamGetChatCompletion.mock.calls
      .map(([messages]) => messages[1].content)
      .join("\n");
    expect(result.rawHistory).toEqual([chats[3]]);
    expect(sent).toContain("Q: Which itinerary?\nA: train");
  });

  it("extends the summary the conversation already has", async () => {
    WorkspaceChatSummary.latest.mockResolvedValue({
      summary: "Earlier they planned a trip.",
      lastChatId: 0,
      chatCount: 3,
      originalTokens: 500,
    });
    const connector = chatConnector(
      summaryOf("Trip planned, replies discussed."),
      { promptWindowLimit: 4_000 }
    );
    await compact(connector);

    expect(sentPrompt(connector)).toContain("Earlier they planned a trip.");
    expect(WorkspaceChatSummary.create).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ chatCount: 8, lastChatId: 5 })
    );
  });

  it("tells the chat UI that the chat is being compacted and where the summary goes", async () => {
    const response = fakeResponse();
    await compact(
      chatConnector(summaryOf("A summary."), { promptWindowLimit: 4_000 }),
      { response, uuid: "chat-uuid" }
    );

    expect(response.chunks[0]).toEqual({
      uuid: "chat-uuid",
      type: "chatCompactionPending",
      auto: true,
      close: false,
    });
    // Every chunk but the last reports progress, and none closes the response:
    // the reply to the chat still follows.
    for (const chunk of response.chunks.slice(0, -1))
      expect(chunk).toMatchObject({
        type: "chatCompactionPending",
        close: false,
      });
    expect(response.chunks.at(-1)).toEqual({
      uuid: "chat-uuid",
      type: "chatCompaction",
      auto: true,
      close: false,
      summary: expect.objectContaining({
        type: "chatCompaction",
        content: "A summary.",
      }),
    });
  });

  it("compacts before the window is full, so the reply and the estimate have room", async () => {
    // ~6,000 tokens of history: 86% of this window, with 1,000 tokens still free.
    const connector = chatConnector(summaryOf("A summary."), {
      promptWindowLimit: 7_000,
    });
    expect(await compact(connector)).not.toBeNull();
  });

  it("waits for a local provider to look up the model's context window", async () => {
    // Until the lookup is done the connector reports a default that is too large.
    const connector = chatConnector(summaryOf("A summary."));
    let contextWindow = 100_000;
    connector.promptWindowLimit = () => contextWindow;
    connector.assertModelContextLimits = jest.fn(async () => {
      contextWindow = 4_000;
    });

    expect(await compact(connector)).not.toBeNull();
    expect(connector.assertModelContextLimits).toHaveBeenCalledTimes(1);
  });

  it("does not compact when a summary would free too little", async () => {
    // The system prompt is ~3,000 of 4,000 tokens. Summarizing the one chat
    // of history would leave the prompt at the trigger again a turn later.
    const connector = chatConnector([], { promptWindowLimit: 4_000 });
    const result = await compact(connector, {
      promptArgs: {
        systemPrompt: words(3_000, "document"),
        chatHistory: asHistory([longChats[0]]),
        userPrompt: "And then?",
      },
      rawHistory: [longChats[0]],
    });
    expect(result).toBeNull();
    expect(connector.streamGetChatCompletion).not.toHaveBeenCalled();
  });

  it("does not compact when the history is not what fills the window", async () => {
    // A pinned document larger than the window. A summary would not make the
    // prompt fit, and would be made again on every turn.
    const connector = chatConnector([], { promptWindowLimit: 4_000 });
    const result = await compact(connector, {
      promptArgs: {
        systemPrompt: words(5_000, "document"),
        chatHistory: asHistory(longChats),
        userPrompt: "And then?",
      },
    });
    expect(result).toBeNull();
    expect(connector.streamGetChatCompletion).not.toHaveBeenCalled();
  });

  it("reads only the most recent part of a very long conversation", async () => {
    // 40 chats of ~1,000 tokens in a 4,000 token window: reading them all
    // would take about 17 requests before the user gets a reply.
    const manyChats = Array.from({ length: 40 }, (_, i) =>
      chat(i + 1, `question ${i + 1}`, words(500, `reply${i + 1}x`))
    );
    WorkspaceChats.where.mockResolvedValue(manyChats);
    const connector = chatConnector(Array(20).fill("A summary."), {
      promptWindowLimit: 4_000,
    });
    const result = await compact(connector, {
      promptArgs: {
        systemPrompt: "You are helpful.",
        chatHistory: asHistory(manyChats),
        userPrompt: "And then?",
      },
      rawHistory: manyChats,
    });

    const sent = connector.streamGetChatCompletion.mock.calls
      .map(([messages]) => messages[1].content)
      .join("\n");
    // Two windows back from the newest summarized chat (39) is about 8 chats.
    expect(sent).toContain("reply39x");
    expect(sent).not.toContain("reply20x");
    expect(connector.streamGetChatCompletion.mock.calls.length).toBeLessThan(8);
    // Every chat before the kept one is covered, read or not.
    expect(result.summary.lastChatId).toBe(39);
    expect(result.rawHistory).toEqual([manyChats[39]]);
  });

  it("leaves a workspace that is set to prune alone", async () => {
    const connector = chatConnector([], { promptWindowLimit: 4_000 });
    const result = await compact(connector, {
      workspace: { ...workspace, messageHistoryOverflow: "prune" },
    });
    expect(result).toBeNull();
    expect(connector.streamGetChatCompletion).not.toHaveBeenCalled();
  });

  it("does nothing when there is no answered chat to summarize", async () => {
    // A pinned document as large as the window, in a new conversation.
    const connector = chatConnector([], { promptWindowLimit: 4_000 });
    WorkspaceChats.where.mockResolvedValue([chat(7, "And then?", "")]);
    const result = await compact(connector, {
      promptArgs: {
        systemPrompt: words(5_000, "document"),
        chatHistory: [],
        userPrompt: "And then?",
      },
      rawHistory: [],
    });
    expect(result).toBeNull();
    expect(connector.streamGetChatCompletion).not.toHaveBeenCalled();
  });

  it("reports a failed summary and lets the chat go on without one", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const connector = chatConnector([], { promptWindowLimit: 4_000 });
    connector.streamGetChatCompletion.mockRejectedValue(
      new Error("model is down")
    );
    const response = fakeResponse();

    expect(
      await compact(connector, { response, uuid: "chat-uuid" })
    ).toBeNull();
    expect(WorkspaceChatSummary.create).not.toHaveBeenCalled();
    expect(response.chunks.at(-1)).toMatchObject({
      type: "chatCompactionFailed",
      close: false,
    });
  });

  it("stops without saving when the client stops the request", async () => {
    const response = fakeResponse();
    const connector = chatConnector([], { promptWindowLimit: 4_000 });
    connector.streamGetChatCompletion.mockImplementation(async () => {
      response.emit("close");
      return streamOf("Half a summ");
    });

    await expect(
      compact(connector, { response, uuid: "chat-uuid" })
    ).rejects.toThrow("Compaction was cancelled.");
    expect(WorkspaceChatSummary.create).not.toHaveBeenCalled();
  });
});

describe("sending a compacted conversation to the LLM", () => {
  const summary = { summary: "They talked about Paris.", lastChatId: 9 };

  it("leaves out the chats the summary covers", () => {
    expect(afterSummary(summary)).toEqual({ id: { gt: 9 } });
    expect(afterSummary(null)).toEqual({});
  });

  it("adds the summary to the end of the system prompt", () => {
    const prompt = appendChatSummary("You are helpful.", summary);
    expect(
      prompt.startsWith("You are helpful.\n\n<conversation_summary>")
    ).toBe(true);
    expect(prompt).toContain("They talked about Paris.");
    expect(appendChatSummary("You are helpful.", null)).toBe(
      "You are helpful."
    );
  });
});

describe("withSummaryMarkers", () => {
  const message = (chatId, role) => ({
    chatId,
    role,
    content: `${role} ${chatId}`,
  });
  const history = [1, 2, 3, 4].flatMap((id) => [
    message(id, "user"),
    message(id, "assistant"),
  ]);
  const summaryRow = (id, lastChatId) => ({
    id,
    lastChatId,
    summary: `summary ${id}`,
    chatCount: lastChatId,
    originalTokens: 100,
    summaryTokens: 10,
    createdAt: new Date(),
  });
  const layout = (marked) => marked.map((item) => item.content);

  it("returns the history untouched when the conversation was never compacted", async () => {
    WorkspaceChatSummary.forConversation.mockResolvedValue([]);
    expect(await withSummaryMarkers(history, { workspace })).toBe(history);
  });

  it("places the marker of a compaction that kept recent chats below those chats", async () => {
    // Chats 1 and 2 were summarized while chat 4 was being asked: 3 was kept.
    WorkspaceChatSummary.forConversation.mockResolvedValue([
      { ...summaryRow(1, 2), markerChatId: 3 },
    ]);

    const marked = await withSummaryMarkers(history, { workspace, thread });

    expect(layout(marked)).toEqual([
      "user 1",
      "assistant 1",
      "user 2",
      "assistant 2",
      "user 3",
      "assistant 3",
      "summary 1",
      "user 4",
      "assistant 4",
    ]);
  });

  it("places a marker after the last chat of each summary", async () => {
    WorkspaceChatSummary.forConversation.mockResolvedValue([
      summaryRow(1, 2),
      summaryRow(2, 4),
    ]);

    const marked = await withSummaryMarkers(history, { workspace, thread });

    expect(layout(marked)).toEqual([
      "user 1",
      "assistant 1",
      "user 2",
      "assistant 2",
      "summary 1",
      "user 3",
      "assistant 3",
      "user 4",
      "assistant 4",
      "summary 2",
    ]);
    expect(marked[4]).toMatchObject({
      type: "chatCompaction",
      uuid: "chat-compaction-1",
      chatCount: 2,
      originalTokens: 100,
      summaryTokens: 10,
    });
  });
});

describe("historyChatLimit", () => {
  const { historyChatLimit } = require("../../../utils/chats/compaction");

  it("loads the whole history of a conversation that is compacted", () => {
    expect(historyChatLimit({ messageHistoryOverflow: null })).toBeNull();
    expect(historyChatLimit({ messageHistoryOverflow: "compact" })).toBeNull();
  });

  it("loads only recent chats when the conversation is never compacted", () => {
    expect(historyChatLimit({ messageHistoryOverflow: "prune" })).toBe(100);
    // An API session has no summaries, whatever the workspace is set to.
    expect(
      historyChatLimit({ messageHistoryOverflow: null }, { compactable: false })
    ).toBe(100);
  });
});
