/* eslint-env jest */
const fs = require("fs");
const os = require("os");
const path = require("path");

const HOUR_MS = 60 * 60 * 1000;

let mockResolveConcluded;
let mockDirectUploadsPath;
let mockParsedFiles;

jest.mock("../../jobs/helpers", () => ({
  log: jest.fn(),
  conclude: jest.fn(() => mockResolveConcluded()),
}));
jest.mock("../../jobs/helpers/referenced-storage-files.js", () => ({
  scanById: jest.fn(async function* () {
    for (const file of mockParsedFiles) yield file;
  }),
}));
jest.mock("../../utils/prisma", () => ({
  workspace_parsed_files: {},
}));
jest.mock("../../utils/files", () => ({
  get directUploadsPath() {
    return mockDirectUploadsPath;
  },
}));

async function runJob() {
  jest.resetModules();
  const concluded = new Promise((resolve) => (mockResolveConcluded = resolve));
  require("../../jobs/cleanup-orphan-documents");
  await concluded;
}

function createUpload(name, ageMs = 0) {
  const filePath = path.join(mockDirectUploadsPath, name);
  fs.writeFileSync(filePath, JSON.stringify({ pageContent: "test" }));
  if (ageMs > 0) {
    const mtime = new Date(Date.now() - ageMs);
    fs.utimesSync(filePath, mtime, mtime);
  }
  return filePath;
}

beforeEach(() => {
  mockDirectUploadsPath = fs.mkdtempSync(
    path.join(os.tmpdir(), "cleanup-orphan-documents-")
  );
  mockParsedFiles = [];
});

afterEach(() => {
  fs.rmSync(mockDirectUploadsPath, { recursive: true, force: true });
});

describe("cleanup-orphan-documents", () => {
  it("keeps a freshly uploaded file that has no parsed-file record yet", async () => {
    const filePath = createUpload("fresh-upload.json");

    await runJob();

    expect(fs.existsSync(filePath)).toBe(true);
  });

  it("deletes orphaned files older than the minimum age", async () => {
    const filePath = createUpload("old-orphan.json", 2 * HOUR_MS);

    await runJob();

    expect(fs.existsSync(filePath)).toBe(false);
  });

  it("keeps old files referenced through metadata.location", async () => {
    const filePath = createUpload("doc.pdf-123.json", 2 * HOUR_MS);
    mockParsedFiles = [
      {
        filename: "doc.pdf-123.json",
        metadata: JSON.stringify({
          location: "direct-uploads/doc.pdf-123.json",
        }),
      },
    ];

    await runJob();

    expect(fs.existsSync(filePath)).toBe(true);
  });

  it("keeps old files referenced by the slugified record filename", async () => {
    const filePath = createUpload("my-file", 2 * HOUR_MS);
    mockParsedFiles = [{ filename: "my file", metadata: "{}" }];

    await runJob();

    expect(fs.existsSync(filePath)).toBe(true);
  });
});
