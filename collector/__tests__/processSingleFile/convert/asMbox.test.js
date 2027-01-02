/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");

jest.mock("../../../utils/tokenizer", () => ({ tokenizeString: () => 1 }));

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "asMbox-"));
process.env.STORAGE_DIR = dir;
const asMbox = require("../../../processSingleFile/convert/asMbox");
const { createdDate } = require("../../../utils/files");

const archive = `From first@example.com Sat Jan  2 00:00:00 2021
From: first@example.com
Subject: First
Date: Sat, 02 Jan 2021 10:30:00 +0530

First message.
From second@example.com Sun Jun  4 00:00:00 2023
From: second@example.com
Subject: Second
Date: Sun, 04 Jun 2023 08:15:00 -0400

Second message.
From third@example.com Mon Jan  1 00:00:00 2024
From: third@example.com
Subject: Undated

Undated message.
From fourth@example.com Mon Jan  1 00:00:00 2024
From: fourth@example.com
Subject: Invalid date
Date: not-a-date

Invalid date message.
`;

afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

test.each([true, false])(
  "preserves message dates with parseOnly=%s",
  async (parseOnly) => {
    const fullFilePath = path.join(dir, "mail.mbox");
    fs.writeFileSync(fullFilePath, archive);
    const fallback = createdDate(fullFilePath);
    const { success, documents } = await asMbox({
      fullFilePath,
      filename: "mail.mbox",
      options: { parseOnly, absolutePath: true },
    });

    expect(success).toBe(true);
    expect(documents.map((doc) => doc.published)).toEqual([
      "2021-01-02T05:00:00.000Z",
      "2023-06-04T12:15:00.000Z",
      fallback,
      fallback,
    ]);
    for (const doc of documents) {
      expect(doc.isDirectUpload).toBe(parseOnly);
      const saved = JSON.parse(
        fs.readFileSync(
          path.join(dir, parseOnly ? "" : "documents", doc.location)
        )
      );
      expect(saved.published).toBe(doc.published);
    }
  }
);
