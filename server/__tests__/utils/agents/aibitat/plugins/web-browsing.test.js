jest.mock("../../../../../models/systemSettings", () => ({
  SystemSettings: {
    get: jest.fn(),
  },
}));
jest.mock("../../../../../utils/helpers/tiktoken", () => ({
  TokenManager: class TokenManager {
    countFromString() {
      return 1;
    }
  },
}));
jest.mock("../../../../../endpoints/utils", () => ({
  getAnythingLLMUserAgent: () => "AnythingLLM/test",
}));

const { SystemSettings } = require("../../../../../models/systemSettings");
const {
  webBrowsing,
} = require("../../../../../utils/agents/aibitat/plugins/web-browsing.js");

const ORIGINAL_FETCH = global.fetch;
const ORIGINAL_SERPAPI_KEY = process.env.AGENT_SERPAPI_API_KEY;
const ORIGINAL_SERPAPI_ENGINE = process.env.AGENT_SERPAPI_ENGINE;

function setupPlugin() {
  const aibitat = {
    introspect: jest.fn(),
    handlerProps: { log: jest.fn() },
    addCitation: jest.fn(),
    function: (config) => {
      aibitat._fn = config;
    },
  };
  webBrowsing.plugin.call(webBrowsing).setup(aibitat);
  return { aibitat, handler: aibitat._fn.handler.bind(aibitat._fn) };
}

async function search(engine, fixture, query) {
  process.env.AGENT_SERPAPI_ENGINE = engine;
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => fixture,
  });
  const { aibitat, handler } = setupPlugin();
  const reply = JSON.parse(await handler({ query }));
  return { aibitat, reply };
}

beforeEach(() => {
  jest.clearAllMocks();
  SystemSettings.get.mockResolvedValue({ value: "serpapi" });
  process.env.AGENT_SERPAPI_API_KEY = "test-serpapi-key";
});

afterEach(() => {
  if (ORIGINAL_SERPAPI_KEY === undefined) {
    delete process.env.AGENT_SERPAPI_API_KEY;
  } else {
    process.env.AGENT_SERPAPI_API_KEY = ORIGINAL_SERPAPI_KEY;
  }
  if (ORIGINAL_SERPAPI_ENGINE === undefined) {
    delete process.env.AGENT_SERPAPI_ENGINE;
  } else {
    process.env.AGENT_SERPAPI_ENGINE = ORIGINAL_SERPAPI_ENGINE;
  }
  global.fetch = ORIGINAL_FETCH;
});

describe("web-browsing serpapi citations", () => {
  test("cites a google job from source_link ahead of apply_options", async () => {
    const { aibitat, reply } = await search(
      "google_jobs",
      {
        jobs_results: [
          {
            title: "Engineer",
            description: "Build tools",
            source_link: "https://example.org/careers/engineer",
            apply_options: [
              {
                title: "Apply",
                link: "https://example.org/apply/engineer",
              },
            ],
          },
        ],
      },
      "engineer jobs"
    );

    expect(aibitat.addCitation).toHaveBeenCalledWith([
      {
        id: "https://example.org/careers/engineer",
        title: "Engineer",
        text: "Build tools",
        chunkSource: "link://https://example.org/careers/engineer",
        score: null,
      },
    ]);
    expect(reply).toEqual([
      expect.objectContaining({
        title: "Engineer",
        description: "Build tools",
        source_link: "https://example.org/careers/engineer",
        apply_options: [
          {
            title: "Apply",
            link: "https://example.org/apply/engineer",
          },
        ],
      }),
    ]);
  });

  test("cites a google job from apply_options when source_link is absent", async () => {
    const { aibitat, reply } = await search(
      "google_jobs",
      {
        jobs_results: [
          {
            title: "Reviewer",
            description: "Review tools",
            apply_options: [
              {
                title: "Apply",
                link: "https://example.org/apply/reviewer",
              },
            ],
          },
        ],
      },
      "reviewer jobs"
    );

    expect(aibitat.addCitation).toHaveBeenCalledWith([
      {
        id: "https://example.org/apply/reviewer",
        title: "Reviewer",
        text: "Review tools",
        chunkSource: "link://https://example.org/apply/reviewer",
        score: null,
      },
    ]);
    expect(reply).toEqual([
      expect.objectContaining({
        title: "Reviewer",
        description: "Review tools",
        apply_options: [
          {
            title: "Apply",
            link: "https://example.org/apply/reviewer",
          },
        ],
      }),
    ]);
  });

  test("leaves a google job with no url out of citations", async () => {
    const onlyReviewer = await search(
      "google_jobs",
      {
        jobs_results: [{ title: "Reviewer", description: "Review tools" }],
      },
      "reviewer jobs"
    );

    expect(onlyReviewer.reply).toEqual([
      expect.objectContaining({
        title: "Reviewer",
        description: "Review tools",
      }),
    ]);
    expect(onlyReviewer.aibitat.addCitation).not.toHaveBeenCalled();

    const mixed = await search(
      "google_jobs",
      {
        jobs_results: [
          { title: "Reviewer", description: "Review tools" },
          {
            title: "Engineer",
            description: "Build tools",
            source_link: "https://example.org/careers/engineer",
            apply_options: [
              {
                title: "Apply",
                link: "https://example.org/apply/engineer",
              },
            ],
          },
        ],
      },
      "mixed jobs"
    );
    const citations = mixed.aibitat.addCitation.mock.calls.flatMap(
      (call) => call[0]
    );

    expect(mixed.reply).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: "Reviewer",
          description: "Review tools",
        }),
      ])
    );
    expect(citations.map((citation) => citation.title)).not.toContain(
      "Reviewer"
    );
    expect(citations.map((citation) => citation.id)).not.toContain(undefined);
    expect(citations.map((citation) => citation.chunkSource)).not.toContain(
      "link://undefined"
    );
  });

  test("cites an organic google result from its link", async () => {
    const { aibitat, reply } = await search(
      "google",
      {
        organic_results: [
          {
            title: "Docs",
            link: "https://example.org/docs",
            snippet: "Docs snippet",
          },
        ],
      },
      "docs"
    );

    expect(aibitat.addCitation).toHaveBeenCalledWith([
      {
        id: "https://example.org/docs",
        title: "Docs",
        text: "Docs snippet",
        chunkSource: "link://https://example.org/docs",
        score: null,
      },
    ]);
    expect(reply).toEqual([
      expect.objectContaining({
        title: "Docs",
        link: "https://example.org/docs",
        snippet: "Docs snippet",
      }),
    ]);
  });

  test("cites apply_options when source_link is not an http url", async () => {
    const { aibitat, reply } = await search(
      "google_jobs",
      {
        jobs_results: [
          {
            title: "Fallback",
            description: "Needs apply link",
            source_link: "not-a-url",
            apply_options: [
              {
                title: "Apply",
                link: "https://example.org/apply/fallback",
              },
            ],
          },
        ],
      },
      "fallback jobs"
    );

    expect(aibitat.addCitation).toHaveBeenCalledWith([
      {
        id: "https://example.org/apply/fallback",
        title: "Fallback",
        text: "Needs apply link",
        chunkSource: "link://https://example.org/apply/fallback",
        score: null,
      },
    ]);
    expect(reply).toEqual([
      expect.objectContaining({
        title: "Fallback",
        source_link: "not-a-url",
        apply_options: [
          {
            title: "Apply",
            link: "https://example.org/apply/fallback",
          },
        ],
      }),
    ]);
  });
});
