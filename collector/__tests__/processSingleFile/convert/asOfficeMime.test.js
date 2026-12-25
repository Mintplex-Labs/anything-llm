/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");
const JSZip = require("jszip");

jest.mock("../../../utils/files", () => ({
  createdDate: jest.fn(() => "2026-12-25"),
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(({ data }) => ({
    ...data,
    location: "custom-documents/doc.json",
  })),
}));
jest.mock("../../../utils/tokenizer", () => ({
  tokenizeString: jest.fn(() => 7),
}));

const asOfficeMime = require("../../../processSingleFile/convert/asOfficeMime");

const NS = `xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"`;
// A slide that is only a full-slide picture, e.g. a deck exported as images.
const PICTURE_SLIDE = `<p:pic><p:nvPicPr><p:cNvPr id="2" name="Picture 1"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/></p:blipFill><p:spPr/></p:pic>`;
const textSlide = (text) =>
  `<p:sp><p:txBody><a:bodyPr/><a:p><a:r><a:t>${text}</a:t></a:r></a:p></p:txBody></p:sp>`;

let dir;
beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "asOfficeMime-"));
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => {
  fs.rmSync(dir, { recursive: true, force: true });
  jest.restoreAllMocks();
});

// Writes a .pptx with one slide per shape tree and converts it like an upload.
async function convert(slides) {
  const zip = new JSZip();
  slides.forEach((shapes, i) =>
    zip.file(
      `ppt/slides/slide${i + 1}.xml`,
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld ${NS}><p:cSld><p:spTree>${shapes}</p:spTree></p:cSld></p:sld>`
    )
  );
  const fullFilePath = path.join(dir, "deck.pptx");
  fs.writeFileSync(
    fullFilePath,
    await zip.generateAsync({ type: "nodebuffer" })
  );
  return asOfficeMime({ fullFilePath, filename: "deck.pptx" });
}

describe("asOfficeMime", () => {
  test("rejects a deck whose slides are only pictures", async () => {
    const result = await convert([PICTURE_SLIDE, PICTURE_SLIDE, PICTURE_SLIDE]);
    expect(result).toEqual({
      success: false,
      reason: "No text content found in deck.pptx.",
      documents: [],
    });
  });

  test("still converts a deck with text", async () => {
    const result = await convert([PICTURE_SLIDE, textSlide("Quarterly plan")]);
    expect(result.success).toBe(true);
    expect(result.documents[0].pageContent).toContain("Quarterly plan");
  });
});
