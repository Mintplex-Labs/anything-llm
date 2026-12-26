/* eslint-env jest, node */
process.env.STORAGE_DIR = "test-storage"; // needed for tests to run

jest.mock("../../../utils/puppeteer/PuppeteerWebBaseLoader", () => ({
  PuppeteerWebBaseLoader: jest.fn(),
}));
jest.mock("../../../utils/files", () => ({
  ...jest.requireActual("../../../utils/files"),
  writeToServerDocuments: jest.fn(),
}));
jest.mock("../../../processLink/helpers", () => ({
  ...jest.requireActual("../../../processLink/helpers"),
  processAsFile: jest.fn(),
}));
jest.mock("../../../utils/extensions/YoutubeTranscript", () => ({
  loadYouTubeTranscript: jest.fn(),
}));

const {
  PuppeteerWebBaseLoader,
} = require("../../../utils/puppeteer/PuppeteerWebBaseLoader");
const { writeToServerDocuments } = require("../../../utils/files");
const { processAsFile } = require("../../../processLink/helpers");
const {
  loadYouTubeTranscript,
} = require("../../../utils/extensions/YoutubeTranscript");
const { scrapeGenericUrl } = require("../../../processLink/convert/generic");
const {
  htmlToMarkdown,
} = require("../../../processLink/helpers/htmlToMarkdown");

const LINK = "http://127.0.0.1:8080/page";
const PAGE =
  "<html><head><title>T</title></head><body>" +
  '<div id="target"><h1>Hello</h1><p>Some <a href="install.html">link</a></p></div>' +
  "</body></html>";

function mockFetch({ contentType = "text/html", body = PAGE, finalUrl } = {}) {
  return jest.spyOn(global, "fetch").mockImplementation(async (url) => ({
    ok: true,
    status: 200,
    statusText: "OK",
    url: finalUrl ?? url,
    headers: { get: () => contentType },
    body: new Response(body).body,
  }));
}

function mockBrowser({ body = PAGE, finalUrl } = {}) {
  PuppeteerWebBaseLoader.mockImplementation((url, options) => ({
    load: async () => {
      const page = { evaluate: async () => body, url: () => finalUrl ?? url };
      const browser = { close: async () => {} };
      return [{ pageContent: await options.evaluate(page, browser) }];
    },
  }));
}

function mockBrowserFailure() {
  PuppeteerWebBaseLoader.mockImplementation(() => ({
    load: async () => {
      throw new Error("Could not find Chrome");
    },
  }));
}

const GET = expect.objectContaining({ method: "GET" });
const scrape = (captureAs, extra = {}) =>
  scrapeGenericUrl({ link: LINK, captureAs, saveAsDocument: false, ...extra });

beforeEach(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
  PuppeteerWebBaseLoader.mockReset();
  writeToServerDocuments.mockReset();
  processAsFile.mockReset();
  loadYouTubeTranscript.mockReset();
});

describe("getPageContent captureAs", () => {
  describe("via puppeteer", () => {
    beforeEach(mockBrowser);

    it("returns the raw page for html", async () => {
      const fetchMock = mockFetch();
      expect((await scrape("html")).content).toBe(PAGE);
      expect(fetchMock).not.toHaveBeenCalledWith(LINK, GET);
    });

    it("returns markdown for text", async () => {
      mockFetch();
      expect((await scrape("text")).content).toBe(
        await htmlToMarkdown(PAGE, LINK)
      );
    });

    it("defaults to text when captureAs is omitted", async () => {
      mockFetch();
      expect((await scrape(undefined)).content).toBe(
        await htmlToMarkdown(PAGE, LINK)
      );
    });
  });

  describe("via the fetch fallback when puppeteer throws", () => {
    beforeEach(mockBrowserFailure);

    it("returns the raw page for html", async () => {
      const fetchMock = mockFetch();
      expect((await scrape("html")).content).toBe(PAGE);
      expect(fetchMock).toHaveBeenCalledWith(LINK, GET);
    });

    it("returns markdown for text", async () => {
      const fetchMock = mockFetch();
      expect((await scrape("text")).content).toBe(
        await htmlToMarkdown(PAGE, LINK)
      );
      expect(fetchMock).toHaveBeenCalledWith(LINK, GET);
    });

    it("defaults to text when captureAs is omitted", async () => {
      mockFetch();
      expect((await scrape(undefined)).content).toBe(
        await htmlToMarkdown(PAGE, LINK)
      );
    });

    it.each(["HTML", "Html", " html", "", null, "json", 0, true])(
      "returns markdown for the non-html value %p",
      async (captureAs) => {
        mockFetch();
        expect((await scrape(captureAs)).content).toBe(
          await htmlToMarkdown(PAGE, LINK)
        );
      }
    );

    it("forwards only valid custom headers to the fallback fetch", async () => {
      const fetchMock = mockFetch();
      await scrape("html", {
        scraperHeaders: {
          Authorization: " Bearer abc ",
          "X-Empty": "",
          "X-Blank": "   ",
          "X-Number": 42,
          "   ": "whitespace-key",
        },
      });
      const [, init] = fetchMock.mock.calls.find(
        ([url, opts]) => url === LINK && opts?.method === "GET"
      );
      expect(init.headers).toMatchObject({ Authorization: "Bearer abc" });
      expect(init.headers).not.toHaveProperty("X-Empty");
      expect(init.headers).not.toHaveProperty("X-Blank");
      expect(init.headers).not.toHaveProperty("X-Number");
      expect(init.headers).not.toHaveProperty("   ");
      expect(init.headers["User-Agent"]).toMatch(/Mozilla/);
    });

    describe("limits on what the fallback reads", () => {
      const MAX_PAGE_BYTES = 10 * 1024 * 1024;

      // HEAD fails so the link is scraped as a web page whatever the GET returns.
      function mockGet({
        contentType = "text/html",
        contentLength,
        body = PAGE,
      }) {
        const stream =
          body instanceof ReadableStream ? body : new Response(body).body;
        const headers = {
          "content-type": contentType,
          "content-length": contentLength,
        };
        return jest
          .spyOn(global, "fetch")
          .mockImplementation(async (url, init) => {
            if (init?.method === "HEAD") throw new Error("HEAD not allowed");
            return {
              ok: true,
              status: 200,
              url,
              headers: { get: (name) => headers[name.toLowerCase()] ?? null },
              body: stream,
            };
          });
      }

      const FAILED = { success: false, content: null };

      it.each([
        "text/html",
        "text/plain",
        "text/plain; charset=utf-8",
        "TEXT/HTML",
        "text/markdown",
        "text/csv",
        "application/json",
        "application/xml",
        "application/rss+xml",
        "application/xhtml+xml",
        "application/ld+json",
        null,
      ])("reads a %p response", async (contentType) => {
        mockGet({ contentType });
        expect((await scrape("html")).content).toBe(PAGE);
      });

      it.each([
        "image/png",
        "application/pdf",
        "application/zip",
        "application/octet-stream",
        "application/javascript",
        "application/x-javascript",
        "application/ecmascript",
        "text/javascript",
        "text/javascript; charset=utf-8",
        "TEXT/JAVASCRIPT",
        "text/x-javascript",
        "text/ecmascript",
      ])("refuses a %p response", async (contentType) => {
        mockGet({ contentType });
        expect(await scrape("html")).toEqual(FAILED);
      });

      it("still reads text types whose names only start like a script type", async () => {
        mockGet({ contentType: "text/javascript-notes" });
        expect((await scrape("html")).content).toBe(PAGE);
      });

      it("refuses a declared Content-Length over the cap without reading the body", async () => {
        let pulled = false;
        const body = new ReadableStream(
          {
            pull() {
              pulled = true;
            },
          },
          { highWaterMark: 0 }
        );
        mockGet({ contentLength: String(MAX_PAGE_BYTES + 1), body });
        expect(await scrape("html")).toEqual(FAILED);
        expect(pulled).toBe(false);
      });

      it("reads a page of exactly the cap", async () => {
        const body = "a".repeat(MAX_PAGE_BYTES);
        mockGet({ contentType: "text/plain", body });
        expect((await scrape("html")).content).toBe(body);
      });

      it("stops an undeclared body one byte over the cap", async () => {
        mockGet({
          contentType: "text/plain",
          body: "a".repeat(MAX_PAGE_BYTES + 1),
        });
        expect(await scrape("html")).toEqual(FAILED);
      });

      it("stops reading a body that never ends once it passes the cap", async () => {
        const chunk = new Uint8Array(1024 * 1024).fill(97);
        let sent = 0;
        let cancelled = false;
        const body = new ReadableStream({
          pull(controller) {
            sent += chunk.length;
            controller.enqueue(chunk);
          },
          cancel() {
            cancelled = true;
          },
        });
        mockGet({ body });
        expect(await scrape("html")).toEqual(FAILED);
        expect(sent).toBeLessThanOrEqual(MAX_PAGE_BYTES + 2 * chunk.length);
        expect(cancelled).toBe(true);
      });

      it("fails when the body errors partway, as a timeout abort does", async () => {
        const body = new ReadableStream({
          start(controller) {
            controller.enqueue(new TextEncoder().encode("<html>"));
            controller.error(new DOMException("timed out", "TimeoutError"));
          },
        });
        mockGet({ body });
        expect(await scrape("html")).toEqual(FAILED);
      });

      it("gives the GET a deadline", async () => {
        const fetchMock = mockGet({});
        await scrape("html");
        const [, init] = fetchMock.mock.calls.find(
          ([, opts]) => opts?.method === "GET"
        );
        expect(init.signal).toBeInstanceOf(AbortSignal);
        expect(init.signal.aborted).toBe(false);
      });

      it("decodes multi-byte UTF-8 split across chunks", async () => {
        const bytes = new TextEncoder().encode("<p>北京 café</p>");
        const body = new ReadableStream({
          start(controller) {
            controller.enqueue(bytes.slice(0, 5));
            controller.enqueue(bytes.slice(5));
            controller.close();
          },
        });
        mockGet({ body });
        expect((await scrape("html")).content).toBe("<p>北京 café</p>");
      });

      it("decodes the page in the charset its Content-Type declares", async () => {
        // "<p>café</p>" in ISO-8859-1, where é is the single byte 0xE9.
        const body = Buffer.from([
          0x3c, 0x70, 0x3e, 0x63, 0x61, 0x66, 0xe9, 0x3c, 0x2f, 0x70, 0x3e,
        ]);
        mockGet({ contentType: "text/html; charset=ISO-8859-1", body });
        expect((await scrape("html")).content).toBe("<p>café</p>");
      });

      it("accepts a quoted charset", async () => {
        // "<p>中文</p>" in GBK.
        const body = Buffer.from([
          0x3c, 0x70, 0x3e, 0xd6, 0xd0, 0xce, 0xc4, 0x3c, 0x2f, 0x70, 0x3e,
        ]);
        mockGet({ contentType: 'text/html; charset="gbk"', body });
        expect((await scrape("html")).content).toBe("<p>中文</p>");
      });

      it("falls back to UTF-8 for an unknown charset", async () => {
        mockGet({
          contentType: "text/html; charset=not-a-charset",
          body: "<p>北京</p>",
        });
        expect((await scrape("html")).content).toBe("<p>北京</p>");
      });
    });
  });
});

describe("scrapeGenericUrl", () => {
  describe("when no method can fetch the page", () => {
    beforeEach(mockBrowserFailure);

    function mockFetchFailingGet() {
      return jest
        .spyOn(global, "fetch")
        .mockImplementation(async (_url, init) => {
          if (init?.method === "GET") throw new Error("ECONNREFUSED");
          return {
            ok: true,
            status: 200,
            statusText: "OK",
            headers: { get: () => "text/html" },
            text: async () => PAGE,
          };
        });
    }

    it("returns a failed content result when saveAsDocument is false", async () => {
      mockFetchFailingGet();
      expect(await scrape("html")).toEqual({ success: false, content: null });
    });

    it("returns a failed document result when saveAsDocument is true", async () => {
      mockFetchFailingGet();
      expect(await scrape("text", { saveAsDocument: true })).toEqual({
        success: false,
        reason: `No URL content found at ${LINK}.`,
        documents: [],
      });
      expect(writeToServerDocuments).not.toHaveBeenCalled();
    });
  });

  it("fails when the page body is empty", async () => {
    mockBrowserFailure();
    mockFetch({ body: "" });
    expect(await scrape("html")).toEqual({ success: false, content: null });
  });

  describe("when saveAsDocument is true", () => {
    beforeEach(mockBrowser);

    it("writes a document built from the scraped content", async () => {
      mockFetch();
      writeToServerDocuments.mockImplementation(({ data }) => ({
        ...data,
        location: "custom-documents/doc.json",
      }));

      const result = await scrapeGenericUrl({
        link: "https://example.com/docs/intro%20page",
        captureAs: "text",
        metadata: { title: "Intro", docAuthor: "Ada" },
      });

      expect(result.success).toBe(true);
      expect(result.reason).toBeNull();
      expect(result.documents).toHaveLength(1);
      expect(writeToServerDocuments).toHaveBeenCalledTimes(1);

      const { data, filename } = writeToServerDocuments.mock.calls[0][0];
      const markdown = await htmlToMarkdown(
        PAGE,
        "https://example.com/docs/intro%20page"
      );
      expect(data.pageContent).toBe(markdown);
      expect(data.pageContent).toContain(
        "[link](https://example.com/docs/install.html)"
      );
      expect(data.title).toBe("Intro");
      expect(data.docAuthor).toBe("Ada");
      expect(data.description).toBe("No description found.");
      expect(data.docSource).toBe("URL link uploaded by the user.");
      expect(data.chunkSource).toBe(
        "link://https://example.com/docs/intro%20page"
      );
      expect(data.url).toBe("file://example.com_docs_intro-page.html");
      expect(data.wordCount).toBe(markdown.split(" ").length);
      expect(typeof data.token_count_estimate).toBe("number");
      expect(filename).toBe(`url-example.com_docs_intro-page-${data.id}`);
    });

    it.each([
      ["Puppeteer", mockBrowser, false],
      ["fetch fallback", mockBrowserFailure, true],
    ])(
      "stores relative links from the final page URL via %s",
      async (_transport, setupBrowser, usesFetch) => {
        const link = "https://docs.python.org/tutorial";
        const finalUrl = "https://docs.python.org/3/tutorial/";
        const body =
          '<p><a href="appetite.html">Whetting Your Appetite</a></p>';
        setupBrowser({ body, finalUrl });
        const fetchMock = mockFetch({ body, finalUrl });
        writeToServerDocuments.mockImplementation(({ data }) => data);

        const result = await scrapeGenericUrl({ link });

        expect(result.documents[0].pageContent).toBe(
          "[Whetting Your Appetite](https://docs.python.org/3/tutorial/appetite.html)"
        );
        expect(
          fetchMock.mock.calls.some(([, init]) => init.method === "GET")
        ).toBe(usesFetch);
      }
    );

    it.each([
      ["a % that starts no escape", "https://example.com/deals/50%-off"],
      ["a Latin-1 escape", "https://example.com/menu/caf%E9"],
    ])("saves a page whose path has %s", async (_case, link) => {
      mockFetch();
      writeToServerDocuments.mockImplementation(({ data }) => data);

      const result = await scrapeGenericUrl({ link, captureAs: "html" });

      expect(result.success).toBe(true);
      expect(writeToServerDocuments).toHaveBeenCalledTimes(1);
      const { data } = writeToServerDocuments.mock.calls[0][0];
      expect(data.chunkSource).toBe(`link://${link}`);
      expect(data.pageContent).toBe(PAGE);
    });

    it("falls back to defaults when metadata is not provided", async () => {
      mockFetch();
      writeToServerDocuments.mockImplementation(({ data }) => data);
      await scrapeGenericUrl({ link: LINK, captureAs: "html" });
      const { data } = writeToServerDocuments.mock.calls[0][0];
      expect(data.title).toBe("127.0.0.1_page.html");
      expect(data.docAuthor).toBe("no author found");
      expect(data.pageContent).toBe(PAGE);
    });

    it("keeps non-Latin path text and the query string in the default title", async () => {
      mockFetch();
      writeToServerDocuments.mockImplementation(({ data }) => data);

      for (const link of [
        "https://example.com/wiki/%E5%8C%97%E4%BA%AC",
        "https://example.com/wiki/%E4%B8%8A%E6%B5%B7",
        "https://example.com/wiki/%EC%84%9C%EC%9A%B8",
        "https://example.com/item?id=1",
        "https://example.com/item?id=2",
      ])
        await scrapeGenericUrl({ link, captureAs: "html" });

      expect(
        writeToServerDocuments.mock.calls.map(([{ data }]) => data.title)
      ).toEqual([
        "example.com_wiki_北京.html",
        "example.com_wiki_上海.html",
        "example.com_wiki_서울.html",
        "example.com_item?id=1.html",
        "example.com_item?id=2.html",
      ]);
    });
  });

  describe("delegation by content type", () => {
    it("hands non-html mime types in ACCEPTED_MIMES to processAsFile", async () => {
      mockBrowser();
      mockFetch({ contentType: "application/pdf; charset=binary" });
      const expected = { success: true, content: "pdf text" };
      processAsFile.mockResolvedValue(expected);

      const options = { whisperProvider: "openai", ocr: { langList: "deu" } };
      const result = await scrape("text", { options });

      expect(result).toBe(expected);
      expect(processAsFile).toHaveBeenCalledWith({
        uri: LINK,
        saveAsDocument: false,
        metadata: {},
        options,
      });
      expect(PuppeteerWebBaseLoader).not.toHaveBeenCalled();
    });

    it("does not treat text/plain as a file", async () => {
      mockBrowser();
      mockFetch({ contentType: "text/plain" });
      expect((await scrape("html")).content).toBe(PAGE);
      expect(processAsFile).not.toHaveBeenCalled();
    });

    it("scrapes as a web page when the HEAD probe fails", async () => {
      mockBrowser();
      jest.spyOn(global, "fetch").mockImplementation(async (_url, init) => {
        if (init?.method === "HEAD") throw new Error("HEAD not allowed");
        return {
          ok: true,
          headers: { get: () => "text/html" },
          text: async () => PAGE,
        };
      });
      expect((await scrape("html")).content).toBe(PAGE);
      expect(processAsFile).not.toHaveBeenCalled();
    });

    it("hands YouTube links to the transcript loader with parseOnly mirrored from saveAsDocument", async () => {
      const fetchMock = mockFetch();
      const youtube = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
      const expected = { success: true, content: "transcript" };
      loadYouTubeTranscript.mockResolvedValue(expected);

      const result = await scrapeGenericUrl({
        link: youtube,
        captureAs: "text",
        saveAsDocument: false,
      });

      expect(result).toBe(expected);
      expect(loadYouTubeTranscript).toHaveBeenCalledWith(
        { url: youtube, metadata: {} },
        { parseOnly: true }
      );
      expect(fetchMock).not.toHaveBeenCalled();
      expect(PuppeteerWebBaseLoader).not.toHaveBeenCalled();

      loadYouTubeTranscript.mockClear();
      await scrapeGenericUrl({ link: youtube, saveAsDocument: true });
      expect(loadYouTubeTranscript).toHaveBeenCalledWith(
        { url: youtube, metadata: {} },
        { parseOnly: false }
      );
    });

    it("passes the caller's metadata on to the transcript loader", async () => {
      mockFetch();
      const youtube = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
      const metadata = { title: "Onboarding talk", docAuthor: "HR" };
      loadYouTubeTranscript.mockResolvedValue({ success: true });

      await scrapeGenericUrl({ link: youtube, metadata });

      expect(loadYouTubeTranscript).toHaveBeenCalledWith(
        { url: youtube, metadata },
        { parseOnly: false }
      );
    });
  });
});
