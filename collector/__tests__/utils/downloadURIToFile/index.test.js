process.env.STORAGE_DIR = "test-storage"; // needed for tests to run
const fs = require("fs");
const path = require("path");
jest.mock("../../../utils/constants", () => ({
  ...jest.requireActual("../../../utils/constants"),
  WATCH_DIRECTORY: require("path").join(
    require("os").tmpdir(),
    "download-uri-to-file-test"
  ),
}));
const {
  SUPPORTED_FILETYPE_CONVERTERS,
  WATCH_DIRECTORY,
} = require("../../../utils/constants");
const {
  mimeToExtension,
  downloadURIToFile,
} = require("../../../utils/downloadURIToFile");

/**
 * Simulates the filename-building logic from downloadURIToFile
 * to verify extension inference works correctly.
 */
function buildFilenameWithExtension(sluggedFilename, contentType) {
  const existingExt = path.extname(sluggedFilename).toLowerCase();
  if (!SUPPORTED_FILETYPE_CONVERTERS.hasOwnProperty(existingExt)) {
    const mimeType = contentType?.toLowerCase()?.split(";")[0]?.trim();
    const inferredExt = mimeToExtension(mimeType);
    if (inferredExt) {
      return sluggedFilename + inferredExt;
    }
  }
  return sluggedFilename;
}

describe("mimeToExtension", () => {
  test("returns null for invalid or unknown input", () => {
    expect(mimeToExtension(null)).toBeNull();
    expect(mimeToExtension(undefined)).toBeNull();
    expect(mimeToExtension("application/octet-stream")).toBeNull();
  });

  test("returns first extension from ACCEPTED_MIMES for known types", () => {
    expect(mimeToExtension("application/pdf")).toBe(".pdf");
  });
});

describe("buildFilenameWithExtension", () => {
  test("appends .pdf when URL path has no recognized extension (arxiv case)", () => {
    // Simulates: https://arxiv.org/pdf/2307.10265
    // slugify produces something like "arxiv.org-pdf-230710265"
    const filename = "arxiv.org-pdf-230710265";
    const result = buildFilenameWithExtension(filename, "application/pdf");
    expect(result).toBe("arxiv.org-pdf-230710265.pdf");
  });

  test("appends .pdf when URL has numeric-looking extension", () => {
    // path.extname("arxiv.org-pdf-2307.10265") => ".10265" which is not in SUPPORTED_FILETYPE_CONVERTERS
    const filename = "arxiv.org-pdf-2307.10265";
    const result = buildFilenameWithExtension(
      filename,
      "application/pdf; charset=utf-8"
    );
    expect(result).toBe("arxiv.org-pdf-2307.10265.pdf");
  });

  test("does NOT append extension when file already has a supported extension", () => {
    const filename = "example.com-document.pdf";
    const result = buildFilenameWithExtension(filename, "application/pdf");
    expect(result).toBe("example.com-document.pdf");
  });

  test("does NOT append extension when file has .txt extension", () => {
    const filename = "example.com-readme.txt";
    const result = buildFilenameWithExtension(filename, "text/plain");
    expect(result).toBe("example.com-readme.txt");
  });

  test("does not append extension for unknown content type", () => {
    const filename = "example.com-binary-blob";
    const result = buildFilenameWithExtension(
      filename,
      "application/octet-stream"
    );
    expect(result).toBe("example.com-binary-blob");
  });

  test("does not append extension when content type is null", () => {
    const filename = "example.com-unknown";
    const result = buildFilenameWithExtension(filename, null);
    expect(result).toBe("example.com-unknown");
  });

  test("appends .docx for word document MIME type", () => {
    const filename = "sharepoint.com-documents-report";
    const result = buildFilenameWithExtension(
      filename,
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    expect(result).toBe("sharepoint.com-documents-report.docx");
  });

  test("handles content type with charset parameter correctly", () => {
    const filename = "api.example.com-export-data";
    const result = buildFilenameWithExtension(
      filename,
      "text/csv; charset=utf-8"
    );
    expect(result).toBe("api.example.com-export-data.csv");
  });
});

describe("downloadURIToFile", () => {
  beforeAll(() => fs.mkdirSync(WATCH_DIRECTORY, { recursive: true }));
  afterAll(() => fs.rmSync(WATCH_DIRECTORY, { recursive: true, force: true }));
  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(global, "fetch").mockImplementation(
      async () =>
        new Response("%PDF-1.4", {
          headers: { "Content-Type": "application/pdf" },
        })
    );
  });
  afterEach(() => jest.restoreAllMocks());

  it.each([
    [
      "https://example.com/files/Annual%20Report%202024.pdf",
      "example.com-files-annual-report-2024.pdf",
    ],
    [
      "https://www.example.gov.cn/xxgk/%E5%85%B3%E4%BA%8E%E5%8D%B0%E5%8F%912024%E5%B9%B4%E5%B7%A5%E4%BD%9C%E8%A6%81%E7%82%B9%E7%9A%84%E9%80%9A%E7%9F%A5.pdf",
      "www.example.gov.cn-xxgk-关于印发2024年工作要点的通知.pdf",
    ],
    [
      "https://example.in/docs/%E0%A4%B5%E0%A4%BE%E0%A4%B0%E0%A5%8D%E0%A4%B7%E0%A4%BF%E0%A4%95%20%E0%A4%B0%E0%A4%BF%E0%A4%AA%E0%A5%8B%E0%A4%B0%E0%A5%8D%E0%A4%9F.pdf",
      "example.in-docs-वार्षिक-रिपोर्ट.pdf",
    ],
    [
      "https://example.com/files/Minutes%3A%20March.pdf",
      "example.com-files-minutes-march.pdf",
    ],
    [
      "https://www.irs.gov/pub/irs-pdf/p17.pdf",
      "www.irs.gov-pub-irs-pdf-p17.pdf",
    ],
    ["https://arxiv.org/pdf/2307.10265", "arxiv.org-pdf-2307.10265.pdf"],
    [
      "https://example.com/deals/50%-off.pdf",
      "example.com-deals-50percent-off.pdf",
    ],
  ])("saves %s as %s", async (url, expected) => {
    const result = await downloadURIToFile(url);
    expect(result.reason).toBeNull();
    expect(path.basename(result.fileLocation)).toBe(expected);
  });
});
