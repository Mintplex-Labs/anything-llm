const { transforms } = require("mammoth");
const {
  read: readDocx,
  _findPartPaths: findPartPaths,
} = require("mammoth/lib/docx/docx-reader");
const { convertElementToRawText } = require("mammoth/lib/raw-text");
const { parseFromString } = require("mammoth/lib/xml/xmldom");
const { addListLabels } = require("./listNumbering");
const { replaceEquations } = require("./math");
const { superscriptText } = require("../superscript");

const preserveBreaks = transforms.run((run) => ({
  ...run,
  children: run.children.map((child) =>
    child.type === "break" ? { type: "text", value: "\n" } : child
  ),
}));

const isSuperscriptText = (element) =>
  element.type === "run" &&
  element.verticalAlignment === "superscript" &&
  element.children.every((child) => child.type === "text");

// Word can split one superscript over several runs, so neighbours are read together.
const markSuperscripts = transforms.paragraph((paragraph) => {
  const children = [];
  let before = "";
  for (let i = 0; i < paragraph.children.length; i++) {
    const element = paragraph.children[i];
    if (!isSuperscriptText(element)) {
      before = convertElementToRawText(element) || before;
      children.push(element);
      continue;
    }
    let text = convertElementToRawText(element);
    while (
      i + 1 < paragraph.children.length &&
      isSuperscriptText(paragraph.children[i + 1])
    )
      text += convertElementToRawText(paragraph.children[++i]);
    const value = superscriptText(text, before);
    children.push({ ...element, children: [{ type: "text", value }] });
    before = text || before;
  }
  return { ...paragraph, children };
});

/**
 * @param {Object} zip - a docx opened with mammoth's openZip
 * @param {string} path
 * @returns {Promise<Document|null>} the parsed part, or null when the docx has none
 */
async function readPart(zip, path) {
  if (!path || !zip.exists(path)) return null;
  const xml = await zip.read(path, "utf-8");
  return parseFromString(xml.replace(/^\uFEFF/, ""));
}

/**
 * Writes list numbers and equations into the main document part as plain text,
 * since mammoth's reader keeps neither. The part is only rewritten when it has
 * a numbered paragraph or an equation.
 * @param {Object} zip - a docx opened with mammoth's openZip
 */
async function addMissingText(zip) {
  const paths = await findPartPaths(zip);
  const document = await readPart(zip, paths.mainDocument);
  if (!document) return;
  const labels = addListLabels(document, {
    numbering: await readPart(zip, paths.numbering),
    styles: await readPart(zip, paths.styles),
  });
  const equations = replaceEquations(document);
  if (labels || equations) zip.write(paths.mainDocument, document.toString());
}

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

  const body = convertElementToRawText(
    preserveBreaks(numberNotes(markSuperscripts(document)))
  );
  const noteTexts = notes.map((note, i) => {
    const text = convertElementToRawText(
      preserveBreaks(markSuperscripts({ children: note.body }))
    );
    return `[${i + 1}] ${text.trim()}\n\n`;
  });
  return body + noteTexts.join("");
}

/**
 * Text of a docx file, with its list numbers, equations, footnotes and endnotes.
 * If the list numbers or equations cannot be read, the rest is still returned.
 * @param {Object} zip - a docx opened with mammoth's openZip
 * @returns {Promise<string>}
 */
async function docxToText(zip) {
  try {
    await addMissingText(zip);
  } catch (error) {
    console.error(
      "Could not read the list numbers or equations of a docx file",
      error.message
    );
  }
  const { value } = await readDocx(zip);
  return documentToText(value);
}

module.exports = { docxToText };
