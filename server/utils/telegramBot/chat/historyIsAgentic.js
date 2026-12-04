/**
 * Check if the history is agentic by checking if any saved prompt starts with "@agent"
 * so that "chat" mode workspaces can still carry on with agentic conversations
 * otherwise this is handled with "automatic" mode.
 * @param {'chat' | 'automatic' | 'query'} chatMode - The chat mode.
 * @param {{prompt?: string}[]} rawHistory - Saved chat rows.
 * @returns {boolean} - True if the history is agentic, false otherwise.
 */
function historyIsAgentic(chatMode, rawHistory = []) {
  if (chatMode !== "chat") return false;
  return rawHistory.some(
    (row) => typeof row?.prompt === "string" && row.prompt.startsWith("@agent")
  );
}

module.exports = { historyIsAgentic };
