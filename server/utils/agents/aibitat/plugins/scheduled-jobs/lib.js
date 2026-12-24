/**
 * Shared helpers for the scheduled job tools: writing a schedule and a run out
 * as text for the agent, and waiting for a run a tool started.
 */
const { ScheduledJobRun } = require("../../../../../models/scheduledJobRun");
const { safeJsonParse } = require("../../../../http");
const { convertCronUtcToLocal } = require("./cronUtils");

/** A run's response can be far longer than a chat's context window. */
const MAX_RUN_OUTPUT_CHARS = 8_000;

/** Runs can take minutes, and the chat is blocked while a tool waits for one. */
const RUN_WAIT_MS = 60_000;
const RUN_POLL_INTERVAL_MS = 2_000;

/**
 * @param {Date|string|null} date
 * @param {string} [fallback] - Used when the date is not set.
 * @returns {string} ISO date string.
 */
function formatDate(date, fallback = "never") {
  return date ? new Date(date).toISOString() : fallback;
}

/**
 * @param {string} cron - 5-field cron expression in UTC.
 * @param {string} timezone - IANA timezone of the user.
 * @returns {string} The schedule in local time, or in UTC when it has no single local expression.
 */
function localSchedule(cron, timezone) {
  const localCron = convertCronUtcToLocal(cron, timezone);
  return localCron ? `\`${localCron}\` (${timezone})` : `\`${cron}\` (UTC)`;
}

/**
 * @param {{status: string}} run
 * @returns {boolean}
 */
function isInFlight(run) {
  return ScheduledJobRun.nonTerminalStatuses.includes(run.status);
}

/**
 * @param {import("@prisma/client").scheduled_job_runs} run
 * @returns {string} One line describing the run, without its output.
 */
function runSummary(run) {
  const error = run.error ? `, error: ${run.error}` : "";
  return `Run #${run.id}: ${run.status}, started ${formatDate(
    run.startedAt
  )}, completed ${formatDate(run.completedAt, "not yet")}${error}`;
}

/**
 * @param {{toolName: string}[]} toolCalls
 * @returns {string} The tools a run called, with how often each was called.
 */
function traceSummary(toolCalls = []) {
  if (!Array.isArray(toolCalls) || toolCalls.length === 0)
    return "No tools were called.";
  const counts = {};
  for (const { toolName } of toolCalls)
    counts[toolName] = (counts[toolName] || 0) + 1;
  return `Tools called: ${Object.entries(counts)
    .map(([name, count]) => (count > 1 ? `${name} (x${count})` : name))
    .join(", ")}.`;
}

/**
 * Marks a finished run as read, since the agent is about to show it to the user.
 * @param {import("@prisma/client").scheduled_job_runs} run
 * @returns {Promise<string>} The run's response text, then which tools it called.
 */
async function renderRunOutput(run) {
  if (isInFlight(run))
    return `${runSummary(run)}\n\nThe run has not finished, so it has no output yet.`;

  await ScheduledJobRun.markRead(run.id);
  // Only a completed run stores a result.
  const result = safeJsonParse(run.result, null);
  if (!result) return runSummary(run);

  const text = String(result.text || "");
  const output =
    text.length > MAX_RUN_OUTPUT_CHARS
      ? `${text.slice(0, MAX_RUN_OUTPUT_CHARS)}\n\n[Output cut to the first ${MAX_RUN_OUTPUT_CHARS} of ${text.length} characters. The full output is in Settings > Scheduled Jobs > View Runs.]`
      : text;
  return `${runSummary(run)}\n\nResponse:\n${
    output || "The run finished without any response text."
  }\n\n${traceSummary(result.toolCalls)}`;
}

/**
 * Polls a run until it finishes, the wait runs out or the chat is aborted.
 * @param {import("@prisma/client").scheduled_job_runs} run - The run as it was queued.
 * @param {() => boolean} [aborted] - Returns true once the chat was aborted.
 * @returns {Promise<import("@prisma/client").scheduled_job_runs|null>} The run
 *   as last seen, which is still in flight when the wait ran out, or null when
 *   the run no longer exists because its job was deleted.
 */
async function waitForRun(run, aborted = () => false) {
  const deadline = Date.now() + RUN_WAIT_MS;
  let latest = run;
  while (Date.now() < deadline && !aborted()) {
    await new Promise((resolve) => setTimeout(resolve, RUN_POLL_INTERVAL_MS));
    latest = await ScheduledJobRun.get({ id: Number(run.id) });
    if (!latest || !isInFlight(latest)) return latest;
  }
  return latest;
}

module.exports = {
  MAX_RUN_OUTPUT_CHARS,
  RUN_WAIT_MS,
  formatDate,
  localSchedule,
  isInFlight,
  runSummary,
  renderRunOutput,
  waitForRun,
};
