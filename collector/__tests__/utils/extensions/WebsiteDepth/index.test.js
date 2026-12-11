/* eslint-env jest, node */
process.env.STORAGE_DIR = "test-storage"; // needed for tests to run

// Puppeteer is stubbed so the crawl can be driven by an in-memory site map -
// no browser and no network access are required.
jest.mock("../../../../utils/puppeteer/PuppeteerWebBaseLoader", () => ({
  PuppeteerWebBaseLoader: jest.fn(),
}));

// Documents are written via the real files module in production; stub the
// writer and point the documents folder at a temp dir so tests leave no
// stray files in the repo.
jest.mock("../../../../utils/files", () => {
  const actual = jest.requireActual("../../../../utils/files");
  return {
    ...actual,
    writeToServerDocuments: jest.fn(),
    documentsFolder: require("path").join(
      require("os").tmpdir(),
      "anythingllm-website-depth-tests"
    ),
  };
});

// Treat .pdf links as files, everything else as web pages
jest.mock("../../../../processLink/helpers", () => ({
  ...jest.requireActual("../../../../processLink/helpers"),
  determineContentType: jest.fn(async (url) => ({
    processVia: url.endsWith(".pdf") ? "file" : "web",
  })),
  processAsFile: jest.fn(async () => ({
    success: true,
    content: "pdf content",
  })),
}));

const fs = require("fs");
const os = require("os");
const path = require("path");
const {
  PuppeteerWebBaseLoader,
} = require("../../../../utils/puppeteer/PuppeteerWebBaseLoader");
const { writeToServerDocuments } = require("../../../../utils/files");
const { processAsFile } = require("../../../../processLink/helpers");
const websiteScraper = require("../../../../utils/extensions/WebsiteDepth");
const { extractLinks } = websiteScraper;

/**
 * Points the stubbed Puppeteer loader at an in-memory site.
 * Values are the page's HTML (served for both link discovery and scraping);
 * an Error value makes every load of that URL fail. Loading a URL that is
 * not in the map throws, so an out-of-scope fetch fails loudly. `redirects`
 * maps a requested URL to the URL the browser lands on, which serves the
 * landed page's HTML and is what the stubbed page's url() reports.
 */
function mockSite(pages, redirects = {}) {
  PuppeteerWebBaseLoader.mockImplementation((url, options) => ({
    load: async () => {
      const landedUrl = redirects[url] ?? url;
      if (!(landedUrl in pages)) throw new Error(`unexpected fetch: ${url}`);
      if (pages[landedUrl] instanceof Error) throw pages[landedUrl];
      if (!options?.evaluate) return [{ pageContent: pages[landedUrl] }];
      const page = {
        url: () => landedUrl,
        evaluate: async () => pages[landedUrl],
      };
      return [{ pageContent: await options.evaluate(page, {}) }];
    },
  }));
}

const storedUrls = (scraped) =>
  scraped.map((d) => d.chunkSource.replace("link://", ""));

const fetchedUrls = () => PuppeteerWebBaseLoader.mock.calls.map((c) => c[0]);

afterEach(() => {
  jest.clearAllMocks();
});

afterAll(() => {
  fs.rmSync(path.join(os.tmpdir(), "anythingllm-website-depth-tests"), {
    recursive: true,
    force: true,
  });
});

describe("WebsiteDepth extractLinks scope", () => {
  it("stays on the start URL's origin", () => {
    const html =
      '<a href="https://example.com.evil.net/steal">x</a><a href="/ok">y</a>';
    expect(extractLinks(html, new URL("https://example.com"))).toEqual([
      "https://example.com/ok",
    ]);
  });

  it("does not follow a host whose port merely extends the start port", () => {
    const html =
      '<a href="http://127.0.0.1:50011/steal">x</a><a href="/ok">y</a>';
    expect(extractLinks(html, new URL("http://127.0.0.1:5001"))).toEqual([
      "http://127.0.0.1:5001/ok",
    ]);
  });

  it("keeps sibling directories that share the scope's name out", () => {
    const html =
      '<a href="/docs/guide">in</a><a href="/docs-private/secret">out</a>' +
      '<a href="/docs2">out</a><a href="/other/thing">out</a>';
    expect(
      extractLinks(html, new URL("https://example.com/docs/page"))
    ).toEqual(["https://example.com/docs/guide"]);
  });

  it("does not cross from https to http on the same host", () => {
    const html =
      '<a href="http://example.com/docs/x">x</a><a href="/docs/ok">y</a>';
    expect(
      extractLinks(html, new URL("https://example.com/docs/page"))
    ).toEqual(["https://example.com/docs/ok"]);
  });

  it("keeps the scope directory itself", () => {
    const html = '<a href="/docs">up</a>';
    expect(
      extractLinks(html, new URL("https://example.com/docs/page"))
    ).toEqual(["https://example.com/docs"]);
  });

  it("treats a bare origin as the whole site", () => {
    const html = '<a href="/a">a</a><a href="/b/c">b</a>';
    expect(extractLinks(html, new URL("https://example.com"))).toEqual([
      "https://example.com/a",
      "https://example.com/b/c",
    ]);
  });

  it("treats a double-slash start URL as the whole site", () => {
    const html = '<a href="/a">a</a><a href="/b/c">b</a>';
    expect(extractLinks(html, new URL("https://example.com//"))).toEqual([
      "https://example.com/a",
      "https://example.com/b/c",
    ]);
  });

  it("keeps dot-segment traversal out after URL normalization", () => {
    // WHATWG URL resolves ../ and %2e%2e/ before the pathname is compared,
    // so an encoded traversal cannot smuggle a path past the scope check.
    const html =
      '<a href="../secret">out</a><a href="/docs/%2e%2e/secret">out</a>' +
      '<a href="sub/../guide">in</a>';
    expect(
      extractLinks(html, new URL("https://example.com/docs/page"))
    ).toEqual(["https://example.com/docs/guide"]);
  });

  it("keeps protocol-relative links to another host out", () => {
    const html =
      '<a href="//example.com.evil.net/steal">out</a>' +
      '<a href="//example.com/docs/ok">in</a>';
    expect(
      extractLinks(html, new URL("https://example.com/docs/page"))
    ).toEqual(["https://example.com/docs/ok"]);
  });

  it("normalizes host and scheme casing before comparing", () => {
    const html = '<a href="HTTPS://EXAMPLE.COM/docs/Upper">in</a>';
    expect(
      extractLinks(html, new URL("https://example.com/docs/page"))
    ).toEqual(["https://example.com/docs/Upper"]);
  });

  it("keeps query strings but drops fragments on in-scope links", () => {
    const html =
      '<a href="/docs/guide?page=2#install">in</a>' +
      '<a href="/docs/guide?page=2#usage">in</a>';
    expect(
      extractLinks(html, new URL("https://example.com/docs/page"))
    ).toEqual(["https://example.com/docs/guide?page=2"]);
  });
});

describe("WebsiteDepth extractLinks robustness", () => {
  const base = new URL("https://example.com/docs/page");

  it("skips mailto:, javascript: and tel: links", () => {
    const html =
      '<a href="mailto:a@b.com">m</a><a href="javascript:void(0)">j</a>' +
      '<a href="tel:+15555551234">t</a><a href="/docs/ok">in</a>';
    expect(extractLinks(html, base)).toEqual(["https://example.com/docs/ok"]);
  });

  it("does not let one malformed href abort the page's remaining links", () => {
    // href="http://" throws in new URL(); the rest of the page's links
    // must still be extracted rather than the whole page yielding nothing.
    const html =
      '<a href="/docs/before">in</a><a href="http://">broken</a>' +
      '<a href="/docs/after">in</a>';
    expect(extractLinks(html, base)).toEqual([
      "https://example.com/docs/before",
      "https://example.com/docs/after",
    ]);
  });

  it("skips anchors without an href and dedupes repeated links", () => {
    const html =
      '<a name="top">no href</a><a href="/docs/guide">a</a>' +
      '<a href="/docs/guide">a again</a>';
    expect(extractLinks(html, base)).toEqual([
      "https://example.com/docs/guide",
    ]);
  });

  it("skips empty hrefs rather than re-adding the page itself", () => {
    const html = '<a href="">self</a><a href="/docs/ok">in</a>';
    expect(extractLinks(html, base)).toEqual(["https://example.com/docs/ok"]);
  });

  it("returns no links for a page without anchors", () => {
    expect(extractLinks("<p>plain text, no links</p>", base)).toEqual([]);
  });
});

describe("WebsiteDepth websiteScraper", () => {
  it("crawls, scrapes and stores every in-scope page", async () => {
    mockSite({
      "https://example.com/docs/page":
        '<a href="/docs/guide">g</a><a href="/docs/api">a</a>',
      "https://example.com/docs/guide": "guide content",
      "https://example.com/docs/api": "api content",
    });

    const scraped = await websiteScraper("https://example.com/docs/page");

    expect(scraped.map((d) => d.chunkSource)).toEqual([
      "link://https://example.com/docs/page",
      "link://https://example.com/docs/guide",
      "link://https://example.com/docs/api",
    ]);
    expect(writeToServerDocuments).toHaveBeenCalledTimes(3);
    for (const doc of scraped) {
      expect(doc.url).toMatch(/^file:\/\/.+\.html$/);
      expect(doc.pageContent.length).toBeGreaterThan(0);
      expect(doc.token_count_estimate).toBeGreaterThan(0);
    }
  });

  it("never fetches a link that escapes the crawl scope", async () => {
    mockSite({
      "https://example.com/docs/page":
        '<a href="/docs/guide">in</a><a href="/docs-private/secret">out</a>' +
        '<a href="https://example.com.evil.net/steal">out</a>' +
        '<a href="../admin">out</a>',
      "https://example.com/docs/guide": "guide content",
    });

    await websiteScraper("https://example.com/docs/page");

    const fetched = fetchedUrls();
    expect(fetched).not.toContain("https://example.com/docs-private/secret");
    expect(fetched).not.toContain("https://example.com.evil.net/steal");
    expect(fetched).not.toContain("https://example.com/admin");
  });

  it("respects the depth limit", async () => {
    mockSite({
      "https://example.com/docs/page": '<a href="/docs/child">c</a>',
      "https://example.com/docs/child": '<a href="/docs/grandchild">g</a>',
      "https://example.com/docs/grandchild": "grandchild content",
    });

    const scraped = await websiteScraper("https://example.com/docs/page", 1);

    // At depth 1 only the start page is mined for links, so the grandchild
    // is never discovered or fetched.
    expect(scraped.map((d) => d.chunkSource)).toEqual([
      "link://https://example.com/docs/page",
      "link://https://example.com/docs/child",
    ]);
    expect(fetchedUrls()).not.toContain("https://example.com/docs/grandchild");
  });

  it("follows links found on child pages at depth 2", async () => {
    mockSite({
      "https://example.com/docs/page": '<a href="/docs/child">c</a>',
      "https://example.com/docs/child": '<a href="/docs/grandchild">g</a>',
      "https://example.com/docs/grandchild": "grandchild content",
    });

    const scraped = await websiteScraper("https://example.com/docs/page", 2);

    expect(scraped.map((d) => d.chunkSource)).toContain(
      "link://https://example.com/docs/grandchild"
    );
  });

  it("resolves child-page relative links while keeping the start page's scope", async () => {
    mockSite({
      "https://example.com/docs/index.html":
        '<a href="guide/intro.html">Guide</a>',
      "https://example.com/docs/guide/intro.html":
        '<a href="install.html">Install</a><a href="../api/index.html">API</a>',
      "https://example.com/docs/guide/install.html": "install content",
      "https://example.com/docs/api/index.html": "api content",
    });

    const scraped = await websiteScraper(
      "https://example.com/docs/index.html",
      2
    );

    expect(scraped.map((d) => d.chunkSource)).toEqual([
      "link://https://example.com/docs/index.html",
      "link://https://example.com/docs/guide/intro.html",
      "link://https://example.com/docs/guide/install.html",
      "link://https://example.com/docs/api/index.html",
    ]);
  });

  it("stops discovering once maxLinks is reached", async () => {
    mockSite({
      "https://example.com/docs/page":
        '<a href="/docs/a">a</a><a href="/docs/b">b</a>' +
        '<a href="/docs/c">c</a><a href="/docs/d">d</a>',
      "https://example.com/docs/a": "a content",
      "https://example.com/docs/b": "b content",
      "https://example.com/docs/c": "c content",
      "https://example.com/docs/d": "d content",
    });

    const scraped = await websiteScraper("https://example.com/docs/page", 1, 3);

    // The start URL counts toward the cap, leaving room for two links.
    expect(scraped).toHaveLength(3);
  });

  it("does not spend maxLinks on #fragment links to pages already found", async () => {
    mockSite({
      "https://example.com/docs/page":
        '<a href="#install">i</a><a href="#usage">u</a>' +
        '<a href="/docs/api">a</a><a href="/docs/api#auth">a</a>',
      "https://example.com/docs/api": "api content",
    });

    const scraped = await websiteScraper("https://example.com/docs/page", 1, 3);

    // The in-page anchors are the start page itself, so the cap of 3 still
    // has room for /docs/api, and each page is loaded and stored only once.
    expect(scraped.map((d) => d.chunkSource)).toEqual([
      "link://https://example.com/docs/page",
      "link://https://example.com/docs/api",
    ]);
    expect(fetchedUrls().filter((url) => url.includes("#"))).toEqual([]);
    expect(writeToServerDocuments).toHaveBeenCalledTimes(2);
  });

  it("scrapes the start page once when the start URL has a #fragment", async () => {
    mockSite({
      "https://example.com/docs/page":
        '<a href="#install">i</a><a href="/docs/api">a</a>',
      "https://example.com/docs/api": "api content",
    });

    const scraped = await websiteScraper(
      "https://example.com/docs/page#intro",
      1,
      3
    );

    expect(scraped.map((d) => d.chunkSource)).toEqual([
      "link://https://example.com/docs/page",
      "link://https://example.com/docs/api",
    ]);
  });

  it("skips a page that fails to load without aborting the crawl", async () => {
    mockSite({
      "https://example.com/docs/page":
        '<a href="/docs/broken">b</a><a href="/docs/ok">o</a>',
      "https://example.com/docs/broken": new Error("net::ERR_FAILED"),
      "https://example.com/docs/ok": "ok content",
    });

    const scraped = await websiteScraper("https://example.com/docs/page");

    expect(scraped.map((d) => d.chunkSource)).toEqual([
      "link://https://example.com/docs/page",
      "link://https://example.com/docs/ok",
    ]);
  });

  it("stores pages whose path cannot be percent-decoded", async () => {
    mockSite({
      "https://example.com/docs/page":
        '<a href="/docs/50%-off">d</a><a href="/docs/caf%E9">c</a>',
      "https://example.com/docs/50%-off": "deal content",
      "https://example.com/docs/caf%E9": "menu content",
    });

    const scraped = await websiteScraper("https://example.com/docs/page");

    expect(scraped.map((d) => d.chunkSource)).toEqual([
      "link://https://example.com/docs/page",
      "link://https://example.com/docs/50%-off",
      "link://https://example.com/docs/caf%E9",
    ]);
    expect(writeToServerDocuments).toHaveBeenCalledTimes(3);
  });

  it("skips pages whose scraped content is empty", async () => {
    mockSite({
      "https://example.com/docs/page": '<a href="/docs/empty">e</a>',
      "https://example.com/docs/empty": "",
    });

    const scraped = await websiteScraper("https://example.com/docs/page");

    expect(scraped.map((d) => d.chunkSource)).toEqual([
      "link://https://example.com/docs/page",
    ]);
    expect(writeToServerDocuments).toHaveBeenCalledTimes(1);
  });

  it("writes pages that differ only by query string or non-Latin path to separate files with distinct titles", async () => {
    mockSite({
      "https://example.com/docs/page":
        '<a href="/docs/item?id=1">1</a><a href="/docs/item?id=2">2</a>' +
        '<a href="/docs/%E5%8C%97%E4%BA%AC">b</a><a href="/docs/%E4%B8%8A%E6%B5%B7">s</a>',
      "https://example.com/docs/item?id=1": "item one",
      "https://example.com/docs/item?id=2": "item two",
      "https://example.com/docs/%E5%8C%97%E4%BA%AC": "beijing",
      "https://example.com/docs/%E4%B8%8A%E6%B5%B7": "shanghai",
    });

    const scraped = await websiteScraper("https://example.com/docs/page");

    expect(scraped).toHaveLength(5);
    const filenames = writeToServerDocuments.mock.calls.map(
      ([args]) => args.filename
    );
    expect(new Set(filenames).size).toBe(5);
    expect(scraped.map((doc) => doc.title).sort()).toEqual([
      "example.com_docs_item?id=1.html",
      "example.com_docs_item?id=2.html",
      "example.com_docs_page.html",
      "example.com_docs_上海.html",
      "example.com_docs_北京.html",
    ]);
  });

  it("parses file links with the file converters instead of the browser", async () => {
    mockSite({
      "https://example.com/docs/page": '<a href="/docs/manual.pdf">pdf</a>',
    });

    const scraped = await websiteScraper("https://example.com/docs/page");

    expect(processAsFile).toHaveBeenCalledWith(
      expect.objectContaining({ uri: "https://example.com/docs/manual.pdf" })
    );
    expect(fetchedUrls()).not.toContain("https://example.com/docs/manual.pdf");
    expect(scraped.map((d) => d.chunkSource)).toEqual([
      "link://https://example.com/docs/page",
      "link://https://example.com/docs/manual.pdf",
    ]);
    expect(scraped[1].pageContent).toBe("pdf content");
  });

  it("resolves links against the URL a start page redirects to", async () => {
    // Static hosts redirect a directory without its trailing slash.
    mockSite(
      {
        "https://example.com/docs/":
          '<a href="install.html">i</a><a href="guide/intro.html">g</a>',
        "https://example.com/docs/install.html": "install content",
        "https://example.com/docs/guide/intro.html": "intro content",
      },
      { "https://example.com/docs": "https://example.com/docs/" }
    );

    const scraped = await websiteScraper("https://example.com/docs");

    expect(storedUrls(scraped)).toEqual([
      "https://example.com/docs/",
      "https://example.com/docs/install.html",
      "https://example.com/docs/guide/intro.html",
    ]);
  });

  it("crawls the origin the start page redirects to", async () => {
    mockSite(
      {
        "https://www.example.com/docs/page":
          '<a href="/docs/guide">g</a><a href="api">a</a>' +
          '<a href="http://example.com/docs/old">old origin</a>',
        "https://www.example.com/docs/guide": "guide content",
        "https://www.example.com/docs/api": "api content",
      },
      { "http://example.com/docs/page": "https://www.example.com/docs/page" }
    );

    const scraped = await websiteScraper("http://example.com/docs/page");

    expect(storedUrls(scraped)).toEqual([
      "https://www.example.com/docs/page",
      "https://www.example.com/docs/guide",
      "https://www.example.com/docs/api",
    ]);
  });

  it("keeps the typed folder as the scope when the redirect stays inside it", async () => {
    mockSite(
      {
        "https://www.example.com/docs/page":
          '<a href="/docs/guide">in</a><a href="/blog/post">out</a>',
        "https://www.example.com/docs/guide": "guide content",
      },
      { "https://example.com/docs/page": "https://www.example.com/docs/page" }
    );

    await websiteScraper("https://example.com/docs/page");

    expect(fetchedUrls()).not.toContain("https://www.example.com/blog/post");
  });

  it("follows the start page to a new folder when it moved", async () => {
    mockSite(
      {
        "https://example.com/v2/docs/page":
          '<a href="guide">g</a><a href="/v1/docs/guide">old</a>',
        "https://example.com/v2/docs/guide": "guide content",
      },
      { "https://example.com/v1/docs/page": "https://example.com/v2/docs/page" }
    );

    const scraped = await websiteScraper("https://example.com/v1/docs/page");

    expect(storedUrls(scraped)).toEqual([
      "https://example.com/v2/docs/page",
      "https://example.com/v2/docs/guide",
    ]);
  });

  it("does not spend maxLinks on links back to a redirected start page", async () => {
    mockSite(
      {
        "https://example.com/docs/":
          '<a href="#overview">o</a><a href="/docs/">home</a>' +
          '<a href="install.html">i</a>',
        "https://example.com/docs/install.html": "install content",
      },
      { "https://example.com/docs": "https://example.com/docs/" }
    );

    const scraped = await websiteScraper("https://example.com/docs", 1, 2);

    expect(storedUrls(scraped)).toEqual([
      "https://example.com/docs/",
      "https://example.com/docs/install.html",
    ]);
  });

  it("stores a page once when a link redirects to a page already stored", async () => {
    mockSite(
      {
        "https://example.com/docs/":
          '<a href="/docs">home</a><a href="install.html">i</a>',
        "https://example.com/docs/install.html": "install content",
      },
      { "https://example.com/docs": "https://example.com/docs/" }
    );

    const scraped = await websiteScraper("https://example.com/docs/");

    expect(storedUrls(scraped)).toEqual([
      "https://example.com/docs/",
      "https://example.com/docs/install.html",
    ]);
    expect(writeToServerDocuments).toHaveBeenCalledTimes(2);
  });

  it("resolves a redirected child page's links and lists it once", async () => {
    mockSite(
      {
        "https://example.com/docs/page":
          '<a href="/docs/guide">g</a><a href="/docs/guide/">g</a>',
        "https://example.com/docs/guide/": '<a href="intro.html">i</a>',
        "https://example.com/docs/guide/intro.html": "intro content",
      },
      { "https://example.com/docs/guide": "https://example.com/docs/guide/" }
    );

    const scraped = await websiteScraper("https://example.com/docs/page", 2);

    expect(storedUrls(scraped)).toEqual([
      "https://example.com/docs/page",
      "https://example.com/docs/guide/",
      "https://example.com/docs/guide/intro.html",
    ]);
  });

  it("does not crawl another site a child page redirects to", async () => {
    mockSite(
      {
        "https://example.com/docs/page": '<a href="/docs/out">o</a>',
        "https://other.net/landing": '<a href="/secret">s</a>',
      },
      { "https://example.com/docs/out": "https://other.net/landing" }
    );

    await websiteScraper("https://example.com/docs/page", 2);

    expect(fetchedUrls()).not.toContain("https://other.net/secret");
  });

  it("survives a start page that cannot be loaded at all", async () => {
    mockSite({
      "https://example.com/docs/page": new Error("net::ERR_CONNECTION_REFUSED"),
    });

    await expect(
      websiteScraper("https://example.com/docs/page")
    ).resolves.toEqual([]);
  });
});
