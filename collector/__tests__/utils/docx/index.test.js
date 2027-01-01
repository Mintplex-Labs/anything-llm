/* eslint-env jest, node */
const { docxToText } = require("../../../utils/docx");
const { formatNumber } = require("../../../utils/docx/listNumbering");

const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const NS = `xmlns:w="${W_NS}" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"`;

/** An in-memory docx with the same interface as mammoth's openZip result */
function fakeDocx(parts) {
  const files = {
    "_rels/.rels": `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
    ...parts,
  };
  return {
    files,
    exists: (name) => name in files,
    read: async (name) => files[name],
    write: jest.fn((name, contents) => {
      files[name] = contents;
    }),
  };
}

const doc = (body, ns = NS) =>
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${ns}><w:body>${body}</w:body></w:document>`;
const p = (text, { numId, ilvl, style } = {}) =>
  `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ""}${
    numId === undefined
      ? ""
      : `<w:numPr>${
          ilvl === undefined ? "" : `<w:ilvl w:val="${ilvl}"/>`
        }<w:numId w:val="${numId}"/></w:numPr>`
  }</w:pPr><w:r><w:t>${text}</w:t></w:r></w:p>`;
const lvl = (ilvl, { fmt = "decimal", text, start = 1, extra = "" } = {}) =>
  `<w:lvl w:ilvl="${ilvl}"><w:start w:val="${start}"/><w:numFmt w:val="${fmt}"/>${
    text === null ? "" : `<w:lvlText w:val="${text ?? `%${ilvl + 1}.`}"/>`
  }${extra}</w:lvl>`;
const abstractNum = (id, levels, extra = "") =>
  `<w:abstractNum w:abstractNumId="${id}">${extra}${levels}</w:abstractNum>`;
const num = (id, abstractId, overrides = "") =>
  `<w:num w:numId="${id}"><w:abstractNumId w:val="${abstractId}"/>${overrides}</w:num>`;
const numbering = (...parts) =>
  `<w:numbering ${NS}>${parts.join("")}</w:numbering>`;
const styles = (...parts) => `<w:styles ${NS}>${parts.join("")}</w:styles>`;
const NORMAL = `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"/>`;

async function convert(parts) {
  const zip = fakeDocx(parts);
  const text = await docxToText(zip);
  return { lines: text.split("\n").filter(Boolean), text, zip };
}

describe("docxToText", () => {
  test("returns the text of a plain document without rewriting it", async () => {
    const { text, zip } = await convert({
      "word/document.xml": doc(p("Just one paragraph.") + p("Second.")),
    });
    expect(text).toBe("Just one paragraph.\n\nSecond.\n\n");
    expect(zip.write).not.toHaveBeenCalled();
  });

  test("marks numeric superscripts so 10^6 is not read as 106", async () => {
    const r = (text, align) =>
      `<w:r>${align ? `<w:rPr><w:vertAlign w:val="${align}"/></w:rPr>` : ""}<w:t xml:space="preserve">${text}</w:t></w:r>`;
    const sup = (text) => r(text, "superscript");
    const { lines } = await convert({
      "word/document.xml": doc(
        `<w:p>${r("3 x 10")}${sup("6")}${r(" units, 10")}${sup("-")}${sup("3")}${r(" m")}</w:p>` +
          `<w:p>${r("May 1")}${sup("st")}${r(", CO")}${r("2", "subscript")}</w:p>` +
          `<w:p>${sup("1")}${r(" Lahore University")}</w:p>`
      ),
    });
    expect(lines).toEqual([
      "3 x 10^6 units, 10^-3 m",
      "May 1st, CO2",
      "1 Lahore University",
    ]);
  });

  test("keeps line breaks inside a paragraph", async () => {
    const { text } = await convert({
      "word/document.xml": doc(
        `<w:p><w:r><w:t>one</w:t><w:br/><w:t>two</w:t></w:r></w:p>`
      ),
    });
    expect(text).toBe("one\ntwo\n\n");
  });

  test("returns the text without list numbers when they cannot be read", async () => {
    const error = jest.spyOn(console, "error").mockImplementation(() => {});
    let isolated;
    jest.isolateModules(() => {
      jest.doMock("../../../utils/docx/listNumbering", () => ({
        addListLabels: () => {
          throw new Error("unexpected list");
        },
      }));
      isolated = require("../../../utils/docx");
    });
    const zip = fakeDocx({
      "word/document.xml": doc(p("Item", { numId: 1, ilvl: 0 })),
      "word/numbering.xml": numbering(abstractNum(0, lvl(0)), num(1, 0)),
    });
    expect(await isolated.docxToText(zip)).toBe("Item\n\n");
    expect(zip.write).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(
      "Could not read the list numbers or equations of a docx file",
      "unexpected list"
    );
    error.mockRestore();
    jest.dontMock("../../../utils/docx/listNumbering");
  });
});

describe("footnotes and endnotes", () => {
  const notes = (tag, ...bodies) =>
    `<w:${tag}s ${NS}>${bodies
      .map((body, i) => `<w:${tag} w:id="${i + 1}">${body}</w:${tag}>`)
      .join("")}</w:${tag}s>`;

  test("numbers each reference and lists the notes after the body", async () => {
    const { text } = await convert({
      "word/document.xml": doc(
        `<w:p><w:r><w:t>Payment is due in 30 days.</w:t></w:r><w:r><w:footnoteReference w:id="1"/></w:r><w:r><w:t> Late fees apply.</w:t></w:r><w:r><w:endnoteReference w:id="1"/></w:r></w:p>`
      ),
      "word/footnotes.xml": notes(
        "footnote",
        p("Except in Germany, where it is 14 days.")
      ),
      "word/endnotes.xml": notes("endnote", p("See the fee schedule.")),
    });
    expect(text).toBe(
      "Payment is due in 30 days.[1] Late fees apply.[2]\n\n" +
        "[1] Except in Germany, where it is 14 days.\n\n" +
        "[2] See the fee schedule.\n\n"
    );
  });

  test("keeps every paragraph of a note", async () => {
    const { text } = await convert({
      "word/document.xml": doc(
        `<w:p><w:r><w:t>Text</w:t></w:r><w:r><w:footnoteReference w:id="1"/></w:r></w:p>`
      ),
      "word/footnotes.xml": notes(
        "footnote",
        p("First note paragraph.") + p("Second note paragraph.")
      ),
    });
    expect(text).toBe(
      "Text[1]\n\n[1] First note paragraph.\n\nSecond note paragraph.\n\n"
    );
  });

  test("leaves a reference to a missing note as it is", async () => {
    const { text } = await convert({
      "word/document.xml": doc(
        `<w:p><w:r><w:t>Text</w:t></w:r><w:r><w:footnoteReference w:id="9"/></w:r></w:p>`
      ),
      "word/footnotes.xml": notes("footnote", p("Unused.")),
    });
    expect(text).toBe("Text\n\n");
  });
});

describe("list numbers", () => {
  const listOf = (body, ...definitions) =>
    convert({
      "word/document.xml": doc(body),
      "word/numbering.xml": numbering(...definitions),
    });

  test("numbers a list and keeps counting after an interrupting paragraph", async () => {
    const { lines } = await listOf(
      p("One", { numId: 1, ilvl: 0 }) +
        p("Two", { numId: 1, ilvl: 0 }) +
        p("Interrupting paragraph.") +
        p("Three", { numId: 1, ilvl: 0 }),
      abstractNum(0, lvl(0)),
      num(1, 0)
    );
    expect(lines).toEqual([
      "1. One",
      "2. Two",
      "Interrupting paragraph.",
      "3. Three",
    ]);
  });

  test("numbers nested levels and restarts them under each parent", async () => {
    const { lines } = await listOf(
      p("A", { numId: 1, ilvl: 0 }) +
        p("A sub one", { numId: 1, ilvl: 1 }) +
        p("A sub two", { numId: 1, ilvl: 1 }) +
        p("A sub sub", { numId: 1, ilvl: 2 }) +
        p("B", { numId: 1, ilvl: 0 }) +
        p("B sub one", { numId: 1, ilvl: 1 }),
      abstractNum(
        0,
        lvl(0) + lvl(1, { text: "%1.%2." }) + lvl(2, { text: "%1.%2.%3." })
      ),
      num(1, 0)
    );
    expect(lines).toEqual([
      "1. A",
      "1.1. A sub one",
      "1.2. A sub two",
      "1.2.1. A sub sub",
      "2. B",
      "2.1. B sub one",
    ]);
  });

  test("writes each number format the way Word shows it", async () => {
    const { lines } = await listOf(
      p("Five", { numId: 1, ilvl: 0 }) +
        p("Letter", { numId: 2, ilvl: 0 }) +
        p("Roman", { numId: 3, ilvl: 0 }) +
        p("Upper roman", { numId: 4, ilvl: 0 }) +
        p("Upper letter", { numId: 5, ilvl: 0 }) +
        p("Zero pad", { numId: 6, ilvl: 0 }),
      abstractNum(0, lvl(0, { text: "%1)", start: 5 })),
      abstractNum(1, lvl(0, { fmt: "lowerLetter", text: "%1)" })),
      abstractNum(2, lvl(0, { fmt: "lowerRoman", start: 2 })),
      abstractNum(3, lvl(0, { fmt: "upperRoman", start: 4 })),
      abstractNum(4, lvl(0, { fmt: "upperLetter", text: "(%1)", start: 27 })),
      abstractNum(5, lvl(0, { fmt: "decimalZero", start: 7 })),
      [1, 2, 3, 4, 5, 6].map((id) => num(id, id - 1)).join("")
    );
    expect(lines).toEqual([
      "5) Five",
      "a) Letter",
      "ii. Roman",
      "IV. Upper roman",
      "(AA) Upper letter",
      "07. Zero pad",
    ]);
  });

  test("lists that share a definition count together unless one restarts", async () => {
    const { lines } = await listOf(
      p("One", { numId: 1, ilvl: 0 }) +
        p("Two", { numId: 2, ilvl: 0 }) +
        p("Restarted", { numId: 3, ilvl: 0 }) +
        p("Restarted next", { numId: 3, ilvl: 0 }) +
        p("Three", { numId: 1, ilvl: 0 }),
      abstractNum(0, lvl(0)),
      num(1, 0) +
        num(2, 0) +
        num(
          3,
          0,
          `<w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride>`
        )
    );
    expect(lines).toEqual([
      "1. One",
      "2. Two",
      "1. Restarted",
      "2. Restarted next",
      "3. Three",
    ]);
  });

  test("uses a level that a list override redefines", async () => {
    const { lines } = await listOf(
      p("One", { numId: 1, ilvl: 0 }),
      abstractNum(0, lvl(0)),
      num(
        1,
        0,
        `<w:lvlOverride w:ilvl="0">${lvl(0, {
          fmt: "upperLetter",
          text: "%1:",
        })}</w:lvlOverride>`
      )
    );
    expect(lines).toEqual(["A: One"]);
  });

  test("numbers headings whose style carries the list", async () => {
    const { lines } = await convert({
      "word/document.xml": doc(
        p("Intro", { style: "Heading1" }) +
          p("Body text.") +
          p("Details", { style: "Heading2" }) +
          p("More", { style: "Heading2" }) +
          p("Next", { style: "Heading1" })
      ),
      "word/numbering.xml": numbering(
        abstractNum(
          0,
          lvl(0, {
            text: "%1",
            extra: `<w:pStyle w:val="Heading1"/><w:suff w:val="space"/>`,
          }) + lvl(1, { text: "%1.%2", extra: `<w:pStyle w:val="Heading2"/>` })
        ),
        num(7, 0)
      ),
      "word/styles.xml": styles(
        NORMAL,
        `<w:style w:type="paragraph" w:styleId="Heading1"><w:basedOn w:val="Normal"/><w:pPr><w:numPr><w:numId w:val="7"/></w:numPr></w:pPr></w:style>`,
        `<w:style w:type="paragraph" w:styleId="Heading2"><w:basedOn w:val="Heading1"/></w:style>`
      ),
    });
    expect(lines).toEqual([
      "1 Intro",
      "Body text.",
      "1.1 Details",
      "1.2 More",
      "2 Next",
    ]);
  });

  test("follows a list that links to a numbering style", async () => {
    const { lines } = await convert({
      "word/document.xml": doc(p("Linked", { numId: 1, ilvl: 0 })),
      "word/numbering.xml": numbering(
        abstractNum(0, "", `<w:numStyleLink w:val="MyList"/>`),
        abstractNum(
          1,
          lvl(0, { fmt: "lowerRoman" }),
          `<w:styleLink w:val="MyList"/>`
        ),
        num(1, 0) + num(2, 1)
      ),
      "word/styles.xml": styles(
        `<w:style w:type="numbering" w:styleId="MyList"><w:pPr><w:numPr><w:numId w:val="2"/></w:numPr></w:pPr></w:style>`
      ),
    });
    expect(lines).toEqual(["i. Linked"]);
  });

  test("leaves bullets and unnumbered or unknown lists without a number", async () => {
    const { lines, zip } = await listOf(
      p("Bullet", { numId: 1, ilvl: 0 }) +
        p("Removed", { numId: 0, ilvl: 0 }) +
        p("Unknown", { numId: 9, ilvl: 0 }) +
        p("No text", { numId: 2, ilvl: 0 }) +
        p("None", { numId: 3, ilvl: 0 }) +
        p("Empty", { numId: 4, ilvl: 0 }) +
        p("Missing abstract", { numId: 5, ilvl: 0 }),
      abstractNum(0, lvl(0, { fmt: "bullet", text: "●" })),
      abstractNum(1, lvl(0, { text: null })),
      abstractNum(2, lvl(0, { fmt: "none", text: "%1" })),
      abstractNum(3, lvl(0, { text: " " })),
      num(1, 0) + num(2, 1) + num(3, 2) + num(4, 3) + num(5, 99)
    );
    expect(lines).toEqual([
      "Bullet",
      "Removed",
      "Unknown",
      "No text",
      "None",
      "Empty",
      "Missing abstract",
    ]);
    expect(zip.write).not.toHaveBeenCalled();
  });

  test("shows every level as a decimal number for a legal-style level", async () => {
    const { lines } = await listOf(
      p("Part", { numId: 1, ilvl: 0 }) + p("Section", { numId: 1, ilvl: 1 }),
      abstractNum(
        0,
        lvl(0, { fmt: "upperRoman" }) +
          lvl(1, { text: "%1.%2", extra: `<w:isLgl/>` })
      ),
      num(1, 0)
    );
    expect(lines).toEqual(["I. Part", "1.1 Section"]);
  });

  test("keeps counting a level that is set to never restart", async () => {
    const { lines } = await listOf(
      p("A", { numId: 1, ilvl: 0 }) +
        p("Step", { numId: 1, ilvl: 1 }) +
        p("B", { numId: 1, ilvl: 0 }) +
        p("Step", { numId: 1, ilvl: 1 }),
      abstractNum(
        0,
        lvl(0) + lvl(1, { text: "(%2)", extra: `<w:lvlRestart w:val="0"/>` })
      ),
      num(1, 0)
    );
    expect(lines).toEqual(["1. A", "(1) Step", "2. B", "(2) Step"]);
  });

  test("uses the start of a level that has not been used yet", async () => {
    const { lines } = await listOf(
      p("Deep", { numId: 1, ilvl: 1 }),
      abstractNum(0, lvl(0, { start: 3 }) + lvl(1, { text: "%1.%2" })),
      num(1, 0)
    );
    expect(lines).toEqual(["3.1 Deep"]);
  });

  test("adds no space when the level has no suffix", async () => {
    const { lines } = await listOf(
      p("Tight", { numId: 1 }),
      abstractNum(0, lvl(0, { extra: `<w:suff w:val="nothing"/>` })),
      num(1, 0)
    );
    expect(lines).toEqual(["1.Tight"]);
  });

  test("counts a paragraph once when Word stores it twice for compatibility", async () => {
    const box = (text) =>
      `<w:p><w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:txbxContent>${p(
        text,
        { numId: 1, ilvl: 0 }
      )}</w:txbxContent></mc:Choice><mc:Fallback><w:pict><w:txbxContent>${p(
        text,
        { numId: 1, ilvl: 0 }
      )}</w:txbxContent></w:pict></mc:Fallback></mc:AlternateContent></w:r></w:p>`;
    const { text } = await listOf(
      box("In a box") + p("After", { numId: 1, ilvl: 0 }),
      abstractNum(0, lvl(0)),
      num(1, 0)
    );
    expect(text).toContain("1. In a box");
    expect(text).not.toContain("2. In a box");
    expect(text).toContain("2. After");
  });

  test("reads documents in the Strict namespace", async () => {
    const strict = NS.replace(
      W_NS,
      "http://purl.oclc.org/ooxml/wordprocessingml/main"
    );
    const { lines } = await convert({
      "word/document.xml": doc(p("Strict", { numId: 1, ilvl: 0 }), strict),
      "word/numbering.xml": `<w:numbering ${strict}>${abstractNum(
        0,
        lvl(0)
      )}${num(1, 0)}</w:numbering>`,
    });
    expect(lines).toEqual(["1. Strict"]);
  });

  test("leaves the document alone when it has no list definitions", async () => {
    const { lines, zip } = await convert({
      "word/document.xml": doc(p("Item", { numId: 1, ilvl: 0 })),
    });
    expect(lines).toEqual(["Item"]);
    expect(zip.write).not.toHaveBeenCalled();
  });
});

describe("formatNumber", () => {
  test.each([
    [1, "decimal", "1"],
    [12, "decimalZero", "12"],
    [26, "lowerLetter", "z"],
    [28, "lowerLetter", "bb"],
    [53, "upperLetter", "AAA"],
    [0, "lowerLetter", "0"],
    [1994, "upperRoman", "MCMXCIV"],
    [0, "lowerRoman", "0"],
    [4000, "upperRoman", "4000"],
    [3, "chineseCounting", "3"],
    [3, "bullet", ""],
  ])("%i as %s is %p", (value, format, expected) => {
    expect(formatNumber(value, format)).toBe(expected);
  });
});

describe("equations", () => {
  const r = (t) =>
    `<m:r><m:rPr><m:sty m:val="p"/></m:rPr><m:t>${t}</m:t></m:r>`;
  const e = (inner) => `<m:e>${inner}</m:e>`;
  const equation = async (omml) => {
    const { lines } = await convert({
      "word/document.xml": doc(
        `<w:p><w:r><w:t xml:space="preserve">EQ: </w:t></w:r><m:oMath>${omml}</m:oMath></w:p>`
      ),
    });
    return lines[0].slice("EQ: ".length);
  };

  test.each([
    [
      "superscript",
      `<m:sSup>${e(r("x"))}<m:sup>${r("2")}</m:sup></m:sSup>`,
      "x^2",
    ],
    [
      "grouped superscript",
      `<m:sSup>${e(r("x"))}<m:sup>${r("n+1")}</m:sup></m:sSup>`,
      "x^(n+1)",
    ],
    [
      "subscript",
      `<m:sSub>${e(r("x"))}<m:sub>${r("1")}</m:sub></m:sSub>`,
      "x_1",
    ],
    [
      "sub and superscript",
      `<m:sSubSup>${e(r("x"))}<m:sub>${r("i")}</m:sub><m:sup>${r(
        "2"
      )}</m:sup></m:sSubSup>`,
      "x_i^2",
    ],
    [
      "pre-script",
      `<m:sPre><m:sub>${r("1")}</m:sub><m:sup>${r("2")}</m:sup>${e(
        r("X")
      )}</m:sPre>`,
      "_1^2X",
    ],
    [
      "fraction",
      `<m:f><m:fPr><m:ctrlPr/></m:fPr><m:num>${r("a+b")}</m:num><m:den>${r(
        "2a"
      )}</m:den></m:f>`,
      "(a+b)/2a",
    ],
    [
      "square root",
      `<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/>${e(
        r("x+1")
      )}</m:rad>`,
      "√(x+1)",
    ],
    [
      "cube root",
      `<m:rad><m:deg>${r("3")}</m:deg>${e(r("x"))}</m:rad>`,
      "√(3&x)",
    ],
    [
      "sum",
      `<m:nary><m:naryPr><m:chr m:val="∑"/></m:naryPr><m:sub>${r(
        "i=1"
      )}</m:sub><m:sup>${r("n")}</m:sup>${e(r("i"))}</m:nary>`,
      "∑_(i=1)^n i",
    ],
    [
      "integral without limits",
      `<m:nary><m:naryPr><m:subHide m:val="1"/><m:supHide m:val="on"/></m:naryPr><m:sub/><m:sup/>${e(
        r("f")
      )}</m:nary>`,
      "∫ f",
    ],
    ["parentheses", `<m:d>${e(r("a")) + e(r("b"))}</m:d>`, "(a|b)"],
    [
      "custom delimiters",
      `<m:d><m:dPr><m:begChr m:val="{"/><m:sepChr m:val=","/><m:endChr m:val=""/></m:dPr>${
        e(r("a")) + e(r("b"))
      }</m:d>`,
      "{a,b",
    ],
    [
      "function",
      `<m:func><m:fName>${r("sin")}</m:fName>${e(r("x"))}</m:func>`,
      "sin x",
    ],
    [
      "lower limit",
      `<m:limLow>${e(r("lim"))}<m:lim>${r("x→0")}</m:lim></m:limLow>`,
      "lim_(x→0)",
    ],
    [
      "upper limit",
      `<m:limUpp>${e(r("x"))}<m:lim>${r("n")}</m:lim></m:limUpp>`,
      "x^n",
    ],
    [
      "accent",
      `<m:acc><m:accPr><m:chr m:val="̃"/></m:accPr>${e(r("x"))}</m:acc>`,
      "x̃",
    ],
    ["default accent", `<m:acc>${e(r("x"))}</m:acc>`, "x̂"],
    [
      "matrix",
      `<m:d><m:dPr><m:begChr m:val="["/><m:endChr m:val="]"/></m:dPr>${e(
        `<m:m><m:mr>${e(r("a")) + e(r("b"))}</m:mr><m:mr>${
          e(r("c")) + e(r("d"))
        }</m:mr></m:m>`
      )}</m:d>`,
      "[a, b; c, d]",
    ],
    [
      "equation array",
      `<m:eqArr>${e(r("x=1")) + e(r("y=2"))}</m:eqArr>`,
      "x=1; y=2",
    ],
    [
      "other elements",
      `<m:box>${e(r("x"))}</m:box><m:bar>${e(r("y"))}</m:bar>`,
      "xy",
    ],
    ["text in a w:t", `<m:r><w:t>if</w:t></m:r>`, "if"],
    [
      "wrapped parts",
      `<m:sSup>${e(r("x"))}<m:sup>${r("(a)+(b)")}</m:sup></m:sSup><m:sSup>${e(
        r("y")
      )}<m:sup>${r("(c)")}</m:sup></m:sSup>`,
      "x^((a)+(b))y^(c)",
    ],
  ])("writes a %s", async (_, omml, expected) => {
    expect(await equation(omml)).toBe(expected);
  });

  test("writes each equation of a display block", async () => {
    const { lines } = await convert({
      "word/document.xml": doc(
        `<w:p><m:oMathPara><m:oMath>${r("a=1")}</m:oMath><m:oMath>${r(
          "b=2"
        )}</m:oMath></m:oMathPara></w:p>`
      ),
    });
    expect(lines).toEqual(["a=1 b=2"]);
  });

  test("keeps an equation that sits outside a paragraph", async () => {
    const { lines } = await convert({
      "word/document.xml": doc(
        `${p("Before")}<m:oMathPara><m:oMath>${r(
          "x=1"
        )}</m:oMath></m:oMathPara>`
      ),
    });
    expect(lines).toEqual(["Before", "x=1"]);
  });

  test("numbers list items and writes equations in the same document", async () => {
    const { lines, zip } = await convert({
      "word/document.xml": doc(
        `<w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t xml:space="preserve">Area </w:t></w:r><m:oMath>${r(
          "π"
        )}<m:sSup>${e(r("r"))}<m:sup>${r("2")}</m:sup></m:sSup></m:oMath></w:p>`
      ),
      "word/numbering.xml": numbering(abstractNum(0, lvl(0)), num(1, 0)),
    });
    expect(lines).toEqual(["1. Area πr^2"]);
    expect(zip.write).toHaveBeenCalledTimes(1);
  });
});
