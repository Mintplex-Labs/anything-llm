const { log, conclude } = require("./helpers/index.js");
const { SystemSettings } = require("../models/systemSettings");
const { EventLogs } = require("../models/eventLogs");
const { enforceRetentionPolicy } = require("../utils/retention");

(async () => {
  try {
    // A single-user instance only holds its owner's data, so there is no policy to enforce.
    if (!(await SystemSettings.isMultiUserMode())) return;

    const policy = await SystemSettings.retentionPolicy();
    if (!policy.chats.enabled && !policy.eventLogs.enabled) return;
    // Removal cannot be undone, so settings that would not pass validation
    // today (e.g. edited in the database) stop the run instead of being trusted.
    SystemSettings.retentionSettingsFrom(policy);

    const { errors, ...removed } = await enforceRetentionPolicy(policy);
    for (const error of errors) log(`Failed to enforce retention on ${error}`);
    log(
      `Retention policy enforced. Workspace chats: ${removed.workspaceChats.truncated} truncated, ${removed.workspaceChats.deleted} deleted. Embed chats: ${removed.embedChats.truncated} truncated, ${removed.embedChats.deleted} deleted. Event logs: ${removed.eventLogs.deleted} deleted.`
    );
    const total =
      removed.workspaceChats.truncated +
      removed.workspaceChats.deleted +
      removed.embedChats.truncated +
      removed.embedChats.deleted +
      removed.eventLogs.deleted;
    if (total > 0)
      await EventLogs.logEvent("retention_policy_enforced", removed);
  } catch (error) {
    console.error(error);
    log(`Error enforcing retention policy: ${error.message}`);
  } finally {
    conclude();
  }
})();
