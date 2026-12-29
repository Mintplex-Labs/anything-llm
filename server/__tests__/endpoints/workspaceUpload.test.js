/* eslint-env jest */
const fs = require("fs");
const os = require("os");
const path = require("path");
const express = require("express");

// Real upload endpoints and folder moves against a throwaway storage folder.
// Only the collector and the database models are mocked.
const ROOT = fs.mkdtempSync(path.join(os.tmpdir(), "workspace-upload-"));
const STORAGE_DIR = path.join(ROOT, "server", "storage");
const DOCUMENTS = path.join(STORAGE_DIR, "documents");
process.env.STORAGE_DIR = STORAGE_DIR;

jest.mock("pkce-challenge", () => ({
  default: async () => ({ code_verifier: "", code_challenge: "" }),
}));
jest.mock("../../models/telemetry", () => ({
  Telemetry: { sendTelemetry: jest.fn().mockResolvedValue() },
}));
jest.mock("../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn().mockResolvedValue() },
}));
jest.mock("../../utils/middleware/validatedRequest", () => ({
  validatedRequest: (_request, _response, next) => next(),
}));
jest.mock("../../utils/middleware/multiUserProtected", () => ({
  ...jest.requireActual("../../utils/middleware/multiUserProtected"),
  flexPermissionValid: () => (_request, _response, next) => next(),
}));

const mockCollector = {
  online: jest.fn().mockResolvedValue(true),
  log: jest.fn(),
  processDocument: jest.fn(),
  processLink: jest.fn(),
};
jest.mock("../../utils/collectorApi", () => ({
  CollectorApi: jest.fn(() => mockCollector),
}));

const { workspaceEndpoints } = require("../../endpoints/workspaces");

/** Writes a processed document the way the collector would. */
function storeDocument(location) {
  const fullPath = path.join(DOCUMENTS, location);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, JSON.stringify({ title: "test" }));
  return { location, name: path.basename(location) };
}

describe("workspace upload endpoints", () => {
  let server;
  let baseUrl;

  beforeAll(async () => {
    fs.mkdirSync(path.join(ROOT, "collector", "hotdir"), { recursive: true });
    const app = express();
    app.use(express.json());
    workspaceEndpoints(app);
    server = await new Promise((resolve) => {
      const s = app.listen(0, () => resolve(s));
    });
    baseUrl = `http://127.0.0.1:${server.address().port}/workspace/test`;
  });

  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(ROOT, { recursive: true, force: true });
  });

  async function upload(fields = {}) {
    const form = new FormData();
    for (const [key, value] of Object.entries(fields)) form.append(key, value);
    form.append("file", new Blob(["hello"]), "report.txt");
    const response = await fetch(`${baseUrl}/upload`, {
      method: "POST",
      body: form,
    });
    return await response.json();
  }

  it("names every document a file produced", async () => {
    mockCollector.processDocument.mockResolvedValueOnce({
      success: true,
      documents: [
        storeDocument("budget.xlsx-1/sheet-Q1.json"),
        storeDocument("budget.xlsx-1/sheet-Q2.json"),
      ],
    });

    expect(await upload()).toEqual({
      success: true,
      error: null,
      docpaths: ["budget.xlsx-1/sheet-Q1.json", "budget.xlsx-1/sheet-Q2.json"],
    });
  });

  it("names the final location of a document uploaded into a folder", async () => {
    mockCollector.processDocument.mockResolvedValueOnce({
      success: true,
      documents: [storeDocument("custom-documents/report.txt-1.json")],
    });

    const { docpaths } = await upload({ folderName: "policies" });
    expect(docpaths).toEqual(["policies/report.txt-1.json"]);
    expect(fs.existsSync(path.join(DOCUMENTS, docpaths[0]))).toBe(true);
  });

  it("names the document scraped from a link", async () => {
    mockCollector.processLink.mockResolvedValueOnce({
      success: true,
      documents: [storeDocument("custom-documents/url-example.com-1.json")],
    });

    const response = await fetch(`${baseUrl}/upload-link`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ link: "https://example.com" }),
    });
    expect(await response.json()).toEqual({
      success: true,
      error: null,
      docpaths: ["custom-documents/url-example.com-1.json"],
    });
  });
});
