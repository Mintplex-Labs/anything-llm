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

/**
 * Whether a page from PDFLoader has printed text, not only form field values.
 * @param {Object} doc - one page from PDFLoader
 * @returns {boolean}
 */
function hasPageText(doc) {
  if (!doc.pageContent?.length) return false;
  return doc.pageContent !== doc.metadata?.formFields?.join("\n");
}

/**
 * Adds the form field values PDFLoader found on each page to the OCR text of
 * that page. A page OCR returned nothing for keeps its field values alone.
 * @param {Object[]} ocrDocs - pages from OCRLoader
 * @param {Object[]} pdfDocs - pages from PDFLoader
 * @returns {Object[]}
 */
function withFormFields(ocrDocs, pdfDocs) {
  const pages = new Map(
    ocrDocs.map((doc) => [doc.metadata?.loc?.pageNumber, doc])
  );
  for (const pdfDoc of pdfDocs) {
    const fields = pdfDoc.metadata?.formFields;
    if (!fields?.length) continue;
    const pageNumber = pdfDoc.metadata.loc.pageNumber;
    const ocrDoc = pages.get(pageNumber);
    if (!ocrDoc) {
      pages.set(pageNumber, pdfDoc);
      continue;
    }
    ocrDoc.pageContent = [ocrDoc.pageContent?.trim(), fields.join("\n")]
      .filter(Boolean)
      .join("\n\n");
  }
  return [...pages.values()].sort(
    (a, b) => a.metadata.loc.pageNumber - b.metadata.loc.pageNumber
  );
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
  let docs;
  try {
    docs = await pdfLoader.load();
  } catch (error) {
    console.error(`[asPDF] Could not open ${filename}: ${error.message}`);
    if (!options.absolutePath) trashFile(fullFilePath);
    return {
      success: false,
      reason:
        error.name === "PasswordException"
          ? `${filename} is password protected. Remove the password and try again.`
          : `${filename} could not be opened. The file may be damaged.`,
      documents: [],
    };
  }

  // A scan can carry a text layer with no text in it, which gives empty pages.
  // A scan made into a fillable form gives only its field values, so its
  // printed text still needs OCR.
  if (!docs.some(hasPageText)) {
    console.log(
      `[asPDF] No text content found for ${filename}. Will attempt OCR parse.`
    );
    try {
      const ocrDocs = await new OCRLoader({
        targetLanguages: options?.ocr?.langList,
      }).ocrPDF(fullFilePath);
      docs = withFormFields(ocrDocs, docs);
    } catch (error) {
      console.error(`[asPDF] OCR failed for ${filename}: ${error.message}`);
      if (!docs.some((doc) => doc.pageContent?.length)) {
        if (!options.absolutePath) trashFile(fullFilePath);
        return { success: false, reason: error.message, documents: [] };
      }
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
