/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");
const xlsx = require("node-xlsx").default;

const mockDocumentsFolder = path.join(
  os.tmpdir(),
  `asXlsx-documents-${process.pid}`
);
jest.mock("../../../utils/files", () => ({
  createdDate: jest.fn(() => "2026-12-30"),
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(
    ({ data, filename, destinationOverride }) => ({
      ...data,
      filename,
      destinationOverride,
    })
  ),
  documentsFolder: mockDocumentsFolder,
}));
jest.mock("../../../utils/tokenizer", () => ({
  tokenizeString: jest.fn(() => 7),
}));

const { trashFile, writeToServerDocuments } = require("../../../utils/files");
const asXlsx = require("../../../processSingleFile/convert/asXlsx");

let dir;
beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "asXlsx-"));
});
afterAll(() => {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(mockDocumentsFolder, { recursive: true, force: true });
});
beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  jest.restoreAllMocks();
});

function writeBook(sheets) {
  const fullFilePath = path.join(dir, "book.xlsx");
  fs.writeFileSync(fullFilePath, xlsx.build(sheets));
  return fullFilePath;
}

// A sheet whose cells were formatted (borders, fills) but never filled in keeps
// its range, so it parses as rows of empty cells.
const formattedBlankSheet = (name) => ({
  name,
  data: [],
  options: { "!ref": "A1:C4" },
});

// Imports a one-cell workbook and returns the cell's text.
async function importCell(v, z) {
  const cell = typeof v === "number" ? { t: "n", v, z } : { t: "s", v, z };
  const { documents } = await asXlsx({
    fullFilePath: writeBook([{ name: "S", data: [[cell]] }]),
    filename: "book.xlsx",
    options: { parseOnly: true },
  });
  return documents[0].pageContent.replace("\nSheet: S\n", "");
}

const ACCOUNTING =
  '_("$"* #,##0.00_);_("$"* \\(#,##0.00\\);_("$"* "-"??_);_(@_)';

describe("asXlsx cell values", () => {
  test.each([
    ["percentage", 0.125, "0.0%", "12.5%"],
    ["percentage with a literal percent sign", 0.125, "0.0\\%%", "12.5%"],
    ["percentage above 100", 1.5, "0%", "150%"],
    ["negative percentage", -0.07, "0.00%", "-7%"],
    ["percentage that is shown rounded", 0.33333, "0%", "33.333%"],
    ["dollars", 1250, '"$"#,##0.00', "$1250"],
    ["negative dollars in accounting style", -450, ACCOUNTING, "-$450"],
    ["zero in accounting style", 0, ACCOUNTING, "$0"],
    ["amount that is shown rounded", 1250.556, "[$£-809]#,##0", "£1250.556"],
    ["euros before the number", 980, "[$€-407]\\ #,##0.00", "€980"],
    ["euros behind the number", -980, '#,##0.00\\ "€"', "-980 €"],
    ["currency code", 45, "[$CHF] #,##0", "CHF 45"],
    ["currency word", 45, "#,##0\\ [$kr-414]", "45 kr"],
    ["prefixed dollar", 5, '"US$"#,##0', "US$5"],
    ["currency after a condition", 5, "[>=1000]$#,##0;$0.00", "$5"],
  ])("keeps the unit: %s", async (_, value, format, expected) => {
    expect(await importCell(value, format)).toBe(expected);
  });

  test.each([
    ["plain number", 1234567.891, "#,##0", "1234567.891"],
    ["long phone number", 4155550123456, "General", "4155550123456"],
    ["locale without a currency", 3.5, "[$-10409]#,##0.00", "3.5"],
    ["gap as wide as a euro sign", 3.5, "_-* #,##0.00\\ _€_-", "3.5"],
    ["percent sign that is only text", 12.5, '0.0"%"', "12.5"],
    ["escaped percent sign", 12.5, "0.0\\%", "12.5"],
    ["percent sign used for padding", 12.5, "0.0_%", "12.5"],
    ["percent sign used for repetition", 12.5, "0.0*%", "12.5"],
    ["color in a format", -5, "#,##0;[Red]-#,##0", "-5"],
    ["text cell", "n/a", '"$"#,##0.00', "n/a"],
  ])("adds no unit: %s", async (_, value, format, expected) => {
    expect(await importCell(value, format)).toBe(expected);
  });

  test.each([
    ["date", 45292, "yyyy-mm-dd", "2024-01-01"],
    ["Excel's short date as an ISO date", 45292, "m/d/yy", "2024-01-01"],
    ["time", 0.5, "h:mm", "12:00"],
  ])("reads a %s as the text the sheet shows", async (_, v, z, expected) => {
    expect(await importCell(v, z)).toBe(expected);
  });

  test("leaves a number without a format as it is", async () => {
    jest.spyOn(xlsx, "parse").mockImplementationOnce((_, options) => {
      const sheet = { "!ref": "A1", A1: { t: "n", v: 0.5 } };
      options.range(sheet);
      return [{ name: "S", data: [[sheet.A1.v]] }];
    });
    const { documents } = await asXlsx({
      fullFilePath: "book.xlsx",
      filename: "book.xlsx",
      options: { parseOnly: true },
    });
    expect(documents[0].pageContent).toBe("\nSheet: S\n0.5");
  });

  test("quotes fields with a comma, double quote or line break", async () => {
    const { documents } = await asXlsx({
      fullFilePath: writeBook([
        {
          name: "S",
          data: [["a,b", 'say "hi"', "line\nbreak", "plain"]],
        },
      ]),
      filename: "book.xlsx",
      options: { parseOnly: true },
    });
    expect(documents[0].pageContent).toBe(
      '\nSheet: S\n"a,b","say ""hi""","line\nbreak",plain'
    );
  });

  test("writes empty, null and undefined cells as empty fields", async () => {
    jest
      .spyOn(xlsx, "parse")
      .mockReturnValueOnce([
        { name: "S", data: [["a", null, undefined, "", "b"]] },
      ]);
    const { documents } = await asXlsx({
      fullFilePath: "book.xlsx",
      filename: "book.xlsx",
      options: { parseOnly: true },
    });
    expect(documents[0].pageContent).toBe("\nSheet: S\na,,,,b");
  });
});

describe("asXlsx with parseOnly", () => {
  test("combines every sheet into one document", async () => {
    const fullFilePath = writeBook([
      {
        name: "Sales",
        data: [
          ["region", "total"],
          ["west", 10],
        ],
      },
      { name: "Empty", data: [] },
      { name: "Costs", data: [["item"], ["rent"]] },
    ]);
    const result = await asXlsx({
      fullFilePath,
      filename: "book.xlsx",
      options: { parseOnly: true },
    });

    expect(result.success).toBe(true);
    expect(result.reason).toBeNull();
    expect(result.documents).toHaveLength(1);
    expect(result.documents[0]).toMatchObject({
      url: `file://${fullFilePath}`,
      title: "book.xlsx (Sheets: Sales, Costs)",
      docAuthor: "Unknown",
      description: "Spreadsheet data from book.xlsx containing 2 sheets",
      docSource: "an xlsx file uploaded by the user.",
      chunkSource: "",
      published: "2026-12-30",
      wordCount: 4,
      pageContent:
        "\nSheet: Sales\nregion,total\nwest,10\n\nSheet: Costs\nitem\nrent",
      token_count_estimate: 7,
      destinationOverride: null,
    });
    expect(result.documents[0].filename).toMatch(/^book.xlsx-[0-9a-f-]{36}$/);
    expect(trashFile).toHaveBeenCalledWith(fullFilePath);
  });

  test("names the only sheet and uses the given metadata", async () => {
    const result = await asXlsx({
      fullFilePath: writeBook([{ name: "Sales", data: [["west"]] }]),
      filename: "book.xlsx",
      options: { parseOnly: true, absolutePath: true },
      metadata: {
        title: "Q4",
        docAuthor: "Finance",
        description: "Quarterly numbers",
        docSource: "a link",
        chunkSource: "link://q4",
      },
    });

    expect(result.documents[0]).toMatchObject({
      title: "Q4",
      docAuthor: "Finance",
      description: "Quarterly numbers",
      docSource: "a link",
      chunkSource: "link://q4",
    });
    expect(trashFile).not.toHaveBeenCalled();
  });

  test("describes a workbook with one sheet in the singular", async () => {
    const result = await asXlsx({
      fullFilePath: writeBook([{ name: "Sales", data: [["west"]] }]),
      filename: "book.xlsx",
      options: { parseOnly: true },
    });
    expect(result.documents[0]).toMatchObject({
      title: "book.xlsx (Sheet: Sales)",
      description: "Spreadsheet data from book.xlsx containing 1 sheet",
    });
  });

  test("fails when every sheet is empty", async () => {
    const fullFilePath = writeBook([{ name: "Empty", data: [] }]);
    const result = await asXlsx({
      fullFilePath,
      filename: "book.xlsx",
      options: { parseOnly: true },
    });

    expect(result).toEqual({
      success: false,
      reason: "No valid sheets found in book.xlsx.",
      documents: [],
    });
    expect(writeToServerDocuments).not.toHaveBeenCalled();
    expect(trashFile).toHaveBeenCalledWith(fullFilePath);
  });

  test("leaves out a sheet whose cells are formatted but empty", async () => {
    const { success, documents } = await asXlsx({
      fullFilePath: writeBook([
        {
          name: "Data",
          data: [
            ["name", "qty"],
            ["apple", 3],
          ],
        },
        formattedBlankSheet("Blank"),
      ]),
      filename: "book.xlsx",
      options: { parseOnly: true },
    });

    expect(success).toBe(true);
    expect(documents).toHaveLength(1);
    expect(documents[0].title).toBe("book.xlsx (Sheet: Data)");
    expect(documents[0].pageContent).toBe("\nSheet: Data\nname,qty\napple,3");
  });

  test("fails when every sheet only has formatted empty cells", async () => {
    const result = await asXlsx({
      fullFilePath: writeBook([formattedBlankSheet("Blank")]),
      filename: "book.xlsx",
      options: { parseOnly: true },
    });

    expect(result).toEqual({
      success: false,
      reason: "No valid sheets found in book.xlsx.",
      documents: [],
    });
    expect(writeToServerDocuments).not.toHaveBeenCalled();
  });

  test("keeps a sheet whose only values are zero and false", async () => {
    const { success, documents } = await asXlsx({
      fullFilePath: writeBook([{ name: "S", data: [[0, false]] }]),
      filename: "book.xlsx",
      options: { parseOnly: true },
    });

    expect(success).toBe(true);
    expect(documents[0].pageContent).toBe("\nSheet: S\n0,FALSE");
  });
});

describe("asXlsx without parseOnly", () => {
  test("writes one document per sheet into a folder for the workbook", async () => {
    const fullFilePath = writeBook([
      {
        name: "Sales",
        data: [
          ["region", "total"],
          ["west", 10],
        ],
      },
      { name: "Empty", data: [] },
      { name: "Costs", data: [["rent"]] },
    ]);
    const result = await asXlsx({ fullFilePath, filename: "Book.xlsx" });

    expect(result.success).toBe(true);
    expect(result.documents).toHaveLength(2);
    const folder = result.documents[0].destinationOverride;
    expect(path.dirname(folder)).toBe(mockDocumentsFolder);
    expect(path.basename(folder)).toMatch(/^book.xlsx-[0-9a-f]{4}$/);
    expect(fs.existsSync(folder)).toBe(true);

    expect(result.documents[0]).toMatchObject({
      url: `file://${path.join(folder, "Sales.csv")}`,
      title: "Book.xlsx - Sheet:Sales",
      docAuthor: "Unknown",
      description: "Spreadsheet data from sheet: Sales",
      docSource: "an xlsx file uploaded by the user.",
      chunkSource: "",
      published: "2026-12-30",
      wordCount: 2,
      pageContent: "region,total\nwest,10",
      token_count_estimate: 7,
    });
    expect(result.documents[0].filename).toMatch(/^sheet-Sales-[0-9a-f-]{36}$/);
    expect(result.documents[1]).toMatchObject({
      title: "Book.xlsx - Sheet:Costs",
      pageContent: "rent",
      destinationOverride: folder,
    });
    expect(trashFile).toHaveBeenCalledWith(fullFilePath);
  });

  test("uses the given metadata and an existing folder", async () => {
    const existsSync = jest.spyOn(fs, "existsSync").mockReturnValueOnce(true);
    const mkdirSync = jest.spyOn(fs, "mkdirSync");
    const result = await asXlsx({
      fullFilePath: writeBook([{ name: "Sales", data: [["west"]] }]),
      filename: "book.xlsx",
      options: { absolutePath: true },
      metadata: {
        title: "Q4",
        docAuthor: "Finance",
        description: "Quarterly numbers",
        docSource: "a link",
        chunkSource: "link://q4",
      },
    });

    expect(existsSync).toHaveBeenCalled();
    expect(mkdirSync).not.toHaveBeenCalled();
    expect(result.documents[0]).toMatchObject({
      title: "Q4 - Sheet:Sales",
      docAuthor: "Finance",
      description: "Quarterly numbers",
      docSource: "a link",
      chunkSource: "link://q4",
    });
    expect(trashFile).not.toHaveBeenCalled();
  });

  test("fails when every sheet is empty", async () => {
    const result = await asXlsx({
      fullFilePath: writeBook([{ name: "Empty", data: [] }]),
      filename: "book.xlsx",
    });
    expect(result).toEqual({
      success: false,
      reason: "No valid sheets found in book.xlsx.",
      documents: [],
    });
  });

  test("writes no document for a sheet whose cells are formatted but empty", async () => {
    const result = await asXlsx({
      fullFilePath: writeBook([
        { name: "Sales", data: [["west"]] },
        formattedBlankSheet("Blank"),
      ]),
      filename: "book.xlsx",
    });

    expect(result.success).toBe(true);
    expect(result.documents).toHaveLength(1);
    expect(result.documents[0].title).toBe("book.xlsx - Sheet:Sales");
  });
});

describe("asXlsx errors", () => {
  test("fails when the file cannot be read", async () => {
    const fullFilePath = path.join(dir, "missing.xlsx");
    const result = await asXlsx({
      fullFilePath,
      filename: "missing.xlsx",
      options: { parseOnly: true },
    });

    expect(result.success).toBe(false);
    expect(result.reason).toMatch(/^Error processing missing.xlsx: /);
    expect(result.documents).toEqual([]);
    expect(trashFile).toHaveBeenCalledWith(fullFilePath);
  });

  test("skips a sheet that cannot be converted", async () => {
    jest.spyOn(xlsx, "parse").mockReturnValueOnce([
      { name: "Broken", data: null },
      { name: "Sales", data: [["west"]] },
    ]);
    const result = await asXlsx({
      fullFilePath: "book.xlsx",
      filename: "book.xlsx",
      options: { parseOnly: true },
    });
    expect(result.documents[0].pageContent).toBe("\nSheet: Sales\nwest");
  });

  test("uses defaults when called without arguments", async () => {
    const result = await asXlsx({});
    expect(result.success).toBe(false);
    expect(result.reason).toMatch(/^Error processing : /);
  });
});
