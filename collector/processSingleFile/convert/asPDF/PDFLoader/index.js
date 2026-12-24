const fs = require("fs").promises;
const { filledFields } = require("./formFields");

/**
 * Whether two text runs on one line are far enough apart to be separate words,
 * as table cells are. Runs that touch, as around a font change, are not.
 * @param {{str: string, width: number, height: number, transform: number[]}} prev
 * @param {{str: string, width: number, height: number, transform: number[]}} item
 * @returns {boolean}
 */
function hasGap(prev, item) {
  if (!item.str) return false;
  if (/\s$/.test(prev.str) || /^\s/.test(item.str)) return false;
  const [prevLeft, prevRight] = span(prev);
  const [left, right] = span(item);
  const gap = Math.max(left - prevRight, prevLeft - right);
  return gap > 0.15 * Math.max(prev.height, item.height);
}

// Upside-down text runs leftwards from its origin.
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
      const textItems = [];
      for (const item of content.items) {
        if ("str" in item) {
          if (lastY === item.transform[5] || !lastY) {
            textItems.push(
              last && hasGap(last, item) ? ` ${item.str}` : item.str
            );
          } else {
            textItems.push(`\n${item.str}`);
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
