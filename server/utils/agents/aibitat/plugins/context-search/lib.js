const { SystemSettings } = require("../../../../../models/systemSettings");
const { safeJsonParse } = require("../../../../http");

/** What `context-search` can search. Each can be turned off on its own. */
const SEARCH_SOURCES = {
  documents: "search-documents",
  memories: "search-memories",
};
const SAVE_MEMORY = "save-memory";

/**
 * Which parts of the skill are on. Read on every call, so turning one off also
 * applies to agent sessions that are already running.
 * @returns {Promise<{documents: boolean, memories: boolean, saveMemory: boolean}>}
 */
async function enabledFeatures() {
  const disabled = safeJsonParse(
    await SystemSettings.getValueOrFallback(
      { label: "disabled_context_search_skills" },
      "[]"
    ),
    []
  );
  return {
    documents: !disabled.includes(SEARCH_SOURCES.documents),
    memories: !disabled.includes(SEARCH_SOURCES.memories),
    saveMemory: !disabled.includes(SAVE_MEMORY),
  };
}

/**
 * Whose memories this agent session can use. In multi-user mode a session with
 * no user (an API key, for example) has no memories of its own.
 * @param {object} invocation
 * @returns {Promise<{allowed: boolean, userId: number|null}>}
 */
async function memoryOwner(invocation) {
  const userId = invocation?.user_id ?? null;
  if (userId !== null) return { allowed: true, userId };
  return { allowed: !(await SystemSettings.isMultiUserMode()), userId };
}

module.exports = { SEARCH_SOURCES, SAVE_MEMORY, enabledFeatures, memoryOwner };
