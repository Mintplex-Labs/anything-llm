const DEFAULT_MAX_ENTRIES = 100;
/** @type {Map<string, {expiresAt: number, value: any}>} */
const cache = new Map();

/**
 * Short-lived cache for agent web search and scraping results, so a repeated
 * query or URL skips the network. Off unless AGENT_WEB_CACHE_TTL_MS is set.
 * Holds at most AGENT_WEB_CACHE_MAX_ENTRIES entries (default 100), dropping
 * the oldest first.
 */
const webCache = {
  /**
   * @param {string} key
   * @returns {any|null} The cached value, or null if missing or expired.
   */
  get(key) {
    const cached = cache.get(key);
    if (cached?.expiresAt > Date.now()) return cached.value;
    cache.delete(key);
    return null;
  },

  /**
   * @param {string} key
   * @param {any} value
   */
  set(key, value) {
    const ttl = Number(process.env.AGENT_WEB_CACHE_TTL_MS);
    if (!(ttl > 0)) return;
    cache.set(key, { expiresAt: Date.now() + ttl, value });
    const maxEntries = Number(process.env.AGENT_WEB_CACHE_MAX_ENTRIES);
    const limit = maxEntries > 0 ? Math.floor(maxEntries) : DEFAULT_MAX_ENTRIES;
    while (cache.size > limit) cache.delete(cache.keys().next().value);
  },
};

module.exports = { webCache };
