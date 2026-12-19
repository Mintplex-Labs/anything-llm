/* eslint-env jest, node */
jest.mock("epub2", () => ({ EPub: { createAsync: jest.fn() } }));
jest.mock("../../../utils/files", () => ({
  createdDate: jest.fn(() => "2026-12-18"),
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(({ data }) => data),
}));
jest.mock("../../../utils/tokenizer", () => ({
  tokenizeString: jest.fn(() => 7),
}));

const { EPub } = require("epub2");
const asEPub = require("../../../processSingleFile/convert/asEPub");

beforeAll(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
});
afterAll(() => jest.restoreAllMocks());

// Converts one chapter of HTML the way an uploaded .epub is converted.
async function textOf(html) {
  EPub.createAsync.mockResolvedValue({
    flow: [{ id: "chapter-1" }],
    getChapterRawAsync: async () => html,
  });
  const { documents } = await asEPub({
    fullFilePath: "/tmp/book.epub",
    filename: "book.epub",
  });
  return documents[0].pageContent;
}

describe("asEPub", () => {
  test("keeps a paragraph and a table row on one line each", async () => {
    const sentence =
      "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness.";
    expect(
      await textOf(
        `<p>${sentence}</p><table><tr><td>Chapter</td><td>${sentence}</td></tr></table>`
      )
    ).toBe(`${sentence}\n\nChapter | ${sentence}`);
  });
});
