/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");

const mockTmpStorage = fs.mkdtempSync(
  path.join(os.tmpdir(), "drupalwiki-test-")
);

jest.mock("../../../../utils/files", () => ({
  sanitizeFileName: (name) => name,
  writeToServerDocuments: jest.fn(),
  documentsFolder: mockTmpStorage,
  normalizePath: (p) => p,
  isWithin: () => true,
}));

jest.mock("../../../../processSingleFile", () => ({
  processSingleFile: jest.fn(),
}));

const { writeToServerDocuments } = require("../../../../utils/files");
const {
  DrupalWiki,
} = require("../../../../utils/extensions/DrupalWiki/DrupalWiki");

describe("DrupalWiki", () => {
  const encryptionWorker = {
    encrypt: (val) => Buffer.from(val).toString("base64"),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    fs.rmSync(mockTmpStorage, { recursive: true, force: true });
  });

  test("includes spaceId in stored document id and filename", async () => {
    const wiki = new DrupalWiki({
      baseUrl: "https://wiki.example.com",
      accessToken: "test-token",
    });

    wiki._doFetch = jest.fn(async (url) => {
      if (url.includes("/api/page?size=100&space=42&page=0")) {
        return { content: [{ id: 101 }], last: true };
      }
      if (url.endsWith("/api/page/101")) {
        return {
          id: 101,
          title: "Architecture Guide",
          lastModified: "2026-12-01T10:00:00Z",
          type: "page",
          body: "<p>System architecture overview.</p>",
        };
      }
      if (url.includes("/api/attachment?pageId=101")) {
        return { content: [] };
      }
      throw new Error(`Unexpected URL: ${url}`);
    });

    const stored = await wiki.loadAndStoreAllPagesForSpace(
      42,
      encryptionWorker
    );

    expect(stored).toBe(1);
    expect(writeToServerDocuments).toHaveBeenCalledTimes(1);

    const [{ data, filename }] = writeToServerDocuments.mock.calls[0];
    expect(data.id).toBe("wiki.example.com.42.101.2026-12-01T10:00:00Z");
    expect(filename).toContain("wiki.example.com.42.101.2026-12-01T10:00:00Z");
    expect(filename).not.toContain("undefined");
  });

  test("loadPage populates spaceId from argument or falls back to API payload", async () => {
    const wiki = new DrupalWiki({
      baseUrl: "https://wiki.example.com",
      accessToken: "test-token",
    });

    wiki._doFetch = jest.fn(async () => ({
      id: 202,
      spaceId: 77,
      title: "Runbook",
      lastModified: "2026-12-02T12:00:00Z",
      type: "page",
      body: "<p>Steps</p>",
    }));

    const withArg = await wiki.loadPage(202, 42);
    expect(withArg.spaceId).toBe(42);

    const fromPayload = await wiki.loadPage(202);
    expect(fromPayload.spaceId).toBe(77);
  });

  test("generates distinct space-scoped document IDs across spaces", async () => {
    const wiki = new DrupalWiki({
      baseUrl: "https://wiki.example.com",
      accessToken: "test-token",
    });

    wiki._doFetch = jest.fn(async (url) => {
      if (url.includes("space=10&page=0") || url.includes("space=20&page=0")) {
        return { content: [{ id: 500 }], last: true };
      }
      if (url.endsWith("/api/page/500")) {
        return {
          id: 500,
          title: "Shared Template",
          lastModified: "2026-12-01T00:00:00Z",
          type: "page",
          body: "<p>Body</p>",
        };
      }
      if (url.includes("/api/attachment?pageId=500")) {
        return { content: [] };
      }
      throw new Error(`Unexpected URL: ${url}`);
    });

    await wiki.loadAndStoreAllPagesForSpace(10, encryptionWorker);
    await wiki.loadAndStoreAllPagesForSpace(20, encryptionWorker);

    expect(writeToServerDocuments).toHaveBeenCalledTimes(2);
    const firstId = writeToServerDocuments.mock.calls[0][0].data.id;
    const secondId = writeToServerDocuments.mock.calls[1][0].data.id;
    expect(firstId).toBe("wiki.example.com.10.500.2026-12-01T00:00:00Z");
    expect(secondId).toBe("wiki.example.com.20.500.2026-12-01T00:00:00Z");
    expect(firstId).not.toBe(secondId);
  });
});
