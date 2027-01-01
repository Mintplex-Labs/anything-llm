/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");
const PDFLoader = require("../../../../processSingleFile/convert/asPDF/PDFLoader");

/**
 * Writes a one-page PDF with the given page text and annotations: a form
 * filled in a viewer, where the values live only in the form fields.
 * @param {string} pageText - the page content stream
 * @param {string[]} annots - annotation dictionaries; objects 10, 11, ...
 * @param {string[]} [others] - more objects, numbered after the annotations
 * @returns {Buffer}
 */
function formPdf(pageText, annots, others = []) {
  const first = 10;
  const refs = annots.map((_, i) => `${first + i} 0 R`).join(" ");
  const objects = {
    1: "<< /Type /Catalog /Pages 2 0 R /AcroForm << /Fields [] >> >>",
    2: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    3: `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R /Annots [${refs}] >>`,
    4: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    5: `<< /Length ${Buffer.byteLength(
      pageText,
      "latin1"
    )} >>\nstream\n${pageText}\nendstream`,
  };
  [...annots, ...others].forEach((body, i) => (objects[first + i] = body));

  let out = "%PDF-1.7\n";
  const offsets = {};
  const max = Math.max(...Object.keys(objects).map(Number));
  for (let n = 1; n <= max; n++) {
    if (!objects[n]) continue;
    offsets[n] = Buffer.byteLength(out, "latin1");
    out += `${n} 0 obj\n${objects[n]}\nendobj\n`;
  }
  const xref = Buffer.byteLength(out, "latin1");
  out += `xref\n0 ${max + 1}\n0000000000 65535 f \n`;
  for (let n = 1; n <= max; n++) {
    out += offsets[n]
      ? `${String(offsets[n]).padStart(10, "0")} 00000 n \n`
      : "0000000000 65535 f \n";
  }
  out += `trailer\n<< /Size ${
    max + 1
  } /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, "latin1");
}

const line = (text, y, x = 50) => `BT /F1 11 Tf ${x} ${y} Td (${text}) Tj ET`;

let dir;
beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "PDFLoader-"));
  jest.spyOn(console, "log").mockImplementation(() => {});
  // Jest can't run the dynamic import() in getPdfJS, so load the same pdf.js build with require.
  jest.spyOn(PDFLoader.prototype, "getPdfJS").mockImplementation(async () => {
    const pdfjs = require("pdf-parse/lib/pdf.js/v1.10.100/build/pdf.js");
    return { getDocument: pdfjs.getDocument, version: pdfjs.version };
  });
});
afterAll(() => {
  fs.rmSync(dir, { recursive: true, force: true });
  jest.restoreAllMocks();
});

async function textOf(pdf) {
  const file = path.join(dir, "form.pdf");
  fs.writeFileSync(file, pdf);
  const docs = await new PDFLoader(file).load();
  return docs.map((doc) => doc.pageContent).join("\n---\n");
}

describe("PDFLoader with a filled-in form", () => {
  it("lists the values of the form fields after the page text", async () => {
    const text = await textOf(
      formPdf(
        [line("Name:", 730), line("Approved:", 700), line("City:", 670)].join(
          "\n"
        ),
        [
          "<< /Type /Annot /Subtype /Widget /FT /Tx /T (name) /TU (Applicant name) /V (Erika Mustermann) /Rect [200 726 400 744] >>",
          "<< /Type /Annot /Subtype /Widget /FT /Btn /T (ok) /TU (Approved) /V /Yes /AS /Yes /Rect [200 696 214 710] >>",
          // UTF-16BE, as viewers save non-ASCII text: "München"
          "<< /Type /Annot /Subtype /Widget /FT /Ch /Ff 131072 /T (city) /V <FEFF004D00FC006E006300680065006E> /Rect [200 666 400 684] >>",
        ]
      )
    );
    expect(text).toBe(
      [
        "Name:",
        "Approved:",
        "City:",
        "",
        "Applicant name: Erika Mustermann",
        "Approved: Yes",
        "city: München",
      ].join("\n")
    );
  });

  it("leaves out hidden fields", async () => {
    const text = await textOf(
      formPdf(line("Name:", 730), [
        "<< /Type /Annot /Subtype /Widget /FT /Tx /T (name) /V (Erika) /Rect [200 726 400 744] >>",
        "<< /Type /Annot /Subtype /Widget /FT /Tx /T (internal) /V (hidden value) /F 2 /Rect [200 726 400 744] >>",
      ])
    );
    expect(text).toBe("Name:\n\nname: Erika");
  });

  it("keeps a page that has filled fields but no text", async () => {
    const text = await textOf(
      formPdf("", [
        "<< /Type /Annot /Subtype /Widget /FT /Tx /T (topmostSubform[0].Page1[0].f1_01[0]) /V (Erika) /Rect [200 726 400 744] >>",
      ])
    );
    expect(text).toBe("f1_01[0]: Erika");
  });

  it("gives a checkbox field with several boxes once, as its value", async () => {
    const text = await textOf(
      formPdf(
        line("Size:  Small  Large", 730),
        [
          "<< /Type /Annot /Subtype /Widget /Parent 12 0 R /AS /Off /Rect [100 726 114 740] /AP << /N << /Small 13 0 R /Off 13 0 R >> >> >>",
          "<< /Type /Annot /Subtype /Widget /Parent 12 0 R /AS /Large /Rect [160 726 174 740] /AP << /N << /Large 13 0 R /Off 13 0 R >> >> >>",
        ],
        [
          "<< /FT /Btn /T (size) /TU (Size) /V /Large /Kids [10 0 R 11 0 R] >>",
          "<< /Type /XObject /Subtype /Form /BBox [0 0 14 14] /Length 0 >>\nstream\n\nendstream",
        ]
      )
    );
    // pdf.js gives a widget no label of its parent field, so the field name is used.
    expect(text).toBe("Size:  Small  Large\n\nsize: Large");
  });

  it("keeps the page text when a form field can't be read", async () => {
    // A UTF-16 value with an odd number of bytes can't be decoded.
    const text = await textOf(
      formPdf(line("City:", 730), [
        "<< /Type /Annot /Subtype /Widget /FT /Ch /T (city) /V <FEFF41> /Rect [200 726 400 744] >>",
      ])
    );
    expect(text).toBe("City:");
  });

  it("keeps the text of a blank form unchanged", async () => {
    const pageText = [line("Name:", 730), line("Approved:", 700)].join("\n");
    const blank = await textOf(
      formPdf(pageText, [
        "<< /Type /Annot /Subtype /Widget /FT /Tx /T (name) /Rect [200 726 400 744] >>",
        "<< /Type /Annot /Subtype /Widget /FT /Btn /T (ok) /V /Off /AS /Off /Rect [200 696 214 710] >>",
      ])
    );
    expect(blank).toBe(await textOf(formPdf(pageText, [])));
    expect(blank).toBe("Name:\nApproved:");
  });
});

describe("PDFLoader with several text runs on one line", () => {
  it("separates table cells with a space", async () => {
    const text = await textOf(
      formPdf(
        [
          line("Attribute", 730),
          line("Required?", 730, 200),
          line("Value", 730, 350),
          line("name", 710),
          line("yes", 710, 200),
          line("Erika", 710, 350),
        ].join("\n"),
        []
      )
    );
    expect(text).toBe("Attribute Required? Value\nname yes Erika");
  });

  it("joins runs that touch", async () => {
    // "Hel" is 16.5 units wide at 11pt, so "lo, " starts where it ends.
    const text = await textOf(
      formPdf(
        "BT /F1 11 Tf 50 730 Td (Hel) Tj ET\nBT /F1 11 Tf 66.5 730 Td (lo, ) Tj ET\nBT /F1 11 Tf 81.2 730 Td (world) Tj ET",
        []
      )
    );
    expect(text).toBe("Hello, world");
  });

  it("keeps a hyphenated word whole unless its runs are a column apart", async () => {
    // Each run starts 0.2 of the text height after the previous one ends.
    const text = await textOf(
      formPdf(
        [
          "BT /F1 11 Tf 50 730 Td (Sign) Tj ET",
          "BT /F1 11 Tf 74.2 730 Td (-) Tj ET",
          "BT /F1 11 Tf 80.1 730 Td (in) Tj ET",
          "BT /F1 11 Tf 50 710 Td (co) Tj ET",
          "BT /F1 11 Tf 63.8 710 Td (-marketing) Tj ET",
          line("2D-", 690),
          line("acc", 690, 200),
        ].join("\n"),
        []
      )
    );
    expect(text).toBe("Sign-in\nco-marketing\n2D- acc");
  });
});
