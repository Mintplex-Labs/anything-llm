const { v4 } = require("uuid");
const officeParser = require("officeparser");
const { openZip } = require("mammoth/lib/unzip");
const {
  createdDate,
  trashFile,
  writeToServerDocuments,
} = require("../../utils/files");
const { tokenizeString } = require("../../utils/tokenizer");
const { default: slugify } = require("slugify");

/**
 * officeparser reads only text nodes, so the elements that stand for a line
 * break, tab or run of spaces are dropped and the words around them are joined.
 * Returns a copy of the file with those elements written as plain text.
 * @param {string} fullFilePath
 * @returns {Promise<Buffer>}
 */
async function withPlainTextBreaks(fullFilePath) {
  const zip = await openZip({ path: fullFilePath });
  const rewrite = async (part, replacer) =>
    zip.write(part, replacer(await zip.read(part, "utf-8")));

  if (zip.exists("content.xml")) {
    // .odt and .odp
    await rewrite("content.xml", (xml) =>
      xml
        .replace(/<text:line-break\s*\/>/g, "\n")
        .replace(/<text:tab(\s[^>]*)?\/>/g, "\t")
        .replace(/<text:s(\s[^>]*)?\/>/g, (_, attributes) =>
          " ".repeat(Number(attributes?.match(/text:c="(\d{1,3})"/)?.[1] ?? 1))
        )
    );
  } else {
    // .pptx
    const contentTypes = await zip.read("[Content_Types].xml", "utf-8");
    const slides = contentTypes.matchAll(
      /"\/(ppt\/(?:slides\/slide|notesSlides\/notesSlide)\d+\.xml)"/g
    );
    for (const [, slide] of slides) {
      if (!zip.exists(slide)) continue;
      await rewrite(slide, (xml) =>
        xml.replace(
          /<a:br(?:\s[^>]*)?(?:\/>|>.*?<\/a:br>)/gs,
          "<a:r><a:t>\n</a:t></a:r>"
        )
      );
    }
  }
  return Buffer.from(await zip.toArrayBuffer());
}

async function asOfficeMime({
  fullFilePath = "",
  filename = "",
  options = {},
  metadata = {},
}) {
  console.log(`-- Working ${filename} --`);
  let content = "";
  try {
    content = await withPlainTextBreaks(fullFilePath)
      .then((file) => officeParser.parseOfficeAsync(file))
      .catch(() => officeParser.parseOfficeAsync(fullFilePath));
  } catch (error) {
    console.error(`Could not parse office or office-like file`, error);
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
    docSource: metadata.docSource || "Office file uploaded by the user.",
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

module.exports = asOfficeMime;
