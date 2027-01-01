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
  function setupSerpApi() {
    const log = jest.fn();
    let fn;
    webBrowsing.plugin.call(webBrowsing).setup({
      introspect: jest.fn(),
      handlerProps: { log },
      function: (config) => (fn = config),
    });
    return { fn, log };
  }

  it.each([undefined, "google_light", "search_index"])(
    "reads organic results with the %s engine",
    async (engine) => {
      process.env.AGENT_SERPAPI_API_KEY = "test-key";
      if (engine) process.env.AGENT_SERPAPI_ENGINE = engine;
      else delete process.env.AGENT_SERPAPI_ENGINE;
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          organic_results: [
            { title: "Example", link: "https://example.com/", snippet: "Text" },
          ],
        }),
      });
      const { fn } = setupSerpApi();

      const results = JSON.parse(await fn._serpApi("Example"));

      expect(results).toEqual([
        { title: "Example", link: "https://example.com/", snippet: "Text" },
      ]);
      const { searchParams } = new URL(global.fetch.mock.calls[0][0]);
      expect(searchParams.get("engine")).toBe(engine ?? "google");
      expect(searchParams.get("source")).toBe("anything-llm");
    }
  );

  it.each([
    ["a Success status", { status: "Success" }],
    ["no status", undefined],
  ])("reports no results for an empty search with %s", async (_, metadata) => {
    process.env.AGENT_SERPAPI_API_KEY = "test-key";
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        search_metadata: metadata,
        error: "Google hasn't returned any results for this query.",
      }),
    });
    const { fn, log } = setupSerpApi();

    expect(await fn._serpApi("zzzz")).toBe(
      "No information was found online for the search query."
    );
    expect(log).not.toHaveBeenCalled();
  });

  it.each([
    [
      "an error sent with HTTP 200",
      {
        ok: true,
        json: async () => ({
          search_metadata: { status: "Error" },
          error: "Invalid API key.",
        }),
      },
      "Invalid API key.",
    ],
    [
      "an HTTP failure",
      { ok: false, status: 401, statusText: "Unauthorized" },
      "HTTP 401 Unauthorized",
    ],
  ])("returns the error for %s", async (_, response, message) => {
    process.env.AGENT_SERPAPI_API_KEY = "test-key";
    global.fetch = jest.fn().mockResolvedValue(response);
    const { fn, log } = setupSerpApi();

    expect(await fn._serpApi("Example")).toBe(
      `There was an error searching for content. ${message}`
    );
    expect(log).toHaveBeenCalledWith(`SerpApi Error: ${message}`);
  });
});
