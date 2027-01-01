/**
 * Parses CSV string into a 2D array of values.
 * Handles quoted fields, embedded commas, and newlines within quotes.
 * @param {string} csvString - The CSV content to parse
 * @param {string} [delimiter=","] - The field delimiter
 * @returns {string[][]} 2D array of parsed values
 */
function parseCSV(csvString, delimiter = ",") {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  const endField = () => {
    row.push(field.trim());
    field = "";
  };
  const endRow = () => {
    endField();
    rows.push(row);
    row = [];
  };

  for (let i = 0; i < csvString.length; i++) {
    const char = csvString[i];
    const nextChar = csvString[i + 1];

    if (inQuotes) {
      if (char !== '"') field += char;
      else if (nextChar === '"') field += csvString[++i];
      else inQuotes = false;
    } else if (char === '"' && !field.trim()) {
      field = "";
      inQuotes = true;
    } else if (char === delimiter) {
      endField();
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && nextChar === "\n") i++;
      endRow();
    } else {
      field += char;
    }
  }

  if (field || row.length > 0) endRow();
  return rows.filter((r) => r.some((cell) => cell !== ""));
}

/**
 * Validates CSV data structure.
 * @param {string[][]} data - Parsed CSV data
 * @returns {{valid: boolean, error?: string, warnings?: string[]}}
 */
function validateCSVData(data) {
  const warnings = [];

  if (!data || data.length === 0) {
    return { valid: false, error: "CSV data is empty" };
  }

  if (data.length === 1 && data[0].length === 1 && !data[0][0]) {
    return { valid: false, error: "CSV data contains no meaningful content" };
  }

  // A loop rather than Math.max(...counts), which overflows the call stack
  // on sheets with a few hundred thousand rows.
  let maxColumns = 0;
  let minColumns = Infinity;
  for (const row of data) {
    maxColumns = Math.max(maxColumns, row.length);
    minColumns = Math.min(minColumns, row.length);
  }

  if (maxColumns !== minColumns) {
    warnings.push(
      `Inconsistent column count: rows have between ${minColumns} and ${maxColumns} columns. Missing cells will be empty.`
    );
  }

  if (maxColumns > 16384) {
    return {
      valid: false,
      error: `CSV has ${maxColumns} columns, exceeding Excel's limit of 16,384 columns`,
    };
  }

  if (data.length > 1048576) {
    return {
      valid: false,
      error: `CSV has ${data.length} rows, exceeding Excel's limit of 1,048,576 rows`,
    };
  }

  return { valid: true, warnings: warnings.length > 0 ? warnings : undefined };
}

/**
 * Attempts to detect the delimiter used in a CSV string.
 * @param {string} csvString - The CSV content
 * @returns {string} Detected delimiter (comma, semicolon, tab, or pipe)
 */
function detectDelimiter(csvString) {
  const counts = new Map([
    [",", 0],
    [";", 0],
    ["\t", 0],
    ["|", 0],
  ]);
  let inQuotes = false;

  // Skip blank lines like parseCSV, but keep leading tabs on the first data row.
  const data = csvString.replace(/^(?:[^\S\r\n]*[\r\n])+/, "");
  for (const char of data) {
    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (inQuotes) continue;
    if (char === "\n" || char === "\r") break;
    if (counts.has(char)) counts.set(char, counts.get(char) + 1);
  }

  let bestDelimiter = ",";
  let maxCount = 0;
  for (const [delimiter, count] of counts) {
    if (count > maxCount) {
      maxCount = count;
      bestDelimiter = delimiter;
    }
  }

  return bestDelimiter;
}

/**
 * Excel stores numbers as IEEE-754 doubles, which only keep about 15
 * significant digits. A longer digit string (a card number, an account or
 * tracking ID) would be silently rounded if converted, so it stays as text.
 * @param {string} numericText - A numeric string, possibly signed or with a decimal point.
 * @returns {boolean} True if the value has at most 15 significant digits.
 */
function fitsInDouble(numericText) {
  const digits = numericText.replace(/[^0-9]/g, "").replace(/^0+/, "");
  return digits.length <= 15;
}

/**
 * Date orders a caller can ask for. DMY and MDY fix how NN/NN/YYYY is read;
 * text keeps every date as text. Any other value, or none, keeps the default
 * guess (see parseDate).
 */
const DATE_FORMATS = ["DMY", "MDY", "text"];

/**
 * @param {*} dateFormat - The caller's dateFormat option.
 * @returns {"DMY"|"MDY"|"text"|null} The format, or null for the default guess.
 */
function normalizeDateFormat(dateFormat) {
  if (typeof dateFormat !== "string") return null;
  const wanted = dateFormat.trim().toLowerCase();
  return DATE_FORMATS.find((format) => format.toLowerCase() === wanted) ?? null;
}

/**
 * Picks the dateFormat for one sheet: the sheet's own when it is a real
 * format, otherwise the workbook's, otherwise null (the default guess).
 * @param {Object} [sheetOptions] - The sheet's own options, as the model sent them.
 * @param {Object} [workbookOptions] - The workbook-wide options.
 * @returns {"DMY"|"MDY"|"text"|null}
 */
function resolveDateFormat(sheetOptions, workbookOptions) {
  return (
    normalizeDateFormat(sheetOptions?.dateFormat) ??
    normalizeDateFormat(workbookOptions?.dateFormat)
  );
}

/**
 * Attempts to convert a string value to an appropriate type (number, date, boolean, or string).
 * @param {string} value - The string value to convert
 * @param {Object} [options]
 * @param {string} [options.dateFormat] - "DMY", "MDY" or "text"; anything else uses the default guess.
 * @returns {string|number|Date|boolean} The converted value
 */
function inferCellType(value, { dateFormat } = {}) {
  if (value === "" || value === null || value === undefined) {
    return "";
  }

  const trimmed = value.trim();
  const lowerTrimmed = trimmed.toLowerCase();

  if (lowerTrimmed === "true") return true;
  if (lowerTrimmed === "false") return false;

  const num = parseNumber(trimmed);
  if (num !== null) return num;

  const format = normalizeDateFormat(dateFormat);
  if (format === "text") return value;
  return parseDate(trimmed, format) ?? value;
}

const MINUS = "[-−–]";
const AMOUNT = "(?:\\d+|\\d{1,3}(?:,\\d{3})+)(?:\\.\\d+)?";
const CURRENCY_SYMBOL = "(?:[A-Z]{1,3}\\$|[$€£¥₹₩₽₺₪₫₱฿₦₴])";
const PLAIN_RE = new RegExp(`^${AMOUNT}$`);
const PERCENT_RE = new RegExp(`^(${AMOUNT})%$`);
const CURRENCY_BEFORE_RE = new RegExp(
  `^${CURRENCY_SYMBOL}\\s*(${MINUS}?)(${AMOUNT})$`
);
const CURRENCY_AFTER_RE = new RegExp(`^(${AMOUNT})\\s*${CURRENCY_SYMBOL}$`);
const CURRENCY_SYMBOL_RE = new RegExp(CURRENCY_SYMBOL);

/**
 * Reads a cell as a number the way it would be typed into a spreadsheet:
 * plain (1234.5), grouped (1,234.5), currency ($1,234.50, US$5, 80 €) or
 * percent (12.5%). A negative value may carry one sign: a leading minus
 * (ASCII, U+2212 or an en dash), a minus after a leading currency symbol
 * ($-5), or accounting parentheses ((450), ($450.00), (5%)). Two signs, as in
 * -$-5, leave the value as text. A leading plus is accepted on currency and
 * percent values but not on bare digits, so phone numbers like +15551234567
 * stay text.
 * @param {string} text - A trimmed cell value.
 * @returns {number|null} The number, or null if the value should stay text.
 */
function parseNumber(text) {
  let sign = "";
  let body = text;
  const parens = /^\((.*)\)$/.exec(text);
  if (parens) {
    sign = "-";
    body = parens[1];
  } else if (/^[-+−–]/.test(text)) {
    sign = text[0] === "+" ? "+" : "-";
    body = text.slice(1);
  }

  let amount = null;
  let scale = 1;
  let match;
  if (PLAIN_RE.test(body)) {
    // Zip codes, IDs and codes like 007 would lose their leading zeros.
    if (sign === "+" || /^0\d/.test(body)) return null;
    amount = body;
  } else if ((match = PERCENT_RE.exec(body))) {
    amount = match[1];
    scale = 100;
  } else if ((match = CURRENCY_BEFORE_RE.exec(body))) {
    if (match[1]) {
      if (sign) return null;
      sign = "-";
    }
    amount = match[2];
  } else if ((match = CURRENCY_AFTER_RE.exec(body))) {
    amount = match[1];
  }

  if (amount === null || !fitsInDouble(amount)) return null;
  const num = parseFloat(amount.replace(/,/g, "")) / scale;
  if (!isFinite(num)) return null;
  return sign === "-" ? -num : num;
}

/**
 * Picks the Excel number format for a cell, so that a converted value still
 * shows what was written: a date, a percentage or a currency amount. Currency
 * keeps its symbol, the side the symbol is on and the decimals ($0.0025 is not
 * shown as $0.00).
 * @param {string} text - The cell value as written.
 * @param {string|number|Date|boolean} value - The result of inferCellType for it.
 * @returns {string|null} The format, or null to keep Excel's General format.
 */
function cellNumberFormat(text, value) {
  if (value instanceof Date) return "yyyy-mm-dd";
  if (typeof value !== "number") return null;
  if (text.includes("%")) return "0.00%";

  const match = CURRENCY_SYMBOL_RE.exec(text);
  if (!match) return null;
  const symbol = match[0];
  const before = text.slice(0, match.index);
  const after = text.slice(match.index + symbol.length);
  const decimals = /\.(\d+)/.exec(text)?.[1].length ?? 0;
  const amount = decimals ? `#,##0.${"0".repeat(decimals)}` : "#,##0";

  if (/\d/.test(before))
    return `${amount}"${/\s$/.test(before) ? " " : ""}${symbol}"`;
  return `"${symbol}${/^\s/.test(after) ? " " : ""}"${amount}`;
}

/**
 * Parses YYYY-MM-DD, YYYY/MM/DD, and NN/NN/YYYY or NN-NN-YYYY at UTC
 * midnight. NN/NN/YYYY is read as DD/MM for "DMY" and MM/DD for
 * "MDY". With no order given it is read as MM/DD unless the first part can
 * only be a day (13/03/2024). Days that do not exist on the calendar
 * (2024-02-31, or 05/13/2024 read as DMY) return null instead of rolling over
 * or being swapped.
 * @param {string} text - A trimmed cell value.
 * @param {"DMY"|"MDY"|null} [order=null] - How to read NN/NN/YYYY.
 * @returns {Date|null}
 */
function parseDate(text, order = null) {
  let match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (match) return calendarDate(+match[1], +match[2], +match[3]);

  match = /^(\d{4})\/(\d{2})\/(\d{2})$/.exec(text);
  if (match) return calendarDate(+match[1], +match[2], +match[3]);

  match = /^(\d{2})([/-])(\d{2})\2(\d{4})$/.exec(text);
  if (!match) return null;
  const [first, second, year] = [+match[1], +match[3], +match[4]];
  if (order === "DMY") return calendarDate(year, second, first);
  if (order === "MDY") return calendarDate(year, first, second);
  return first > 12 && second <= 12
    ? calendarDate(year, second, first)
    : calendarDate(year, first, second);
}

/**
 * @param {number} year
 * @param {number} month - 1-12
 * @param {number} day
 * @returns {Date|null} The date, or null if that day does not exist.
 */
function calendarDate(year, month, day) {
  // ExcelJS turns a Date into a day number from its UTC timestamp, so UTC
  // midnight keeps the calendar day whatever timezone the server runs in.
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
    ? date
    : null;
}

/**
 * Turns a requested sheet name into one ExcelJS accepts and the workbook does not have yet.
 * Excel limits names to 31 characters, forbids * ? : \ / [ ] and an apostrophe at either end,
 * reserves "History", and compares names case-insensitively.
 * @param {*} name - The requested sheet name
 * @param {Set<string>} [usedNames] - Lowercased names already in the workbook; the result is added to it
 * @returns {string} The sheet name to use
 */
function resolveSheetName(name, usedNames = new Set()) {
  const base =
    String(name ?? "")
      .replace(/[*?:\\/[\]]/g, "_")
      .substring(0, 31)
      .replace(/^'+|'+$/g, "") || "Sheet";
  const isTaken = (candidate) =>
    candidate.toLowerCase() === "history" ||
    usedNames.has(candidate.toLowerCase());

  let sheetName = base;
  for (let n = 2; isTaken(sheetName); n++) {
    const suffix = ` (${n})`;
    sheetName = `${base.substring(0, 31 - suffix.length)}${suffix}`;
  }
  usedNames.add(sheetName.toLowerCase());
  return sheetName;
}

/**
 * Applies AnythingLLM branding to an Excel workbook.
 * Adds a subtle "Created with AnythingLLM" text row below the data on each sheet.
 * @param {import('exceljs').Workbook} workbook - The ExcelJS workbook instance
 */
function applyBranding(workbook) {
  for (const worksheet of workbook.worksheets) {
    const lastRow = worksheet.rowCount || 1;
    const lastCol = worksheet.columnCount || 1;

    const brandingRowNum = lastRow + 2;

    if (lastCol > 1) {
      worksheet.mergeCells(brandingRowNum, 1, brandingRowNum, lastCol);
    }

    const brandingCell = worksheet.getCell(brandingRowNum, 1);
    brandingCell.value = "Created with AnythingLLM";
    brandingCell.font = {
      italic: true,
      size: 9,
      color: { argb: "FF999999" },
    };
    brandingCell.alignment = {
      horizontal: "right",
      vertical: "middle",
    };
  }
}

/**
 * Counts the characters Excel shows for a number. The symbol, thousands
 * separators and decimals of a currency format take room too, and a column
 * that is too narrow for them shows ##### instead of the amount.
 * @param {number} value
 * @param {string} [numFmt] - The cell's number format.
 * @returns {number}
 */
function numberTextLength(value, numFmt) {
  const currency = /"(.+)"/.exec(numFmt ?? "")?.[1];
  if (!currency) return value.toString().length;
  const decimals = /\.(0+)/.exec(numFmt)?.[1].length ?? 0;
  const amount = value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return amount.length + currency.length;
}

/**
 * Auto-fits column widths based on content.
 * @param {import('exceljs').Worksheet} worksheet - The worksheet to auto-fit
 * @param {number} [minWidth=8] - Minimum column width
 * @param {number} [maxWidth=50] - Maximum column width
 */
function autoFitColumns(worksheet, minWidth = 8, maxWidth = 50) {
  worksheet.columns.forEach((column, colIndex) => {
    let maxLength = minWidth;

    worksheet.eachRow({ includeEmpty: false }, (row) => {
      const cell = row.getCell(colIndex + 1);
      const cellValue = cell.value;
      let cellLength = minWidth;

      if (cellValue !== null && cellValue !== undefined) {
        if (typeof cellValue === "string") {
          cellLength = cellValue.length;
        } else if (cellValue instanceof Date) {
          cellLength = 12;
        } else if (typeof cellValue === "number") {
          cellLength = numberTextLength(cellValue, cell.numFmt);
        } else if (typeof cellValue === "object" && cellValue.richText) {
          cellLength = cellValue.richText.reduce(
            (acc, rt) => acc + (rt.text?.length || 0),
            0
          );
        } else {
          cellLength = String(cellValue).length;
        }
      }

      maxLength = Math.max(maxLength, cellLength);
    });

    column.width = Math.min(maxLength + 2, maxWidth);
  });
}

/**
 * Applies header styling to the first row of a worksheet.
 * @param {import('exceljs').Worksheet} worksheet - The worksheet to style
 * @param {Object} [options] - Styling options
 * @param {boolean} [options.bold=true] - Make headers bold
 * @param {string} [options.fill] - Background color (ARGB format, e.g., 'FF4472C4')
 * @param {string} [options.fontColor] - Font color (ARGB format, e.g., 'FFFFFFFF')
 */
function applyHeaderStyle(
  worksheet,
  { bold = true, fill = "FF4472C4", fontColor = "FFFFFFFF" } = {}
) {
  const headerRow = worksheet.getRow(1);
  if (!headerRow || headerRow.cellCount === 0) return;

  headerRow.eachCell((cell) => {
    cell.font = {
      bold,
      color: { argb: fontColor },
    };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: fill },
    };
    cell.alignment = {
      vertical: "middle",
      horizontal: "center",
    };
  });

  headerRow.height = 20;
}

/**
 * Applies alternating row colors (zebra striping) to a worksheet.
 * @param {import('exceljs').Worksheet} worksheet - The worksheet to style
 * @param {string} [evenColor='FFF2F2F2'] - Color for even rows (ARGB format)
 * @param {number} [startRow=2] - Row to start alternating from (skips header)
 */
function applyZebraStriping(worksheet, evenColor = "FFF2F2F2", startRow = 2) {
  worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber >= startRow && rowNumber % 2 === 0) {
      row.eachCell((cell) => {
        if (!cell.fill || cell.fill.type !== "pattern") {
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: evenColor },
          };
        }
      });
    }
  });
}

/**
 * Freezes the header row and optionally first columns.
 * @param {import('exceljs').Worksheet} worksheet - The worksheet to modify
 * @param {number} [rows=1] - Number of rows to freeze
 * @param {number} [columns=0] - Number of columns to freeze
 */
function freezePanes(worksheet, rows = 1, columns = 0) {
  worksheet.views = [{ state: "frozen", xSplit: columns, ySplit: rows }];
}

module.exports = {
  parseCSV,
  validateCSVData,
  detectDelimiter,
  inferCellType,
  cellNumberFormat,
  resolveDateFormat,
  resolveSheetName,
  applyBranding,
  autoFitColumns,
  applyHeaderStyle,
  applyZebraStriping,
  freezePanes,
};
