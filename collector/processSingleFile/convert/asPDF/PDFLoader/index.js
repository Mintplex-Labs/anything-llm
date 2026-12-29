const fs = require("fs").promises;
const fsSync = require("fs");
const path = require("path");
const { filledFields } = require("./formFields");

// pdf.js CMapCompressionType.BINARY, for the .bcmap files inside pdf-parse.
const CMAP_COMPRESSION_BINARY = 1;

/**
 * Finds the predefined CMap files bundled with pdf-parse. The pdf.js build
 * PDFLoader loads (v1.10.100) has no `web/cmaps` directory, but other builds
 * inside the same package ship it.
 * @param {string} version - pdf.js version, e.g. "1.10.100"
 * @returns {string|null} path to the cmaps directory, or null when missing
 */
function findCMapsDir(version) {
  let root;
  try {
    root = path.join(
      path.dirname(require.resolve("pdf-parse/package.json")),
      "lib",
      "pdf.js"
    );
  } catch {
    return null;
  }

  const major = `${version || ""}`.split(".")[0];
  try {
    const candidates = fsSync
      .readdirSync(root, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => ({
        name: entry.name,
        dir: path.join(root, entry.name, "web", "cmaps"),
      }))
      .filter((candidate) => fsSync.existsSync(candidate.dir))
      .sort((a, b) => {
        // Prefer the build matching the loaded pdf.js major version, then the
        // newest build.
        const aOther = a.name.startsWith(`v${major}.`) ? 0 : 1;
        const bOther = b.name.startsWith(`v${major}.`) ? 0 : 1;
        if (aOther !== bOther) return aOther - bOther;
        return b.name.localeCompare(a.name, undefined, { numeric: true });
      });
    return candidates[0]?.dir || null;
  } catch {
    return null;
  }
}

/**
 * pdf.js reads predefined CMaps through a CMapReaderFactory. The browser one
 * fetches over XMLHttpRequest, and pdf.js builds it from its global
 * `cMapUrl` settings, so this factory binds the directory on disk instead.
 * @param {string} cmapsDir - directory holding the .bcmap files
 * @returns {Function} factory class for getDocument's CMapReaderFactory
 */
function fileCMapReaderFactory(cmapsDir) {
  return class {
    fetch({ name }) {
      // CMap names come from the PDF, so keep them inside cmapsDir.
      if (!name || !/^[\w-]+$/.test(name)) {
        return Promise.reject(new Error(`Invalid CMap name: ${name}`));
      }
      const file = path.join(cmapsDir, `${name}.bcmap`);
      return fs.readFile(file).then(
        (data) => ({
          cMapData: new Uint8Array(data),
          compressionType: CMAP_COMPRESSION_BINARY,
        }),
        () => {
          throw new Error(`Unable to load CMap at: ${file}`);
        }
      );
    }
  };
}

class PDFLoader {
  constructor(filePath, { splitPages = true } = {}) {
    this.filePath = filePath;
    this.splitPages = splitPages;
  }

  async load() {
    const buffer = await fs.readFile(this.filePath);
    const { getDocument, version } = await this.getPdfJS();

    const options = {
      data: new Uint8Array(buffer),
      useWorkerFetch: false,
      isEvalSupported: false,
      useSystemFonts: true,
    };
    // Without the predefined CMaps, pdf.js drops text that uses an encoding
    // such as 90ms-RKSJ-H or GBK-EUC-H, leaving only Latin text.
    const cmapsDir = findCMapsDir(version);
    if (cmapsDir) options.CMapReaderFactory = fileCMapReaderFactory(cmapsDir);

    const pdf = await getDocument(options).promise;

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
      const textItems = [];
      for (const item of content.items) {
        if ("str" in item) {
          if (lastY === item.transform[5] || !lastY) {
            textItems.push(item.str);
          } else {
            textItems.push(`\n${item.str}`);
          }
          lastY = item.transform[5];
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
