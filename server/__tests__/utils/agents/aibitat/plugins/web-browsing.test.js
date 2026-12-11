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
});
