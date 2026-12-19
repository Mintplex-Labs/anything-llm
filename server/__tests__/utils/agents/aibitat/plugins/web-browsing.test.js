/* eslint-env jest */
jest.mock("../../../../../models/systemSettings", () => ({
  SystemSettings: { get: jest.fn() },
}));

const {
  webBrowsing,
} = require("../../../../../utils/agents/aibitat/plugins/web-browsing.js");

describe("web-browsing SerpApi search", () => {
  const originalFetch = global.fetch;
  const originalEnv = { ...process.env };

  afterEach(() => {
    global.fetch = originalFetch;
    process.env = { ...originalEnv };
  });

  it("reads the google engine's local pack from local_results.places", async () => {
    process.env.AGENT_SERPAPI_API_KEY = "test-key";
    process.env.AGENT_SERPAPI_ENGINE = "google";
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        local_results: {
          places: [
            {
              title: "Bluestone Lane",
              links: { website: "https://bluestonelane.com/" },
            },
          ],
        },
      }),
    });
    let fn;
    webBrowsing.plugin.call(webBrowsing).setup({
      introspect: jest.fn(),
      function: (config) => (fn = config),
    });

    const results = JSON.parse(await fn._serpApi("Coffee"));

    expect(results).toEqual([
      { title: "Bluestone Lane", website: "https://bluestonelane.com/" },
    ]);
  });

  it("reads the google_maps engine's single place from place_results", async () => {
    process.env.AGENT_SERPAPI_API_KEY = "test-key";
    process.env.AGENT_SERPAPI_ENGINE = "google_maps";
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        place_results: {
          title: "Stumptown Coffee Roasters",
          address: "18 W 29th St, New York, NY 10001",
          website: "https://www.stumptowncoffee.com/",
        },
      }),
    });
    let fn;
    webBrowsing.plugin.call(webBrowsing).setup({
      introspect: jest.fn(),
      function: (config) => (fn = config),
    });

    const results = JSON.parse(await fn._serpApi("Stumptown Coffee Roasters"));

    expect(results).toEqual([
      {
        title: "Stumptown Coffee Roasters",
        address: "18 W 29th St, New York, NY 10001",
        website: "https://www.stumptowncoffee.com/",
      },
    ]);
  });
});

describe("web-browsing SearchApi search", () => {
  const originalFetch = global.fetch;
  const originalEnv = { ...process.env };

  afterEach(() => {
    global.fetch = originalFetch;
    process.env = { ...originalEnv };
  });

  it("reads the google_maps engine's single place from place_results", async () => {
    process.env.AGENT_SEARCHAPI_API_KEY = "test-key";
    process.env.AGENT_SEARCHAPI_ENGINE = "google_maps";
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        place_results: {
          title: "Stumptown Coffee Roasters",
          place_id: "ChIJd8BlQ2BZwokRAFUEcm_qrcA",
          address: "18 W 29th St, New York, NY 10001",
          website: "https://www.stumptowncoffee.com/",
          description:
            "Relaxed counter-serve cafe offering artisanal coffee roasts.",
          rating: 4.6,
          reviews: 2341,
        },
      }),
    });
    let fn;
    webBrowsing.plugin.call(webBrowsing).setup({
      introspect: jest.fn(),
      function: (config) => (fn = config),
    });

    const results = JSON.parse(await fn._searchApi("Stumptown Coffee Roasters"));

    expect(results).toEqual([
      {
        title: "Stumptown Coffee Roasters",
        link: "https://www.stumptowncoffee.com/",
        snippet:
          "Relaxed counter-serve cafe offering artisanal coffee roasts.",
        address: "18 W 29th St, New York, NY 10001",
        rating: 4.6,
        reviews: 2341,
      },
    ]);
  });

  it("falls back to local_results when no single place matched", async () => {
    process.env.AGENT_SEARCHAPI_API_KEY = "test-key";
    process.env.AGENT_SEARCHAPI_ENGINE = "google_maps";
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        local_results: [
          {
            title: "Bluestone Lane",
            place_id: "ChIJZ8BlQ2BZwokRAFUEcm_qrcB",
            address: "115 W 30th St, New York, NY 10001",
            website: "https://bluestonelane.com/",
            description: "Australian-inspired cafe chain.",
            rating: 4.5,
            reviews: 1102,
          },
        ],
      }),
    });
    let fn;
    webBrowsing.plugin.call(webBrowsing).setup({
      introspect: jest.fn(),
      function: (config) => (fn = config),
    });

    const results = JSON.parse(await fn._searchApi("Coffee near me"));

    expect(results).toEqual([
      {
        title: "Bluestone Lane",
        link: "https://bluestonelane.com/",
        snippet: "Australian-inspired cafe chain.",
        address: "115 W 30th St, New York, NY 10001",
        rating: 4.5,
        reviews: 1102,
      },
    ]);
  });
});
