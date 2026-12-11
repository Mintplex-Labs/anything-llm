const {
  ACCEPTED_MIMES,
  SUPPORTED_FILETYPE_CONVERTERS,
} = require("../constants");
const path = require("path");
const { domainToUnicode } = require("url");
const { sanitizeFileName } = require("../files");

// Longest file name, in bytes, that Linux and macOS accept. Windows counts the
// same limit in UTF-16 units, which never outnumber the UTF-8 bytes.
const MAX_FILENAME_BYTES = 255;

// Device names Windows reserves, with or without an extension (eg: "nul.pdf").
const WINDOWS_RESERVED_NAME = /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i;

// Control characters, and the invisible bidi controls that make a name display
// in another order than it is stored in (eg: a right-to-left override inside
// "invoice<RLO>fdp.exe" displays it as "invoiceexe.pdf").
const UNSAFE_CHARACTERS = /[\p{Cc}\p{Bidi_Control}]/gu;

const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });

/**
 * Maps a MIME type to the preferred file extension using ACCEPTED_MIMES.
 * Returns null if the MIME type is not recognized or if there are no possible extensions.
 * @param {string} mimeType - The MIME type to resolve (e.g., "application/pdf")
 * @returns {string|null} - The file extension (e.g., ".pdf") or null
 */
function mimeToExtension(mimeType) {
  if (!mimeType || !ACCEPTED_MIMES.hasOwnProperty(mimeType)) return null;
  const possibleExtensions = ACCEPTED_MIMES[mimeType] ?? [];
  if (possibleExtensions.length === 0) return null;
  return possibleExtensions[0];
}

/**
 * Decodes each run of percent escapes that forms valid UTF-8 and leaves any
 * other "%" as written (eg: "50%-off%20deal" => "50%-off deal").
 * @param {string} pathname
 * @returns {string}
 */
function decodeEscapes(pathname) {
  return pathname.replace(/(?:%[0-9a-f]{2})+/gi, (run) => {
    try {
      return decodeURIComponent(run);
    } catch {
      return run;
    }
  });
}

/**
 * Cuts `stem` at a character boundary so that `stem + ext` fits in
 * MAX_FILENAME_BYTES.
 * @param {string} stem
 * @param {string} ext
 * @returns {string}
 */
function fitToByteLimit(stem, ext) {
  let budget = MAX_FILENAME_BYTES - Buffer.byteLength(ext);
  if (Buffer.byteLength(stem) <= budget) return stem + ext;

  let fitted = "";
  for (const { segment } of graphemes.segment(stem)) {
    budget -= Buffer.byteLength(segment);
    if (budget < 0) break;
    fitted += segment;
  }
  return fitted.replace(/[-.]+$/, "") + ext;
}

/**
 * Builds the hotdir file name for a linked file from its host and decoded path,
 * keeping the script they are written in so the document is listed under the
 * name its owner gave it. The name is made safe to write on Linux, macOS and
 * Windows. A supported extension in the path is kept; otherwise one is
 * inferred from the MIME type, if it maps to one.
 * @param {URL} urlObj - The URL of the file
 * @param {string|null} mimeType - The response's MIME type (eg: "application/pdf")
 * @returns {string} - The file name (eg: "example.com-files-annual-report.pdf")
 */
function filenameFromURL(urlObj, mimeType = null) {
  const hostname = domainToUnicode(urlObj.hostname) || urlObj.hostname;
  const name = sanitizeFileName(
    `${hostname}${decodeEscapes(urlObj.pathname)}`
      .normalize("NFC")
      .replace(UNSAFE_CHARACTERS, "")
      .replace(/[/\\\s]+/g, "-")
  )
    .replace(/-{2,}/g, "-")
    .replace(/[-.]+$/, "")
    .toLowerCase();

  let ext = path.extname(name);
  let stem = name.slice(0, name.length - ext.length);
  if (!SUPPORTED_FILETYPE_CONVERTERS.hasOwnProperty(ext)) {
    stem = name;
    ext = mimeToExtension(mimeType) ?? "";
  }

  const filename = fitToByteLimit(stem, ext);
  return WINDOWS_RESERVED_NAME.test(filename) ? `_${filename}` : filename;
}

module.exports = {
  mimeToExtension,
  filenameFromURL,
};
