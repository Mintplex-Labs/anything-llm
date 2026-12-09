const { v4 } = require("uuid");
// mammoth.extractRawText takes no document transform, so we call the steps it
// runs ourselves. These are internal modules: mammoth is pinned to an exact
// version in package.json for that reason.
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

// Turn manual line breaks (Shift+Enter) into newlines so the text on either
// side stays separate. Page and column breaks are left alone.
const preserveLineBreaks = transforms.run((run) => ({
  ...run,
  children: run.children.map((child) =>
    child.type === "break" && child.breakType === "line"
      ? { type: "text", value: "\n" }
      : child
  ),
}));

async function asDocX({
  fullFilePath = "",
  filename = "",
  options = {},
  metadata = {},
}) {
  console.log(`-- Working ${filename} --`);
  const { value } = await readDocx(await openZip({ path: fullFilePath }));
  const content = convertElementToRawText(preserveLineBreaks(value));

  if (!content.length) {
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
