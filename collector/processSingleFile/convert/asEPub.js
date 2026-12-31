const { v4 } = require("uuid");
const { EPub } = require("epub2");
const { compile } = require("html-to-text");
const { parseFromString } = require("mammoth/lib/xml/xmldom");
const { tokenizeString } = require("../../utils/tokenizer");
const { TABLE_FORMATTERS, TABLE_SELECTORS } = require("../../utils/htmlTables");
const {
  createdDate,
  trashFile,
  writeToServerDocuments,
} = require("../../utils/files");
const { default: slugify } = require("slugify");

const XMLENC_NS = "http://www.w3.org/2001/04/xmlenc#";
// Font obfuscation only scrambles embedded fonts, so the text stays readable.
const FONT_OBFUSCATION = [
  "http://www.idpf.org/2008/embedding",
  "http://ns.adobe.com/pdf/enc#RC",
];

const chapterToText = compile({
  wordwrap: false,
  formatters: TABLE_FORMATTERS,
  selectors: [
    ...TABLE_SELECTORS,
    // Links between the book's own files (table of contents, footnote markers)
    // would add the target path, e.g. "1 [notes.xhtml#fn1]", to the text. Only
    // links with a scheme, such as https: or mailto:, keep theirs.
    {
      selector: "a",
      options: {
        pathRewrite: (href, _metadata, elem) =>
          /^[a-z][a-z\d+.-]*:/i.test(elem.attribs.href) ? href : "",
      },
    },
    // Images keep their alt text but not their file path.
    { selector: "img", options: { pathRewrite: () => "" } },
    ...["h1", "h2", "h3", "h4", "h5", "h6"].map((selector) => ({
      selector,
      options: { uppercase: false },
    })),
  ],
});

/**
 * @param {string} path
 * @returns {string} the path without percent-encoding or a leading slash
 */
function normalizeZipPath(path = "") {
  let decoded = path;
  try {
    decoded = decodeURIComponent(path);
  } catch {}
  return decoded.replace(/^\/+/, "");
}

/**
 * Lists the files that META-INF/encryption.xml marks as encrypted with
 * anything other than font obfuscation, which is how DRM-protected books
 * store their chapters.
 * @param {EPub} epub
 * @returns {Promise<Set<string>>} zip paths of the encrypted files
 */
async function encryptedFiles(epub) {
  const name = epub.zip.names.find(
    (entry) => entry.toLowerCase() === "meta-inf/encryption.xml"
  );
  if (!name) return new Set();

  try {
    const xml = await new Promise((resolve, reject) =>
      epub.readFile(name, "utf8", (err, data) =>
        err ? reject(err) : resolve(data)
      )
    );
    const document = parseFromString(xml.replace(/^\uFEFF/, ""));
    const files = new Set();
    for (const data of Array.from(
      document.getElementsByTagNameNS(XMLENC_NS, "EncryptedData")
    )) {
      const method = data.getElementsByTagNameNS(XMLENC_NS, "EncryptionMethod");
      if (FONT_OBFUSCATION.includes(method[0]?.getAttribute("Algorithm")))
        continue;
      const reference = data.getElementsByTagNameNS(
        XMLENC_NS,
        "CipherReference"
      );
      const uri = reference[0]?.getAttribute("URI");
      if (uri) files.add(normalizeZipPath(uri));
    }
    return files;
  } catch (error) {
    console.error("Could not read the encryption list of an epub file", error);
    return new Set();
  }
}

/**
 * Reads the text of every chapter in reading order, leaving out chapters with
 * no text, such as picture pages.
 * @param {string} fullFilePath
 * @returns {Promise<{content: string, drmProtected: boolean, author: string|null, bookTitle: string|null}>}
 */
async function readEPub(fullFilePath) {
  const epub = await EPub.createAsync(fullFilePath);
  const book = {
    author: epub.metadata?.creator || null,
    bookTitle: epub.metadata?.title || null,
  };

  const encrypted = await encryptedFiles(epub);
  if (
    epub.flow.some((chapter) => encrypted.has(normalizeZipPath(chapter.href)))
  )
    return { ...book, content: "", drmProtected: true };

  const chapters = await Promise.all(
    epub.flow.map(async (chapter) => {
      if (!chapter.id) return null;
      const html = await epub.getChapterRawAsync(chapter.id);
      return html ? chapterToText(html) : null;
    })
  );
  return {
    ...book,
    content: chapters.filter((chapter) => chapter?.trim()).join("\n\n"),
    drmProtected: false,
  };
}

async function asEPub({
  fullFilePath = "",
  filename = "",
  options = {},
  metadata = {},
}) {
  let book = { content: "", drmProtected: false };
  try {
    book = await readEPub(fullFilePath);
  } catch (err) {
    console.error("Could not read epub file!", err);
  }

  if (book.drmProtected || !book.content?.length) {
    const reason = book.drmProtected
      ? `${filename} is DRM protected, so its text cannot be read.`
      : `No text content found in ${filename}.`;
    console.error(reason);
    if (!options.absolutePath) trashFile(fullFilePath);
    return { success: false, reason, documents: [] };
  }

  const { content } = book;
  console.log(`-- Working ${filename} --`);
  const data = {
    id: v4(),
    url: "file://" + fullFilePath,
    title: metadata.title || filename,
    docAuthor: metadata.docAuthor || book.author || "Unknown",
    description: metadata.description || book.bookTitle || "Unknown",
    docSource: metadata.docSource || "epub file uploaded by the user.",
    chunkSource: metadata.chunkSource || "",
    published: createdDate(fullFilePath),
    wordCount: content.split(" ").length,
    pageContent: content,
    token_count_estimate: tokenizeString(content),
  };

  const document = writeToServerDocuments({
    data,
    filename: `${slugify(filename)}-${data.id}`,
    options: { parseOnly: options.parseOnly },
  });
  if (!options.absolutePath) trashFile(fullFilePath);
  console.log(`[SUCCESS]: ${filename} converted & ready for embedding.\n`);
  return { success: true, reason: null, documents: [document] };
}

module.exports = asEPub;
