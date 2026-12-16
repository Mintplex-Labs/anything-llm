/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");

jest.mock("../../../utils/files", () => ({
  createdDate: jest.fn(() => "2026-12-16"),
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(({ data }) => ({
    ...data,
    location: "custom-documents/msg.json",
  })),
}));
jest.mock("../../../utils/tokenizer", () => ({
  tokenizeString: jest.fn(() => 7),
}));

const asMbox = require("../../../processSingleFile/convert/asMbox");

let dir;
beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "asMbox-"));
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => {
  fs.rmSync(dir, { recursive: true, force: true });
  jest.restoreAllMocks();
});

// Writes one HTML-only message to an mbox file and returns its text.
async function textOfHtmlMessage(html) {
  const fullFilePath = path.join(dir, "inbox.mbox");
  fs.writeFileSync(
    fullFilePath,
    [
      "From sender@example.com Tue Dec 15 10:00:00 2026",
      "From: Sender <sender@example.com>",
      "To: receiver@example.com",
      "Subject: Invoice",
      "MIME-Version: 1.0",
      "Content-Type: text/html; charset=utf-8",
      "",
      html,
      "",
    ].join("\n")
  );
  const { documents } = await asMbox({
    fullFilePath,
    filename: "inbox.mbox",
    options: { absolutePath: true },
  });
  return documents[0]?.pageContent;
}

describe("asMbox", () => {
  test("keeps the cells of an HTML table apart", async () => {
    const text = await textOfHtmlMessage(
      "<p>Invoice</p><table><tr><th>Item</th><th>Price</th></tr><tr><td>Rent</td><td>900</td></tr><tr><td>Power</td><td>120</td></tr></table>"
    );

    expect(text).toContain("Item    Price\nRent    900\nPower   120");
    expect(text).not.toContain("ItemPrice");
  });
});
