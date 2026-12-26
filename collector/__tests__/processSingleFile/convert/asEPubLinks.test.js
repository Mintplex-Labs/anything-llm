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

let dir;
beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "asEPubLinks-"));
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

describe("asEPub links", () => {
  test("links to the book's own pages do not add their paths to the text", async () => {
    const result = await convert([
      `<p><a href="c1.xhtml">Chapter One</a></p><p><a href="c1.xhtml#s2">Part Two</a></p>`,
      `<p>He left at dawn.<a id="r1" href="notes.xhtml#fn1"><sup>1</sup></a> It rained.</p>`,
    ]);
    expect(result.success).toBe(true);
    expect(result.documents[0].pageContent).toBe(
      "Chapter One\n\nPart Two\n\nHe left at dawn.1 It rained."
    );
  });

  test("links with a scheme keep their address", async () => {
    const result = await convert([
      `<p>See <a href="https://example.com/errata">the errata</a> or <a href="mailto:editor@example.com">write to us</a>.</p>`,
      "<p>Thanks.</p>",
    ]);
    expect(result.success).toBe(true);
    expect(result.documents[0].pageContent).toBe(
      "See the errata [https://example.com/errata] or write to us [editor@example.com].\n\nThanks."
    );
  });
});
