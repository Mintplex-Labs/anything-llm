/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");
const JSZip = require("jszip");

jest.mock("../../../utils/files", () => ({
  createdDate: jest.fn(() => "2026-12-31"),
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(({ data, filename, options }) => ({
    ...data,
    filename,
    options,
  })),
}));
jest.mock("../../../utils/tokenizer", () => ({
  tokenizeString: jest.fn(() => 7),
}));

const { trashFile, writeToServerDocuments } = require("../../../utils/files");
const asEPub = require("../../../processSingleFile/convert/asEPub");

let dir;
beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "asEPub-"));
});
afterAll(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});
beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  jest.restoreAllMocks();
});

const page = (body) => `<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
<head><title>t</title></head><body>${body}</body></html>`;

const picturePage = page(
  '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 10 10"><image width="10" height="10" xlink:href="images/p.jpg"/></svg>'
);

const encryptionXml = (entries) => `<?xml version="1.0"?>
<encryption xmlns="urn:oasis:names:tc:opendocument:xmlns:container" xmlns:enc="http://www.w3.org/2001/04/xmlenc#">
${entries}
</encryption>`;

const encrypted = (uri, algorithm) => `<enc:EncryptedData>
<enc:EncryptionMethod Algorithm="${algorithm}"/>
<enc:CipherData><enc:CipherReference URI="${uri}"/></enc:CipherData>
</enc:EncryptedData>`;

const AES = "http://www.w3.org/2001/04/xmlenc#aes128-cbc";

/**
 * Writes an EPUB whose spine lists the chapters in order.
 * @param {Object} book
 * @param {Array<[string, string|Buffer]>} book.chapters - [file name, content]
 * @param {string} [book.title]
 * @param {string} [book.creator]
 * @param {string} [book.encryption] - contents of META-INF/encryption.xml
 * @returns {Promise<string>} the file path
 */
async function writeEPub({ chapters, title = "", creator = "", encryption }) {
  const zip = new JSZip();
  zip.file("mimetype", "application/epub+zip", { compression: "STORE" });
  zip.file(
    "META-INF/container.xml",
    `<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`
  );
  if (encryption) zip.file("META-INF/encryption.xml", encryption);
  const items = chapters
    .map(
      ([file], i) =>
        `<item id="c${i}" href="${encodeURI(
          file
        )}" media-type="application/xhtml+xml"/>`
    )
    .join("");
  const spine = chapters.map((_, i) => `<itemref idref="c${i}"/>`).join("");
  zip.file(
    "OEBPS/content.opf",
    `<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">urn:uuid:1</dc:identifier>${
      title ? `<dc:title>${title}</dc:title>` : ""
    }${
      creator ? `<dc:creator>${creator}</dc:creator>` : ""
    }<dc:language>en</dc:language></metadata><manifest>${items}<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/></manifest><spine toc="ncx">${spine}</spine></package>`
  );
  zip.file(
    "OEBPS/toc.ncx",
    `<?xml version="1.0"?><ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><head/><docTitle><text>t</text></docTitle><navMap/></ncx>`
  );
  for (const [file, content] of chapters) zip.file(`OEBPS/${file}`, content);

  const fullFilePath = path.join(dir, `book-${Math.random()}.epub`);
  fs.writeFileSync(
    fullFilePath,
    await zip.generateAsync({ type: "nodebuffer" })
  );
  return fullFilePath;
}

/**
 * Imports the chapters and returns the document text.
 * @param {Array<[string, string]>} chapters
 * @returns {Promise<string>}
 */
async function importText(chapters) {
  const { documents } = await asEPub({
    fullFilePath: await writeEPub({ chapters }),
    filename: "book.epub",
  });
  return documents[0].pageContent;
}

describe("asEPub", () => {
  test("joins the chapters in reading order into one document", async () => {
    const fullFilePath = await writeEPub({
      title: "The Real Title",
      creator: "Jane Author",
      chapters: [
        ["one.xhtml", page("<h1>One</h1><p>First chapter.</p>")],
        ["two.xhtml", page("<h1>Two</h1><p>Second chapter.</p>")],
      ],
    });
    const result = await asEPub({
      fullFilePath,
      filename: "book.epub",
      options: { parseOnly: true },
    });

    expect(result.success).toBe(true);
    expect(result.reason).toBeNull();
    expect(result.documents).toHaveLength(1);
    expect(result.documents[0]).toMatchObject({
      url: `file://${fullFilePath}`,
      title: "book.epub",
      docAuthor: "Jane Author",
      description: "The Real Title",
      docSource: "epub file uploaded by the user.",
      chunkSource: "",
      published: "2026-12-31",
      pageContent: "One\n\nFirst chapter.\n\nTwo\n\nSecond chapter.",
      wordCount: 3,
      token_count_estimate: 7,
      options: { parseOnly: true },
    });
    expect(result.documents[0].filename).toMatch(/^book.epub-[0-9a-f-]{36}$/);
    expect(trashFile).toHaveBeenCalledWith(fullFilePath);
  });

  test("uses the given metadata over the book's own", async () => {
    const fullFilePath = await writeEPub({
      title: "The Real Title",
      creator: "Jane Author",
      chapters: [["one.xhtml", page("<p>Text.</p>")]],
    });
    const { documents } = await asEPub({
      fullFilePath,
      filename: "book.epub",
      options: { absolutePath: true },
      metadata: {
        title: "Given title",
        docAuthor: "Given author",
        description: "Given description",
        docSource: "a link",
        chunkSource: "link://book",
      },
    });

    expect(documents[0]).toMatchObject({
      title: "Given title",
      docAuthor: "Given author",
      description: "Given description",
      docSource: "a link",
      chunkSource: "link://book",
    });
    expect(trashFile).not.toHaveBeenCalled();
  });

  test("falls back to Unknown when the book has no title or author", async () => {
    const { documents } = await asEPub({
      fullFilePath: await writeEPub({
        chapters: [["one.xhtml", page("<p>Text.</p>")]],
      }),
      filename: "book.epub",
    });

    expect(documents[0].docAuthor).toBe("Unknown");
    expect(documents[0].description).toBe("Unknown");
  });

  test("leaves out picture pages and empty chapters", async () => {
    const text = await importText([
      ["cover.xhtml", picturePage],
      ["one.xhtml", page("<p>Chapter one.</p>")],
      ["picture.xhtml", picturePage],
      ["empty.xhtml", ""],
      ["two.xhtml", page("<p>Chapter two.</p>")],
    ]);

    expect(text).toBe("Chapter one.\n\nChapter two.");
  });

  test("drops the paths of links between the book's own files", async () => {
    const text = await importText([
      [
        "one.xhtml",
        page(
          '<p><a href="two.xhtml">Chapter Two</a></p><p>He left at dawn.<a epub:type="noteref" href="notes.xhtml#fn1">1</a> It rained.</p><p>Back to <a href="#top">top</a>.</p>'
        ),
      ],
    ]);

    expect(text).toBe(
      "Chapter Two\n\nHe left at dawn.1 It rained.\n\nBack to top."
    );
  });

  test("keeps the address of links that leave the book", async () => {
    const text = await importText([
      [
        "one.xhtml",
        page('<p>See <a href="https://example.com/page">the site</a>.</p>'),
      ],
    ]);

    expect(text).toBe("See the site [https://example.com/page].");
  });

  test("keeps the alt text of images but not their file paths", async () => {
    const text = await importText([
      [
        "one.xhtml",
        page(
          '<p>Before.</p><img src="images/map.png" alt="A map of the city"/><p>Middle.</p><img src="images/deco.png" alt=""/><img src="images/x.png"/><p>After.</p>'
        ),
      ],
    ]);

    expect(text).toBe("Before.\n\nA map of the city\n\nMiddle.\n\nAfter.");
  });

  test("fails when no chapter has text", async () => {
    const fullFilePath = await writeEPub({
      chapters: [
        ["p1.xhtml", picturePage],
        ["p2.xhtml", picturePage],
      ],
    });
    const result = await asEPub({ fullFilePath, filename: "comic.epub" });

    expect(result).toEqual({
      success: false,
      reason: "No text content found in comic.epub.",
      documents: [],
    });
    expect(writeToServerDocuments).not.toHaveBeenCalled();
    expect(trashFile).toHaveBeenCalledWith(fullFilePath);
  });

  test("fails when the file is not an epub", async () => {
    const fullFilePath = path.join(dir, "broken.epub");
    fs.writeFileSync(fullFilePath, "not a zip file");
    const result = await asEPub({
      fullFilePath,
      filename: "broken.epub",
      options: { absolutePath: true },
    });

    expect(result).toEqual({
      success: false,
      reason: "No text content found in broken.epub.",
      documents: [],
    });
    expect(console.error).toHaveBeenCalledWith(
      "Could not read epub file!",
      expect.anything()
    );
    expect(trashFile).not.toHaveBeenCalled();
  });
});

describe("asEPub with DRM", () => {
  test("refuses a book whose chapters are encrypted", async () => {
    const fullFilePath = await writeEPub({
      chapters: [
        ["one.xhtml", Buffer.from([0x8f, 0x00, 0xd3, 0x41, 0x9c])],
        ["two.xhtml", Buffer.from([0x11, 0xfe, 0x00, 0x7a])],
      ],
      encryption: encryptionXml(
        encrypted("OEBPS/one.xhtml", AES) + encrypted("OEBPS/two.xhtml", AES)
      ),
    });
    const result = await asEPub({ fullFilePath, filename: "bought.epub" });

    expect(result).toEqual({
      success: false,
      reason: "bought.epub is DRM protected, so its text cannot be read.",
      documents: [],
    });
    expect(writeToServerDocuments).not.toHaveBeenCalled();
    expect(trashFile).toHaveBeenCalledWith(fullFilePath);
  });

  test("matches percent-encoded and rooted paths in the encryption list", async () => {
    const result = await asEPub({
      fullFilePath: await writeEPub({
        chapters: [["chapter one.xhtml", Buffer.from([0x8f, 0x00, 0xd3])]],
        encryption: encryptionXml(encrypted("/OEBPS/chapter%20one.xhtml", AES)),
      }),
      filename: "bought.epub",
    });

    expect(result.success).toBe(false);
    expect(result.reason).toMatch(/DRM protected/);
  });

  test("reads a book whose only encrypted files are obfuscated fonts", async () => {
    const text = await importText([["one.xhtml", page("<p>Readable.</p>")]]);
    const result = await asEPub({
      fullFilePath: await writeEPub({
        chapters: [["one.xhtml", page("<p>Readable.</p>")]],
        encryption: encryptionXml(
          encrypted("OEBPS/fonts/a.otf", "http://www.idpf.org/2008/embedding") +
            encrypted("OEBPS/fonts/b.otf", "http://ns.adobe.com/pdf/enc#RC")
        ),
      }),
      filename: "book.epub",
    });

    expect(result.success).toBe(true);
    expect(result.documents[0].pageContent).toBe(text);
  });

  test("reads a book whose encrypted files are not chapters", async () => {
    const result = await asEPub({
      fullFilePath: await writeEPub({
        chapters: [["one.xhtml", page("<p>Readable.</p>")]],
        encryption: encryptionXml(
          encrypted("OEBPS/images/cover.jpg", AES) +
            encrypted("OEBPS/bad%zz.xhtml", AES) +
            '<enc:EncryptedData><enc:EncryptionMethod Algorithm="' +
            AES +
            '"/></enc:EncryptedData>'
        ),
      }),
      filename: "book.epub",
    });

    expect(result.success).toBe(true);
    expect(result.documents[0].pageContent).toBe("Readable.");
  });

  test("reads the book when its encryption list cannot be parsed", async () => {
    const result = await asEPub({
      fullFilePath: await writeEPub({
        chapters: [["one.xhtml", page("<p>Readable.</p>")]],
        encryption: "<encryption><unclosed>",
      }),
      filename: "book.epub",
    });

    expect(result.success).toBe(true);
    expect(result.documents[0].pageContent).toBe("Readable.");
    expect(console.error).toHaveBeenCalledWith(
      "Could not read the encryption list of an epub file",
      expect.anything()
    );
  });
});
