const { v4 } = require("uuid");
const { transforms } = require("mammoth");
const { read: readDocx } = require("mammoth/lib/docx/docx-reader");
const { convertElementToRawText } = require("mammoth/lib/raw-text");
const { openZip } = require("mammoth/lib/unzip");
const {
  createdDate,
  trashFile,
  writeToServerDocuments,
} = require("../../utils/files");
const { tokenizeString } = require("../../utils/tokenizer");
const { default: slugify } = require("slugify");

const preserveBreaks = transforms.run((run) => ({
  ...run,
  children: run.children.map((child) =>
    child.type === "break" ? { type: "text", value: "\n" } : child
  ),
}));

/**
 * Raw text of a docx document. mammoth's raw text skips footnotes and endnotes,
 * so each reference is written as [n] and the notes are listed after the body.
 * @param {Object} document - the document from mammoth's docx reader
 * @returns {string}
 */
function documentToText(document) {
  const notes = [];
  const numberNotes = transforms.run((run) => ({
    ...run,
    children: run.children.map((child) => {
      if (child.type !== "noteReference") return child;
      const note = document.notes.resolve(child);
      if (!note) return child;
      notes.push(note);
      return { type: "text", value: `[${notes.length}]` };
    }),
  }));

  const body = convertElementToRawText(preserveBreaks(numberNotes(document)));
  const noteTexts = notes.map((note, i) => {
    const text = convertElementToRawText(
      preserveBreaks({ children: note.body })
    );
    return `[${i + 1}] ${text.trim()}\n\n`;
  });
  return body + noteTexts.join("");
}

async function asDocX({
  fullFilePath = "",
  filename = "",
  options = {},
  metadata = {},
}) {
  console.log(`-- Working ${filename} --`);
  let content = "";
  try {
    const { value } = await readDocx(await openZip({ path: fullFilePath }));
    content = documentToText(value);
  } catch (error) {
    console.error(`Could not parse docx file ${filename}`, error);
  }

  if (!content?.trim()) {
    console.error(`Resulting text content was empty for ${filename}.`);
    if (!options.absolutePath) trashFile(fullFilePath);
    return {
      success: false,
      reason: `No text content found in ${filename}.`,
      documents: [],
    };
  }

  const data = {
    id: v4(),
    url: "file://" + fullFilePath,
    title: metadata.title || filename,
    docAuthor: metadata.docAuthor || "no author found",
    description: metadata.description || "No description found.",
    docSource: metadata.docSource || "docx file uploaded by the user.",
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

module.exports = asDocX;
