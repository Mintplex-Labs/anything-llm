const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const JSZip = require("jszip");

jest.mock("../../../utils/files", () => ({
  createdDate: () => "unknown",
  trashFile: jest.fn(),
  writeToServerDocuments: ({ data }) => data,
}));

const asDocx = require("../../../processSingleFile/convert/asDocx");

function makeDocx(bodyXml) {
  const zip = new JSZip();
  const xml = `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${bodyXml}</w:body></w:document>`;
  zip.file("word/document.xml", xml);
  return zip.generateAsync({ type: "nodebuffer" });
}

it.each([
  [
    "keeps manual line breaks",
    `<w:p><w:r><w:t>Avery Logistics</w:t><w:br/></w:r><w:r><w:t>21 Baker Street</w:t></w:r></w:p>
     <w:p><w:r><w:t>Reception is on the left.</w:t></w:r></w:p>`,
    "Avery Logistics\n21 Baker Street\n\nReception is on the left.\n\n",
  ],
  [
    "adds nothing for a page break",
    `<w:p><w:r><w:t>Avery Logistics</w:t></w:r></w:p>
     <w:p><w:r><w:br w:type="page"/></w:r></w:p>
     <w:p><w:r><w:t>21 Baker Street</w:t></w:r></w:p>`,
    "Avery Logistics\n\n\n\n21 Baker Street\n\n",
  ],
])("%s", async (_name, bodyXml, expected) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "asDocx-"));
  const filename = "address.docx";
  const fullFilePath = path.join(dir, filename);
  try {
    await fs.writeFile(fullFilePath, await makeDocx(bodyXml));
    const { documents } = await asDocx({ fullFilePath, filename });
    expect(documents[0].pageContent).toBe(expected);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
