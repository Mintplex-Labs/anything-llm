/* eslint-env jest, node */
jest.mock("uuid", () => ({ v4: jest.fn(() => "test-id") }));
jest.mock("mammoth", () => ({
  transforms: { run: jest.fn((transform) => transform) },
}));
jest.mock("mammoth/lib/docx/docx-reader", () => ({ read: jest.fn() }));
jest.mock("mammoth/lib/unzip", () => ({
  openZip: jest.fn(async () => ({})),
}));
jest.mock("../../../utils/files", () => ({
  createdDate: jest.fn(() => "2026-12-31"),
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(({ data }) => ({
    ...data,
    location: "custom-documents/doc.json",
  })),
}));
jest.mock("../../../utils/tokenizer", () => ({
  tokenizeString: jest.fn(() => 7),
}));
jest.mock("slugify", () => ({
  __esModule: true,
  default: jest.fn((value) => value),
}));

const { read } = require("mammoth/lib/docx/docx-reader");
const asDocX = require("../../../processSingleFile/convert/asDocx");

const text = (value) => ({ type: "text", value });
const paragraph = (...children) => ({
  type: "paragraph",
  children: children.map((child) =>
    typeof child === "string" ? { type: "run", children: [text(child)] } : child
  ),
});
const cell = (...paragraphs) => ({
  type: "tableCell",
  children: paragraphs.map((value) => paragraph(value)),
});
const row = (...cells) => ({ type: "tableRow", children: cells });

beforeAll(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => jest.restoreAllMocks());
beforeEach(() => jest.clearAllMocks());

async function convert(document) {
  read.mockResolvedValue({ value: document });
  const result = await asDocX({
    fullFilePath: "/tmp/people.docx",
    filename: "people.docx",
    options: { absolutePath: true },
  });
  return result.documents[0]?.pageContent;
}

describe("asDocX table extraction", () => {
  it("keeps each table row on one line with separated cells", async () => {
    const content = await convert({
      type: "document",
      children: [
        paragraph("People"),
        {
          type: "table",
          children: [
            row(cell("Name"), cell("Age"), cell("City")),
            row(cell("Alice"), cell("30"), cell("Beijing")),
            row(cell("Bob"), cell("25"), cell("Shanghai")),
          ],
        },
        paragraph("End"),
      ],
    });

    expect(content).toBe(
      "People\n\n" +
        "Name | Age | City\n" +
        "Alice | 30 | Beijing\n" +
        "Bob | 25 | Shanghai\n" +
        "\nEnd\n\n"
    );
  });

  it("keeps multi-paragraph cells within their row", async () => {
    const content = await convert({
      type: "document",
      children: [
        {
          type: "table",
          children: [row(cell("Alice", "Engineer"), cell("Beijing"))],
        },
      ],
    });

    expect(content).toBe("Alice Engineer | Beijing\n\n");
  });
});
