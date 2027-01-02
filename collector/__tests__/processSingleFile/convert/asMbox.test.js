/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");

jest.mock("../../../utils/files", () => ({
  createdDate: jest.fn(() => "ARCHIVE_CREATED_DATE"),
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(({ data, options }) =>
    options?.parseOnly
      ? data
      : { ...data, location: "custom-documents/doc.json" }
  ),
}));
jest.mock("../../../utils/tokenizer", () => ({
  tokenizeString: jest.fn(() => 10),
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
beforeEach(() => jest.clearAllMocks());

const SAMPLE_MBOX = [
  "From a@example.com Sat Jan 02 10:30:00 2021",
  "From: Alice <a@example.com>",
  "Subject: Positive Offset",
  "Date: Sat, 02 Jan 2021 10:30:00 +0530",
  "",
  "First message body.",
  "",
  "From b@example.com Sun Jun 04 08:15:00 2023",
  "From: Bob <b@example.com>",
  "Subject: Negative Offset",
  "Date: Sun, 04 Jun 2023 08:15:00 -0400 (EDT)",
  "",
  "Second message body.",
  "",
  "From c@example.com Mon Jul 05 00:00:00 2024",
  "From: Carol <c@example.com>",
  "Subject: No Date Header",
  "",
  "Third message body without Date.",
  "",
  "From d@example.com Tue Aug 06 12:00:00 2024",
  "From: Dave <d@example.com>",
  "Subject: GMT Date",
  "Date: Tue, 06 Aug 2024 12:00:00 GMT",
  "",
  "Fourth message body with GMT.",
  "",
].join("\n");

describe("asMbox published date handling", () => {
  test.each([false, true])(
    "preserves per-message Date header with timezone offset and falls back to archive date (parseOnly=%s)",
    async (parseOnly) => {
      const fullFilePath = path.join(dir, `sample-${parseOnly}.mbox`);
      fs.writeFileSync(fullFilePath, SAMPLE_MBOX, "utf8");

      const result = await asMbox({
        fullFilePath,
        filename: "sample.mbox",
        options: { parseOnly, absolutePath: true },
      });

      expect(result.success).toBe(true);
      expect(result.documents).toHaveLength(4);
      expect(result.documents[0].published).toBe("2021-01-02T10:30:00+05:30");
      expect(result.documents[1].published).toBe("2023-06-04T08:15:00-04:00");
      expect(result.documents[2].published).toBe("ARCHIVE_CREATED_DATE");
      expect(result.documents[3].published).toBe("2024-08-06T12:00:00.000Z");
    }
  );
});
