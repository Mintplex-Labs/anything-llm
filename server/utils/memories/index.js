/**
 * Memory Injection
 *
 * Used by chat handlers (streaming, sync, API) to enrich the system prompt with
 * the user's stored memories so the model has the user's context at every turn.
 *
 * Exports `promptWithMemories(opts)`. Given a base system prompt, it looks up
 * the user's global + workspace memories, reranks the workspace set against
 * the current prompt + recent history (only when there are more than
 * Memory.MAX_INJECTED_WORKSPACE_LIMIT to choose from), formats the selected memories as
 * a markdown section, and appends it to the system prompt. Returns the
 * original prompt unchanged when the user has no memories.
 *
 * Also exports `searchMemories(opts)`, which the agent's context search uses to
 * find the memories that match a query.
 */
const { Memory } = require("../../models/memory");

/**
 * Lowest reranker score for a memory to count as a match in a search. Scores sit
 * in a narrow band: unrelated memories score up to 0.3, and a loosely worded
 * match can be as low as 0.2, so the cutoff leaves out a weak match rather than
 * return an unrelated memory.
 */
const MIN_SEARCH_SCORE = 0.3;

/**
 * Fetches and formats relevant memories for injection into the system prompt.
 * Returns global memories (up to 5) + top 5 workspace memories (reranked if >5 exist).
 * @param {number|null} userId
 * @param {number} workspaceId
 * @param {string} prompt - The current user message
 * @param {object[]} rawHistory - Recent chat history objects with .prompt field
 * @returns {Promise<string>} Formatted memory section or empty string
 */
async function getMemoriesForPrompt(userId, workspaceId, prompt, rawHistory) {
  try {
    const [globalMemories, workspaceMemories] = await Promise.all([
      Memory.globalForUser(userId ?? null),
      // Scheduled jobs have no workspace
      workspaceId ? Memory.forUserWorkspace(userId ?? null, workspaceId) : [],
    ]);

    if (globalMemories.length === 0 && workspaceMemories.length === 0)
      return "";

    let selectedWorkspace = workspaceMemories;
    if (workspaceMemories.length > Memory.MAX_INJECTED_WORKSPACE_LIMIT) {
      const hasContext = prompt?.trim() || rawHistory?.length > 0;
      selectedWorkspace = hasContext
        ? await rerankMemories(workspaceMemories, prompt, rawHistory)
        : workspaceMemories.slice(0, Memory.MAX_INJECTED_WORKSPACE_LIMIT);
    }

    const injectedIds = [
      ...globalMemories.map((m) => m.id),
      ...selectedWorkspace.map((m) => m.id),
    ];
    Memory.updateLastUsed(injectedIds);

    return formatMemories(globalMemories, selectedWorkspace);
  } catch (error) {
    console.error("[Memory Injection] Error:", error.message);
    return "";
  }
}

/**
 * Scores memories against a query and returns the best matches, best first.
 * @param {object[]} memories
 * @param {string} query
 * @returns {Promise<{memory: object, score: number}[]>}
 */
async function rankMemories(memories, query) {
  const {
    NativeEmbeddingReranker,
  } = require("../EmbeddingRerankers/native/index.js");
  const reranked = await new NativeEmbeddingReranker().rerank(
    query,
    memories.map((m) => ({ text: m.content })),
    { topK: Memory.MAX_INJECTED_WORKSPACE_LIMIT }
  );
  return reranked.map((r) => ({
    memory: memories[r.rerank_corpus_id],
    score: r.rerank_score,
  }));
}

/**
 * Finds the user's global and workspace memories that match a query.
 * @param {Object} opts
 * @param {number|null} opts.userId
 * @param {number} opts.workspaceId
 * @param {string} opts.query
 * @returns {Promise<object[]>} Matching memories, best first
 */
async function searchMemories({ userId, workspaceId, query }) {
  const memories = (
    await Promise.all([
      Memory.globalForUser(userId),
      Memory.forUserWorkspace(userId, workspaceId),
    ])
  ).flat();
  if (memories.length === 0) return [];

  const matches = (await rankMemories(memories, query))
    .filter(({ score }) => score >= MIN_SEARCH_SCORE)
    .map(({ memory }) => memory);
  Memory.updateLastUsed(matches.map((m) => m.id));
  return matches;
}

/**
 * Reranks workspace memories against the current prompt + recent history.
 * Falls back to most recently created memories if reranker fails.
 * @param {object[]} memories
 * @param {string} prompt
 * @param {object[]} rawHistory
 * @returns {Promise<object[]>}
 */
async function rerankMemories(memories, prompt, rawHistory) {
  try {
    const recentMessages = (rawHistory || [])
      .slice(-3)
      .map((m) => m.prompt)
      .filter(Boolean)
      .join(" ");
    const query = `${prompt} ${recentMessages}`.trim();
    return (await rankMemories(memories, query)).map(({ memory }) => memory);
  } catch (error) {
    console.error(
      "[Memory Injection] Reranker failed, falling back to recent:",
      error.message
    );
    return memories.slice(0, Memory.MAX_INJECTED_WORKSPACE_LIMIT);
  }
}

/**
 * Formats global and workspace memories into a prompt section string.
 * @param {object[]} globalMemories
 * @param {object[]} workspaceMemories
 * @returns {string}
 */
function formatMemories(globalMemories, workspaceMemories) {
  const lines = [];
  for (const m of globalMemories) lines.push(`- ${m.content}`);
  for (const m of workspaceMemories) lines.push(`- ${m.content}`);
  if (lines.length === 0) return "";
  return `## Things I Remember About You\n${lines.join("\n")}`;
}

/**
 * Appends any relevant memories onto a base system prompt.
 * @param {Object} opts
 * @param {string} opts.systemPrompt - The base system prompt
 * @param {number|null} opts.userId
 * @param {number} opts.workspaceId
 * @param {string} [opts.prompt] - Current user message (used for reranking)
 * @param {object[]} [opts.rawHistory] - Recent chat history (used for reranking)
 * @returns {Promise<string>} The system prompt with memories appended (if any)
 */
async function promptWithMemories({
  systemPrompt,
  userId,
  workspaceId,
  prompt = "",
  rawHistory = [],
}) {
  const memoriesContext = await getMemoriesForPrompt(
    userId,
    workspaceId,
    prompt,
    rawHistory
  );
  return memoriesContext
    ? `${systemPrompt}\n\n${memoriesContext}`
    : systemPrompt;
}

module.exports = { promptWithMemories, searchMemories };
