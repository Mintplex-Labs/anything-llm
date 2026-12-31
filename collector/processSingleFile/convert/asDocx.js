const { v4 } = require("uuid");
const { transforms } = require("mammoth");
const { read: readDocx } = require("mammoth/lib/docx/docx-reader");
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

// Mammoth's raw-text conversion emits every cell paragraph separately, which
// loses which cells belong to the same table row. Keep each row on one line
// so row-level relationships survive chunking and retrieval.
function extractText(element) {
  if (element.type === "text") return element.value;
  if (element.type === "tab") return "\t";
  if (element.type === "tableRow") {
    const cells = (element.children || [])
      .filter((child) => child.type === "tableCell")
      .map((cell) =>
        extractText(cell)
          .trim()
          .replace(/\s*\n+\s*/g, " ")
      );
    return `${cells.join(" | ")}\n`;
  }

  const text = (element.children || []).map(extractText).join("");
  if (element.type === "paragraph") return `${text}\n\n`;
  if (element.type === "table") return `${text}\n`;
  return text;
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
    content = extractText(preserveBreaks(value));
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
