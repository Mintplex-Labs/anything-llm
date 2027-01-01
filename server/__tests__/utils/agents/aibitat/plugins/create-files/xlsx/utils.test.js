/* eslint-env jest */
const ExcelJS = require("exceljs");
const {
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
} = require("../../../../../../../utils/agents/aibitat/plugins/create-files/xlsx/utils.js");

function sheetWith(rows) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Sheet1");
  rows.forEach((row) => worksheet.addRow(row));
  return { workbook, worksheet };
}

describe("parseCSV", () => {
  test("splits rows and fields, trimming whitespace", () => {
    expect(parseCSV("a, b ,c\n1,2,3")).toEqual([
      ["a", "b", "c"],
      ["1", "2", "3"],
    ]);
  });

  test("handles LF, CRLF, and bare CR line endings", () => {
    expect(parseCSV("a,b\r\n1,2\r3,4\n5,6")).toEqual([
      ["a", "b"],
      ["1", "2"],
      ["3", "4"],
      ["5", "6"],
    ]);
  });

  test("keeps delimiters and newlines inside quoted fields", () => {
    expect(parseCSV('name,notes\nAda,"one, two\nthree"')).toEqual([
      ["name", "notes"],
      ["Ada", "one, two\nthree"],
    ]);
  });

  test("unescapes doubled quotes inside quoted fields", () => {
    expect(parseCSV('"say ""hi""",x')).toEqual([['say "hi"', "x"]]);
  });

  test("drops blank and all-empty rows", () => {
    expect(parseCSV("a,b\n\n,,\n1,2\n")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  test("keeps empty cells inside a row that has content", () => {
    expect(parseCSV("a,,c\n,2,")).toEqual([
      ["a", "", "c"],
      ["", "2", ""],
    ]);
  });

  test("uses the given delimiter and treats commas as data", () => {
    expect(parseCSV("a;b\n1,5;2", ";")).toEqual([
      ["a", "b"],
      ["1,5", "2"],
    ]);
    expect(parseCSV("a\tb\n1\t2", "\t")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  test("keeps a row with no trailing newline", () => {
    expect(parseCSV("only")).toEqual([["only"]]);
  });

  test("returns an empty array for empty or whitespace-only input", () => {
    expect(parseCSV("")).toEqual([]);
    expect(parseCSV("\n\r\n  \n")).toEqual([]);
  });

  test("reads an unterminated quote to the end of the input", () => {
    expect(parseCSV('a,"b\nc')).toEqual([["a", "b\nc"]]);
  });

  test("treats a quote inside a value as text, not a quoted section", () => {
    expect(parseCSV('size,color\n55" screen,black\n27" panel,white')).toEqual([
      ["size", "color"],
      ['55" screen', "black"],
      ['27" panel', "white"],
    ]);
  });

  test("opens a quoted field after spaces that follow the delimiter", () => {
    expect(parseCSV('name,city\nSmith, "Austin, TX" ,x')).toEqual([
      ["name", "city"],
      ["Smith", "Austin, TX", "x"],
    ]);
  });
});

describe("validateCSVData", () => {
  test("accepts a rectangular table with no warnings", () => {
    expect(
      validateCSVData([
        ["a", "b"],
        ["1", "2"],
      ])
    ).toEqual({ valid: true, warnings: undefined });
  });

  test.each([[null], [undefined], [[]]])("rejects %j as empty", (data) => {
    expect(validateCSVData(data)).toEqual({
      valid: false,
      error: "CSV data is empty",
    });
  });

  test("rejects a single empty cell", () => {
    expect(validateCSVData([[""]])).toEqual({
      valid: false,
      error: "CSV data contains no meaningful content",
    });
  });

  test("accepts a single non-empty cell", () => {
    expect(validateCSVData([["x"]]).valid).toBe(true);
  });

  test("warns about ragged rows but stays valid", () => {
    const result = validateCSVData([["a", "b", "c"], ["1"], ["1", "2"]]);
    expect(result.valid).toBe(true);
    expect(result.warnings).toEqual([
      "Inconsistent column count: rows have between 1 and 3 columns. Missing cells will be empty.",
    ]);
  });

  test("accepts exactly 16,384 columns and rejects 16,385", () => {
    expect(validateCSVData([new Array(16384).fill("x")]).valid).toBe(true);
    expect(validateCSVData([new Array(16385).fill("x")])).toEqual({
      valid: false,
      error: "CSV has 16385 columns, exceeding Excel's limit of 16,384 columns",
    });
  });

  test("accepts exactly 1,048,576 rows and rejects 1,048,577", () => {
    const row = ["x"];
    expect(validateCSVData(new Array(1048576).fill(row)).valid).toBe(true);
    expect(validateCSVData(new Array(1048577).fill(row))).toEqual({
      valid: false,
      error: "CSV has 1048577 rows, exceeding Excel's limit of 1,048,576 rows",
    });
  });
});

describe("detectDelimiter", () => {
  test("ignores delimiters inside quoted fields when parsing XLSX input", () => {
    const csv = '"City, State, Country";Postal Code\n"Portland, OR, US";97201';
    const delimiter = detectDelimiter(csv);

    expect(delimiter).toBe(";");
    expect(parseCSV(csv, delimiter)).toEqual([
      ["City, State, Country", "Postal Code"],
      ["Portland, OR, US", "97201"],
    ]);
  });

  test("scans the entire first record when a quoted field spans lines", () => {
    const csv = '"Say ""hello, there""\r\nagain"|Status\r\nx,y,z';
    expect(detectDelimiter(csv)).toBe("|");
  });

  test.each([
    ["a,b,c\n1,2,3", ","],
    ["a;b;c\n1;2;3", ";"],
    ["a\tb\tc\n1\t2\t3", "\t"],
    ["a|b|c\n1|2|3", "|"],
  ])("detects the delimiter in %j", (csv, expected) => {
    expect(detectDelimiter(csv)).toBe(expected);
  });

  test("picks the most frequent delimiter in the first line", () => {
    expect(detectDelimiter("price;qty;note\n1,5;2;a,b,c,d")).toBe(";");
    expect(detectDelimiter("a\tb\tc,d")).toBe("\t");
  });

  test.each([
    ["\nname;qty\nAda;2", ";"],
    [" \r\n\r\nname|qty\r\nAda|2", "|"],
    ["\rname\tqty\rAda\t2", "\t"],
  ])("skips leading blank lines when detecting %j", (csv, delimiter) => {
    expect(detectDelimiter(csv)).toBe(delimiter);
    expect(parseCSV(csv, detectDelimiter(csv))).toEqual([
      ["name", "qty"],
      ["Ada", "2"],
    ]);
  });

  test("keeps a leading tab that separates an empty first cell", () => {
    expect(detectDelimiter("\n\tqty\nAda\t2")).toBe("\t");
  });

  test("looks only at the first line, with LF or CRLF endings", () => {
    expect(detectDelimiter("a;b\r\n1,2,3,4")).toBe(";");
  });

  test("falls back to a comma when no delimiter is present", () => {
    expect(detectDelimiter("single column")).toBe(",");
    expect(detectDelimiter("")).toBe(",");
  });

  test("prefers the earlier delimiter on a tie", () => {
    expect(detectDelimiter("a,b;c")).toBe(",");
  });
});

describe("inferCellType", () => {
  test.each([
    ["42", 42],
    ["-0.5", -0.5],
    ["  42 ", 42],
    ["0", 0],
    ["0.5", 0.5],
    ["1,234", 1234],
    ["1,234,567.89", 1234567.89],
    ["-1,234", -1234],
    ["$1,234.56", 1234.56],
    ["$ 12", 12],
    ["$-5", -5],
    ["-$5", -5],
    ["-$1,234.56", -1234.56],
    ["-€80", -80],
    ["−$5", -5],
    ["–5", -5],
    ["$−5", -5],
    ["($1,234.56)", -1234.56],
    ["(450)", -450],
    ["(1,234.5)", -1234.5],
    ["(€ 80)", -80],
    ["+$5", 5],
    ["€99.99", 99.99],
    ["£1000", 1000],
    ["¥1,000", 1000],
    ["₩1,000", 1000],
    ["US$5", 5],
    ["R$ 10.50", 10.5],
    ["80 €", 80],
    ["-80 €", -80],
    ["(1,234.56€)", -1234.56],
    ["50%", 0.5],
    ["12.5%", 0.125],
    ["-5%", -0.05],
    ["-12.5%", -0.125],
    ["−5%", -0.05],
    ["(12.5%)", -0.125],
    ["+12.5%", 0.125],
    ["123456789012345", 123456789012345],
    ["$ 123,456,789,012,345", 123456789012345],
  ])("converts %j to the number %j", (input, expected) => {
    expect(inferCellType(input)).toBe(expected);
  });

  test.each([
    "007",
    "00",
    "-007",
    "02134",
    "0123.45",
    "01234567890",
    "0001.0001.000001",
    "192.168.1.10",
    "2.10.1",
    "555.123.4567",
    "12,5",
    "1.234,56",
    "1,23,456",
    "€1.234,56",
    "₹1,23,456",
    "$1.2.3",
    "4111111111111111",
    "12345678901234567890",
    "1,234,567,890,123,456",
    "$1234567890123456",
    "-9007199254740993",
    "$192.168.1.10",
    "$1,23",
    "-$-5",
    "($-5)",
    "(-5)",
    "--5",
    "- 5",
    "+5",
    "+15551234567",
    "(007)",
    "()",
    "($)",
    "(5",
    "5)",
    "$5 €",
    "1.234,56 €",
    "($1234567890123456)",
    "$",
    "12.",
    ".5",
    "1e5",
    "0x1A",
    "5 %",
    "Infinity",
    "NaN",
    "null",
    "abc",
  ])("keeps %j as text", (input) => {
    expect(inferCellType(input)).toBe(input);
  });

  test("returns non-numeric text untrimmed", () => {
    expect(inferCellType("  hello  ")).toBe("  hello  ");
  });

  test("converts booleans case-insensitively, ignoring surrounding space", () => {
    expect(inferCellType("TRUE")).toBe(true);
    expect(inferCellType(" false ")).toBe(false);
    expect(inferCellType("yes")).toBe("yes");
  });

  test("returns an empty string for empty or missing values", () => {
    expect(inferCellType("")).toBe("");
    expect(inferCellType(null)).toBe("");
    expect(inferCellType(undefined)).toBe("");
  });

  test("converts an ISO date to UTC midnight", () => {
    const result = inferCellType("2024-03-15");
    expect(result).toBeInstanceOf(Date);
    expect(result.toISOString()).toBe("2024-03-15T00:00:00.000Z");
  });

  test.each(["2024/03/15", "03/15/2024", "03-15-2024"])(
    "converts the date %j to UTC midnight",
    (input) => {
      const result = inferCellType(input);
      expect(result).toBeInstanceOf(Date);
      expect(result.getTime()).toBe(Date.UTC(2024, 2, 15));
    }
  );

  describe("outside UTC", () => {
    const originalTZ = process.env.TZ;
    afterEach(() => {
      if (originalTZ === undefined) delete process.env.TZ;
      else process.env.TZ = originalTZ;
    });

    test.each(["Asia/Shanghai", "America/Los_Angeles"])(
      "stores every date form at UTC midnight in %s",
      (tz) => {
        process.env.TZ = tz;
        for (const input of [
          "2024-03-15",
          "2024/03/15",
          "15/03/2024",
          "15-03-2024",
        ]) {
          expect(
            inferCellType(input, { dateFormat: "DMY" }).toISOString()
          ).toBe("2024-03-15T00:00:00.000Z");
        }
      }
    );
  });

  test("reads an ambiguous slash date as MM/DD", () => {
    expect(inferCellType("05/03/2024").getTime()).toBe(Date.UTC(2024, 4, 3));
  });

  test.each(["13/03/2024", "13-03-2024"])(
    "reads %j as DD/MM when the first part can only be a day",
    (input) => {
      expect(inferCellType(input).getTime()).toBe(Date.UTC(2024, 2, 13));
    }
  );

  test("converts a leap day", () => {
    expect(inferCellType("2024-02-29").toISOString()).toBe(
      "2024-02-29T00:00:00.000Z"
    );
    expect(inferCellType("02/29/2024").getTime()).toBe(Date.UTC(2024, 1, 29));
  });

  test.each([
    "2024-02-31",
    "2023-02-29",
    "2024/02/31",
    "02/31/2024",
    "02-31-2024",
    "31/02/2024",
    "00/10/2024",
    "2024-00-10",
  ])("keeps the impossible date %j as text", (input) => {
    expect(inferCellType(input)).toBe(input);
  });

  test.each(["2024-13-45", "99/99/9999", "2024-3-15", "15 March 2024"])(
    "keeps the invalid or unrecognised date %j as text",
    (input) => {
      expect(inferCellType(input)).toBe(input);
    }
  );
  describe("dateFormat", () => {
    const utc = (y, m, d) => Date.UTC(y, m - 1, d);

    test.each(["05/03/2024", "05-03-2024"])(
      "DMY reads %j as 5 March",
      (input) => {
        expect(inferCellType(input, { dateFormat: "DMY" }).getTime()).toBe(
          utc(2024, 3, 5)
        );
      }
    );

    test("DMY reads every row of a mixed column day-first", () => {
      const read = (v) => inferCellType(v, { dateFormat: "DMY" }).getTime();
      expect(read("05/03/2024")).toBe(utc(2024, 3, 5));
      expect(read("13/03/2024")).toBe(utc(2024, 3, 13));
    });

    test.each(["05/03/2024", "05-03-2024"])(
      "MDY reads %j as May 3",
      (input) => {
        expect(inferCellType(input, { dateFormat: "MDY" }).getTime()).toBe(
          utc(2024, 5, 3)
        );
      }
    );

    test.each([
      ["DMY", "05/13/2024"],
      ["MDY", "13/03/2024"],
      ["DMY", "29/02/2023"],
    ])("%s keeps %j as text instead of swapping it", (dateFormat, input) => {
      expect(inferCellType(input, { dateFormat })).toBe(input);
    });

    test.each(["DMY", "MDY"])("%s still reads ISO dates", (dateFormat) => {
      expect(inferCellType("2024-03-15", { dateFormat }).toISOString()).toBe(
        "2024-03-15T00:00:00.000Z"
      );
      expect(inferCellType("2024/03/15", { dateFormat }).getTime()).toBe(
        utc(2024, 3, 15)
      );
    });

    test.each(["05/03/2024", "2024-03-15", "2024/03/15", "13-03-2024"])(
      "text keeps %j as written",
      (input) => {
        expect(inferCellType(input, { dateFormat: "text" })).toBe(input);
      }
    );

    test("text still converts numbers and booleans", () => {
      expect(inferCellType("1,234.5", { dateFormat: "text" })).toBe(1234.5);
      expect(inferCellType("true", { dateFormat: "text" })).toBe(true);
    });

    test("accepts any letter case", () => {
      expect(inferCellType("05/03/2024", { dateFormat: "dmy" }).getTime()).toBe(
        utc(2024, 3, 5)
      );
      expect(inferCellType("05/03/2024", { dateFormat: "TEXT" })).toBe(
        "05/03/2024"
      );
    });

    test.each([" DMY ", "\tdmy\n", "Dmy"])(
      "accepts %j as DMY after trimming and ignoring case",
      (dateFormat) => {
        expect(inferCellType("05/03/2024", { dateFormat }).getTime()).toBe(
          utc(2024, 3, 5)
        );
      }
    );

    // A model can send anything here. Whatever it sends, a value that is not
    // exactly one of the three formats must fall back to the default guess,
    // never throw, and never be half-matched as DMY, MDY or text.
    test.each([
      undefined,
      null,
      "",
      "   ",
      "YMD",
      "auto",
      "D/M/Y",
      "DD/MM/YYYY",
      "dd-mm-yyyy",
      "day-first",
      "D M Y",
      "DM",
      "DMYY",
      "DMY,MDY",
      "plaintext",
      "string",
      "ＤＭＹ",
      "__proto__",
      "constructor",
      "toString",
      "x".repeat(10000),
      42,
      0,
      NaN,
      true,
      false,
      {},
      [],
      ["DMY"],
      ["text"],
      { dateFormat: "DMY" },
      { toString: () => "DMY" },
    ])("falls back to the default guess for %p", (dateFormat) => {
      expect(inferCellType("05/03/2024", { dateFormat }).getTime()).toBe(
        utc(2024, 5, 3)
      );
      expect(inferCellType("13/03/2024", { dateFormat }).getTime()).toBe(
        utc(2024, 3, 13)
      );
      expect(inferCellType("2024-03-15", { dateFormat }).toISOString()).toBe(
        "2024-03-15T00:00:00.000Z"
      );
    });

    test.each(["DMY", "MDY", "text", "junk", ["DMY"], {}])(
      "does not change how non-dates are read for %p",
      (dateFormat) => {
        expect(inferCellType("1,234.5", { dateFormat })).toBe(1234.5);
        expect(inferCellType("007", { dateFormat })).toBe("007");
        expect(inferCellType("false", { dateFormat })).toBe(false);
        expect(inferCellType("05/03", { dateFormat })).toBe("05/03");
        expect(inferCellType("hello", { dateFormat })).toBe("hello");
      }
    );

    test.each(["DMY", "MDY"])(
      "%s keeps impossible and malformed dates as text",
      (dateFormat) => {
        for (const input of [
          "00/00/2024",
          "31/31/2024",
          "99/99/9999",
          "5/3/2024",
          "05/03/24",
          "05/03-2024",
          "05.03.2024",
          " 05/03/2024x",
        ]) {
          expect(inferCellType(input, { dateFormat })).toBe(input);
        }
      }
    );
  });
});

describe("cellNumberFormat", () => {
  const formatOf = (text) => cellNumberFormat(text, inferCellType(text));

  test.each([
    ["$1,250.00", '"$"#,##0.00'],
    ["€980.00", '"€"#,##0.00'],
    ["£410.50", '"£"#,##0.00'],
    ["¥1500", '"¥"#,##0'],
    ["US$5", '"US$"#,##0'],
    ["R$ 10.50", '"R$ "#,##0.00'],
    ["80 €", '#,##0" €"'],
    ["80.50€", '#,##0.00"€"'],
    ["$0.0025", '"$"#,##0.0000'],
  ])("keeps the currency and decimals of %j", (text, expected) => {
    expect(formatOf(text)).toBe(expected);
  });

  test.each([
    ["-$450.00", '"$"#,##0.00'],
    ["$-450.00", '"$"#,##0.00'],
    ["($450.00)", '"$"#,##0.00'],
    ["−€80", '"€"#,##0'],
    ["-80 €", '#,##0" €"'],
    ["(80 €)", '#,##0" €"'],
  ])("formats the negative amount %j like a positive one", (text, expected) => {
    expect(formatOf(text)).toBe(expected);
  });

  test("formats dates and percentages", () => {
    expect(formatOf("2024-03-01")).toBe("yyyy-mm-dd");
    expect(formatOf("12.5%")).toBe("0.00%");
  });

  test.each([
    "1250",
    "1,234.56",
    "-5",
    "007",
    "true",
    "",
    "Price in $",
    "$1.2M",
    "€1.234,56",
    "$5 €",
  ])("leaves %j in the General format", (text) => {
    expect(formatOf(text)).toBeNull();
  });

  test("the saved workbook keeps each amount a number in its own currency", async () => {
    const { workbook, worksheet } = sheetWith([["Amount"]]);
    ["$1,250.00", "€980.00", "-£410.50"].forEach((text, i) => {
      const cell = worksheet.getCell(i + 2, 1);
      cell.value = inferCellType(text);
      cell.numFmt = cellNumberFormat(text, cell.value);
    });

    const saved = new ExcelJS.Workbook();
    await saved.xlsx.load(await workbook.xlsx.writeBuffer());
    const cells = [2, 3, 4].map((row) => saved.worksheets[0].getCell(row, 1));
    expect(cells.map((cell) => [cell.value, cell.numFmt])).toEqual([
      [1250, '"$"#,##0.00'],
      [980, '"€"#,##0.00'],
      [-410.5, '"£"#,##0.00'],
    ]);
  });
});

describe("resolveDateFormat", () => {
  test("uses the sheet's format when it is a real one", () => {
    expect(
      resolveDateFormat({ dateFormat: "text" }, { dateFormat: "DMY" })
    ).toBe("text");
    expect(
      resolveDateFormat({ dateFormat: " mdy " }, { dateFormat: "DMY" })
    ).toBe("MDY");
  });

  test.each([
    undefined,
    null,
    {},
    "DMY",
    ["MDY"],
    { dateFormat: undefined },
    { dateFormat: null },
    { dateFormat: "" },
    { dateFormat: "dd/mm/yyyy" },
    { dateFormat: ["MDY"] },
    { dateFormat: {} },
    { dateFormat: 7 },
  ])(
    "falls back to the workbook's format when the sheet options are %p",
    (sheet) => {
      expect(resolveDateFormat(sheet, { dateFormat: "DMY" })).toBe("DMY");
    }
  );

  test.each([
    [undefined, undefined],
    [null, null],
    [{ dateFormat: "nope" }, { dateFormat: "junk" }],
    [{ dateFormat: null }, { dateFormat: ["DMY"] }],
    [{}, "DMY"],
  ])(
    "returns null (the default guess) for sheet %p and workbook %p",
    (sheet, workbook) => {
      expect(resolveDateFormat(sheet, workbook)).toBeNull();
    }
  );
});

describe("resolveSheetName", () => {
  function addSheets(names) {
    const workbook = new ExcelJS.Workbook();
    const usedNames = new Set();
    names.forEach((name) =>
      workbook.addWorksheet(resolveSheetName(name, usedNames))
    );
    return workbook.worksheets.map((worksheet) => worksheet.name);
  }

  test("keeps a valid name and replaces forbidden characters", () => {
    expect(addSheets(["Q1 Sales", "A/B: [test]?"])).toEqual([
      "Q1 Sales",
      "A_B_ _test__",
    ]);
  });

  test("numbers names that repeat, ignoring case", () => {
    expect(addSheets(["Summary", "summary", "SUMMARY"])).toEqual([
      "Summary",
      "summary (2)",
      "SUMMARY (3)",
    ]);
  });

  test("numbers names that only match after the 31 character cut", () => {
    expect(
      addSheets([
        "Quarterly Revenue Report 2024 - North",
        "Quarterly Revenue Report 2024 - South",
      ])
    ).toEqual([
      "Quarterly Revenue Report 2024 -",
      "Quarterly Revenue Report 20 (2)",
    ]);
  });

  test("renames the reserved History sheet", () => {
    expect(addSheets(["History"])).toEqual(["History (2)"]);
  });

  test("drops an apostrophe at either end", () => {
    expect(addSheets(["'24 Sales", "Employees'"])).toEqual([
      "24 Sales",
      "Employees",
    ]);
  });

  test("accepts a missing or non-string name", () => {
    expect(addSheets([2024, undefined, ""])).toEqual([
      "2024",
      "Sheet",
      "Sheet (2)",
    ]);
  });
});

describe("applyBranding", () => {
  test("adds a merged, styled branding row two rows below the data", () => {
    const { workbook, worksheet } = sheetWith([
      ["a", "b", "c"],
      [1, 2, 3],
    ]);
    applyBranding(workbook);

    const cell = worksheet.getCell(4, 1);
    expect(cell.value).toBe("Created with AnythingLLM");
    expect(cell.font).toEqual({
      italic: true,
      size: 9,
      color: { argb: "FF999999" },
    });
    expect(cell.alignment).toEqual({
      horizontal: "right",
      vertical: "middle",
    });
    expect(worksheet.getCell(4, 3).isMerged).toBe(true);
    expect(worksheet.getCell(3, 1).value).toBeNull();
  });

  test("does not merge when the sheet has one column", () => {
    const { workbook, worksheet } = sheetWith([["a"], ["b"]]);
    applyBranding(workbook);
    expect(worksheet.getCell(4, 1).value).toBe("Created with AnythingLLM");
    expect(worksheet.getCell(4, 1).isMerged).toBe(false);
  });

  test("brands every sheet in the workbook", () => {
    const workbook = new ExcelJS.Workbook();
    workbook.addWorksheet("One").addRow(["a", "b"]);
    workbook.addWorksheet("Two").addRow(["x"]);
    applyBranding(workbook);
    for (const worksheet of workbook.worksheets) {
      expect(worksheet.getCell(3, 1).value).toBe("Created with AnythingLLM");
    }
  });

  test("places the branding on row 3 of an empty sheet", () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Empty");
    applyBranding(workbook);
    expect(worksheet.getCell(3, 1).value).toBe("Created with AnythingLLM");
  });
});

describe("autoFitColumns", () => {
  test("sizes each column to its longest value plus padding", () => {
    const { worksheet } = sheetWith([
      ["id", "a much longer header"],
      [123456789012, "x"],
    ]);
    autoFitColumns(worksheet);
    expect(worksheet.getColumn(1).width).toBe(14);
    expect(worksheet.getColumn(2).width).toBe(22);
  });

  test("never goes below the minimum width", () => {
    const { worksheet } = sheetWith([["a"]]);
    autoFitColumns(worksheet);
    expect(worksheet.getColumn(1).width).toBe(10);
  });

  test("caps the width at the maximum", () => {
    const { worksheet } = sheetWith([["x".repeat(200)]]);
    autoFitColumns(worksheet);
    expect(worksheet.getColumn(1).width).toBe(50);
  });

  test("respects custom minimum and maximum widths", () => {
    const { worksheet } = sheetWith([["abc", "x".repeat(40)]]);
    autoFitColumns(worksheet, 2, 20);
    expect(worksheet.getColumn(1).width).toBe(5);
    expect(worksheet.getColumn(2).width).toBe(20);
  });

  test("measures dates, booleans, and rich text", () => {
    const { worksheet } = sheetWith([
      [
        new Date("2024-03-15"),
        true,
        { richText: [{ text: "hello " }, { text: "world, again" }] },
      ],
    ]);
    autoFitColumns(worksheet, 1);
    expect(worksheet.getColumn(1).width).toBe(14);
    expect(worksheet.getColumn(2).width).toBe(6);
    expect(worksheet.getColumn(3).width).toBe(20);
  });
});

describe("autoFitColumns with currency amounts", () => {
  test.each([
    [1234567.5, '"$"#,##0.00', "$1,234,567.50"],
    [-1234567.5, '#,##0.00" €"', "-1,234,567.50 €"],
    [1234567.5, undefined, "1234567.5"],
  ])("makes room for %d in the format %s", (value, numFmt, shown) => {
    const { worksheet } = sheetWith([["Amount"], [value]]);
    if (numFmt) worksheet.getCell("A2").numFmt = numFmt;
    autoFitColumns(worksheet);
    expect(worksheet.getColumn(1).width).toBe(shown.length + 2);
  });
});

describe("applyHeaderStyle", () => {
  test("styles every header cell with the default colours", () => {
    const { worksheet } = sheetWith([
      ["a", "b"],
      [1, 2],
    ]);
    applyHeaderStyle(worksheet);

    for (const col of [1, 2]) {
      const cell = worksheet.getCell(1, col);
      expect(cell.font).toEqual({ bold: true, color: { argb: "FFFFFFFF" } });
      expect(cell.fill).toEqual({
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF4472C4" },
      });
      expect(cell.alignment).toEqual({
        vertical: "middle",
        horizontal: "center",
      });
    }
    expect(worksheet.getRow(1).height).toBe(20);
    expect(worksheet.getCell(2, 1).fill).toBeUndefined();
  });

  test("applies custom options", () => {
    const { worksheet } = sheetWith([["a"]]);
    applyHeaderStyle(worksheet, {
      bold: false,
      fill: "FF000000",
      fontColor: "FFFF0000",
    });
    const cell = worksheet.getCell(1, 1);
    expect(cell.font).toEqual({ bold: false, color: { argb: "FFFF0000" } });
    expect(cell.fill.fgColor).toEqual({ argb: "FF000000" });
  });

  test("leaves an empty sheet untouched", () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Empty");
    applyHeaderStyle(worksheet);
    expect(worksheet.getRow(1).height).toBeUndefined();
  });
});

describe("applyZebraStriping", () => {
  const stripe = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFF2F2F2" },
  };

  test("fills even data rows and skips the header and odd rows", () => {
    const { worksheet } = sheetWith([["h"], [1], [2], [3], [4]]);
    applyZebraStriping(worksheet);
    expect(worksheet.getCell(1, 1).fill).toBeUndefined();
    expect(worksheet.getCell(2, 1).fill).toEqual(stripe);
    expect(worksheet.getCell(3, 1).fill).toBeUndefined();
    expect(worksheet.getCell(4, 1).fill).toEqual(stripe);
    expect(worksheet.getCell(5, 1).fill).toBeUndefined();
  });

  test("does not overwrite an existing pattern fill", () => {
    const { worksheet } = sheetWith([["h"], [1]]);
    const existing = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFFF0000" },
    };
    worksheet.getCell(2, 1).fill = existing;
    applyZebraStriping(worksheet);
    expect(worksheet.getCell(2, 1).fill).toEqual(existing);
  });

  test("respects a custom colour and start row", () => {
    const { worksheet } = sheetWith([["h"], [1], [2], [3], [4]]);
    applyZebraStriping(worksheet, "FF00FF00", 3);
    expect(worksheet.getCell(2, 1).fill).toBeUndefined();
    expect(worksheet.getCell(4, 1).fill.fgColor).toEqual({ argb: "FF00FF00" });
  });

  test("stripes every cell in the row", () => {
    const { worksheet } = sheetWith([
      ["h1", "h2", "h3"],
      [1, 2, 3],
    ]);
    applyZebraStriping(worksheet);
    for (const col of [1, 2, 3]) {
      expect(worksheet.getCell(2, col).fill).toEqual(stripe);
    }
  });
});

describe("freezePanes", () => {
  test("freezes the header row by default", () => {
    const { worksheet } = sheetWith([["a"]]);
    freezePanes(worksheet);
    expect(worksheet.views).toEqual([
      { state: "frozen", xSplit: 0, ySplit: 1 },
    ]);
  });

  test("freezes the given rows and columns, replacing earlier views", () => {
    const { worksheet } = sheetWith([["a"]]);
    freezePanes(worksheet);
    freezePanes(worksheet, 2, 3);
    expect(worksheet.views).toEqual([
      { state: "frozen", xSplit: 3, ySplit: 2 },
    ]);
  });
});
