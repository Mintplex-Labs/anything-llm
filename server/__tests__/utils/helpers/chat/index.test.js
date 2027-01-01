// `utils/http` reaches the auth stack on require; this suite exercises none of it.
jest.mock("jsonwebtoken", () => ({}));

const { fillSourceWindow } = require("../../../../utils/helpers/chat");

function makeSource(id, extra = {}) {
  return { id, score: 0.5, text: `text-${id}`, ...extra };
}

function chatWithSources(sources) {
  return { response: JSON.stringify({ sources }) };
}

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

    it("leaves context empty when history only has a link without a passage", () => {
      const image = {
        chunkSource: "link://https://example.org/map",
        score: null,
        text: "",
      };
      const { sources, contextTexts } = fillSourceWindow({
        history: [chatWithSources([image])],
      });
      expect(sources).toEqual([]);
      expect(contextTexts).toEqual([]);
    });

    it("looks past blank text to fill the last slot with an older passage", () => {
      const { contextTexts } = fillSourceWindow({
        nDocs: 2,
        searchResults: [makeSource("hit")],
        history: [
          chatWithSources([makeSource("older")]),
          chatWithSources([makeSource("blank", { text: " \n\t" })]),
        ],
      });
      expect(contextTexts).toEqual(["text-hit", "text-older"]);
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
