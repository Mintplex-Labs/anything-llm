/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");

process.env.STORAGE_DIR = path.join(
  os.tmpdir(),
  "anythingllm-drupalwiki-tests"
);

const {
  DrupalWiki,
} = require("../../../../utils/extensions/DrupalWiki/DrupalWiki");

describe("DrupalWiki page body conversion", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(() => {
    fs.rmSync(process.env.STORAGE_DIR, { recursive: true, force: true });
  });

  test("keeps table header and heading case as written on the page", async () => {
    const pageBody = `
      <h2>Measurement Units</h2>
      <table>
        <thead><tr><th>Power (mW)</th><th>Model Code</th></tr></thead>
        <tbody><tr><td>12</td><td>ABCdef</td></tr></tbody>
      </table>`;
    jest.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        id: 42,
        title: "Measurement Units",
        type: "PAGE",
        lastModified: "2027-01-01T00:00:00Z",
        body: pageBody,
      }),
    });

    const wiki = new DrupalWiki({
      baseUrl: "https://wiki.example.test",
      accessToken: "test-token",
    });
    const page = await wiki.loadPage(42);

    expect(page.processedBody).toContain("Measurement Units");
    expect(page.processedBody).toContain("Power (mW)");
    expect(page.processedBody).toContain("Model Code");
    expect(page.processedBody).toContain("12");
    expect(page.processedBody).toContain("ABCdef");
    expect(page.processedBody).not.toContain("MEASUREMENT UNITS");
    expect(page.processedBody).not.toContain("POWER (MW)");
    expect(page.processedBody).not.toContain("MODEL CODE");
  });
});
