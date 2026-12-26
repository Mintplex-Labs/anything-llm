/* eslint-env jest */
jest.mock("../../../../../models/systemSettings", () => ({
  SystemSettings: { get: jest.fn() },
}));

const { SystemSettings } = require("../../../../../models/systemSettings");
const {
  webBrowsing,
} = require("../../../../../utils/agents/aibitat/plugins/web-browsing.js");

describe("web-browsing SerpApi search", () => {
  const originalEnv = { ...process.env };
  let fetch;
  let fn;
  let log;

  beforeEach(() => {
    process.env.AGENT_SERPAPI_API_KEY = "test-key";
    delete process.env.AGENT_SERPAPI_ENGINE;
    SystemSettings.get.mockResolvedValue({ value: "serpapi" });
    fetch = jest.spyOn(global, "fetch");
    log = jest.fn();
    webBrowsing.plugin.call(webBrowsing).setup({
      introspect: jest.fn(),
      handlerProps: { log },
      function: (config) => (fn = config),
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  it.each([undefined, "search_index", "google_light"])(
    "returns organic results with SerpApi engine %s",
    async (engine) => {
      if (engine) process.env.AGENT_SERPAPI_ENGINE = engine;
      const timeout = jest.spyOn(AbortSignal, "timeout");
      const expected = {
        title: "Example page",
        link: "https://example.com/",
        snippet: "Example text",
      };
      fetch.mockResolvedValue(
        Response.json({ organic_results: [{ position: 1, ...expected }] })
      );

      const query = `Example search (${engine ?? "default"})`;
      const result = await fn.handler({ query });

      expect(JSON.parse(result)).toEqual([expected]);
      const [url, options] = fetch.mock.calls[0];
      const { searchParams } = new URL(url);
      expect(searchParams.get("engine")).toBe(engine ?? "google");
      expect(searchParams.get("q")).toBe(query);
      expect(searchParams.get("source")).toBe("anything-llm");
      expect(timeout).toHaveBeenCalledWith(30_000);
      expect(options.signal).toBe(timeout.mock.results[0].value);
    }
  );

  it.each(["Success", undefined])(
    "treats the provider's empty-results error as no results with status %s",
    async (status) => {
      fetch.mockResolvedValue(
        Response.json({
          search_metadata: status ? { status } : undefined,
          error: "Google hasn't returned any results for this query.",
        })
      );

      const result = await fn.handler({ query: `No matching pages (${status})` });

      expect(result).toBe(
        "No information was found online for the search query."
      );
      expect(log).not.toHaveBeenCalled();
    }
  );

  it.each([
    ["fetch rejection", (message) => Promise.reject(new Error(message))],
    [
      "HTTP failure",
      async (message) => new Response(null, { status: 401, statusText: message }),
    ],
    [
      "HTTP 200 provider error",
      async (message) =>
        Response.json({ search_metadata: { status: "Error" }, error: message }),
    ],
  ])("redacts the API key on %s", async (failure, respond) => {
    const key = "test +/key~";
    process.env.AGENT_SERPAPI_API_KEY = key;
    const keyVariants = [key, "test%20%2B%2Fkey~", "test+%2B%2Fkey%7E"];
    fetch.mockImplementation(() =>
      respond(`Invalid credentials: ${keyVariants.join(", ")}`)
    );

    const result = await fn.handler({ query: `Error case: ${failure}` });

    expect(result).toContain("Invalid credentials");
    expect(log).toHaveBeenCalledWith(
      expect.stringContaining("Invalid credentials")
    );
    for (const variant of keyVariants) {
      expect(result).not.toContain(variant);
      expect(log).not.toHaveBeenCalledWith(expect.stringContaining(variant));
    }
  });

  it("reads the google engine's local pack from local_results.places", async () => {
    process.env.AGENT_SERPAPI_ENGINE = "google";
    fetch.mockResolvedValue({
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

    const results = JSON.parse(await fn.handler({ query: "Coffee" }));

    expect(results).toEqual([
      { title: "Bluestone Lane", website: "https://bluestonelane.com/" },
    ]);
  });

  it("reads the google_maps engine's single place from place_results", async () => {
    process.env.AGENT_SERPAPI_ENGINE = "google_maps";
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        place_results: {
          title: "Stumptown Coffee Roasters",
          address: "18 W 29th St, New York, NY 10001",
          website: "https://www.stumptowncoffee.com/",
        },
      }),
    });

    const results = JSON.parse(
      await fn.handler({ query: "Stumptown Coffee Roasters" })
    );

    expect(results).toEqual([
      {
        title: "Stumptown Coffee Roasters",
        address: "18 W 29th St, New York, NY 10001",
        website: "https://www.stumptowncoffee.com/",
      },
    ]);
  });
});
