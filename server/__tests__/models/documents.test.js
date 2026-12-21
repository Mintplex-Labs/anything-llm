/* eslint-env jest, node */
const { Document } = require("../../models/documents");
const { Workspace } = require("../../models/workspace");

const wsA = { id: 1, slug: "ws-a" };
const wsB = { id: 2, slug: "ws-b" };

const ok = (doc) => ({ failedToEmbed: [], errors: [], embedded: [doc] });
const fail = (doc, error = "Vector DB error") => ({
  failedToEmbed: [doc],
  errors: [error],
  embedded: [],
});

describe("Document.api.uploadToWorkspace", () => {
  let addDocuments;

  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  /**
   * @param {Array<{id: number, slug: string}>} workspaces - workspaces returned by Workspace.where
   * @param {(workspace: {slug: string}, doc: string) => object} resolver - embed result per workspace and document
   */
  function setup(workspaces, resolver) {
    jest.spyOn(Workspace, "where").mockResolvedValue(workspaces);
    addDocuments = jest
      .spyOn(Document, "addDocuments")
      .mockImplementation(async (workspace, [doc]) => resolver(workspace, doc));
  }

  it("reports partial when one document embeds in the first workspace but fails in the second", async () => {
    setup([wsA, wsB], (ws, doc) => (ws.slug === "ws-a" ? ok(doc) : fail(doc)));

    const result = await Document.api.uploadToWorkspace("ws-a,ws-b", [
      "doc1.json",
    ]);

    expect(result).toEqual({
      success: false,
      partial: true,
      error: expect.stringContaining("ws-b"),
    });
    expect(addDocuments).toHaveBeenCalledTimes(2);
  });

  it("reports partial when every document embeds in the first workspace but fails in the second", async () => {
    setup([wsA, wsB], (ws, doc) => (ws.slug === "ws-a" ? ok(doc) : fail(doc)));

    const result = await Document.api.uploadToWorkspace("ws-a,ws-b", [
      "doc1.json",
      "doc2.json",
    ]);

    expect(result).toEqual({
      success: false,
      partial: true,
      error: expect.stringContaining("doc1.json"),
    });
    expect(result.error).toContain("doc2.json");
  });

  it("is not partial when every document fails in the first workspace, and stops before the second", async () => {
    setup([wsA, wsB], (_ws, doc) => fail(doc));

    const result = await Document.api.uploadToWorkspace("ws-a,ws-b", [
      "doc1.json",
      "doc2.json",
    ]);

    expect(result).toEqual({
      success: false,
      partial: false,
      error: expect.stringContaining("ws-a"),
    });
    // One attempt per document - the failure in ws-a must skip ws-b.
    expect(addDocuments).toHaveBeenCalledTimes(2);
    expect(addDocuments.mock.calls.map(([ws]) => ws.slug)).toEqual([
      "ws-a",
      "ws-a",
    ]);
  });

  it("succeeds without partial when every document embeds in every workspace", async () => {
    setup([wsA, wsB], (_ws, doc) => ok(doc));

    const result = await Document.api.uploadToWorkspace("ws-a,ws-b", [
      "doc1.json",
      "doc2.json",
    ]);

    expect(result).toEqual({ success: true, partial: false, error: null });
    expect(addDocuments).toHaveBeenCalledTimes(4);
  });

  it("reports partial when one of two documents fails in a single workspace", async () => {
    setup([wsA], (_ws, doc) => (doc === "doc1.json" ? ok(doc) : fail(doc)));

    const result = await Document.api.uploadToWorkspace("ws-a", [
      "doc1.json",
      "doc2.json",
    ]);

    expect(result).toEqual({
      success: false,
      partial: true,
      error: expect.stringContaining("doc2.json"),
    });
    expect(result.error).not.toContain("doc1.json");
  });
});
