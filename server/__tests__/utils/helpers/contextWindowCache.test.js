const {
  ContextWindowCache,
} = require("../../../utils/helpers/contextWindowCache");

describe("ContextWindowCache fetchOne", () => {
  const ttl = 60_000;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(1_700_000_000_000);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const makeCache = (fetchOne) =>
    new ContextWindowCache({
      fetchAll: jest.fn(async () => ({})),
      fetchOne,
      ttl,
    });

  it("caches a reported limit until it expires", async () => {
    const fetchOne = jest.fn(async () => 8192);
    const cache = makeCache(fetchOne);
    await cache.ensure("model-a");
    await cache.ensure("model-a");
    expect(fetchOne).toHaveBeenCalledTimes(1);
    expect(cache.get("model-a")).toBe(8192);
    expect(cache.size).toBe(1);
    jest.setSystemTime(Date.now() + ttl + 1);
    await cache.ensure("model-a");
    expect(fetchOne).toHaveBeenCalledTimes(2);
  });

  it("remembers a null limit for the ttl instead of re-inspecting every time", async () => {
    const fetchOne = jest.fn(async () => null);
    const cache = makeCache(fetchOne);
    await cache.ensure("embed-model");
    await cache.ensure("embed-model");
    await cache.ensure("embed-model");
    expect(fetchOne).toHaveBeenCalledTimes(1);
    expect(cache.get("embed-model")).toBeNull();
    expect(cache.size).toBe(0);
    jest.setSystemTime(Date.now() + ttl + 1);
    await cache.ensure("embed-model");
    expect(fetchOne).toHaveBeenCalledTimes(2);
  });

  it("forgets an expired limit when fetchOne then reports none", async () => {
    const fetchOne = jest
      .fn()
      .mockResolvedValueOnce(8192)
      .mockResolvedValueOnce(null);
    const cache = makeCache(fetchOne);
    await cache.ensure("model-a");
    expect(cache.get("model-a")).toBe(8192);
    jest.setSystemTime(Date.now() + ttl + 1);
    await cache.ensure("model-a");
    expect(cache.get("model-a")).toBeNull();
    expect(cache.size).toBe(0);
  });

  it("does not cache a failed inspection, so the next lookup retries", async () => {
    const fetchOne = jest
      .fn()
      .mockRejectedValueOnce(new Error("connection refused"))
      .mockResolvedValueOnce(4096);
    const cache = makeCache(fetchOne);
    await cache.ensure("model-a");
    expect(cache.get("model-a")).toBeNull();
    await cache.ensure("model-a");
    expect(fetchOne).toHaveBeenCalledTimes(2);
    expect(cache.get("model-a")).toBe(4096);
  });
});
