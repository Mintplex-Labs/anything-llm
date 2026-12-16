/* eslint-env jest, node */

jest.mock("epub2", () => ({
  EPub: { createAsync: jest.fn() },
}));
jest.mock("../../../utils/files", () => ({
  createdDate: jest.fn(() => "2026-12-16"),
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(({ data }) => ({
    ...data,
    location: "custom-documents/book.json",
  })),
}));
jest.mock("../../../utils/tokenizer", () => ({
  tokenizeString: jest.fn(() => 7),
}));

const { EPub } = require("epub2");
const asEPub = require("../../../processSingleFile/convert/asEPub");

beforeAll(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => jest.restoreAllMocks());

// Converts a book with one chapter of the given HTML and returns its text.
async function textOfChapter(html) {
  EPub.createAsync.mockResolvedValue({
    flow: [{ id: "chapter-1" }],
    getChapterRawAsync: jest.fn(async () => html),
  });
  const { documents } = await asEPub({
    fullFilePath: "/tmp/book.epub",
    filename: "book.epub",
    options: { absolutePath: true },
  });
  return documents[0]?.pageContent;
}

describe("asEPub", () => {
  test("keeps the cells of a table apart", async () => {
    const text = await textOfChapter(
      "<h2>Prices</h2><table><tr><th>Item</th><th>Price</th></tr><tr><td>Rent</td><td>900</td></tr><tr><td>Power</td><td>120</td></tr></table>"
    );

    expect(text).toContain("Item    Price\nRent    900\nPower   120");
    expect(text).not.toContain("ItemPrice");
  });
});
