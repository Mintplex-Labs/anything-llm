/* eslint-env jest, node */
const fs = require("node:fs");
const { Readable } = require("node:stream");

jest.mock("../../../utils/files", () => ({
  createdDate: jest.fn(() => "2026-12-20"),
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(({ data }) => data),
}));
jest.mock("../../../utils/tokenizer", () => ({
  tokenizeString: jest.fn(() => 2),
}));

const { trashFile, writeToServerDocuments } = require("../../../utils/files");
const asMbox = require("../../../processSingleFile/convert/asMbox");

const file = { fullFilePath: "archive.mbox", filename: "archive.mbox" };

function message(subject, body = "") {
  return [
    "From sender@example.com Sun Dec 20 00:00:00 2026",
    "From: sender@example.com",
    "To: receiver@example.com",
    "Date: Sun, 20 Dec 2026 00:00:00 +0000",
    "Content-Type: text/plain; charset=UTF-8",
    `Subject: ${subject}`,
    "",
    body,
    "",
  ].join("\n");
}

function streamMbox(...messages) {
  jest
    .spyOn(fs, "createReadStream")
    .mockImplementation(() => Readable.from([messages.join("\n")]));
}

afterEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

test("fails when the archive has messages but no readable text", async () => {
  streamMbox(message("No body"), message("Whitespace", "  "));
  await expect(asMbox(file)).resolves.toEqual({
    success: false,
    reason: "No messages with readable text found in archive.mbox.",
    documents: [],
  });
  expect(writeToServerDocuments).not.toHaveBeenCalled();
  expect(trashFile).toHaveBeenCalledTimes(1);
  expect(trashFile).toHaveBeenCalledWith(file.fullFilePath);
});

test("does not remove a caller-owned file with no readable text", async () => {
  streamMbox(message("No body"));
  const result = await asMbox({ ...file, options: { absolutePath: true } });
  expect(result.success).toBe(false);
  expect(result.documents).toEqual([]);
  expect(trashFile).not.toHaveBeenCalled();
});

test("still converts the readable messages in a mixed archive", async () => {
  streamMbox(message("No body"), message("Quarterly report", "Revenue: 120."));
  const result = await asMbox(file);
  expect(result.success).toBe(true);
  expect(result.documents).toHaveLength(1);
  expect(result.documents[0]).toMatchObject({
    title: "Quarterly report.mbox",
    pageContent: expect.stringContaining("Revenue: 120."),
  });
  expect(writeToServerDocuments).toHaveBeenCalledTimes(1);
});
