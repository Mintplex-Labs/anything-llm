const fs = require("fs");
const os = require("os");
const path = require("path");
const asMbox = require("../../../processSingleFile/convert/asMbox");

jest.mock("../../../utils/files", () => ({
  createdDate: () => "2026-12-09",
  trashFile: jest.fn(),
  writeToServerDocuments: ({ data }) => data,
}));
jest.mock("../../../utils/tokenizer", () => ({ tokenizeString: () => 0 }));

let dir;
beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "asMbox-"));
  jest.spyOn(console, "log").mockImplementation(() => {});
});
afterAll(() => {
  fs.rmSync(dir, { recursive: true, force: true });
  jest.restoreAllMocks();
});

async function pageContent(mimeMessage) {
  const filename = "mail.mbox";
  const fullFilePath = path.join(dir, filename);
  fs.writeFileSync(
    fullFilePath,
    `From sender@example.test Wed Dec 09 12:00:00 2026
From: sender@example.test
Subject: Test message
MIME-Version: 1.0
Content-Type: ${mimeMessage}`
  );
  const { documents } = await asMbox({ fullFilePath, filename });
  return documents[0]?.pageContent;
}

const headings = "<h1>Your iPhone order</h1><h2>Run npm ci</h2>";

it("preserves heading case in a single-part HTML message", async () => {
  const text = await pageContent(`Text/HTML; charset=UTF-8\n\n${headings}\n`);
  expect(text).toBe("Your iPhone order\n\n\nRun npm ci\n");
});

it.each([
  ["plain-text alternative", ""],
  [
    "plain-text alternative with duplicate Content-Type",
    "Content-Type: text/html\n",
  ],
])("preserves the %s byte for byte", async (_description, extraHeader) => {
  const body = "Plain MIME body wins.\nKeep  two spaces.\n";
  const text = await pageContent(`multipart/alternative; boundary="parts"
${extraHeader}
--parts
Content-Type: text/plain; charset=UTF-8

${body}
--parts
Content-Type: text/html; charset=UTF-8

${headings}
--parts--
`);
  expect(text).toBe(body);
});

it("preserves heading case in an HTML-only message with an attachment", async () => {
  const text = await pageContent(`multipart/mixed; boundary="parts"

--parts
Content-Type: text/html; charset=UTF-8

${headings}
--parts
Content-Type: application/octet-stream
Content-Disposition: attachment; filename="receipt.txt"

Receipt
--parts--
`);
  expect(text).toBe("Your iPhone order\n\n\nRun npm ci");
});

it("preserves the plain-text message body", async () => {
  const body = "Your iPhone order\nRun npm ci\n";
  expect(await pageContent(`text/plain; charset=UTF-8\n\n${body}`)).toBe(body);
});
