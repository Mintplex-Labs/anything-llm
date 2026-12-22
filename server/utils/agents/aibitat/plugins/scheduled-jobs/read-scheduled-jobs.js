const { ScheduledJob } = require("../../../../../models/scheduledJob");
const { ScheduledJobRun } = require("../../../../../models/scheduledJobRun");
const { UserMetaCache } = require("../../../../userLocale");
const { safeJsonParse } = require("../../../../http");
const {
  formatDate,
  localSchedule,
  runSummary,
  renderRunOutput,
} = require("./lib");

const RECENT_RUNS_LIMIT = 10;

module.exports.ReadScheduledJobs = {
  name: "read-scheduled-jobs",
  plugin: function () {
    return {
      name: "read-scheduled-jobs",
      setup(aibitat) {
        aibitat.function({
          super: aibitat,
          name: this.name,
          description:
            "Look up the user's Scheduled Jobs and what their runs produced. " +
            "Use `action: 'list'` to see every job with its id, schedule, next and last run times and last run status. " +
            "Use `action: 'get'` with a `jobId` for a job's prompt, tools and most recent runs, or with a `runId` for the output of that run. " +
            "Always find ids through this tool, never guess them.",
          examples: [
            {
              prompt: "What scheduled jobs do I have?",
              call: JSON.stringify({ action: "list" }),
            },
            {
              prompt: "Show me the inbox summary job",
              call: JSON.stringify({ action: "get", jobId: 3 }),
            },
            {
              prompt: "What did that job do last time?",
              call: JSON.stringify({ action: "get", runId: 42 }),
            },
          ],
          parameters: {
            $schema: "http://json-schema.org/draft-07/schema#",
            type: "object",
            properties: {
              action: {
                type: "string",
                enum: ["list", "get"],
                description:
                  "`list` returns every scheduled job. `get` returns one job (with `jobId`) or the output of one run (with `runId`).",
              },
              jobId: {
                type: "number",
                description:
                  "The id of a scheduled job, from `action: 'list'`.",
              },
              runId: {
                type: "number",
                description:
                  "The id of a run, from `action: 'get'` with a `jobId`. Returns that run's output.",
              },
            },
            required: ["action"],
            additionalProperties: false,
          },
          handler: async function (args = {}) {
            try {
              this.super.handlerProps.log(
                `Using the read-scheduled-jobs tool.`
              );
              return await this.execute(args);
            } catch (error) {
              this.super.handlerProps.log(
                `read-scheduled-jobs error: ${error.message}`
              );
              this.super.introspect(
                `${this.caller}: Failed to read scheduled jobs: ${error.message}`
              );
              return `There was an error reading scheduled jobs: ${error.message}`;
            }
          },

          execute: async function ({ action, jobId, runId }) {
            if (action === "list") return await this.listJobs();
            if (action !== "get")
              return "`action` must be either 'list' or 'get'.";
            if (runId) return await this.getRun(jobId, runId);
            if (jobId) return await this.getJob(jobId);
            return "The 'get' action needs a `jobId` or a `runId`. Use `action: 'list'` to find job ids.";
          },

          timezone: function () {
            const userId = this.super.handlerProps.invocation?.user_id ?? null;
            return UserMetaCache.get(userId).timezone;
          },

          listJobs: async function () {
            this.super.introspect(`${this.caller}: Listing scheduled jobs`);
            const jobs = await ScheduledJob.where({}, null, null, {
              runs: { take: 1, orderBy: { startedAt: "desc" } },
            });
            if (jobs.length === 0) return "There are no scheduled jobs.";

            const timezone = this.timezone();
            return jobs
              .map(({ runs, ...job }) => {
                const lastRun = runs[0]
                  ? `${runs[0].status} (run #${runs[0].id})`
                  : "none";
                return [
                  `#${job.id} "${job.name}"`,
                  `  enabled: ${job.enabled ? "yes" : "no"}`,
                  `  schedule: ${localSchedule(job.schedule, timezone)}`,
                  `  next run: ${job.enabled ? formatDate(job.nextRunAt, "unknown") : "none, the job is disabled"}`,
                  `  last run: ${formatDate(job.lastRunAt)}`,
                  `  last run status: ${lastRun}`,
                ].join("\n");
              })
              .join("\n\n");
          },

          getJob: async function (jobId) {
            const [job, runs] = await Promise.all([
              ScheduledJob.get({ id: Number(jobId) }),
              ScheduledJobRun.where(
                { jobId: Number(jobId) },
                RECENT_RUNS_LIMIT,
                { startedAt: "desc" }
              ),
            ]);
            if (!job)
              return `No scheduled job has the id ${jobId}. Use \`action: 'list'\` to find job ids.`;

            this.super.introspect(
              `${this.caller}: Reading scheduled job "${job.name}"`
            );
            const tools = safeJsonParse(job.tools, []);
            return [
              `#${job.id} "${job.name}"`,
              `enabled: ${job.enabled ? "yes" : "no"}`,
              `schedule: ${localSchedule(job.schedule, this.timezone())}`,
              `tools: ${tools?.length ? tools.join(", ") : "none"}`,
              `prompt: ${job.prompt}`,
              "",
              runs.length
                ? `Most recent runs, newest first (pass a run id as \`runId\` to read its output):\n${runs.map(runSummary).join("\n")}`
                : "This job has not run yet.",
            ].join("\n");
          },

          getRun: async function (jobId, runId) {
            const run = await ScheduledJobRun.get({
              id: Number(runId),
              ...(jobId ? { jobId: Number(jobId) } : {}),
            });
            if (!run)
              return `No run has the id ${runId}${jobId ? ` for job ${jobId}` : ""}. Use \`action: 'get'\` with a \`jobId\` to find run ids.`;

            this.super.introspect(
              `${this.caller}: Reading scheduled job run #${run.id}`
            );
            return await renderRunOutput(run);
          },
        });
      },
    };
  },
};
