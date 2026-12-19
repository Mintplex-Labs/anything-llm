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

describe("web-browsing Serper search", () => {
  const originalFetch = global.fetch;
  const originalEnv = { ...process.env };

  afterEach(() => {
    global.fetch = originalFetch;
    process.env = { ...originalEnv };
  });

  const setupFunction = () => {
    let fn;
    webBrowsing.plugin.call(webBrowsing).setup({
      introspect: jest.fn(),
      function: (config) => (fn = config),
    });
    return fn;
  };

  const mockSearchResponse = () =>
    jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        organic: [
          {
            title: "Coffee",
            link: "https://example.com",
            snippet: "A shop",
          },
        ],
      }),
    });

  it("posts to the hosted Serper endpoint by default", async () => {
    process.env.AGENT_SERPER_DEV_KEY = "test-key";
    delete process.env.AGENT_SERPER_DEV_BASE_URL;
    global.fetch = mockSearchResponse();

    await setupFunction()._serperDotDev("Coffee");

    expect(global.fetch).toHaveBeenCalledWith(
      "https://google.serper.dev/search",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ "X-API-KEY": "test-key" }),
      })
    );
  });

  it("uses AGENT_SERPER_DEV_BASE_URL and drops its trailing slashes", async () => {
    process.env.AGENT_SERPER_DEV_KEY = "test-key";
    process.env.AGENT_SERPER_DEV_BASE_URL = " https://search.example.com/v1/// ";
    global.fetch = mockSearchResponse();

    await setupFunction()._serperDotDev("Coffee");

    expect(global.fetch).toHaveBeenCalledWith(
      "https://search.example.com/v1/search",
      expect.any(Object)
    );
  });
});
