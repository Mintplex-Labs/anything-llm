const { v4 } = require("uuid");
const fs = require("fs");
const chardet = require("chardet");
const iconv = require("iconv-lite");
const { tokenizeString } = require("../../utils/tokenizer");
const {
  createdDate,
  trashFile,
  writeToServerDocuments,
} = require("../../utils/files");
const { default: slugify } = require("slugify");

async function asTxt({
  fullFilePath = "",
  filename = "",
  options = {},
  metadata = {},
}) {
  let content = "";
  try {
    content = decodeText(fs.readFileSync(fullFilePath));
  } catch (err) {
    console.error("Could not read file!", err);
  }

  if (!content?.length) {
    console.error(`Resulting text content was empty for ${filename}.`);
    if (!options.absolutePath) trashFile(fullFilePath);
    return {
      success: false,
      reason: `No text content found in ${filename}.`,
      documents: [],
    };
  }

  console.log(`-- Working ${filename} --`);
  const data = {
    id: v4(),
    url: "file://" + fullFilePath,
    title: metadata.title || filename,
    docAuthor: metadata.docAuthor || "Unknown",
    description: metadata.description || "Unknown",
    docSource: metadata.docSource || "a text file uploaded by the user.",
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

/**
 * Decodes a file's bytes as UTF-16 when it starts with a UTF-16 byte-order
 * mark, otherwise as UTF-8 when the bytes are valid UTF-8, otherwise as the
 * legacy encoding the bytes most likely use.
 * @param {Buffer} buffer
 * @returns {string}
 */
function decodeText(buffer) {
  if (buffer[0] === 0xff && buffer[1] === 0xfe)
    return new TextDecoder("utf-16le").decode(buffer);
  if (buffer[0] === 0xfe && buffer[1] === 0xff)
    return new TextDecoder("utf-16be").decode(buffer);
  return decodeStrict("utf-8", buffer) ?? decodeLegacy(buffer);
}

// Detection reads at most this much of a file. More bytes do not change the
// guess, and every detector scans all of what it is given.
const DETECTION_SAMPLE_BYTES = 256 * 1024;

// The detector's confidence (0-100) a multi-byte guess needs to be tried.
const MULTIBYTE_CONFIDENCE = 30;

// Non-ASCII bytes a file needs before its accented Latin letters are read as
// anything but Windows-1252. With fewer, Western text cannot be told apart
// from Central European, Baltic or Turkish text.
const LATIN_EVIDENCE_BYTES = 8;

const NON_ASCII_LETTER = /(?!\p{ASCII})\p{L}/gu;
const NON_LATIN_LETTER = /(?!\p{Script=Latin})\p{L}/u;
const ASCII_LETTER = /[a-z]/gi;
const HIRAGANA = /\p{Script=Hiragana}/u;
const JAPANESE = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/gu;
const CHINESE = /\p{Script=Han}/gu;
const HANGUL_SYLLABLE = /[\uac00-\ud7a3]/g;

// The script each multi-byte encoding's text is written in, in the order
// equally likely guesses are tried. The same bytes are often valid in several
// of these encodings, so a decoding only counts when it reads as its own
// language. Korean comes first: its bytes also decode as Japanese and Chinese
// characters, while theirs seldom decode to whole Hangul syllables.
const MULTIBYTE_SCRIPTS = {
  "EUC-KR": HANGUL_SYLLABLE,
  Shift_JIS: JAPANESE,
  "EUC-JP": JAPANESE,
  GB18030: CHINESE,
  Big5: CHINESE,
};

const SINGLE_BYTE = /^(ISO-8859-|windows-|KOI8-)/;
const LATIN_1 = ["ISO-8859-1", "windows-1252"];

/**
 * Decodes bytes that are not Unicode: Korean, Japanese, Chinese, Cyrillic,
 * Greek, Central European, Turkish, Hebrew, Arabic, Thai or Baltic text in
 * the encoding its Windows locale saves in, and anything unrecognised as
 * Windows-1252.
 * @param {Buffer} buffer
 * @returns {string}
 */
function decodeLegacy(buffer) {
  const sample = buffer.subarray(0, DETECTION_SAMPLE_BYTES);
  const guesses = chardet.analyse(sample);
  const confidenceIn = (encoding) =>
    guesses.find(({ name }) => name === encoding)?.confidence ?? 0;

  const multiByte = Object.keys(MULTIBYTE_SCRIPTS)
    .filter((name) => confidenceIn(name) >= MULTIBYTE_CONFIDENCE)
    .sort((a, b) => confidenceIn(b) - confidenceIn(a));
  for (const name of multiByte) {
    const text = decodeStrict(name, buffer);
    if (text !== null && scriptLetters(text, name).share >= 0.5) return text;
  }

  // A few lines of Korean or Japanese are too little for the detector to
  // rank, so they are recognised by what they decode to: nearly all Hangul
  // syllables, or Japanese that includes hiragana, and not a stray character
  // or two inside Latin text.
  for (const name of ["EUC-KR", "Shift_JIS", "EUC-JP"]) {
    const text = decodeStrict(name, buffer);
    if (text === null) continue;
    const { count, share } = scriptLetters(text, name);
    const asciiLetters = text.match(ASCII_LETTER)?.length ?? 0;
    if (share < 0.9 || count < 2 || count < asciiLetters) continue;
    if (name === "EUC-KR" || HIRAGANA.test(text)) return text;
  }

  // Every single-byte encoding accepts almost any bytes, so Windows-1252 is
  // kept whenever it is at least as likely as the best other guess.
  const singleByte = guesses.filter(({ name }) => SINGLE_BYTE.test(name));
  const latin1 = singleByte.find(({ name }) => LATIN_1.includes(name));
  const fewNonAscii =
    sample.filter((byte) => byte >= 0x80).length < LATIN_EVIDENCE_BYTES;
  for (const { name, confidence } of singleByte) {
    if (latin1 && latin1.confidence >= confidence) break;
    const text = decodeStrict(name, buffer);
    if (text === null) continue;
    if (fewNonAscii && !NON_LATIN_LETTER.test(text)) continue;
    return text;
  }
  return decodeWindows1252(buffer);
}

/**
 * @param {string} encoding
 * @param {Buffer} buffer
 * @returns {string|null} null when the bytes are not valid in the encoding or
 * this Node build cannot decode it.
 */
function decodeStrict(encoding, buffer) {
  if (encoding === "EUC-KR") return decodeCp949(buffer);
  return decodeIcu(encoding, buffer);
}

/**
 * @param {string} encoding
 * @param {Buffer} buffer
 * @returns {string|null}
 */
function decodeIcu(encoding, buffer) {
  try {
    return new TextDecoder(encoding, { fatal: true }).decode(buffer);
  } catch {
    return null;
  }
}

/**
 * Korean text from Windows is CP949 (Unified Hangul Code): EUC-KR plus the
 * 8,822 Hangul syllables EUC-KR lacks, such as 똠, 햏 and 쌰. The WHATWG
 * "euc-kr" decoder is CP949, but Node's ICU decoder knows only EUC-KR: it
 * reads an extended syllable as a C1 control character and an ASCII letter
 * (똠 as "\x8Cc"), or rejects the file. iconv-lite decodes CP949 as browsers do.
 *
 * The extended syllables are rare in Korean text, while Shift_JIS and Big5
 * text is made of byte pairs in the same range ("了解しました" in Shift_JIS
 * reads as six extended syllables). So CP949 counts only when most of its
 * pairs are the common syllables of EUC-KR (lead byte B0-C8, trail A1-FE);
 * otherwise the bytes are decoded as EUC-KR, as before.
 * @param {Buffer} buffer
 * @returns {string|null} null when the bytes are not valid in the encoding.
 */
function decodeCp949(buffer) {
  let pairs = 0;
  let common = 0;
  for (let i = 0; i < buffer.length; i++) {
    if (buffer[i] < 0x80) continue;
    const lead = buffer[i];
    const trail = buffer[++i];
    pairs++;
    if (lead >= 0xb0 && lead <= 0xc8 && trail >= 0xa1 && trail <= 0xfe)
      common++;
  }
  if (common * 2 < pairs) return decodeIcu("EUC-KR", buffer);
  const text = iconv.decode(buffer, "cp949");
  return text.includes("\ufffd") ? null : text;
}

/**
 * Counts the letters of a decoded text that are in the script its encoding is
 * used for.
 * @param {string} text
 * @param {keyof MULTIBYTE_SCRIPTS} encoding
 * @returns {{count: number, share: number}} share is count over all of the
 * text's non-ASCII letters (0-1).
 */
function scriptLetters(text, encoding) {
  const letters = text.match(NON_ASCII_LETTER)?.length ?? 0;
  const count = text.match(MULTIBYTE_SCRIPTS[encoding])?.length ?? 0;
  return { count, share: letters ? count / letters : 0 };
}

// Windows-1252 differs from Latin-1 only in 0x80-0x9F. Node's TextDecoder
// decodes that range as Latin-1 control characters for every windows-1252
// label, so it is mapped here.
const WINDOWS_1252_80_9F =
  "\u20ac\x81\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\x8d\u017d\x8f" +
  "\x90\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\x9d\u017e\u0178";

/**
 * @param {Buffer} buffer
 * @returns {string}
 */
function decodeWindows1252(buffer) {
  return buffer
    .toString("latin1")
    .replace(
      /[\x80-\x9f]/g,
      (char) => WINDOWS_1252_80_9F[char.charCodeAt(0) - 0x80]
    );
}

module.exports = asTxt;
