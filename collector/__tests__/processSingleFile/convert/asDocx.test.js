/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");

jest.mock("../../../utils/files", () => ({
  createdDate: jest.fn(() => "2026-12-08"),
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(({ data }) => ({ ...data })),
}));
jest.mock("../../../utils/tokenizer", () => ({
  tokenizeString: jest.fn(() => 7),
}));

const { trashFile, writeToServerDocuments } = require("../../../utils/files");
const asDocX = require("../../../processSingleFile/convert/asDocx");

// Minimal stored (uncompressed) ZIP. CRC-32 fields are left as 0 because
// JSZip, which mammoth uses, does not verify them by default.
function buildZip(files) {
  const local = [];
  const central = [];
  let offset = 0;
  for (const [name, text] of Object.entries(files)) {
    const nameBuf = Buffer.from(name);
    const data = Buffer.from(text);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt32LE(data.length, 18);
    lh.writeUInt32LE(data.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt32LE(data.length, 20);
    ch.writeUInt32LE(data.length, 24);
    ch.writeUInt16LE(nameBuf.length, 28);
    ch.writeUInt32LE(offset, 42);
    local.push(lh, nameBuf, data);
    central.push(ch, nameBuf);
    offset += lh.length + nameBuf.length + data.length;
  }
  const centralDir = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(central.length / 2, 8);
  end.writeUInt16LE(central.length / 2, 10);
  end.writeUInt32LE(centralDir.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, centralDir, end]);
}

const docx = (body) =>
  buildZip({
    "word/document.xml":
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      `<w:body>${body}</w:body></w:document>`,
  });

let dir;
const FILE = () => path.join(dir, "sample.docx");
const REJECTED = {
  success: false,
  reason: "No text content found in sample.docx.",
  documents: [],
};

beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "asDocx-"));
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => {
  fs.rmSync(dir, { recursive: true, force: true });
  jest.restoreAllMocks();
});
beforeEach(() => jest.clearAllMocks());

async function convert(bytes, args = {}) {
  fs.writeFileSync(FILE(), bytes);
  return asDocX({ fullFilePath: FILE(), filename: "sample.docx", ...args });
}

describe("asDocX", () => {
  it("extracts paragraphs and preserves manual line breaks", async () => {
    const result = await convert(
      docx(
        "<w:p><w:r><w:t>Line one</w:t><w:br/><w:t>Line two</w:t></w:r></w:p>" +
          "<w:p><w:r><w:t>Second paragraph</w:t></w:r></w:p>"
      )
    );

    expect(result.success).toBe(true);
    expect(result.reason).toBeNull();
    expect(result.documents[0].pageContent).toBe(
      "Line one\nLine two\n\nSecond paragraph\n\n"
    );
    expect(trashFile).toHaveBeenCalledWith(FILE());
  });

  it.each([
    ["a blank document", () => docx("<w:p/>")],
    [
      "a whitespace-only document",
      () => docx("<w:p><w:r><w:t>   </w:t></w:r></w:p>"),
    ],
    [
      "a non-ZIP file",
      () => Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]),
    ],
    ["a ZIP without word/document.xml", () => buildZip({ "hello.txt": "hi" })],
  ])("rejects and trashes %s", async (_label, makeBytes) => {
    const result = await convert(makeBytes());

    expect(result).toEqual(REJECTED);
    expect(writeToServerDocuments).not.toHaveBeenCalled();
    expect(trashFile).toHaveBeenCalledWith(FILE());
  });

  it("keeps a corrupt file when absolutePath is set", async () => {
    const result = await convert(Buffer.from("PK\x03\x04corrupt"), {
      options: { absolutePath: true },
    });

    expect(result).toEqual(REJECTED);
    expect(writeToServerDocuments).not.toHaveBeenCalled();
    expect(trashFile).not.toHaveBeenCalled();
  });
});
