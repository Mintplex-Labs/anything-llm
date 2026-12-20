/* eslint-env jest, node */
jest.mock("../../../utils/files", () => ({
  createdDate: jest.fn(() => "2026-12-20"),
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(({ data }) => ({
    ...data,
    location: "custom-documents/doc.json",
  })),
}));
jest.mock("../../../utils/tokenizer", () => ({
  tokenizeString: jest.fn(() => 7),
}));
jest.mock("../../../processSingleFile/convert/asPDF/PDFLoader");
jest.mock("../../../utils/OCRLoader");

const { trashFile, writeToServerDocuments } = require("../../../utils/files");
const PDFLoader = require("../../../processSingleFile/convert/asPDF/PDFLoader");
const OCRLoader = require("../../../utils/OCRLoader");
const asPDF = require("../../../processSingleFile/convert/asPDF");

const FILE = "/tmp/scan.pdf";
// A scanned page carries a text layer with no text, so asPDF falls back to OCR.
const NO_TEXT_LAYER = [
  { pageContent: "", metadata: { loc: { pageNumber: 1 } } },
];

beforeAll(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => jest.restoreAllMocks());
beforeEach(() => {
  jest.clearAllMocks();
  PDFLoader.mockImplementation(() => ({
    load: jest.fn().mockResolvedValue(NO_TEXT_LAYER),
  }));
});

describe("asPDF when the PDF has no text layer", () => {
  it("fails with the OCR error and writes nothing when OCR throws (e.g. a timeout)", async () => {
    const ocrError = new Error(
      "OCR job took too long to complete (0.05 seconds)"
    );
    OCRLoader.mockImplementation(() => ({
      ocrPDF: jest.fn().mockRejectedValue(ocrError),
    }));

    const result = await asPDF({ fullFilePath: FILE, filename: "scan.pdf" });

    expect(result).toEqual({
      success: false,
      reason: ocrError.message,
      documents: [],
    });
    expect(writeToServerDocuments).not.toHaveBeenCalled();
    expect(trashFile).toHaveBeenCalledWith(FILE);
  });

  it("fails with 'No text content found' when OCR resolves to no pages", async () => {
    OCRLoader.mockImplementation(() => ({
      ocrPDF: jest.fn().mockResolvedValue([]),
    }));

    const result = await asPDF({ fullFilePath: FILE, filename: "scan.pdf" });

    expect(result).toEqual({
      success: false,
      reason: "No text content found in scan.pdf.",
      documents: [],
    });
    expect(writeToServerDocuments).not.toHaveBeenCalled();
    expect(trashFile).toHaveBeenCalledWith(FILE);
  });

  it("still writes the document when OCR succeeds", async () => {
    OCRLoader.mockImplementation(() => ({
      ocrPDF: jest
        .fn()
        .mockResolvedValue([
          { pageContent: "hello world", metadata: { loc: { pageNumber: 1 } } },
        ]),
    }));

    const result = await asPDF({ fullFilePath: FILE, filename: "scan.pdf" });

    expect(result.success).toBe(true);
    expect(result.documents).toHaveLength(1);
    expect(result.documents[0].pageContent).toBe("hello world");
    expect(writeToServerDocuments).toHaveBeenCalledTimes(1);
  });
});
