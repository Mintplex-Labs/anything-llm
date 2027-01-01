const path = require("path");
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

const EMPTY_PART = "<empty/>";

/**
 * The parts an office file part links to, read from its .rels file.
 * @param {Object} zip - an office file opened with openZip
 * @param {string} part - eg: ppt/slides/slide1.xml
 * @returns {Promise<{id: string, type: string, path: string}[]>} the parts it links to
 */
async function relatedParts(zip, part) {
  const { dir, base } = path.posix.parse(part);
  const rels = `${dir}/_rels/${base}.rels`;
  if (!zip.exists(rels)) return [];
  const xml = await zip.read(rels, "utf-8");
  return Array.from(
    xml.matchAll(/<(?:\w+:)?Relationship\s[^>]*>/g),
    ([tag]) => {
      const attribute = (name) =>
        tag.match(new RegExp(`\\s${name}=["']([^"']*)["']`))?.[1] ?? "";
      return {
        id: attribute("Id"),
        type: attribute("Type").split("/").pop(),
        path: path.posix.resolve("/", dir, attribute("Target")).slice(1),
      };
    }
  );
}

/**
 * officeparser reads slides and notes by the number in their file name, which is
 * the order they were created in. Renumbers them in the order the deck shows
 * them, each slide with its own notes, and blanks the parts left over.
 * @param {Object} zip - a pptx opened with openZip
 * @returns {Promise<void>}
 */
async function orderSlides(zip) {
  const deck = "ppt/presentation.xml";
  if (!zip.exists(deck)) return;
  const parts = await relatedParts(zip, deck);
  const ids = (await zip.read(deck, "utf-8")).matchAll(
    /<p:sldId\s[^>]*?\br:id=["']([^"']+)["']/g
  );
  const slides = Array.from(
    ids,
    ([, id]) => parts.find((part) => part.id === id)?.path
  );
  if (!slides.length || !slides.every((slide) => slide && zip.exists(slide)))
    return;

  const ordered = [];
  for (const slide of slides) {
    const notes = (await relatedParts(zip, slide)).find(
      ({ type, path }) => type === "notesSlide" && zip.exists(path)
    );
    ordered.push({
      slide: await zip.read(slide, "utf-8"),
      notes: notes ? await zip.read(notes.path, "utf-8") : null,
    });
  }

  for (const part of await slideParts(zip)) zip.write(part, EMPTY_PART);
  ordered.forEach(({ slide, notes }, i) => {
    zip.write(`ppt/slides/slide${i + 1}.xml`, slide);
    if (notes) zip.write(`ppt/notesSlides/notesSlide${i + 1}.xml`, notes);
  });
}

/**
 * The slide and notes parts a pptx lists in its content types.
 * @param {Object} zip - a pptx opened with openZip
 * @returns {Promise<string[]>} paths of its slides and notes
 */
async function slideParts(zip) {
  const contentTypes = await zip.read("[Content_Types].xml", "utf-8");
  return Array.from(
    contentTypes.matchAll(
      /"\/(ppt\/(?:slides\/slide|notesSlides\/notesSlide)\d+\.xml)"/g
    ),
    ([, part]) => part
  ).filter((part) => zip.exists(part));
}

/**
 * officeparser reads only text nodes, so the elements that stand for a line
 * break, tab or run of spaces are dropped and the words around them are joined.
 * Returns a copy of the file with those elements written as plain text, and the
 * slides of a .pptx in the order the deck shows them.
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
    for (const slide of await slideParts(zip)) {
      await rewrite(slide, (xml) =>
        xml.replace(
          /<a:br(?:\s[^>]*)?(?:\/>|>.*?<\/a:br>)/gs,
          "<a:r><a:t>\n</a:t></a:r>"
        )
      );
    }
    await orderSlides(zip);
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
