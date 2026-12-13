// `utils/http` reaches the auth stack on require; this suite exercises none of it.
jest.mock("jsonwebtoken", () => ({}));
// `convertToPromptHistory` lazy-requires `utils/files`, which needs STORAGE_DIR and
// the prisma client at require time. The compressors only touch generated-image
// attachment lookups through it, which none of these fixtures use.
jest.mock("../../../../utils/files", () => ({
  generatedImageAttachments: () => [],
  chatHistoryAttachments: () => [],
}));

const {
  fillSourceWindow,
  messageArrayCompressor,
  messageStringCompressor,
} = require("../../../../utils/helpers/chat");
const { TokenManager } = require("../../../../utils/helpers/tiktoken");

const CANNONBALL_MARKER = "--prompt truncated for brevity--";
const tm = new TokenManager("gpt-4o");

// Build a string of roughly `n` tokens with a distinctive label baked in.
function tokensOfText(label, n) {
  return `${label} ${"alpha bravo charlie delta ".repeat(Math.ceil(n / 4))}`;
}

// history records exactly as `recentChatHistory` produces them: oldest first.
function makeHistoryRecord(n, { size = 40, sources = [] } = {}) {
  return {
    id: n,
    prompt: tokensOfText(`USER TURN ${n}:`, size),
    response: JSON.stringify({
      text: tokensOfText(`ASSISTANT TURN ${n}:`, size),
      sources,
      attachments: [],
    }),
  };
}

function makeSource(id, extra = {}) {
  return { id, score: 0.5, text: `text-${id}`, ...extra };
}

function chatWithSources(sources) {
  return { response: JSON.stringify({ sources }) };
}

const turnsIn = (messages) =>
  messages
    .filter((m) => m.role !== "system")
    .map((m) => `${m.role}:${(m.content.match(/TURN (\d+)/) || [])[1]}`);

beforeAll(() => jest.spyOn(console, "log").mockImplementation(() => {}));
afterAll(() => console.log.mockRestore());

describe("fillSourceWindow", () => {
  describe("input safety", () => {
    it("leaves the caller's history array in its original order", () => {
      const history = [
        chatWithSources([makeSource("oldest")]),
        chatWithSources([makeSource("middle")]),
        chatWithSources([makeSource("newest")]),
      ];
      const before = history.map((chat) => chat.response);

      fillSourceWindow({ nDocs: 4, searchResults: [], history });

      expect(history.map((chat) => chat.response)).toEqual(before);
    });

    it("returns a new sources array instead of the caller's searchResults", () => {
      const searchResults = [makeSource("a")];
      const full = fillSourceWindow({ nDocs: 1, searchResults, history: [] });
      const backfilled = fillSourceWindow({
        nDocs: 2,
        searchResults,
        history: [chatWithSources([makeSource("b")])],
      });

      expect(full.sources).not.toBe(searchResults);
      expect(backfilled.sources).not.toBe(searchResults);
      expect(searchResults).toEqual([makeSource("a")]);
    });
  });

  describe("window filling", () => {
    it("backfills from the most recent chat first", () => {
      const { sources } = fillSourceWindow({
        nDocs: 2,
        searchResults: [],
        history: [
          chatWithSources([makeSource("oldest")]),
          chatWithSources([makeSource("middle")]),
          chatWithSources([makeSource("newest")]),
        ],
      });

      expect(sources.map((s) => s.id)).toEqual(["newest", "middle"]);
    });

    it("does not backfill when searchResults already fill the window", () => {
      const searchResults = [makeSource("a"), makeSource("b")];
      const { sources, contextTexts } = fillSourceWindow({
        nDocs: 2,
        searchResults,
        history: [chatWithSources([makeSource("history-source")])],
      });

      expect(sources).toEqual(searchResults);
      expect(contextTexts).toEqual(["text-a", "text-b"]);
    });

    it("returns only searchResults when history is empty", () => {
      const { sources } = fillSourceWindow({
        nDocs: 4,
        searchResults: [makeSource("only")],
        history: [],
      });
      expect(sources.map((s) => s.id)).toEqual(["only"]);
    });

    it("defaults to a window of 4 documents", () => {
      const { sources } = fillSourceWindow({
        searchResults: [],
        history: [chatWithSources(["a", "b", "c", "d", "e"].map(makeSource))],
      });
      expect(sources).toHaveLength(4);
    });

    it("stops mid-chat once the window is full and keeps contextTexts 1:1", () => {
      const { sources, contextTexts } = fillSourceWindow({
        nDocs: 3,
        searchResults: [makeSource("hit")],
        history: [
          chatWithSources([makeSource("old-a")]),
          chatWithSources([
            makeSource("new-a"),
            makeSource("new-b"),
            makeSource("new-c"),
          ]),
        ],
      });

      expect(sources.map((s) => s.id)).toEqual(["hit", "new-a", "new-b"]);
      expect(contextTexts).toEqual(["text-hit", "text-new-a", "text-new-b"]);
    });

    it("returns a partial window when history cannot fill it", () => {
      const { sources } = fillSourceWindow({
        nDocs: 4,
        searchResults: [],
        history: [chatWithSources([makeSource("only")])],
      });
      expect(sources.map((s) => s.id)).toEqual(["only"]);
    });
  });

  describe("dedupe and filtering", () => {
    it("skips chunks already present in searchResults", () => {
      const { sources } = fillSourceWindow({
        nDocs: 2,
        searchResults: [makeSource("dupe")],
        history: [chatWithSources([makeSource("dupe"), makeSource("fresh")])],
      });
      expect(sources.map((s) => s.id)).toEqual(["dupe", "fresh"]);
    });

    it("adds a chunk cited in multiple chats only once, then keeps digging", () => {
      const { sources } = fillSourceWindow({
        nDocs: 3,
        searchResults: [],
        history: [
          chatWithSources([makeSource("repeat"), makeSource("deep")]),
          chatWithSources([makeSource("repeat"), makeSource("recent")]),
        ],
      });
      expect(sources.map((s) => s.id)).toEqual(["repeat", "recent", "deep"]);
    });

    // PGVector, Pinecone, Milvus, Astra and Chroma return the document metadata as
    // each source, so every chunk of a document carries that document's `id`.
    it("backfills other chunks of a document whose sources share the document id", () => {
      const chunk = (n) => makeSource("doc-1", { text: `doc-1 chunk ${n}` });
      const { contextTexts } = fillSourceWindow({
        nDocs: 4,
        searchResults: [chunk(1)],
        history: [
          chatWithSources([chunk(4)]),
          chatWithSources([chunk(1), chunk(2), chunk(3)]),
        ],
      });
      expect(contextTexts).toEqual([
        "doc-1 chunk 1",
        "doc-1 chunk 2",
        "doc-1 chunk 3",
        "doc-1 chunk 4",
      ]);
    });

    it("backfills chunks whose sources have no id", () => {
      const chunk = (n) => ({ score: 0.5, text: `chunk ${n}` });
      const { contextTexts } = fillSourceWindow({
        nDocs: 3,
        searchResults: [chunk(1)],
        history: [chatWithSources([chunk(3)]), chatWithSources([chunk(2)])],
      });
      expect(contextTexts).toEqual(["chunk 1", "chunk 2", "chunk 3"]);
    });

    it("adds a chunk repeated within one chat only once", () => {
      const { sources } = fillSourceWindow({
        nDocs: 3,
        searchResults: [],
        history: [
          chatWithSources([makeSource("a"), makeSource("a"), makeSource("b")]),
        ],
      });
      expect(sources.map((s) => s.id)).toEqual(["a", "b"]);
    });

    it("excludes sources from currently pinned documents (filterIdentifiers)", () => {
      const pinned = makeSource("pinned", {
        title: "pinned.txt",
        published: "2024-01-01",
      });
      const { sources } = fillSourceWindow({
        nDocs: 2,
        searchResults: [],
        history: [chatWithSources([pinned, makeSource("free")])],
        filterIdentifiers: ["title:pinned.txt-timestamp:2024-01-01"],
      });
      expect(sources.map((s) => s.id)).toEqual(["free"]);
    });

    it("excludes sources missing a score (previously pinned) or text property", () => {
      const noScore = { id: "no-score", text: "text-no-score" };
      const noText = { id: "no-text", score: 0.9 };
      const { sources } = fillSourceWindow({
        nDocs: 3,
        searchResults: [],
        history: [chatWithSources([noScore, noText, makeSource("valid")])],
      });
      expect(sources.map((s) => s.id)).toEqual(["valid"]);
    });

    it("keeps a source whose score is 0 — presence, not truthiness", () => {
      const { sources } = fillSourceWindow({
        nDocs: 1,
        searchResults: [],
        history: [chatWithSources([makeSource("zero", { score: 0 })])],
      });
      expect(sources.map((s) => s.id)).toEqual(["zero"]);
    });
  });

  describe("hostile history records", () => {
    it("skips malformed records without throwing and still fills from valid ones", () => {
      const { sources } = fillSourceWindow({
        nDocs: 2,
        searchResults: [],
        history: [
          chatWithSources([makeSource("valid")]),
          { response: "not json at all {{" },
          { response: null },
          {}, // no response key at all
          { response: JSON.stringify({ text: "no sources key" }) },
          { response: JSON.stringify({ sources: "not-an-array" }) },
          { response: JSON.stringify({ sources: [] }) },
        ],
      });
      expect(sources.map((s) => s.id)).toEqual(["valid"]);
    });
  });
});

describe("messageArrayCompressor", () => {
  const systemMsg = () => ({ role: "system", content: "You are helpful." });
  const userMsg = (content) => ({ role: "user", content });

  // The exact shape stream.js sends: [system, ...convertToPromptHistory(raw), user]
  function buildMessages(rawHistory, user) {
    const {
      convertToPromptHistory,
    } = require("../../../../utils/helpers/chat/responses");
    return [systemMsg(), ...convertToPromptHistory(rawHistory), userMsg(user)];
  }

  it("passes messages through untouched when the prompt fits the window", async () => {
    const rawHistory = [makeHistoryRecord(1), makeHistoryRecord(2)];
    const messages = buildMessages(rawHistory, "USER TURN 3: short question");
    const snapshot = JSON.parse(JSON.stringify(messages));
    const llm = {
      model: "gpt-4o",
      promptWindowLimit: () => tm.statsFrom(messages) + 601,
      limits: { history: 10_000, system: 10_000, user: 10_000 },
    };

    const result = await messageArrayCompressor(llm, messages, rawHistory);

    expect(result).toBe(messages);
    expect(result).toEqual(snapshot);
    expect(rawHistory.map((r) => r.id)).toEqual([1, 2]);
  });

  it("prunes the oldest turn before cutting the workspace prompt or compacted summary (#7625)", async () => {
    const rawHistory = [makeHistoryRecord(1), makeHistoryRecord(2)];
    const messages = buildMessages(rawHistory, "USER TURN 3: short");
    const system = [
      tokensOfText("Workspace instructions", 400),
      "<conversation_summary>",
      tokensOfText("Earlier decisions", 400),
      "</conversation_summary>",
      "Context:\n[CONTEXT 0]:\nDocument text\n[END CONTEXT 0]",
    ].join("\n");
    messages[0].content = system;
    const expected = [messages[0], ...messages.slice(3)];
    const window = tm.statsFrom(expected) + 600;
    const llm = {
      model: "gpt-4o",
      promptWindowLimit: () => window,
      limits: { history: 200, system: 200, user: 1000 },
    };

    const result = await messageArrayCompressor(llm, messages, rawHistory);

    expect(result[0].content).toBe(system);
    expect(result).toEqual(expected);
    expect(messages).toHaveLength(6);
    expect(rawHistory.map((r) => r.id)).toEqual([1, 2]);
  });

  it.each([
    [
      "an emulated system prompt",
      [userMsg("Instructions"), { role: "assistant", content: "Okay." }],
    ],
    ["no system prompt", []],
  ])("keeps the current image and handles %s", async (_label, prefix) => {
    const rawHistory = [makeHistoryRecord(1)];
    const content = [
      { type: "text", text: "What is this?" },
      { type: "image_url", image_url: { url: "data:image/png;base64,AAAA" } },
    ];
    const chatHistory = buildMessages(rawHistory, content).slice(1, -1);
    const messages = [...prefix, ...chatHistory, userMsg(content)];
    const expected = [...prefix, userMsg(content)];
    const llm = {
      model: "gpt-4o",
      promptWindowLimit: () => tm.statsFrom(expected) + 600,
      limits: { history: 100, system: 100, user: 500 },
    };

    const result = await messageArrayCompressor(llm, messages, rawHistory, {
      chatHistory,
    });
    expect(result).toEqual(expected);
  });

  it("lets an oversized user prompt hijack the thread: single cannonballed message", async () => {
    const head = "HEAD_SENTINEL";
    const tail = "TAIL_SENTINEL";
    const prompt = `${head} ${tokensOfText("", 2000)} MIDDLE_SENTINEL ${tokensOfText("", 2000)} ${tail}`;
    const messages = [systemMsg(), userMsg(prompt)];
    const llm = {
      model: "gpt-4o",
      promptWindowLimit: () => 3000,
      limits: { history: 450, system: 450, user: 2100 },
    };

    const result = await messageArrayCompressor(llm, messages, []);

    expect(result).toHaveLength(1);
    expect(result[0].role).toBe("user");
    expect(result[0].content).toContain(CANNONBALL_MARKER);
    // middle-out truncation: both ends survive, the middle does not
    expect(result[0].content).toContain(head);
    expect(result[0].content).toContain(tail);
    expect(result[0].content).not.toContain("MIDDLE_SENTINEL");
    // must actually fit: 80% of window plus room for the marker
    expect(tm.countFromString(result[0].content)).toBeLessThan(3000);
  });

  it("cannonballs the text of an oversized prompt with an image and keeps the image", async () => {
    const image = {
      type: "image_url",
      image_url: { url: "data:image/png;base64,AAAA" },
    };
    const prompt = `HEAD_SENTINEL ${tokensOfText("", 2000)} MIDDLE_SENTINEL ${tokensOfText("", 2000)} TAIL_SENTINEL`;
    const messages = [
      systemMsg(),
      userMsg([{ type: "text", text: prompt }, image]),
    ];
    const llm = {
      model: "gpt-4o",
      promptWindowLimit: () => 3000,
      limits: { history: 450, system: 450, user: 2100 },
    };

    const result = await messageArrayCompressor(llm, messages, []);

    expect(result).toHaveLength(1);
    const [text, keptImage] = result[0].content;
    expect(keptImage).toBe(image);
    expect(text.text).toContain(CANNONBALL_MARKER);
    expect(text.text).toContain("HEAD_SENTINEL");
    expect(text.text).toContain("TAIL_SENTINEL");
    expect(text.text).not.toContain("MIDDLE_SENTINEL");
    expect(tm.countFromContent(result[0].content)).toBeLessThan(3000);
  });

  it("keeps top-level images when cannonballing an oversized user prompt", async () => {
    const images = ["AAAA", "BBBB"];
    const prompt = `HEAD_SENTINEL ${tokensOfText("", 2000)} MIDDLE_SENTINEL ${tokensOfText("", 2000)} TAIL_SENTINEL`;
    const user = { role: "user", content: prompt, images };
    const llm = {
      model: "gpt-4o",
      promptWindowLimit: () => 3000,
      limits: { history: 450, system: 450, user: 2100 },
    };

    const result = await messageArrayCompressor(llm, [systemMsg(), user], []);

    expect(result).toHaveLength(1);
    expect(result[0].images).toEqual(images);
    expect(result[0].role).toBe("user");
    expect(result[0].content).toContain(CANNONBALL_MARKER);
    expect(result[0].content).toContain("HEAD_SENTINEL");
    expect(result[0].content).toContain("TAIL_SENTINEL");
    expect(result[0].content).not.toContain("MIDDLE_SENTINEL");
    expect(tm.countFromString(result[0].content)).toBeLessThan(3000);
    expect(user.content).toBe(prompt);
  });

  it("keeps the most recent history pairs, in chronological order, when over the window", async () => {
    const rawHistory = [1, 2, 3, 4, 5, 6].map((n) =>
      makeHistoryRecord(n, { size: 100 })
    );
    const user = "USER TURN 7: what did I just say?";
    const messages = buildMessages(rawHistory, user);
    // Size the window for the two newest complete turns and the reply.
    const window = tm.statsFrom([messages[0], ...messages.slice(-5)]) + 600;
    const llm = {
      model: "gpt-4o",
      promptWindowLimit: () => window,
      limits: { history: 450, system: 450, user: 2100 },
    };

    const result = await messageArrayCompressor(llm, messages, rawHistory);

    // system and user prompt pass through verbatim, history is trimmed to the
    // NEWEST pairs and stays oldest-to-newest. This is the user-facing contract
    // issue #6228 showed being violated.
    expect(result[0]).toEqual(systemMsg());
    expect(result[result.length - 1].content).toBe(user);
    expect(turnsIn(result)).toEqual([
      "user:5",
      "assistant:5",
      "user:6",
      "assistant:6",
      "user:7",
    ]);
  });

  it("regression #6228: fillSourceWindow backfill must not change what the compressor keeps", async () => {
    const build = () =>
      [1, 2, 3, 4, 5, 6].map((n) => makeHistoryRecord(n, { size: 100 }));
    const pairTokens =
      tm.countFromString(build()[0].prompt) +
      tm.countFromString(JSON.parse(build()[0].response).text);
    const user = "USER TURN 7: what did I just say?";
    const llmFor = (messages) => ({
      model: "gpt-4o",
      promptWindowLimit: () => tm.statsFrom(messages),
      limits: {
        history: Math.ceil(pairTokens * 2.5),
        system: 10_000,
        user: 100_000,
      },
    });

    // Control: compressor with no backfill having run.
    const controlHistory = build();
    const controlMessages = buildMessages(controlHistory, user);
    const control = await messageArrayCompressor(
      llmFor(controlMessages),
      controlMessages,
      controlHistory
    );

    // The stream.js sequence: backfill reads rawHistory, the SAME array then
    // feeds the compressor. Before the fix this kept the oldest turns, reversed.
    const rawHistory = build();
    fillSourceWindow({ nDocs: 4, searchResults: [], history: rawHistory });
    const messages = buildMessages(rawHistory, user);
    const result = await messageArrayCompressor(
      llmFor(messages),
      messages,
      rawHistory
    );

    expect(turnsIn(result)).toEqual(turnsIn(control));
  });

  it("drops a whole oversized turn without leaving a partial reply", async () => {
    const rawHistory = [makeHistoryRecord(1, { size: 400 })];
    const messages = buildMessages(rawHistory, "USER TURN 2: short");
    const expected = [messages[0], messages.at(-1)];
    const llm = {
      model: "gpt-4o",
      promptWindowLimit: () => 1000,
      limits: { history: 300, system: 150, user: 700 },
    };

    const result = await messageArrayCompressor(llm, messages, rawHistory);
    expect(result).toEqual(expected);
  });

  it("preserves the latest three turns when the oldest does not fit", async () => {
    const rawHistory = [
      {
        id: 1,
        prompt: tokensOfText("USER TURN 1:", 500),
        response: JSON.stringify({
          text: "ASSISTANT TURN 1: brief",
          sources: [],
          attachments: [],
        }),
      },
      makeHistoryRecord(2, { size: 30 }),
      makeHistoryRecord(3, { size: 30 }),
      makeHistoryRecord(4, { size: 30 }),
    ];
    const messages = buildMessages(rawHistory, "USER TURN 5: short");
    const window = tm.statsFrom([messages[0], ...messages.slice(3)]) + 600;
    const llm = {
      model: "gpt-4o",
      promptWindowLimit: () => window,
      limits: { history: 200, system: 200, user: 900 },
    };

    const result = await messageArrayCompressor(llm, messages, rawHistory);

    expect(turnsIn(result)).toEqual([
      "user:2",
      "assistant:2",
      "user:3",
      "assistant:3",
      "user:4",
      "assistant:4",
      "user:5",
    ]);
  });

  describe("regression #6737: history records convertToPromptHistory skips", () => {
    it.each([
      ["a null response text", { response: JSON.stringify({ text: null }) }],
      ["a null prompt", { prompt: null }],
      ["an unanswered prompt", { response: JSON.stringify({ text: "" }) }],
    ])(
      "skips a record with %s instead of throwing",
      async (_label, corrupt) => {
        const rawHistory = [
          makeHistoryRecord(1),
          { ...makeHistoryRecord(2), ...corrupt },
          makeHistoryRecord(3),
        ];
        const messages = buildMessages(rawHistory, "USER TURN 4: short");
        const llm = {
          model: "gpt-4o",
          promptWindowLimit: () => tm.statsFrom(messages), // force compression
          limits: { history: 10_000, system: 10_000, user: 100_000 },
        };

        const result = await messageArrayCompressor(llm, messages, rawHistory);

        expect(turnsIn(result)).toEqual([
          "user:1",
          "assistant:1",
          "user:3",
          "assistant:3",
          "user:4",
        ]);
      }
    );

    it("does not let a skipped record take one of the 3 most recent pair slots", async () => {
      // The newest record is skipped, so turn 1 is the 3rd most recent usable
      // pair. It is oversized but fits once cannonballed, so it must be kept.
      const rawHistory = [
        {
          id: 1,
          prompt: tokensOfText("USER TURN 1:", 500),
          response: JSON.stringify({
            text: "ASSISTANT TURN 1: brief",
            sources: [],
            attachments: [],
          }),
        },
        makeHistoryRecord(2, { size: 30 }),
        makeHistoryRecord(3, { size: 30 }),
        {
          ...makeHistoryRecord(4, { size: 30 }),
          response: JSON.stringify({ text: null }),
        },
      ];
      const smallPair =
        tm.countFromString(rawHistory[1].prompt) +
        tm.countFromString(JSON.parse(rawHistory[1].response).text);
      const messages = buildMessages(rawHistory, "USER TURN 5: short");
      // Exercise the fallback: even without history the system prompt
      // and current question leave less than 600 tokens for the reply.
      messages[0].content = tokensOfText("Instructions", 1200);
      const llm = {
        model: "gpt-4o",
        promptWindowLimit: () => 1800,
        limits: { history: smallPair * 2 + 400, system: 300, user: 1200 },
      };

      const result = await messageArrayCompressor(llm, messages, rawHistory);

      expect(turnsIn(result)).toEqual([
        "user:1",
        "assistant:1",
        "user:2",
        "assistant:2",
        "user:3",
        "assistant:3",
        "user:5",
      ]);
      expect(result[1].content).toContain(CANNONBALL_MARKER);
    });
  });

  it("cannonballs a system prompt over its limit but keeps its Context section", async () => {
    const rawHistory = [];
    const context = tokensOfText("CONTEXT_SENTINEL", 600);
    const messages = [
      {
        role: "system",
        content: `INSTRUCTION_SENTINEL be helpful\nContext:${context}`,
      },
      userMsg("USER TURN 1: short"),
    ];
    const llm = {
      model: "gpt-4o",
      promptWindowLimit: () => tm.statsFrom(messages),
      limits: { history: 450, system: 300, user: 100_000 },
    };

    const result = await messageArrayCompressor(llm, messages, rawHistory);
    const system = result[0];

    expect(system.role).toBe("system");
    // instruction is under 25% of the system limit so it survives intact,
    // context is over 75% so it gets cannonballed but is still present.
    expect(system.content).toContain("INSTRUCTION_SENTINEL");
    expect(system.content).toContain("Context:");
    expect(system.content).toContain(CANNONBALL_MARKER);
    expect(tm.countFromString(system.content)).toBeLessThan(
      tm.countFromString(messages[0]?.content || context)
    );
  });

  it("counts the text of a prompt with an image when it decides to compress", async () => {
    const rawHistory = [1, 2, 3].map((n) =>
      makeHistoryRecord(n, { size: 100 })
    );
    const content = [
      { type: "text", text: tokensOfText("USER TURN 4:", 2000) },
      { type: "image_url", image_url: { url: "data:image/png;base64,AAAA" } },
    ];
    const messages = buildMessages(rawHistory, content);
    const llm = {
      model: "gpt-4o",
      promptWindowLimit: () => 4000,
      limits: { history: 400, system: 10_000, user: 10_000 },
    };

    const result = await messageArrayCompressor(llm, messages, rawHistory);

    expect(turnsIn(result.slice(0, -1))).toEqual(["user:3", "assistant:3"]);
    expect(result.at(-1).content).toBe(content);
  });

  describe("a system prompt whose text contains another `Context:`", () => {
    // The exact context block every provider's #appendContext builds.
    const appendContext = (texts) => {
      if (!texts.length) return "";
      return (
        "\nContext:\n" +
        texts
          .map((text, i) => `[CONTEXT ${i}]:\n${text}\n[END CONTEXT ${i}]\n\n`)
          .join("")
      );
    };

    async function compressSystem(systemPrompt, contextTexts) {
      const messages = [
        { role: "system", content: systemPrompt + appendContext(contextTexts) },
        userMsg("USER TURN 1: short"),
      ];
      const llm = {
        model: "gpt-4o",
        promptWindowLimit: () => tm.statsFrom(messages),
        limits: { history: 450, system: 300, user: 100_000 },
      };
      const [system] = await messageArrayCompressor(llm, messages, []);
      return system.content;
    }

    it("keeps the chunks after a document chunk that says `Context:`", async () => {
      const content = await compressSystem("You are helpful.", [
        `Background Context: ${tokensOfText("FIRST_CHUNK", 60)}`,
        tokensOfText("MIDDLE_CHUNK", 200),
        tokensOfText("LAST_CHUNK", 200),
      ]);

      // The context is cannonballed through the middle, so its two ends survive.
      expect(content).toContain(CANNONBALL_MARKER);
      expect(content).toContain("[CONTEXT 0]");
      expect(content).toContain("[END CONTEXT 2]");
    });

    it("keeps the documents when the workspace prompt says `Context:`", async () => {
      const content = await compressSystem(
        "Answer only from the Context: below.",
        [tokensOfText("FIRST_CHUNK", 300), tokensOfText("LAST_CHUNK", 300)]
      );

      expect(content).toContain("Answer only from the Context: below.");
      expect(content).toContain("FIRST_CHUNK");
      expect(content).toContain("[END CONTEXT 1]");
    });

    it("treats the whole message as prompt when no context was retrieved", async () => {
      const content = await compressSystem(
        `Use the Context: ${tokensOfText("INSTRUCTIONS", 400)}`,
        []
      );

      // Without a [CONTEXT 0] block there is nothing to split off, so the
      // prompt's own "Context:" stays in place and is not relabelled as context.
      expect(content.startsWith("Use the Context: INSTRUCTIONS")).toBe(true);
      expect(content).not.toContain("\nContext:");
      expect(content).toContain(CANNONBALL_MARKER);
    });
  });
});

describe("messageStringCompressor", () => {
  // Minimal string-completion LLM: prompt construction mirrors the providers'
  // template approach (system + context + history + user in one string).
  function makeLLM({ window, limits }) {
    return {
      model: "gpt-4o",
      promptWindowLimit: () => window,
      limits,
      constructPrompt: ({
        systemPrompt = "",
        contextTexts = [],
        chatHistory = [],
        userPrompt = "",
        attachments = [],
      }) =>
        [
          systemPrompt,
          ...contextTexts,
          ...chatHistory.map((m) => `${m.role}: ${m.content}`),
          `user: ${userPrompt}`,
          ...attachments.map((a) => `[attachment: ${a.name}]`),
        ].join("\n"),
    };
  }

  it("returns the constructed prompt untouched when it fits the window", async () => {
    const promptArgs = {
      systemPrompt: "You are helpful.",
      userPrompt: "USER TURN 1: short",
      contextTexts: ["some context"],
      chatHistory: [],
    };
    const llm = makeLLM({
      window: 10_000,
      limits: { history: 450, system: 450, user: 7_000 },
    });

    const result = await messageStringCompressor(llm, promptArgs, []);
    expect(result).toBe(llm.constructPrompt(promptArgs));
  });

  it("keeps the full summary, context and attachment when only the history overflows (#7625)", async () => {
    const rawHistory = [1, 2, 3].map((n) => makeHistoryRecord(n));
    const {
      convertToPromptHistory,
    } = require("../../../../utils/helpers/chat/responses");
    const promptArgs = {
      systemPrompt:
        tokensOfText("<conversation_summary>", 500) + "</conversation_summary>",
      userPrompt: "What changed?",
      contextTexts: ["Retrieved text"],
      attachments: [{ name: "chart.png" }],
      chatHistory: convertToPromptHistory(rawHistory),
    };
    const expected = makeLLM({}).constructPrompt({
      ...promptArgs,
      chatHistory: promptArgs.chatHistory.slice(4),
    });
    const llm = makeLLM({
      window: tm.statsFrom(expected) + 600,
      limits: { history: 200, system: 200, user: 1000 },
    });

    const result = await messageStringCompressor(llm, promptArgs, rawHistory);

    expect(result).toBe(expected);
    expect(promptArgs.chatHistory).toHaveLength(6);
  });

  it("lets an oversized user prompt hijack the whole prompt", async () => {
    const promptArgs = {
      systemPrompt: "SYSTEM_SENTINEL you are helpful",
      userPrompt: tokensOfText("HUGE", 4000),
      contextTexts: [],
      chatHistory: [],
    };
    const llm = makeLLM({
      window: 3000,
      limits: { history: 450, system: 450, user: 2100 },
    });

    const result = await messageStringCompressor(llm, promptArgs, []);

    expect(result).toContain(CANNONBALL_MARKER);
    expect(result).not.toContain("SYSTEM_SENTINEL");
  });

  it("keeps the newest history in chronological order when over the window", async () => {
    const rawHistory = [1, 2, 3, 4].map((n) =>
      makeHistoryRecord(n, { size: 100 })
    );
    const pairTokens =
      tm.countFromString(rawHistory[0].prompt) +
      tm.countFromString(JSON.parse(rawHistory[0].response).text);
    const promptArgs = {
      systemPrompt: "You are helpful.",
      userPrompt: "USER TURN 5: short",
      contextTexts: [],
      chatHistory: rawHistory.map((r) => ({ role: "user", content: r.prompt })),
    };
    const llm = makeLLM({
      window: 100, // guaranteed overflow
      limits: {
        history: Math.ceil(pairTokens * 2.5),
        system: 10_000,
        user: 100_000,
      },
    });

    const result = await messageStringCompressor(llm, promptArgs, rawHistory);

    const turnOrder = [
      ...result.matchAll(/(user|assistant): (?:USER|ASSISTANT) TURN (\d)/g),
    ].map((m) => `${m[1]}:${m[2]}`);
    expect(turnOrder).toEqual([
      "user:3",
      "assistant:3",
      "user:4",
      "assistant:4",
      "user:5",
    ]);
  });

  it.each([
    ["a null response text", { response: JSON.stringify({ text: null }) }],
    ["a null prompt", { prompt: null }],
  ])(
    "regression #6737: skips a history record with %s instead of throwing",
    async (_label, corrupt) => {
      const rawHistory = [
        makeHistoryRecord(1),
        { ...makeHistoryRecord(2), ...corrupt },
        makeHistoryRecord(3),
      ];
      const promptArgs = {
        systemPrompt: "You are helpful.",
        userPrompt: "USER TURN 4: short",
        contextTexts: [],
        chatHistory: [],
      };
      const llm = makeLLM({
        window: 100, // guaranteed overflow
        limits: { history: 10_000, system: 10_000, user: 100_000 },
      });

      const result = await messageStringCompressor(llm, promptArgs, rawHistory);

      const turnOrder = [
        ...result.matchAll(/(user|assistant): (?:USER|ASSISTANT) TURN (\d)/g),
      ].map((m) => `${m[1]}:${m[2]}`);
      expect(turnOrder).toEqual([
        "user:1",
        "assistant:1",
        "user:3",
        "assistant:3",
        "user:4",
      ]);
    }
  );

  it("regression #6737: does not let a skipped record take one of the 3 most recent pair slots", async () => {
    // The newest record is skipped, so turn 1 is the 3rd most recent usable
    // pair. It is oversized but fits once cannonballed, so it must be kept.
    const rawHistory = [
      {
        id: 1,
        prompt: tokensOfText("USER TURN 1:", 500),
        response: JSON.stringify({
          text: "ASSISTANT TURN 1: brief",
          sources: [],
          attachments: [],
        }),
      },
      makeHistoryRecord(2, { size: 30 }),
      makeHistoryRecord(3, { size: 30 }),
      {
        ...makeHistoryRecord(4, { size: 30 }),
        response: JSON.stringify({ text: null }),
      },
    ];
    const smallPair =
      tm.countFromString(rawHistory[1].prompt) +
      tm.countFromString(JSON.parse(rawHistory[1].response).text);
    const promptArgs = {
      systemPrompt: "You are helpful.",
      userPrompt: "USER TURN 5: short",
      contextTexts: [],
      chatHistory: [],
    };
    const llm = makeLLM({
      window: 100, // guaranteed overflow
      limits: { history: smallPair * 2 + 400, system: 10_000, user: 100_000 },
    });

    const result = await messageStringCompressor(llm, promptArgs, rawHistory);

    const turnOrder = [
      ...result.matchAll(/(user|assistant): (?:USER|ASSISTANT) TURN (\d)/g),
    ].map((m) => `${m[1]}:${m[2]}`);
    expect(turnOrder).toEqual([
      "user:1",
      "assistant:1",
      "user:2",
      "assistant:2",
      "user:3",
      "assistant:3",
      "user:5",
    ]);
    expect(result).toContain(CANNONBALL_MARKER);
  });

  it("cannonballs a system prompt over its limit", async () => {
    const promptArgs = {
      systemPrompt: tokensOfText("SYSTEM_HEAD", 800) + " SYSTEM_TAIL",
      userPrompt: "USER TURN 1: short",
      contextTexts: [],
      chatHistory: [],
    };
    const llm = makeLLM({
      window: 100, // guaranteed overflow
      limits: { history: 450, system: 300, user: 100_000 },
    });

    const result = await messageStringCompressor(llm, promptArgs, []);

    expect(result).toContain(CANNONBALL_MARKER);
    expect(result).toContain("SYSTEM_HEAD");
    expect(result).toContain("SYSTEM_TAIL");
    expect(result).toContain("user: USER TURN 1: short");
  });

  describe("the current turn's attachments", () => {
    const attachments = [
      { name: "chart.png", mime: "image/png", contentString: "data:..." },
    ];

    it("are kept when history and system are compressed", async () => {
      const rawHistory = [1, 2].map((n) => makeHistoryRecord(n, { size: 100 }));
      const promptArgs = {
        systemPrompt: tokensOfText("SYSTEM", 800),
        userPrompt: "USER TURN 3: what is in this chart?",
        contextTexts: [],
        chatHistory: [],
        attachments,
      };
      const llm = makeLLM({
        window: 100, // guaranteed overflow
        limits: { history: 450, system: 300, user: 100_000 },
      });

      const result = await messageStringCompressor(llm, promptArgs, rawHistory);

      expect(result).toContain(CANNONBALL_MARKER);
      expect(result).toContain("[attachment: chart.png]");
    });

    it("are kept when an oversized user prompt hijacks the prompt", async () => {
      const promptArgs = {
        systemPrompt: "SYSTEM_SENTINEL you are helpful",
        userPrompt: tokensOfText("HUGE", 4000),
        contextTexts: [],
        chatHistory: [],
        attachments,
      };
      const llm = makeLLM({
        window: 3000,
        limits: { history: 450, system: 450, user: 2100 },
      });

      const result = await messageStringCompressor(llm, promptArgs, []);

      expect(result).not.toContain("SYSTEM_SENTINEL");
      expect(result).toContain("[attachment: chart.png]");
    });
  });
});
