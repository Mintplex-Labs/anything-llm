/* eslint-env jest, node */
const OCRLoader = require("../../../utils/OCRLoader");

describe("toSharpRawInput", () => {
  test("expands packed 1-bit DeviceGray so Sharp gets integer channels", () => {
    const packed = Buffer.from([0b10101010]);
    const raw = OCRLoader.toSharpRawInput({
      width: 8,
      height: 1,
      data: packed,
      kind: 1,
    });
    expect(raw.channels).toBe(1);
    expect(raw.data).toEqual(Buffer.from([255, 0, 255, 0, 255, 0, 255, 0]));
  });

  test("handles widths that are not a multiple of 8 (row padding bits)", () => {
    // width 10 -> rowBytes = 2, last 6 bits of each row are padding.
    // Row 0: 1111111111 (padding 000000), row 1: 0000000000 (padding 111111)
    const packed = Buffer.from([0b11111111, 0b11000000, 0b00000000, 0b00111111]);
    const raw = OCRLoader.toSharpRawInput({
      width: 10,
      height: 2,
      data: packed,
      kind: 1,
    });
    expect(raw.channels).toBe(1);
    expect(raw.data.length).toBe(20);
    expect(raw.data).toEqual(
      Buffer.from([...Array(10).fill(255), ...Array(10).fill(0)])
    );
  });

  test("detects packed 1-bit by buffer length when kind is omitted", () => {
    const width = 2480;
    const height = 2;
    const packed = Buffer.alloc(Math.ceil(width / 8) * height, 0xff);
    const raw = OCRLoader.toSharpRawInput({ width, height, data: packed });
    expect(raw.channels).toBe(1);
    expect(raw.data.length).toBe(width * height);
    expect(raw.data[0]).toBe(255);
  });

  test("passes through 8-bit gray and copies the buffer", () => {
    const data = Buffer.from([1, 2, 3, 4]);
    const raw = OCRLoader.toSharpRawInput({ width: 2, height: 2, data });
    expect(raw.channels).toBe(1);
    data[0] = 99;
    expect(raw.data[0]).toBe(1);
  });

  test("passes through RGB", () => {
    const data = Buffer.alloc(2 * 2 * 3, 128);
    const raw = OCRLoader.toSharpRawInput({ width: 2, height: 2, data });
    expect(raw.channels).toBe(3);
    expect(raw.data.length).toBe(12);
  });

  test("returns null for empty or mismatched buffers", () => {
    expect(OCRLoader.toSharpRawInput(null)).toBeNull();
    expect(
      OCRLoader.toSharpRawInput({
        width: 8,
        height: 1,
        data: Buffer.from([1, 2]),
      })
    ).toBeNull();
  });
});

function buildPDF(vectorPages = 0, mixed = false) {
  const text = "BT /F1 12 Tf 72 720 Td (April invoice) Tj ET";
  const vector = "0 0 30 30 re f\n".repeat(500);
  const image = "q 16 0 0 16 72 600 cm /Scan Do Q";
  const pixels = "x".repeat(16 * 16);
  const pages = [
    "/Contents 4 0 R",
    ...(mixed ? ["/Contents 7 0 R", "/Contents [4 0 R 7 0 R]"] : [""]),
    ...Array(vectorPages).fill("/Contents 5 0 R"),
  ];
  const kids = pages.map((_, index) => `${index + 8} 0 R`).join(" ");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Count ${pages.length} /Kids [${kids}] /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> /XObject << /Scan 6 0 R >> >> >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    `<< /Length ${vector.length} >>\nstream\n${vector}endstream`,
    `<< /Type /XObject /Subtype /Image /Width 16 /Height 16 /ColorSpace /DeviceGray /BitsPerComponent 8 /Length ${pixels.length} >>\nstream\n${pixels}\nendstream`,
    `<< /Length ${image.length} >>\nstream\n${image}\nendstream`,
    ...pages.map((entry) => `<< /Type /Page /Parent 2 0 R ${entry} >>`),
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((object, index) => {
    const offset = pdf.length;
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return String(offset).padStart(10, "0") + " 00000 n \n";
  });
  const size = objects.length + 1;
  return (
    pdf +
    `xref\n0 ${size}\n0000000000 65535 f \n${offsets.join(
      ""
    )}trailer\n<< /Root 1 0 R /Size ${size} >>\nstartxref\n${
      pdf.length
    }\n%%EOF\n`
  );
}

function runOCR(pdf, maxExecutionTime, skipPages = [1]) {
  const result = require("node:child_process").execFileSync(
    process.execPath,
    [
      "-e",
      `
        const fs = require("node:fs");
        const path = require("node:path");
        const tesseract = require(process.argv[1]);
        let workers = 0;
        let pageNumber;
        const recognizedPages = [];
        tesseract.createWorker = async () => {
          workers++;
          return {
            reinitialize: async () => {},
            terminate: async () => {},
            recognize: async () => {
              recognizedPages.push(pageNumber);
              return { data: { text: "Scanned text" } };
            },
          };
        };
        const OCRLoader = require(process.argv[2]);
        const pdfjs = require(process.argv[3]);
        let pagesRead = 0;
        const getDocument = pdfjs.getDocument;
        pdfjs.getDocument = async (options) => {
          const doc = await getDocument(options);
          const getPage = doc.getPage.bind(doc);
          doc.getPage = (page) => {
            pagesRead++;
            pageNumber = page;
            return getPage(page);
          };
          return doc;
        };
        OCRLoader.prototype.log = () => {};
        process.env.STORAGE_DIR = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "ocr-"));
        const filePath = path.join(process.env.STORAGE_DIR, "invoice.pdf");
        fs.writeFileSync(filePath, fs.readFileSync(0));
        new OCRLoader().ocrPDF(filePath, {
          skipPages: new Set(JSON.parse(process.argv[5])), maxExecutionTime: Number(process.argv[4]), maxWorkers: 1,
        })
          .then((documents) => console.log(JSON.stringify({ workers, documents, pagesRead, recognizedPages })))
          .finally(() => fs.rmSync(process.env.STORAGE_DIR, { recursive: true, force: true }));
      `,
      require.resolve("tesseract.js"),
      require.resolve("../../../utils/OCRLoader"),
      require.resolve("pdf-parse/lib/pdf.js/v2.0.550/build/pdf.js"),
      String(maxExecutionTime),
      JSON.stringify(skipPages),
    ],
    { input: pdf, encoding: "utf8", timeout: 4000 }
  );
  return JSON.parse(result.trim().split("\n").pop());
}

test("does not start OCR workers for a digital PDF with a blank page", () => {
  expect(runOCR(buildPDF(), 100)).toEqual({
    workers: 0,
    documents: [],
    pagesRead: 1,
    recognizedPages: [],
  });
});

test("stops scanning image-free pages when the OCR time limit expires", () => {
  const vectorPages = 200;
  const { workers, documents, pagesRead } = runOCR(buildPDF(vectorPages), 5);
  expect({ workers, documents }).toEqual({ workers: 0, documents: [] });
  expect(pagesRead).toBeLessThan(vectorPages + 1);
});

test("only OCRs the image-only page of a mixed PDF and exits promptly", () => {
  const { recognizedPages } = runOCR(buildPDF(0, true), 300_000, [1, 3]);
  expect(recognizedPages).toEqual([2]);
});
