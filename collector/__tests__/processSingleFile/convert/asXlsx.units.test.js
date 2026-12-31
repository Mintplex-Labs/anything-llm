/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");
const xlsx = require("node-xlsx").default;

jest.mock("../../../utils/files", () => ({
  createdDate: jest.fn(() => "2026-12-30"),
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(({ data }) => data),
}));
jest.mock("../../../utils/tokenizer", () => ({
  tokenizeString: jest.fn(() => 7),
}));

const asXlsx = require("../../../processSingleFile/convert/asXlsx");

let dir;
beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "asXlsx-units-"));
  jest.spyOn(console, "log").mockImplementation(() => {});
});
afterAll(() => {
  fs.rmSync(dir, { recursive: true, force: true });
  jest.restoreAllMocks();
});

// Saves one cell with a number format and returns the text the import reads.
async function importCell(v, z) {
  const fullFilePath = path.join(dir, "book.xlsx");
  const cell = typeof v === "number" ? { t: "n", v, z } : { t: "s", v, z };
  fs.writeFileSync(fullFilePath, xlsx.build([{ name: "S", data: [[cell]] }]));
  const { documents } = await asXlsx({
    fullFilePath,
    filename: "book.xlsx",
    options: { parseOnly: true },
  });
  return documents[0].pageContent.replace("\nSheet: S\n", "");
}

const ACCOUNTING =
  '_("$"* #,##0.00_);_("$"* \\(#,##0.00\\);_("$"* "-"??_);_(@_)';

describe("asXlsx units", () => {
  test.each([
    ["percentage", 0.125, "0.0%", "12.5%"],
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
    ["text cell", "n/a", '"$"#,##0.00', "n/a"],
  ])("adds no unit: %s", async (_, value, format, expected) => {
    expect(await importCell(value, format)).toBe(expected);
  });
});
