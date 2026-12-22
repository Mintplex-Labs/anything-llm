process.env.STORAGE_DIR = "test-storage"; // needed for tests to run
const {
  mimeToExtension,
  filenameFromURL,
} = require("../../../utils/downloadURIToFile/utils");

const nameFor = (url, mimeType = null) =>
  filenameFromURL(new URL(url), mimeType);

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

describe("filenameFromURL", () => {
  describe("extension", () => {
    test.each([
      [
        "https://www.irs.gov/pub/irs-pdf/p17.pdf",
        null,
        "www.irs.gov-pub-irs-pdf-p17.pdf",
      ],
      [
        "https://arxiv.org/pdf/2307.10265",
        "application/pdf",
        "arxiv.org-pdf-2307.10265.pdf",
      ],
      [
        "https://example.com/document.pdf",
        "application/pdf",
        "example.com-document.pdf",
      ],
      [
        "https://example.com/readme.txt",
        "text/plain",
        "example.com-readme.txt",
      ],
      ["https://example.com/Report.PDF", null, "example.com-report.pdf"],
      [
        "https://example.com/binary-blob",
        "application/octet-stream",
        "example.com-binary-blob",
      ],
      ["https://example.com/unknown", null, "example.com-unknown"],
      [
        "https://sharepoint.com/documents/report",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "sharepoint.com-documents-report.docx",
      ],
      ["https://example.com/docs/", "application/pdf", "example.com-docs.pdf"],
    ])("%s (%s) => %s", (url, mimeType, expected) => {
      expect(nameFor(url, mimeType)).toBe(expected);
    });
  });

  describe("keeps the name as written", () => {
    test.each([
      [
        "https://example.com/files/Annual%20Report%202024.pdf",
        "example.com-files-annual-report-2024.pdf",
      ],
      [
        "https://www.example.gov.cn/xxgk/关于印发2024年工作要点的通知.pdf",
        "www.example.gov.cn-xxgk-关于印发2024年工作要点的通知.pdf",
      ],
      [
        "https://example.com/files/التقرير السنوي.pdf",
        "example.com-files-التقرير-السنوي.pdf",
      ],
      [
        "https://example.in/docs/वार्षिक रिपोर्ट.pdf",
        "example.in-docs-वार्षिक-रिपोर्ट.pdf",
      ],
      [
        "https://example.com/ru/Годовой%20Отчёт.pdf",
        "example.com-ru-годовой-отчёт.pdf",
      ],
      [
        "https://example.com/a/Q1&Q2 $5 €10 (final).pdf",
        "example.com-a-q1&q2-$5-€10-(final).pdf",
      ],
      ["https://例子.测试/a.pdf", "例子.测试-a.pdf"],
      [
        "https://example.com/a/50%-off%20deal.pdf",
        "example.com-a-50%-off-deal.pdf",
      ],
    ])("%s => %s", (url, expected) => {
      expect(nameFor(url)).toBe(expected);
    });

    test("composes decomposed characters", () => {
      // "e" + U+0301 (combining acute) becomes U+00E9 ("é").
      const composedE = String.fromCodePoint(0xe9);
      expect(nameFor("https://example.com/Cafe%CC%81.pdf")).toBe(
        `example.com-caf${composedE}.pdf`
      );
    });
  });

  describe("removes what a file name cannot hold", () => {
    test.each([
      [
        "https://example.com/files/Minutes%3A%20March.pdf",
        "example.com-files-minutes-march.pdf",
      ],
      [
        "https://example.com/a%3Cb%3Ec%22d%7Ce%3Ff%2Ag.pdf",
        "example.com-abcdefg.pdf",
      ],
      ["https://example.com/a%2Fb%5Cc.pdf", "example.com-a-b-c.pdf"],
      [
        "https://example.com/a/%2E%2E%2F%2E%2E%2Fetc%2Fpasswd",
        "example.com-a-..-..-etc-passwd",
      ],
      ["https://example.com/a%00b%0Ac%09d.pdf", "example.com-abcd.pdf"],
      [
        "https://example.com/invoice%E2%80%AEfdp.exe.pdf",
        "example.com-invoicefdp.exe.pdf",
      ],
      ["https://example.com/report.", "example.com-report"],
      ["http://[::1]/a.pdf", "[1]-a.pdf"],
      ["http://nul/", "_nul"],
      ["http://con/", "_con.pdf", "application/pdf"],
    ])("%s => %s", (url, expected, mimeType = null) => {
      expect(nameFor(url, mimeType)).toBe(expected);
    });
  });

  describe("fits the file name length limit", () => {
    test.each([
      ["Chinese", "关于印发工作要点的通知".repeat(20)],
      ["Hindi", "वार्षिक रिपोर्ट ".repeat(20)],
      ["ASCII", "a".repeat(400)],
    ])(
      "cuts a long %s name to 255 bytes and keeps the extension",
      (_, name) => {
        const full = nameFor(`https://example.com/${name}`);
        const result = nameFor(`https://example.com/${name}.pdf`);
        expect(Buffer.byteLength(result)).toBeLessThanOrEqual(255);
        expect(Buffer.byteLength(result)).toBeGreaterThan(240);
        expect(result.endsWith(".pdf")).toBe(true);
        expect(full.startsWith(result.slice(0, -".pdf".length))).toBe(true);
      }
    );

    test("adds an inferred extension within the limit", () => {
      const result = nameFor(
        `https://example.com/${"通知".repeat(100)}`,
        "application/pdf"
      );
      expect(Buffer.byteLength(result)).toBeLessThanOrEqual(255);
      expect(result.endsWith(".pdf")).toBe(true);
    });
  });
});
