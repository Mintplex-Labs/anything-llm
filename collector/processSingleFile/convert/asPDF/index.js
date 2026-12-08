const { v4 } = require("uuid");
const {
  createdDate,
  trashFile,
  writeToServerDocuments,
} = require("../../../utils/files");
const { tokenizeString } = require("../../../utils/tokenizer");
const { default: slugify } = require("slugify");
const PDFLoader = require("./PDFLoader");
const OCRLoader = require("../../../utils/OCRLoader");

/**
 * Best-effort author from a PDF's Info dictionary. Author names the person who
 * wrote the document, so it is preferred; Creator names the application that
 * produced the PDF and is used only when Author is missing.
 * @param {Object|undefined} info - the Info dictionary from pdf.js getMetadata()
 * @returns {string|null}
 */
function pdfAuthor(info) {
  return info?.Author || info?.Creator || null;
}

async function asPdf({
  fullFilePath = "",
  filename = "",
  options = {},
  metadata = {},
}) {
  const pdfLoader = new PDFLoader(fullFilePath, {
    splitPages: true,
  });

  console.log(`-- Working ${filename} --`);
  const pageContent = [];
  const docs = (await pdfLoader.load()).filter(
    (doc) => doc.pageContent?.length
  );

  if (!docs.length || docs.length < docs[0].metadata.pdf.totalPages) {
    const skipPages = new Set(docs.map((doc) => doc.metadata.loc.pageNumber));
    console.log(
      `[asPDF] Will attempt OCR on pages without text in ${filename}.`
    );
    try {
      const scannedPages = await new OCRLoader({
        targetLanguages: options?.ocr?.langList,
      }).ocrPDF(fullFilePath, { skipPages });
      docs.push(...scannedPages);
      docs.sort(
        (a, b) => a.metadata.loc.pageNumber - b.metadata.loc.pageNumber
      );
    } catch (error) {
      if (!docs.length) throw error;
      console.warn(`[asPDF] OCR failed for ${filename}.`, error);
    }
  }

  for (const doc of docs) {
    console.log(
      `-- Parsing content from pg ${
        doc.metadata?.loc?.pageNumber || "unknown"
      } --`
    );
    if (!doc.pageContent || !doc.pageContent.length) continue;
    pageContent.push(doc.pageContent);
  }

  if (!pageContent.length) {
    console.error(`[asPDF] Resulting text content was empty for ${filename}.`);
    if (!options.absolutePath) trashFile(fullFilePath);
    return {
      success: false,
      reason: `No text content found in ${filename}.`,
      documents: [],
    };
  }

  const content = pageContent.join("\n\n");
  const data = {
    id: v4(),
    url: "file://" + fullFilePath,
    title: metadata.title || filename,
    docAuthor:
      metadata.docAuthor ||
      pdfAuthor(docs[0]?.metadata?.pdf?.info) ||
      "no author found",
    description:
      metadata.description ||
      docs[0]?.metadata?.pdf?.info?.Title ||
      "No description found.",
    docSource: metadata.docSource || "pdf file uploaded by the user.",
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

module.exports = asPdf;
