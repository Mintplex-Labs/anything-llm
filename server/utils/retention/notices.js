/**
 * What is shown in place of the content of a chat that the retention policy
 * truncated. Kept apart from the enforcement code so reading chat history does
 * not load the database client. Never sent to the LLM.
 */
const REMOVED_PROMPT_NOTICE =
  "This prompt was removed due to your admin's retention policy.";
const REMOVED_RESPONSE_NOTICE =
  "This chat was removed due to your admin's retention policy.";

module.exports = { REMOVED_PROMPT_NOTICE, REMOVED_RESPONSE_NOTICE };
