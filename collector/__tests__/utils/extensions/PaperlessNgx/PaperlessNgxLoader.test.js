/* eslint-env jest, node */
const PaperlessNgxLoader = require("../../../../utils/extensions/PaperlessNgx/PaperlessNgxLoader");

function htmlResponse(body) {
  return {
    ok: true,
    status: 200,
    headers: new Headers({ "content-type": "text/html; charset=utf-8" }),
    text: async () => body,
  };
}

describe("PaperlessNgxLoader.downloadDocumentContent", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test("keeps the case of headings in HTML documents", async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValue(
        htmlResponse(
          "<h1>Run npm ci</h1><h2>Check dist/index.js</h2><h6>Notes</h6><p>Body text</p>"
        )
      );
    const loader = new PaperlessNgxLoader({
      baseUrl: "https://paperless.example.com",
      apiToken: "token",
    });

    const text = await loader.downloadDocumentContent(1);

    expect(text).toContain("Run npm ci");
    expect(text).toContain("Check dist/index.js");
    expect(text).toContain("Notes");
    expect(text).not.toContain("RUN NPM CI");
    expect(text).not.toContain("CHECK DIST/INDEX.JS");
    expect(text).toContain("Body text");
  });
});
