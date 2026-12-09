/* eslint-env jest, node */
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const OCRLoader = require("../../../utils/OCRLoader");

test.each([
  ["rejected fetch", "TypeError: fetch failed"],
  ["HTTP 200 HTML", "initialization failed"],
])("OCR fails with a language error after %s", (mode, error) => {
  const storage = fs.mkdtempSync(path.join(os.tmpdir(), "collector-ocr-"));
  const preload = path.join(storage, "offline.cjs");
  try {
    fs.writeFileSync(
      preload,
      `if (require("node:worker_threads").isMainThread) {
        const OCRLoader = require(${JSON.stringify(
          require.resolve("../../../utils/OCRLoader")
        )});
        process.exitCode = 1;
        new OCRLoader().ocrImage(__filename).catch((error) => {
          console.log(error.message);
          process.exitCode = 0;
        });
      } else {
        global.fetch = async () => {
          if (process.env.OCR_FETCH_MODE === "rejected fetch") throw new TypeError("fetch failed");
          return new Response("<html>Blocked by proxy</html>", { status: 200 });
        };
      }`
    );
    const output = execFileSync(
      process.execPath,
      ["--require", preload, "-e", ""],
      {
        env: { ...process.env, STORAGE_DIR: storage, OCR_FETCH_MODE: mode },
        encoding: "utf8",
        timeout: 10_000,
      }
    );
    expect(output).toContain(`OCR language data (eng): ${error}`);
  } finally {
    fs.rmSync(storage, { recursive: true, force: true });
  }
}, 12_000);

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
