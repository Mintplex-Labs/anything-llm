/* eslint-env jest, node */
process.env.STORAGE_DIR = "test-storage";

const fs = require("fs");
const path = require("path");
const {
  fetchConfluencePage,
  loadConfluence,
  resolveConfluenceBaseUrl,
} = require("../../../../utils/extensions/Confluence");
const {
  ConfluencePagesLoader,
} = require("../../../../utils/extensions/Confluence/ConfluenceLoader");
const {
  storageFormatToText,
} = require("../../../../utils/extensions/Confluence/ConfluenceLoader/utils");

describe("resolveConfluenceBaseUrl", () => {
  test("cloud: strips path and returns origin only", () => {
    expect(
      resolveConfluenceBaseUrl("https://example.atlassian.net/wiki/spaces/SP", true)
    ).toBe("https://example.atlassian.net");
  });

  test("self-hosted: preserves context path, strips trailing slash", () => {
    expect(
      resolveConfluenceBaseUrl("https://my.domain.com/confluence/", false)
    ).toBe("https://my.domain.com/confluence");
  });

  test("self-hosted: returns origin when no context path", () => {
    expect(
      resolveConfluenceBaseUrl("https://my.domain.com/", false)
    ).toBe("https://my.domain.com");
  });
});

describe("loadConfluence", () => {
  const documentsFolder = path.resolve(process.env.STORAGE_DIR, "documents");
  const confluenceFolders = () =>
    fs.existsSync(documentsFolder)
      ? fs
          .readdirSync(documentsFolder)
          .filter((f) => f.startsWith("confluence-"))
      : [];

  afterEach(() => {
    jest.restoreAllMocks();
    for (const folder of confluenceFolders())
      fs.rmSync(path.resolve(documentsFolder, folder), {
        recursive: true,
        force: true,
      });
  });

  test("fails instead of reporting an import when no page holds text", async () => {
    jest.spyOn(ConfluencePagesLoader.prototype, "load").mockResolvedValue([
      { pageContent: "", metadata: { title: "Diagram only", url: "u1" } },
      { pageContent: "", metadata: { title: "Layout macro", url: "u2" } },
      {
        pageContent: "\u00a0\n",
        metadata: { title: "Empty paragraph", url: "u3" },
      },
    ]);

    const result = await loadConfluence(
      {
        baseUrl: "https://example.atlassian.net/wiki",
        spaceKey: "SP",
        personalAccessToken: "pat",
      },
      { locals: { encryptionWorker: { encrypt: () => "enc" } } }
    );

    expect(result.success).toBe(false);
    expect(result.reason).toMatch(/no pages with readable text/i);
    // The output folder would otherwise be listed in the document picker with
    // no documents in it.
    expect(confluenceFolders()).toHaveLength(0);
  });

  test("still imports the pages that do hold text", async () => {
    jest.spyOn(ConfluencePagesLoader.prototype, "load").mockResolvedValue([
      { pageContent: "", metadata: { title: "Diagram only", url: "u1" } },
      { pageContent: "Real text", metadata: { title: "Notes", url: "u2" } },
    ]);

    const result = await loadConfluence(
      {
        baseUrl: "https://example.atlassian.net/wiki",
        spaceKey: "SP",
        personalAccessToken: "pat",
      },
      { locals: { encryptionWorker: { encrypt: () => "enc" } } }
    );

    expect(result.success).toBe(true);
    expect(confluenceFolders()).toHaveLength(1);
    const written = fs.readdirSync(
      path.resolve(documentsFolder, confluenceFolders()[0])
    );
    expect(written).toHaveLength(1);
  });
});

describe("ConfluencePagesLoader", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("preserves code blocks when the macro id precedes the name", () => {
    const loader = new ConfluencePagesLoader({
      baseUrl: "https://example.com",
      spaceKey: "SP",
      cloud: false,
    });
    const document = loader.createDocumentFromPage({
      id: "123",
      body: {
        storage: {
          value:
            '<ac:structured-macro ac:macro-id="example" ac:name="code" ac:schema-version="1"><ac:parameter ac:name="language">js</ac:parameter><ac:plain-text-body><![CDATA[let x = 1;]]></ac:plain-text-body></ac:structured-macro>',
        },
      },
    });

    expect(document.pageContent).toBe("```js\nlet x = 1;\n```");
  });

  test("keeps markup, indentation and blank lines inside code blocks as written", () => {
    const loader = new ConfluencePagesLoader({
      baseUrl: "https://example.com",
      spaceKey: "SP",
      cloud: false,
    });
    const code =
      '<div class="box">\n    <span>Hi & bye</span>\n</div>\n\n\n\nList<String> names = new ArrayList<>();';
    const document = loader.createDocumentFromPage({
      id: "123",
      body: {
        storage: {
          value: `<p>Before</p><ac:structured-macro ac:name="code"><ac:parameter ac:name="language">html</ac:parameter><ac:plain-text-body><![CDATA[${code}]]></ac:plain-text-body></ac:structured-macro><p>After</p><p>ANYTHINGLLMCODEBLOCK7</p>`,
        },
      },
    });

    expect(document.pageContent).toBe(
      `Before\n\n\`\`\`html\n${code}\n\`\`\`\n\nAfter\n\nANYTHINGLLMCODEBLOCK7`
    );
  });

  test("keeps the text of a noformat macro as a fenced block", () => {
    const loader = new ConfluencePagesLoader({
      baseUrl: "https://example.com",
      spaceKey: "SP",
      cloud: false,
    });
    const text = "$ yarn setup\n    Done in <4s>";
    const document = loader.createDocumentFromPage({
      id: "123",
      body: {
        storage: {
          value: `<p>Before</p><ac:structured-macro ac:name="noformat" ac:schema-version="1"><ac:parameter ac:name="nopanel">true</ac:parameter><ac:plain-text-body><![CDATA[${text}]]></ac:plain-text-body></ac:structured-macro><p>After</p>`,
        },
      },
    });

    expect(document.pageContent).toBe(
      `Before\n\n\`\`\`\n${text}\n\`\`\`\n\nAfter`
    );
  });

  test.each([
    '<ac:structured-macro ac:name="noformat" ac:schema-version="1" />',
    '<ac:structured-macro ac:name="noformat"></ac:structured-macro>',
    '<ac:structured-macro ac:name="code"></ac:structured-macro>',
  ])("keeps the text between an empty macro and a later one: %s", (empty) => {
    const loader = new ConfluencePagesLoader({
      baseUrl: "https://example.com",
      spaceKey: "SP",
      cloud: false,
    });
    const document = loader.createDocumentFromPage({
      id: "123",
      body: {
        storage: {
          value: `${empty}<p>Between</p><ac:structured-macro ac:name="code"><ac:parameter ac:name="language">js</ac:parameter><ac:plain-text-body><![CDATA[let x = 1;]]></ac:plain-text-body></ac:structured-macro>`,
        },
      },
    });

    expect(document.pageContent).toBe("Between\n\n```js\nlet x = 1;\n```");
  });

  describe("ac:link storage format", () => {
    const documentFromStorage = (value) => {
      const loader = new ConfluencePagesLoader({
        baseUrl: "https://example.com",
        spaceKey: "SP",
        cloud: false,
      });
      return loader.createDocumentFromPage({
        id: "123",
        body: { storage: { value } },
      });
    };

    test("keeps the title of a Confluence page link as visible text", () => {
      const document = documentFromStorage(
        '<p>Read <ac:link><ri:page ri:content-title="Setup Guide" /></ac:link> first.</p>'
      );
      expect(document.pageContent).toBe("Read Setup Guide first.");
    });

    test("keeps the CDATA body of a Confluence page link as visible text", () => {
      const document = documentFromStorage(
        '<p>Read <ac:link><ri:page ri:content-title="Setup Guide" /><ac:plain-text-link-body><![CDATA[the setup guide]]></ac:plain-text-link-body></ac:link> first.</p>'
      );
      expect(document.pageContent).toBe("Read the setup guide first.");
    });

    test("keeps the filename of a Confluence attachment link as visible text", () => {
      const document = documentFromStorage(
        '<p>See <ac:link><ri:attachment ri:filename="specs.pdf" /></ac:link> for details.</p>'
      );
      expect(document.pageContent).toBe("See specs.pdf for details.");
    });

    test("does not print ri:content-title @self as link text", () => {
      const document = documentFromStorage(
        '<p>See <ac:link><ri:page ri:content-title="@self" /></ac:link> here.</p>'
      );
      expect(document.pageContent).toBe("See here.");
    });

    test("keeps a plain-text link body that is not wrapped in CDATA", () => {
      const document = documentFromStorage(
        '<p>Read <ac:link><ri:page ri:content-title="Setup Guide"></ri:page><ac:plain-text-link-body>the setup guide</ac:plain-text-link-body></ac:link> first.</p>'
      );
      expect(document.pageContent).toBe("Read the setup guide first.");
    });

    test("keeps a rich ac:link-body without doubling the page title", () => {
      const document = documentFromStorage(
        '<p>See <ac:link><ri:page ri:content-title="Setup Guide" /><ac:link-body><strong>bold setup</strong></ac:link-body></ac:link> here.</p>'
      );
      expect(document.pageContent).toBe("See bold setup here.");
    });

    test("does not inject page links nested in an attachments macro parameter", () => {
      const document = documentFromStorage(
        '<p>Files</p><ac:structured-macro ac:name="attachments"><ac:parameter ac:name="page"><ac:link><ri:page ri:content-title="Other Page" /></ac:link></ac:parameter></ac:structured-macro>'
      );
      expect(document.pageContent).toBe("Files");
    });

    test("keeps the title of a Confluence blog-post link as visible text", () => {
      const document = documentFromStorage(
        '<p>Read <ac:link><ri:blog-post ri:content-title="Release notes" /></ac:link> first.</p>'
      );
      expect(document.pageContent).toBe("Read Release notes first.");
    });
  });

  describe("storage format to text", () => {
    const macro = (name, inner) =>
      `<ac:structured-macro ac:name="${name}">${inner}</ac:structured-macro>`;
    const param = (name, value) =>
      `<ac:parameter ac:name="${name}">${value}</ac:parameter>`;

    test("prints a panel's title and body, not its settings", () => {
      const text = storageFormatToText(
        macro(
          "info",
          param("title", "Heads up") +
            param("icon", "false") +
            "<ac:rich-text-body><p>Body text</p></ac:rich-text-body>"
        )
      );
      expect(text).toBe("Heads up\n\nBody text");
    });

    test("prints a status label without its colour", () => {
      const text = storageFormatToText(
        `<p>State: ${macro("status", param("colour", "Green") + param("title", "DONE"))}</p>`
      );
      expect(text).toBe("State: DONE");
    });

    test("prints a Jira issue key without the server name and id", () => {
      const text = storageFormatToText(
        `<p>See ${macro("jira", param("server", "System JIRA") + param("serverId", "1a2b3c4d-5e6f") + param("key", "PROJ-123"))}</p>`
      );
      expect(text).toBe("See PROJ-123");
    });

    test("prints nothing for macros that only have settings", () => {
      const text = storageFormatToText(
        macro("toc", param("maxLevel", "3") + param("style", "none")) +
          `<p>${macro("anchor", param("", "install"))}Install</p>`
      );
      expect(text).toBe("Install");
    });

    test("prints one line per task with a checkbox", () => {
      const task = (id, status, body) =>
        `<ac:task><ac:task-id>${id}</ac:task-id><ac:task-status>${status}</ac:task-status><ac:task-body>${body}</ac:task-body></ac:task>`;
      const text = storageFormatToText(
        `<ac:task-list>${task(1, "incomplete", "Ship it")}${task(2, "complete", "Test it")}</ac:task-list>`
      );
      expect(text).toBe("[ ] Ship it\n[x] Test it");
    });

    test("prints a Cloud panel's content once, without its settings", () => {
      const text = storageFormatToText(
        '<ac:adf-extension><ac:adf-node type="panel"><ac:adf-attribute key="panel-type">note</ac:adf-attribute><ac:adf-content><p>Panel text</p></ac:adf-content></ac:adf-node><ac:adf-fallback><div class="panel"><p>Panel text</p></div></ac:adf-fallback></ac:adf-extension>'
      );
      expect(text).toBe("Panel text");
    });

    test("puts each Cloud decision on its own line", () => {
      const item = (body) =>
        `<ac:adf-node type="decision-item"><ac:adf-attribute key="state">DECIDED</ac:adf-attribute><ac:adf-content>${body}</ac:adf-content></ac:adf-node>`;
      const text = storageFormatToText(
        `<ac:adf-extension><ac:adf-node type="decision-list">${item("Use Postgres")}${item("Use Redis")}</ac:adf-node><ac:adf-fallback><ul><li>Use Postgres</li><li>Use Redis</li></ul></ac:adf-fallback></ac:adf-extension>`
      );
      expect(text).toBe("Use Postgres\n\nUse Redis");
    });

    test("leaves out template placeholder text", () => {
      const text = storageFormatToText(
        "<p>Summary <ac:placeholder>Type your summary here</ac:placeholder></p>"
      );
      expect(text).toBe("Summary");
    });

    test("keeps table cells apart and header case as written", () => {
      const text = storageFormatToText(
        "<table><tbody><tr><th>Name</th><th>Owner</th></tr><tr><td>API</td><td>Bob</td></tr></tbody></table>"
      );
      expect(text).toBe("Name   Owner\nAPI    Bob");
    });

    test("keeps a code block inside a table cell", () => {
      const text = storageFormatToText(
        `<table><tr><td>Run</td><td>${macro("code", param("language", "js") + "<ac:plain-text-body><![CDATA[let x = 1;]]></ac:plain-text-body>")}</td></tr></table>`
      );
      expect(text).toBe("Run   ```js\nlet x = 1;\n```");
    });

    test("prints the date of a time tag and the text after it", () => {
      const text = storageFormatToText(
        '<p>Due <time datetime="2024-05-01" /> please.</p>'
      );
      expect(text).toBe("Due 2024-05-01 please.");
    });

    test("prints an image's alt text", () => {
      const text = storageFormatToText(
        '<p><ac:image ac:alt="Architecture"><ri:attachment ri:filename="arch.png" /></ac:image></p>'
      );
      expect(text).toBe("Architecture");
    });

    test("prints the space key of a link to a space", () => {
      const text = storageFormatToText(
        '<p>Go to <ac:link><ri:space ri:space-key="ENG" /></ac:link></p>'
      );
      expect(text).toBe("Go to ENG");
    });

    test("keeps headings in the case they were written in", () => {
      const text = storageFormatToText("<h1>Setup steps</h1><p>x</p>");
      expect(text).toBe("Setup steps\n\nx");
    });
  });

  test("load rejects with the HTTP status instead of resolving to no pages", async () => {
    jest
      .spyOn(global, "fetch")
      .mockResolvedValue({ ok: false, status: 401, json: async () => ({}) });
    const loader = new ConfluencePagesLoader({
      baseUrl: "https://example.com",
      spaceKey: "SP",
      cloud: false,
    });

    await expect(loader.load()).rejects.toThrow("from Confluence: 401");
  });

  describe("cloud mode", () => {
    test("API requests include /wiki prefix", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({ size: 0, results: [] }),
      });
      const loader = new ConfluencePagesLoader({
        baseUrl: resolveConfluenceBaseUrl("https://example.atlassian.net/wiki/spaces/SP", true),
        spaceKey: "SP",
        username: "user",
        accessToken: "token",
        cloud: true,
      });

      await loader.fetchAllPagesInSpace();

      expect(fetchMock).toHaveBeenCalledWith(
        "https://example.atlassian.net/wiki/rest/api/content?spaceKey=SP&limit=25&start=0&expand=body.storage,version",
        expect.any(Object)
      );
    });

    test("page URLs include /wiki prefix", () => {
      const loader = new ConfluencePagesLoader({
        baseUrl: resolveConfluenceBaseUrl("https://example.atlassian.net/wiki", true),
        spaceKey: "SP",
        username: "user",
        accessToken: "token",
        cloud: true,
      });

      const document = loader.createDocumentFromPage({
        id: "123",
        status: "current",
        title: "Cloud page",
        type: "page",
        body: { storage: { value: "<p>Hello</p>" } },
        version: { number: 1, by: { displayName: "User" }, when: "2026-01-01T00:00:00.000Z" },
      });

      expect(document.metadata.url).toBe(
        "https://example.atlassian.net/wiki/spaces/SP/pages/123"
      );
    });
  });

  describe("self-hosted mode", () => {
    test("API requests use context path without /wiki", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({ size: 0, results: [] }),
      });
      const loader = new ConfluencePagesLoader({
        baseUrl: resolveConfluenceBaseUrl("https://my.domain.com/confluence/", false),
        spaceKey: "SP",
        username: "user",
        accessToken: "token",
        cloud: false,
      });

      await loader.fetchAllPagesInSpace();

      expect(fetchMock).toHaveBeenCalledWith(
        "https://my.domain.com/confluence/rest/api/content?spaceKey=SP&limit=25&start=0&expand=body.storage,version",
        expect.any(Object)
      );
    });

    test("page URLs use context path without /wiki", () => {
      const loader = new ConfluencePagesLoader({
        baseUrl: resolveConfluenceBaseUrl("https://my.domain.com/confluence/", false),
        spaceKey: "SP",
        username: "user",
        accessToken: "token",
        cloud: false,
      });

      const document = loader.createDocumentFromPage({
        id: "123",
        status: "current",
        title: "Self-hosted page",
        type: "page",
        body: { storage: { value: "<p>Hello</p>" } },
        version: { number: 1, by: { displayName: "User" }, when: "2026-01-01T00:00:00.000Z" },
      });

      expect(document.metadata.url).toBe(
        "https://my.domain.com/confluence/spaces/SP/pages/123"
      );
    });
  });
});

describe("fetchConfluencePage", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  function mockConfluenceFetch(pageResponse) {
    return jest.spyOn(global, "fetch").mockImplementation(async (url) => {
      if (url.includes("?spaceKey=")) {
        return {
          ok: true,
          json: jest.fn().mockResolvedValue({ size: 0, results: [] }),
        };
      }
      return typeof pageResponse === "function" ? pageResponse(url) : pageResponse;
    });
  }

  test.each([
    [
      "cloud",
      {
        pageUrl: "https://example.atlassian.net/wiki/spaces/SP/pages/123456",
        baseUrl: "https://example.atlassian.net",
        spaceKey: "SP",
        username: "user",
        accessToken: "token",
        cloud: true,
      },
      "https://example.atlassian.net/wiki/rest/api/content/123456?expand=body.storage,version,space",
    ],
    [
      "self-hosted with context path",
      {
        pageUrl: "https://my.domain.com/confluence/spaces/SP/pages/987654",
        baseUrl: "https://my.domain.com/confluence/",
        spaceKey: "SP",
        personalAccessToken: "pat-secret",
        cloud: false,
      },
      "https://my.domain.com/confluence/rest/api/content/987654?expand=body.storage,version,space",
    ],
  ])("%s: fetches only the target page by ID", async (_label, args, expectedUrl) => {
    const fetchMock = mockConfluenceFetch({
      ok: true,
      json: jest.fn().mockResolvedValue({
        id: "123456",
        status: "current",
        title: "Runbook",
        type: "page",
        space: { key: "SP" },
        body: { storage: { value: "<p>Updated content</p>" } },
        version: { number: 3 },
      }),
    });

    const result = await fetchConfluencePage(args);

    expect(result).toEqual({
      success: true,
      reason: null,
      content: "Updated content",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(expectedUrl, expect.any(Object));
  });

  test.each([
    ["HTTP 404", { ok: false, status: 404 }],
    [
      "trashed status",
      {
        ok: true,
        json: async () => ({
          id: "123456",
          type: "page",
          status: "trashed",
          space: { key: "SP" },
          body: { storage: { value: "<p>Deleted</p>" } },
        }),
      },
    ],
    [
      "moved to another space",
      {
        ok: true,
        json: async () => ({
          id: "123456",
          type: "page",
          status: "current",
          space: { key: "PRIVATE" },
          body: { storage: { value: "<p>Secret</p>" } },
        }),
      },
    ],
    [
      "non-page content type",
      {
        ok: true,
        json: async () => ({
          id: "123456",
          type: "blogpost",
          status: "current",
          space: { key: "SP" },
          body: { storage: { value: "<p>Blog</p>" } },
        }),
      },
    ],
    [
      "blank body markup",
      {
        ok: true,
        json: async () => ({
          id: "123456",
          type: "page",
          status: "current",
          space: { key: "SP" },
          body: { storage: { value: "<p><br /></p>" } },
        }),
      },
    ],
  ])("rejects %s without scanning the whole space", async (_label, response) => {
    const fetchMock = mockConfluenceFetch(response);

    const result = await fetchConfluencePage({
      pageUrl: "https://example.atlassian.net/wiki/spaces/SP/pages/123456",
      baseUrl: "https://example.atlassian.net",
      spaceKey: "SP",
      username: "user",
      accessToken: "token",
      cloud: true,
    });

    expect(result.success).toBe(false);
    expect(result.content).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).not.toContain("?spaceKey=");
  });

  test.each([
    ["no page segment", "https://example.atlassian.net/wiki/spaces/SP/overview"],
    ["non-numeric page id", "https://example.atlassian.net/wiki/spaces/SP/pages/abc"],
    ["not a url", "not-a-url"],
  ])("falls back to scanning the space on %s", async (_label, badPageUrl) => {
    const fetchMock = mockConfluenceFetch({ ok: true, json: async () => ({}) });

    const result = await fetchConfluencePage({
      pageUrl: badPageUrl,
      baseUrl: "https://example.atlassian.net",
      spaceKey: "SP",
      username: "user",
      accessToken: "token",
      cloud: true,
    });

    expect(result.success).toBe(false);
    expect(fetchMock.mock.calls.every(([u]) => u.includes("?spaceKey="))).toBe(true);
  });
});
