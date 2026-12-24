const { CreateScheduledJob } = require("./create-scheduled-job.js");
const { ReadScheduledJobs } = require("./read-scheduled-jobs.js");
const { RunScheduledJob } = require("./run-scheduled-job.js");

const scheduledJobsAgent = {
  name: "scheduled-jobs-agent",
  startupConfig: {
    params: {},
  },
  plugin: [CreateScheduledJob, ReadScheduledJobs, RunScheduledJob],
};

module.exports = {
  scheduledJobsAgent,
};
