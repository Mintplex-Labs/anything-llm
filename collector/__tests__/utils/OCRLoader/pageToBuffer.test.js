/* eslint-env jest, node */
/**
 * Tests for PDFSharp.pageToBuffer with the bundled pdf.js (v2.0.550).
 *
 * Builds minimal single-page PDFs in memory:
 *  - one whose only image is an inline image (BI ... ID ... EI), which pdf.js
 *    passes to `paintInlineImageXObject` as the already-decoded image object;
 *  - one whose only image is an image XObject, which pdf.js passes to
 *    `paintImageXObject` as an object ID registered in `page.objs`.
 */
const OCRLoader = require("../../../utils/OCRLoader");
const pdfjs = require("pdf-parse/lib/pdf.js/v2.0.550/build/pdf.js");

const PNG_MAGIC = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

/** Serializes 1-indexed object bodies (string or Buffer) into PDF bytes. */
function buildPdf(objects) {
  const chunks = [Buffer.from("%PDF-1.4\n", "latin1")];
  const offsets = [];
  let length = chunks[0].length;
  for (let i = 1; i < objects.length; i++) {
    const body = Buffer.isBuffer(objects[i])
      ? objects[i]
      : Buffer.from(objects[i], "latin1");
    offsets[i] = length;
    const head = Buffer.from(`${i} 0 obj\n`, "latin1");
    const tail = Buffer.from("\nendobj\n", "latin1");
    chunks.push(head, body, tail);
    length += head.length + body.length + tail.length;
  }
  const xrefOffset = length;
  let xref = `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objects.length; i++) {
    xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\n`;
  xref += `startxref\n${xrefOffset}\n%%EOF\n`;
  chunks.push(Buffer.from(xref, "latin1"));
  return Buffer.concat(chunks);
}

/** Stream object body: `dict` is the dictionary text without /Length. */
function streamObject(dict, data) {
  return Buffer.concat([
    Buffer.from(`<< ${dict} /Length ${data.length} >>\nstream\n`, "latin1"),
    data,
    Buffer.from("\nendstream", "latin1"),
  ]);
}

/** 2x2 8-bit DeviceGray sample with values gray->white so OCR would see it. */
const GRAY_2X2 = Buffer.from([0x00, 0x88, 0xaa, 0xff]);

function inlineImagePdf() {
  // /W 2 /H 2 /CS /G /BPC 8 -> 4 raw data bytes between ID and EI.
  const content = Buffer.concat([
    Buffer.from("BI /W 2 /H 2 /CS /G /BPC 8 ID ", "latin1"),
    GRAY_2X2,
    Buffer.from(" EI", "latin1"),
  ]);
  return buildPdf([
    null, // 1-indexed; slot 0 unused
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 16 16] /Contents 4 0 R /Resources << >> >>",
    streamObject("", content),
  ]);
}

function xobjectImagePdf() {
  const content = Buffer.from("q 16 0 0 16 0 0 cm /Im0 Do Q", "latin1");
  return buildPdf([
    null,
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 16 16] /Contents 4 0 R /Resources << /XObject << /Im0 5 0 R >> >> >>",
    streamObject("", content),
    streamObject(
      "/Type /XObject /Subtype /Image /Width 2 /Height 2 /ColorSpace /DeviceGray /BitsPerComponent 8",
      GRAY_2X2
    ),
  ]);
}

async function pageToBufferFor(pdfBytes) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(pdfBytes) })
    .promise;
  const page = await doc.getPage(1);
  const pdfSharp = new OCRLoader.PDFSharp({
    validOps: [
      pdfjs.OPS.paintJpegXObject,
      pdfjs.OPS.paintImageXObject,
      pdfjs.OPS.paintInlineImageXObject,
    ],
  });
  pdfSharp.sharp = require("sharp"); // skip init() to avoid dynamic import in jest
  return pdfSharp.pageToBuffer({ page });
}

describe("PDFSharp.pageToBuffer", () => {
  test(
    "renders a page whose only image is an inline image (BI/ID/EI)" +
      " instead of dropping it",
    async () => {
      const buffer = await pageToBufferFor(inlineImagePdf());
      expect(buffer).toBeTruthy();
      expect(buffer.slice(0, PNG_MAGIC.length)).toEqual(PNG_MAGIC);
    }
  );

  test("still resolves image XObjects through page.objs", async () => {
    const buffer = await pageToBufferFor(xobjectImagePdf());
    expect(buffer).toBeTruthy();
    expect(buffer.slice(0, PNG_MAGIC.length)).toEqual(PNG_MAGIC);
  });
});
