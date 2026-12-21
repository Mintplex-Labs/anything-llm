/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { validate: isUUID } = require("uuid");

const storage = fs.mkdtempSync(path.join(os.tmpdir(), "linked-files-"));
process.env.NODE_ENV = "test";
process.env.STORAGE_DIR = storage;
const hotdir = path.join(storage, "hotdir");
fs.mkdirSync(hotdir);
require("../../utils/constants").WATCH_DIRECTORY = hotdir;

const converter = require("../../processSingleFile");
const { processSingleFile } = converter;
const parse = jest.spyOn(converter, "processSingleFile");
const { processAsFile } = require("../../processLink/helpers");

beforeAll(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(global, "fetch").mockImplementation(async (url) => {
    const month = new URL(url).searchParams.get("month");
    return new Response(`month,amount\n${month},10\n`, {
      headers: { "Content-Type": "text/csv; charset=utf-8" },
    });
  });
});

afterAll(() => {
  jest.restoreAllMocks();
  fs.rmSync(storage, { recursive: true, force: true });
});

it("isolates concurrent downloads with the same display name", async () => {
  // Hold the first file until the second has been downloaded and converted.
  const resume = Promise.withResolvers();
  parse.mockClear();
  parse.mockImplementationOnce(async (...args) => {
    await resume.promise;
    return processSingleFile(...args);
  });

  const months = ["Jan", "Feb"];
  const pending = months.map((month) =>
    processAsFile({ uri: `https://example.com/report.csv?month=${month}` })
  );
  await Promise.race(pending);
  const remaining = fs.readdirSync(hotdir);
  resume.resolve();
  const results = await Promise.all(pending);

  const [[first], [second]] = parse.mock.calls;
  expect(first).not.toBe(second);
  expect(remaining).toEqual([first]);
  results.forEach(({ documents }, i) => {
    expect(isUUID(path.basename(documents[0].url, ".csv"))).toBe(true);
    expect(documents[0]).toMatchObject({
      title: "example.com-report.csv",
      pageContent: `month,amount\n${months[i]},10\n`,
    });
  });
  expect(fs.readdirSync(hotdir)).toEqual([]);
});

it("keeps the MIME extension and metadata overrides for extensionless URLs", async () => {
  const { documents } = await processAsFile({
    uri: "https://example.com/export?month=Mar",
    metadata: { title: "March report", docAuthor: "Finance" },
  });
  expect(documents[0]).toMatchObject({
    url: expect.stringMatching(/^file:\/\/.*\.csv$/),
    location: expect.stringContaining("example.com-export.csv-"),
    title: "March report",
    docAuthor: "Finance",
    pageContent: "month,amount\nMar,10\n",
  });
});
