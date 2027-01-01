/* eslint-env jest, node */
jest.mock("../../../../processSingleFile/convert/asPDF/PDFLoader");
jest.mock("../../../../utils/OCRLoader");
jest.mock("../../../../utils/files", () => ({
  createdDate: () => "2026-01-01",
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(({ data }) => data),
}));

const PDFLoader = require("../../../../processSingleFile/convert/asPDF/PDFLoader");
const OCRLoader = require("../../../../utils/OCRLoader");
const { trashFile } = require("../../../../utils/files");
const asPdf = require("../../../../processSingleFile/convert/asPDF");

const page = (pageNumber, pageContent, formFields) => ({
  pageContent,
  metadata: {
    loc: { pageNumber },
    ...(formFields ? { formFields } : {}),
  },
});

let ocrPDF;
function setup(pdfPages, ocr) {
  PDFLoader.mockImplementation(() => ({ load: async () => pdfPages }));
  ocrPDF = jest.fn(ocr);
  OCRLoader.mockImplementation(() => ({ ocrPDF }));
}

async function textOf() {
  const result = await asPdf({
    fullFilePath: "/tmp/form.pdf",
    filename: "form.pdf",
    options: { absolutePath: true },
  });
  return result.success ? result.documents[0].pageContent : result;
}

beforeAll(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => jest.restoreAllMocks());

describe("asPdf", () => {
  it("does not OCR a page with text and form fields", async () => {
    setup([page(1, "Name:\n\nName: Erika", ["Name: Erika"])], async () => []);
    expect(await textOf()).toBe("Name:\n\nName: Erika");
    expect(ocrPDF).not.toHaveBeenCalled();
  });

  it("OCRs a scanned form and keeps its field values", async () => {
    setup(
      [
        page(1, "Name: Erika", ["Name: Erika"]),
        page(2, "City: Bonn", ["City: Bonn"]),
      ],
      async () => [page(1, "Name:\n"), page(2, "City:\n")]
    );
    expect(await textOf()).toBe("Name:\n\nName: Erika\n\nCity:\n\nCity: Bonn");
    expect(ocrPDF).toHaveBeenCalledTimes(1);
  });

  it("keeps the field values of a page OCR returned nothing for", async () => {
    setup(
      [
        page(1, "Name: Erika", ["Name: Erika"]),
        page(2, "City: Bonn", ["City: Bonn"]),
      ],
      async () => [page(1, "Name:")]
    );
    expect(await textOf()).toBe("Name:\n\nName: Erika\n\nCity: Bonn");
  });

  it("keeps the field values when OCR fails", async () => {
    setup([page(1, "Name: Erika", ["Name: Erika"])], async () => {
      throw new Error("no language data");
    });
    expect(await textOf()).toBe("Name: Erika");
  });

  it("fails when OCR fails and the PDF has no text or field values", async () => {
    setup([], async () => {
      throw new Error("no language data");
    });
    expect(await textOf()).toEqual({
      success: false,
      reason: "no language data",
      documents: [],
    });
  });

  it("OCRs a scan without form fields as before", async () => {
    setup([page(1, "")], async () => [page(1, "Scanned text")]);
    expect(await textOf()).toBe("Scanned text");
  });

  it.each([
    ["PasswordException", "No password given", /password protected/],
    ["InvalidPDFException", "Invalid PDF structure", /could not be opened/],
  ])("fails and removes the upload on a %s", async (name, message, reason) => {
    PDFLoader.mockImplementation(() => ({
      load: async () => {
        throw Object.assign(new Error(message), { name });
      },
    }));
    const result = await asPdf({
      fullFilePath: "/tmp/form.pdf",
      filename: "form.pdf",
    });
    expect(result).toEqual({
      success: false,
      reason: expect.stringMatching(reason),
      documents: [],
    });
    expect(trashFile).toHaveBeenCalledWith("/tmp/form.pdf");
  });
});
