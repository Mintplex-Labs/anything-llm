const fs = require("fs").promises;
const { filledFields } = require("./formFields");

/**
 * Whether two text runs on one line are far enough apart to be separate words,
 * as table cells are. Runs that touch, as around a font change, are not.
 * @param {{str: string, width: number, height: number, transform: number[]}} prev
 * @param {{str: string, width: number, height: number, transform: number[]}} item
 * @param {string} lineText - the text of the line so far
 * @returns {boolean}
 */
function hasGap(prev, item, lineText) {
  if (!item.str) return false;
  if (/\s$/.test(prev.str) || /^\s/.test(item.str)) return false;
  const [prevLeft, prevRight] = span(prev);
  const [left, right] = span(item);
  const gap = Math.max(left - prevRight, prevLeft - right);
  // pdf.js can misjudge glyph widths in embedded fonts, opening a false gap
  // around the hyphen of a word like "sign-in", so only a column gap splits it.
  const minGap = splitsHyphenatedWord(lineText, item.str) ? 1 : 0.15;
  return gap > minGap * Math.max(prev.height, item.height);
}

/**
 * Whether a space between these would fall beside a hyphen joining two letters.
 * @param {string} before - the text of the line so far
 * @param {string} str - the next text run
 * @returns {boolean}
 */
function splitsHyphenatedWord(before, str) {
  return (
    (/\p{L}$/u.test(before) && /^-(?!-)/.test(str)) ||
    (/\p{L}-$/u.test(before) && /^\p{L}/u.test(str))
  );
}

/**
 * The left and right x of a text run. Upside-down text runs leftwards from
 * its origin.
 * @param {{width: number, transform: number[]}} item
 * @returns {[number, number]}
 */
function span({ transform, width }) {
  const end = transform[4] + (transform[0] < 0 ? -width : width);
  return [Math.min(transform[4], end), Math.max(transform[4], end)];
}

class PDFLoader {
  constructor(filePath, { splitPages = true } = {}) {
    this.filePath = filePath;
    this.splitPages = splitPages;
  }

  async load() {
    const buffer = await fs.readFile(this.filePath);
    const { getDocument, version } = await this.getPdfJS();

    const pdf = await getDocument({
      data: new Uint8Array(buffer),
      useWorkerFetch: false,
      isEvalSupported: false,
      useSystemFonts: true,
    }).promise;

    const meta = await pdf.getMetadata().catch(() => null);
    const documents = [];

    for (let i = 1; i <= pdf.numPages; i += 1) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      // "display" leaves out hidden fields, which a viewer doesn't show either.
      const fields = await page
        .getAnnotations({ intent: "display" })
        .then(filledFields)
        .catch(() => []);

      if (content.items.length === 0 && fields.length === 0) {
        continue;
      }

      let lastY;
      let last;
      let lineText = "";
      const textItems = [];
      for (const item of content.items) {
        if ("str" in item) {
          if (lastY === item.transform[5] || !lastY) {
            const str =
              last && hasGap(last, item, lineText) ? ` ${item.str}` : item.str;
            textItems.push(str);
            lineText += str;
          } else {
            textItems.push(`\n${item.str}`);
            lineText = item.str;
          }
          lastY = item.transform[5];
          if (item.str) last = item;
        }
      }

      // Values typed into form fields aren't part of the page text.
      const text = [textItems.join("").trim(), fields.join("\n")]
        .filter(Boolean)
        .join("\n\n");

      documents.push({
        pageContent: text.trim(),
        metadata: {
          source: this.filePath,
          pdf: {
            version,
            info: meta?.info,
            metadata: meta?.metadata,
            totalPages: pdf.numPages,
          },
          loc: { pageNumber: i },
          ...(fields.length ? { formFields: fields } : {}),
        },
      });
    }

    if (this.splitPages) {
      return documents;
    }

    if (documents.length === 0) {
      return [];
    }

    return [
      {
        pageContent: documents.map((doc) => doc.pageContent).join("\n\n"),
        metadata: {
          source: this.filePath,
          pdf: {
            version,
            info: meta?.info,
            metadata: meta?.metadata,
            totalPages: pdf.numPages,
          },
        },
      },
    ];
  }

  async getPdfJS() {
    try {
      const pdfjs = await import("pdf-parse/lib/pdf.js/v1.10.100/build/pdf.js");
      return { getDocument: pdfjs.getDocument, version: pdfjs.version };
    } catch (e) {
      console.error(e);
      throw new Error(
        "Failed to load pdf-parse. Please install it with eg. `npm install pdf-parse`."
      );
    }
  }
}

module.exports = PDFLoader;
