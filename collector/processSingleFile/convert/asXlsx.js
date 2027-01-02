const { v4 } = require("uuid");
const xlsx = require("node-xlsx").default;
const path = require("path");
const fs = require("fs");
const {
  createdDate,
  trashFile,
  writeToServerDocuments,
  documentsFolder,
} = require("../../utils/files");
const { tokenizeString } = require("../../utils/tokenizer");
const { default: slugify } = require("slugify");

/**
 * Reads the percent sign or currency an Excel number format shows.
 * @param {string} [format] - The number format, eg: `"$"#,##0.00` or `0.0%`
 * @returns {{percent?: boolean, currency?: string, after?: boolean}|null} The
 * unit, with `after` set when the currency follows the number, or null.
 */
function unitOfFormat(format = "") {
  // Detect scaling before unescaping literals or removing padding characters.
  if (format.replace(/"[^"]*"|\\.|[_*].|\[[^\]]*\]/g, "").includes("%"))
    return { percent: true };

  const shown = format
    // `_x` pads with the width of x and `*x` repeats x; neither shows x.
    .replace(/\\(.)|[_*]./g, "$1")
    // Keep `[$€-407]` currency tags; drop other brackets (`[$-409]`, `[Red]`, `[>=1000]`).
    .replace(/\[(?!\$[^\]-])[^\]]*\]/g, "");
  const match = /\[\$([^\]-]+)[^\]]*\]|[A-Z]{0,3}\p{Sc}/u.exec(shown);
  const currency = (match?.[1] ?? match?.[0])?.trim();
  if (!currency) return null;
  return { currency, after: match.index > shown.search(/[0#?]/) };
}

/**
 * Replaces percent and currency cells with text that includes the unit, since
 * the parser returns only the raw number (12.5% is 0.125). Digits the sheet
 * rounds away for display are kept.
 * @param {Object} sheet - The worksheet, changed in place
 * @returns {void}
 */
function addUnits(sheet) {
  for (const address in sheet) {
    const cell = sheet[address];
    if (cell?.t !== "n") continue;
    const unit = unitOfFormat(cell.z);
    if (!unit) continue;

    const amount = Math.abs(cell.v);
    let text;
    // Excel keeps 15 significant digits; this avoids 0.07 * 100 = 7.000000000000001.
    if (unit.percent) text = `${Number((amount * 100).toPrecision(15))}%`;
    else if (unit.after) text = `${amount} ${unit.currency}`;
    else if (/\p{L}$/u.test(unit.currency)) text = `${unit.currency} ${amount}`;
    else text = `${unit.currency}${amount}`;
    sheet[address] = { t: "s", v: cell.v < 0 ? `-${text}` : text };
  }
}

/**
 * Renders a sheet's rows as RFC 4180 CSV. Fields containing a comma, double quote,
 * or line break are quoted, with embedded quotes doubled.
 * @param {Array<Array<string|number|null|undefined>>} data - Rows of cell values
 * @returns {string} - The rows as CSV
 */
function convertToCSV(data) {
  return data
    .map((row) =>
      row
        .map((cell) => {
          if (cell === null || cell === undefined) return "";
          const value = String(cell);
          if (/[",\r\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
          return value;
        })
        .join(",")
    )
    .join("\n");
}

async function asXlsx({
  fullFilePath = "",
  filename = "",
  options = {},
  metadata = {},
}) {
  const documents = [];

  try {
    // Spreadsheets store dates and times as numbers with a date format, so
    // they are read as the formatted text the sheet shows. Other numbers stay
    // raw so long IDs and phone numbers keep every digit instead of being
    // shortened to Excel's General display (1.23457E+12).
    // Excel shows its built-in short date (format 14) in the reader's locale.
    // The parser has no locale and would write m/d/yy, a two-digit year in US
    // order, so that format is read as an ISO date instead.
    const workSheetsFromFile = xlsx.parse(fullFilePath, {
      cellDates: true,
      raw: false,
      rawNumbers: true,
      dateNF: "yyyy-mm-dd",
      cellNF: true,
      // node-xlsx calls this with each sheet before reading rows; returning
      // undefined keeps the full range.
      range: (sheet) => addUnits(sheet),
    });

    if (options.parseOnly) {
      const allSheetContents = [];
      let totalWordCount = 0;
      const sheetNames = [];

      for (const sheet of workSheetsFromFile) {
        const processed = processSheet(sheet);
        if (!processed) continue;

        const { name, content, wordCount } = processed;
        sheetNames.push(name);
        allSheetContents.push(`\nSheet: ${name}\n${content}`);
        totalWordCount += wordCount;
      }

      if (allSheetContents.length === 0) {
        console.log(`No valid sheets found in ${filename}.`);
        return {
          success: false,
          reason: `No valid sheets found in ${filename}.`,
          documents: [],
        };
      }

      const combinedContent = allSheetContents.join("\n");
      const sheetListText =
        sheetNames.length > 1
          ? ` (Sheets: ${sheetNames.join(", ")})`
          : ` (Sheet: ${sheetNames[0]})`;

      const combinedData = {
        id: v4(),
        url: `file://${fullFilePath}`,
        title: metadata.title || `${filename}${sheetListText}`,
        docAuthor: metadata.docAuthor || "Unknown",
        description:
          metadata.description ||
          `Spreadsheet data from ${filename} containing ${sheetNames.length} ${
            sheetNames.length === 1 ? "sheet" : "sheets"
          }`,
        docSource: metadata.docSource || "an xlsx file uploaded by the user.",
        chunkSource: metadata.chunkSource || "",
        published: createdDate(fullFilePath),
        wordCount: totalWordCount,
        pageContent: combinedContent,
        token_count_estimate: tokenizeString(combinedContent),
      };

      const document = writeToServerDocuments({
        data: combinedData,
        filename: `${slugify(path.basename(filename))}-${combinedData.id}`,
        destinationOverride: null,
        options: { parseOnly: true },
      });
      documents.push(document);
      console.log(`[SUCCESS]: ${filename} converted & ready for embedding.`);
    } else {
      const folderName = slugify(
        `${path.basename(filename)}-${v4().slice(0, 4)}`,
        {
          lower: true,
          trim: true,
        }
      );
      const outFolderPath = path.resolve(documentsFolder, folderName);
      if (!fs.existsSync(outFolderPath))
        fs.mkdirSync(outFolderPath, { recursive: true });

      for (const sheet of workSheetsFromFile) {
        const processed = processSheet(sheet);
        if (!processed) continue;

        const { name, content, wordCount } = processed;
        const sheetData = {
          id: v4(),
          url: `file://${path.join(outFolderPath, `${slugify(name)}.csv`)}`,
          title: `${metadata.title || filename} - Sheet:${name}`,
          docAuthor: metadata.docAuthor || "Unknown",
          description:
            metadata.description || `Spreadsheet data from sheet: ${name}`,
          docSource: metadata.docSource || "an xlsx file uploaded by the user.",
          chunkSource: metadata.chunkSource || "",
          published: createdDate(fullFilePath),
          wordCount: wordCount,
          pageContent: content,
          token_count_estimate: tokenizeString(content),
        };

        const document = writeToServerDocuments({
          data: sheetData,
          filename: `sheet-${slugify(name)}-${sheetData.id}`,
          destinationOverride: outFolderPath,
          options: { parseOnly: options.parseOnly },
        });
        documents.push(document);
        console.log(
          `[SUCCESS]: Sheet "${name}" converted & ready for embedding.`
        );
      }
    }
  } catch (err) {
    console.error("Could not process xlsx file!", err);
    return {
      success: false,
      reason: `Error processing ${filename}: ${err.message}`,
      documents: [],
    };
  } finally {
    if (!options.absolutePath) trashFile(fullFilePath);
  }

  if (documents.length === 0) {
    console.error(`No valid sheets found in ${filename}.`);
    return {
      success: false,
      reason: `No valid sheets found in ${filename}.`,
      documents: [],
    };
  }

  console.log(
    `[SUCCESS]: ${filename} fully processed. Created ${documents.length} document(s).\n`
  );
  return { success: true, reason: null, documents };
}

/**
 * Processes a single sheet and returns its content and metadata
 * @param {{name: string, data: Array<Array<string|number|null|undefined>>}} sheet - Parsed sheet with name and 2D array of cell values
 * @returns {{name: string, content: string, wordCount: number}|null} - Object with name, CSV content, and word count, or null if sheet is empty
 */
function processSheet(sheet) {
  try {
    const { name, data } = sheet;
    // A sheet with formatted but empty cells still has a range, so it parses
    // as rows that hold no values. Those are skipped like a sheet with no rows.
    const hasValues = data.some((row) =>
      row.some((cell) => cell !== null && cell !== undefined && cell !== "")
    );
    if (!hasValues) {
      console.log(`Sheet "${name}" is empty. Skipping.`);
      return null;
    }

    const content = convertToCSV(data);

    console.log(`-- Processing sheet: ${name} --`);
    return {
      name,
      content,
      wordCount: content.split(/\s+/).length,
    };
  } catch (err) {
    console.error(`Error processing sheet "${sheet.name}":`, err);
    return null;
  }
}

module.exports = asXlsx;
