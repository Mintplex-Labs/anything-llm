const { v4 } = require("uuid");
const { EPub } = require("epub2");
const { compile } = require("html-to-text");
const { tokenizeString } = require("../../utils/tokenizer");
const { TABLE_FORMATTERS, TABLE_SELECTORS } = require("../../utils/htmlTables");
const {
  createdDate,
  trashFile,
  writeToServerDocuments,
} = require("../../utils/files");
const { default: slugify } = require("slugify");

const chapterToText = compile({
  wordwrap: false,
  formatters: TABLE_FORMATTERS,
  selectors: [
    ...TABLE_SELECTORS,
    ...["h1", "h2", "h3", "h4", "h5", "h6"].map((selector) => ({
      selector,
      options: { uppercase: false },
    })),
  ],
});

async function readEPubText(fullFilePath) {
  const epub = await EPub.createAsync(fullFilePath);
  const chapters = await Promise.all(
    epub.flow.map(async (chapter) => {
      if (!chapter.id) return null;
      const html = await epub.getChapterRawAsync(chapter.id);
      return html ? chapterToText(html) : null;
    })
  );
  // A page that is only a picture, such as a cover or a comic page, has no
  // text and is left out.
  return chapters.filter((chapter) => chapter?.trim()).join("\n\n");
}

async function asEPub({
  fullFilePath = "",
  filename = "",
  options = {},
  metadata = {},
}) {
  let content = "";
  try {
    content = await readEPubText(fullFilePath);
  } catch (err) {
    console.error("Could not read epub file!", err);
  }

  if (!content?.length) {
    console.error(`Resulting text content was empty for ${filename}.`);
    if (!options.absolutePath) trashFile(fullFilePath);
    return {
      success: false,
      reason: `No text content found in ${filename}.`,
      documents: [],
    };
  }

  console.log(`-- Working ${filename} --`);
  const data = {
    id: v4(),
    url: "file://" + fullFilePath,
    title: metadata.title || filename,
    docAuthor: metadata.docAuthor || "Unknown",
    description: metadata.description || "Unknown",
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
