/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");
const JSZip = require("jszip");

jest.mock("../../../utils/files", () => ({
  createdDate: () => "2026-01-01",
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(({ data }) => data),
}));

const asOfficeMime = require("../../../processSingleFile/convert/asOfficeMime");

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

async function textOf(filename, parts) {
  const zip = new JSZip();
  for (const [name, xml] of Object.entries(parts)) zip.file(name, xml);
  const fullFilePath = path.join(dir, filename);
  fs.writeFileSync(
    fullFilePath,
    await zip.generateAsync({ type: "nodebuffer" })
  );
  const result = await asOfficeMime({
    fullFilePath,
    filename,
    options: { absolutePath: true },
  });
  return result.success ? result.documents[0].pageContent : result.reason;
}

const A = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"';
const pptx = (paragraphs) => ({
  "[Content_Types].xml":
    '<Types><Override PartName="/ppt/slides/slide1.xml"/></Types>',
  "ppt/slides/slide1.xml": `<p:sld xmlns:p="p" ${A}>${paragraphs}</p:sld>`,
});
const odf = (type, paragraphs) => ({
  mimetype: `application/vnd.oasis.opendocument.${type}`,
  "content.xml": `<office:text xmlns:office="o" xmlns:text="t">${paragraphs}</office:text>`,
});

describe("asOfficeMime", () => {
  it("keeps line breaks inside a pptx paragraph", async () => {
    const text = await textOf(
      "deck.pptx",
      pptx(
        "<a:p><a:r><a:t>Q3 Results</a:t></a:r><a:br/><a:r><a:t>Europe</a:t></a:r>" +
          '<a:br><a:rPr lang="en"/></a:br><a:r><a:t>Asia</a:t></a:r></a:p>' +
          "<a:p><a:r><a:t>Next</a:t></a:r></a:p>"
      )
    );
    expect(text).toBe("Q3 Results\nEurope\nAsia\nNext");
  });

  it.each([
    ["notes.odt", "text"],
    ["deck.odp", "presentation"],
  ])("keeps line breaks, tabs and spaces in %s", async (filename, type) => {
    const text = await textOf(
      filename,
      odf(
        type,
        "<text:p>Name:<text:tab/>Ann<text:line-break/><text:span>Phone:<text:tab/></text:span>555</text:p>" +
          '<text:p>a<text:s/>b<text:s text:c="3"/>c</text:p>'
      )
    );
    expect(text).toBe("Name:\tAnn\nPhone:\t555\na b   c");
  });

  it("reports a deck with only line breaks as empty", async () => {
    expect(await textOf("empty.pptx", pptx("<a:p><a:br/></a:p>"))).toBe(
      "No text content found in empty.pptx."
    );
  });
});
