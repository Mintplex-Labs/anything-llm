/* eslint-env jest */
jest.mock("../../../../../models/systemSettings", () => ({
  SystemSettings: { get: jest.fn() },
}));

const {
  webBrowsing,
} = require("../../../../../utils/agents/aibitat/plugins/web-browsing.js");

function setupPlugin() {
  const aibitat = {
    introspect: jest.fn(),
    addCitation: jest.fn(),
    handlerProps: { log: jest.fn() },
    function: (config) => (aibitat._fn = config),
  };
  webBrowsing.plugin.call(webBrowsing).setup(aibitat);
  return { aibitat, fn: aibitat._fn };
}

function mockSerpApiResponse(body) {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => body,
  });
}

describe("web-browsing SerpApi search", () => {
  const originalFetch = global.fetch;
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.AGENT_SERPAPI_API_KEY = "test-key";
  });

  afterEach(() => {
    global.fetch = originalFetch;
    process.env = { ...originalEnv };
  });

  it("reads the google engine's local pack from local_results.places", async () => {
    process.env.AGENT_SERPAPI_ENGINE = "google";
    mockSerpApiResponse({
      organic_results: [
        {
          title: "Coffee - Wikipedia",
          link: "https://en.wikipedia.org/wiki/Coffee",
          snippet: "Coffee is a beverage.",
        },
      ],
      local_results: {
        more_locations_link: "https://www.google.com/search?q=Coffee&tbm=lcl",
        places: [
          {
            position: 1,
            title: "Bluestone Lane",
            rating: 4.4,
            reviews: 1200,
            address: "55 Hudson Yards",
            links: { website: "https://bluestonelane.com/" },
          },
        ],
      },
    });
    const { aibitat, fn } = setupPlugin();

    const results = JSON.parse(await fn._serpApi("Coffee"));

    expect(results).toEqual([
      {
        title: "Coffee - Wikipedia",
        link: "https://en.wikipedia.org/wiki/Coffee",
        snippet: "Coffee is a beverage.",
      },
      {
        title: "Bluestone Lane",
        rating: 4.4,
        reviews: 1200,
        address: "55 Hudson Yards",
        website: "https://bluestonelane.com/",
      },
    ]);
    expect(aibitat.addCitation.mock.calls[0][0].map((c) => c.id)).toEqual([
      "https://en.wikipedia.org/wiki/Coffee",
      "https://bluestonelane.com/",
    ]);
  });
});
