/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");
const xlsx = require("node-xlsx").default;

jest.mock("../../../utils/files", () => ({
  createdDate: jest.fn(() => "2026-12-24"),
  trashFile: jest.fn(),
  documentsFolder: "/tmp/unused",
  writeToServerDocuments: jest.fn(({ data }) => ({
    ...data,
    location: "custom-documents/doc.json",
  })),
}));
jest.mock("../../../utils/tokenizer", () => ({
  tokenizeString: jest.fn(() => 7),
}));

const asXlsx = require("../../../processSingleFile/convert/asXlsx");

let dir;
beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "asXlsx-"));
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => {
  fs.rmSync(dir, { recursive: true, force: true });
  jest.restoreAllMocks();
});

// A sheet that has formatted cells but no values, as Excel saves a sheet the
// user styled (borders, fills) without typing into: its range is set, so it
// parses as rows with no cells.
const formattedBlankSheet = (name) => ({
  name,
  data: [],
  options: { "!ref": "A1:C4" },
});

function writeWorkbook(sheets) {
  const fullFilePath = path.join(dir, "book.xlsx");
  fs.writeFileSync(fullFilePath, xlsx.build(sheets));
  return fullFilePath;
}

describe("asXlsx", () => {
  test("a workbook whose only sheet has no values is not converted", async () => {
    const fullFilePath = writeWorkbook([formattedBlankSheet("Blank")]);
    const result = await asXlsx({
      fullFilePath,
      filename: "book.xlsx",
      options: { parseOnly: true },
    });
    expect(result.success).toBe(false);
    expect(result.documents).toEqual([]);
  });

  test("sheets with no values are left out of the document", async () => {
    const fullFilePath = writeWorkbook([
      {
        name: "Data",
        data: [
          ["name", "qty"],
          ["apple", 3],
        ],
      },
      formattedBlankSheet("Blank"),
    ]);
    const { success, documents } = await asXlsx({
      fullFilePath,
      filename: "book.xlsx",
      options: { parseOnly: true },
    });
    expect(success).toBe(true);
    expect(documents).toHaveLength(1);
    expect(documents[0].title).toBe("book.xlsx (Sheet: Data)");
    expect(documents[0].pageContent).toBe("\nSheet: Data\nname,qty\napple,3");
  });
});
