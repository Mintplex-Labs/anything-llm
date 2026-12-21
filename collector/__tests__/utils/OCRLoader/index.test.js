/* eslint-env jest, node */
const OCRLoader = require("../../../utils/OCRLoader");
const pdfjs = require("pdf-parse/lib/pdf.js/v2.0.550/build/pdf.js");
const sharp = require("sharp");

const { PDFSharp } = OCRLoader;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
const VALID_OPS = [
  pdfjs.OPS.paintJpegXObject,
  pdfjs.OPS.paintImageXObject,
  pdfjs.OPS.paintInlineImageXObject,
];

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
    const packed = Buffer.from([
      0b11111111, 0b11000000, 0b00000000, 0b00111111,
    ]);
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

describe("PDFSharp.pageToBuffer", () => {
  const decodedImage = () => ({
    width: 4,
    height: 4,
    data: new Uint8ClampedArray(4 * 4 * 3).fill(128),
    kind: 2, // pdf.js ImageKind.RGB_24BPP
  });

  const buildPage = ({ fnArray, argsArray, objs = {} }) => ({
    pageNumber: 1,
    getOperatorList: jest.fn().mockResolvedValue({ fnArray, argsArray }),
    objs: {
      get: jest.fn(async (id) => {
        if (!(id in objs)) throw new Error(`Unknown object ${id}`);
        return objs[id];
      }),
    },
  });

  // Jest cannot run PDFSharp.init's dynamic `import("sharp")` without
  // --experimental-vm-modules, so hand the instance the same module directly.
  const buildPdfSharp = () => {
    const pdfSharp = new PDFSharp({ validOps: VALID_OPS });
    pdfSharp.sharp = sharp;
    return pdfSharp;
  };

  const expectPng = (buffer) => {
    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer.subarray(0, 4)).toEqual(PNG_SIGNATURE);
  };

  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("uses the decoded image object of an inline image op without resolving it", async () => {
    const page = buildPage({
      fnArray: [pdfjs.OPS.paintInlineImageXObject],
      argsArray: [[decodedImage()]],
    });
    const buffer = await buildPdfSharp().pageToBuffer({ page });
    expect(page.objs.get).not.toHaveBeenCalled();
    expectPng(buffer);
  });

  test("resolves the string object id of an image XObject op through page.objs", async () => {
    const page = buildPage({
      fnArray: [pdfjs.OPS.paintImageXObject],
      argsArray: [["img_p0_1"]],
      objs: { img_p0_1: decodedImage() },
    });
    const buffer = await buildPdfSharp().pageToBuffer({ page });
    expect(page.objs.get).toHaveBeenCalledTimes(1);
    expect(page.objs.get).toHaveBeenCalledWith("img_p0_1");
    expectPng(buffer);
  });

  test("skips non-image ops and unconvertible inline args before resolving a later image XObject", async () => {
    const page = buildPage({
      fnArray: [
        pdfjs.OPS.save,
        pdfjs.OPS.paintInlineImageXObject,
        pdfjs.OPS.paintImageXObject,
      ],
      argsArray: [[], [{ width: 4, height: 4 }], ["img_p0_2"]],
      objs: { img_p0_2: decodedImage() },
    });
    const buffer = await buildPdfSharp().pageToBuffer({ page });
    expect(page.objs.get).toHaveBeenCalledTimes(1);
    expect(page.objs.get).toHaveBeenCalledWith("img_p0_2");
    expectPng(buffer);
  });

  test("extracts an inline image from a real PDF parsed by the bundled pdf.js", async () => {
    // 16x16 stays under pdf.js's SMALL_IMAGE_DIMENSIONS threshold so pdf.js
    // emits paintInlineImageXObject with the decoded object directly.
    const width = 16;
    const height = 16;
    const imageData = Buffer.alloc(width * height, 0x80);
    const content = Buffer.concat([
      Buffer.from(
        `q 100 0 0 100 0 0 cm\nBI /W ${width} /H ${height} /CS /G /BPC 8 ID `,
        "latin1"
      ),
      imageData,
      Buffer.from("\nEI Q", "latin1"),
    ]);
    const objects = [
      Buffer.from("<< /Type /Catalog /Pages 2 0 R >>", "latin1"),
      Buffer.from("<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "latin1"),
      Buffer.from(
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 100 100] /Contents 4 0 R /Resources << >> >>",
        "latin1"
      ),
      Buffer.concat([
        Buffer.from(`<< /Length ${content.length} >>\nstream\n`, "latin1"),
        content,
        Buffer.from("\nendstream", "latin1"),
      ]),
    ];

    const chunks = [Buffer.from("%PDF-1.4\n", "latin1")];
    const offsets = [];
    let position = chunks[0].length;
    objects.forEach((body, index) => {
      offsets.push(position);
      const chunk = Buffer.concat([
        Buffer.from(`${index + 1} 0 obj\n`, "latin1"),
        body,
        Buffer.from("\nendobj\n", "latin1"),
      ]);
      chunks.push(chunk);
      position += chunk.length;
    });
    const xref = [
      `xref\n0 ${objects.length + 1}\n`,
      "0000000000 65535 f \n",
      ...offsets.map(
        (offset) => `${String(offset).padStart(10, "0")} 00000 n \n`
      ),
      `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\n`,
      `startxref\n${position}\n%%EOF\n`,
    ].join("");
    chunks.push(Buffer.from(xref, "latin1"));

    const pdfDocument = await pdfjs.getDocument({
      data: new Uint8Array(Buffer.concat(chunks)),
    });
    try {
      const page = await pdfDocument.getPage(1);
      const { fnArray } = await page.getOperatorList();
      expect(fnArray).toContain(pdfjs.OPS.paintInlineImageXObject);
      const getSpy = jest.spyOn(page.objs, "get");
      const buffer = await buildPdfSharp().pageToBuffer({ page });
      expect(getSpy).not.toHaveBeenCalled();
      expectPng(buffer);
    } finally {
      await pdfDocument.destroy();
    }
  });
});
