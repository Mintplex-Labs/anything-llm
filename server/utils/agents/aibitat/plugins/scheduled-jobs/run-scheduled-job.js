const { ScheduledJob } = require("../../../../../models/scheduledJob");
const { BackgroundService } = require("../../../../BackgroundWorkers");
const { ScheduledJobRun } = require("../../../../../models/scheduledJobRun");
const {
  RUN_WAIT_MS,
  isInFlight,
  renderRunOutput,
  waitForRun,
} = require("./lib");

module.exports.RunScheduledJob = {
  name: "run-scheduled-job",
  plugin: function () {
    return {
      name: "run-scheduled-job",
      setup(aibitat) {
        aibitat.function({
          super: aibitat,
          name: this.name,
          description:
            "Run one of the user's Scheduled Jobs right now, outside of its schedule, and return what it produced. " +
            "Find the `jobId` with the read-scheduled-jobs tool (`action: 'list'`) first - never guess it. " +
            "A run that takes longer than a minute keeps going in the background: you get its run id back and can read the output later with read-scheduled-jobs.",
          examples: [
            {
              prompt: "Run the inbox summary job now",
              call: JSON.stringify({ jobId: 3 }),
            },
          ],
          parameters: {
            $schema: "http://json-schema.org/draft-07/schema#",
            type: "object",
            properties: {
              jobId: {
                type: "number",
                description:
                  "The id of the scheduled job to run, from the read-scheduled-jobs tool.",
              },
            },
            required: ["jobId"],
            additionalProperties: false,
          },
          handler: async function (args = {}) {
            try {
              this.super.handlerProps.log(`Using the run-scheduled-job tool.`);
              return await this.execute(args);
            } catch (error) {
              this.super.handlerProps.log(
                `run-scheduled-job error: ${error.message}`
              );
              this.super.introspect(
                `${this.caller}: Failed to run scheduled job: ${error.message}`
              );
              return `There was an error running the scheduled job: ${error.message}`;
            }
          },

          execute: async function ({ jobId }) {
            const job = await ScheduledJob.get({ id: Number(jobId) });
            if (!job)
              return `No scheduled job has the id ${jobId}. Use the read-scheduled-jobs tool with \`action: 'list'\` to find job ids.`;

            // A run can have real effects, such as sending an email.
            if (this.super.requestToolApproval) {
              const approval = await this.super.requestToolApproval({
                skillName: this.name,
                payload: { name: job.name, prompt: job.prompt },
                description: `Run scheduled job "${job.name}" now`,
              });
              if (!approval.approved) {
                this.super.introspect(
                  `${this.caller}: User rejected the ${this.name} request.`
                );
                return approval.message;
              }
            }

            const run = await new BackgroundService().enqueueScheduledJob(
              job.id
            );
            if (!run) return await this.notQueuedMessage(job);

            this.super.introspect(
              `${this.caller}: Started run #${run.id} of scheduled job "${job.name}", waiting for it to finish.`
            );
            const latest = await waitForRun(
              run,
              () => this.super.abortController.signal.aborted
            );
            // Deleting a job deletes its runs with it.
            if (!latest)
              return `Run #${run.id} of scheduled job "${job.name}" no longer exists, because the job was deleted while it was running.`;

            // Sent live, and registered as a pending output so it is saved with the chat.
            const cardPayload = {
              jobId: job.id,
              jobName: job.name,
              runId: run.id,
              status: latest.status,
            };
            this.super.socket?.send?.("scheduledJobRun", cardPayload);
            if (!Array.isArray(this.super._pendingOutputs))
              this.super._pendingOutputs = [];
            this.super._pendingOutputs.push({
              type: "scheduledJobRun",
              payload: cardPayload,
            });

            if (isInFlight(latest))
              return `Started run #${run.id} of scheduled job "${job.name}" (#${job.id}). It had not finished after ${RUN_WAIT_MS / 1000} seconds and is still running in the background. Tell the user it is running, and when they ask for the result use the read-scheduled-jobs tool with \`runId: ${run.id}\`.`;

            return await renderRunOutput(latest);
          },

          /**
           * @param {import("@prisma/client").scheduled_jobs} job - As it was before the approval prompt.
           * @returns {Promise<string>} Why no run was queued for the job.
           */
          notQueuedMessage: async function (job) {
            const [current, inFlight] = await Promise.all([
              ScheduledJob.get({ id: job.id }),
              ScheduledJobRun.get({
                jobId: job.id,
                status: { in: ScheduledJobRun.nonTerminalStatuses },
              }),
            ]);
            if (!current)
              return `Scheduled job "${job.name}" (#${job.id}) no longer exists, so it was not run.`;
            if (inFlight)
              return `Scheduled job "${job.name}" (#${job.id}) already has a run in progress (run #${inFlight.id}), so another one was not queued. Use the read-scheduled-jobs tool with \`runId: ${inFlight.id}\` to check on it.`;
            return `Scheduled job "${job.name}" (#${job.id}) could not be queued. Ask the user to try again from Settings > Scheduled Jobs.`;
          },
        });
      },
    };
  },
};
