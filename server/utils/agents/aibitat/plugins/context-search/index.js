const { ContextSearch } = require("./search.js");
const { SaveMemory } = require("./save-memory.js");
const { SEARCH_SOURCES, SAVE_MEMORY, enabledFeatures } = require("./lib.js");

const contextSearch = {
  name: "context-search",
  startupConfig: {
    params: {},
  },
  plugin: [ContextSearch, SaveMemory],
  // What can be turned off on its own. The search tool stays while it has a source.
  toggles: [...Object.values(SEARCH_SOURCES), SAVE_MEMORY],

  /**
   * The tools to load, given which parts of the skill are on.
   * @returns {Promise<string[]>} `parent#child` identifiers
   */
  enabledTools: async function () {
    const { documents, memories, saveMemory } = await enabledFeatures();
    const tools = [];
    if (documents || memories) tools.push(ContextSearch);
    if (saveMemory) tools.push(SaveMemory);
    return tools.map((tool) => `${this.name}#${tool.name}`);
  },
};

module.exports = {
  contextSearch,
};
