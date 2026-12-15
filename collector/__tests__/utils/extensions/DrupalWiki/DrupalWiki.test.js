/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");

const STORAGE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "drupalwiki-test-"));
process.env.STORAGE_DIR = STORAGE_DIR;

const {
  DrupalWiki,
} = require("../../../../utils/extensions/DrupalWiki/DrupalWiki");

describe("DrupalWiki", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(() => {
    fs.rmSync(STORAGE_DIR, { recursive: true, force: true });
  });

  test("keeps the case of page headings", async () => {
    const loader = new DrupalWiki({
      baseUrl: "https://wiki.example.com",
      accessToken: "token",
    });
    jest.spyOn(loader, "_doFetch").mockResolvedValue({
      id: 42,
      title: "Build runbook",
      lastModified: "2026-01-01T00:00:00Z",
      type: "page",
      body: "<h1>Run npm ci</h1><p>Install first.</p><h2>Check dist/index.js</h2><p>Then build.</p>",
    });

    const page = await loader.loadPage(42);

    expect(page.processedBody).toBe(
      "Run npm ci\n\nInstall first.\n\nCheck dist/index.js\n\nThen build."
    );
  });
});
