/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");
const JSZip = require("jszip");

jest.mock("../../../utils/files", () => ({
  createdDate: jest.fn(() => "2026-12-25"),
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(({ data }) => ({
    ...data,
    location: "custom-documents/doc.json",
  })),
}));
jest.mock("../../../utils/tokenizer", () => ({
  tokenizeString: jest.fn(() => 7),
}));

const asEPub = require("../../../processSingleFile/convert/asEPub");

// A full-page picture the way Calibre and most comic EPUBs wrap it.
const IMAGE_PAGE = `<div><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 600 800"><image width="600" height="800" xlink:href="page.png"/></svg></div>`;

let dir;
beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "asEPub-"));
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => {
  fs.rmSync(dir, { recursive: true, force: true });
  jest.restoreAllMocks();
});

// Writes an EPUB with one chapter per body and converts it like an upload.
async function convert(bodies) {
  const zip = new JSZip();
  zip.file("mimetype", "application/epub+zip");
  zip.file(
    "META-INF/container.xml",
    `<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`
  );
  const manifest = bodies
    .map(
      (_, i) =>
        `<item id="c${i}" href="c${i}.xhtml" media-type="application/xhtml+xml"/>`
    )
    .join("");
  const spine = bodies.map((_, i) => `<itemref idref="c${i}"/>`).join("");
  zip.file(
    "content.opf",
    `<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" version="2.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Book</dc:title><dc:identifier id="id">book</dc:identifier></metadata><manifest>${manifest}</manifest><spine>${spine}</spine></package>`
  );
  bodies.forEach((body, i) =>
    zip.file(
      `c${i}.xhtml`,
      `<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>c${i}</title></head><body>${body}</body></html>`
    )
  );
  const fullFilePath = path.join(dir, "book.epub");
  fs.writeFileSync(
    fullFilePath,
    await zip.generateAsync({ type: "nodebuffer" })
  );
  return asEPub({ fullFilePath, filename: "book.epub" });
}

describe("asEPub", () => {
  test("an EPUB whose pages are only pictures is not converted", async () => {
    const result = await convert([IMAGE_PAGE, IMAGE_PAGE, IMAGE_PAGE]);
    expect(result.success).toBe(false);
    expect(result.reason).toBe("No text content found in book.epub.");
    expect(result.documents).toEqual([]);
  });

  test("picture-only pages add no blank lines between chapters", async () => {
    const result = await convert([
      IMAGE_PAGE,
      "<p>Chapter one.</p>",
      IMAGE_PAGE,
      "<p>Chapter two.</p>",
    ]);
    expect(result.success).toBe(true);
    expect(result.documents[0].pageContent).toBe(
      "Chapter one.\n\nChapter two."
    );
  });
});
