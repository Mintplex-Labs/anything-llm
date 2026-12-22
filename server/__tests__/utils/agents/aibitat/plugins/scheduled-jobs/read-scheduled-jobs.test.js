/* eslint-env jest */
jest.mock("../../../../../../models/scheduledJob", () => ({
  ScheduledJob: { where: jest.fn(), get: jest.fn() },
}));
jest.mock("../../../../../../models/scheduledJobRun", () => ({
  ScheduledJobRun: {
    nonTerminalStatuses: ["queued", "running"],
    where: jest.fn(),
    get: jest.fn(),
    markRead: jest.fn(),
  },
}));
jest.mock("../../../../../../utils/userLocale", () => ({
  UserMetaCache: { get: jest.fn(() => ({ timezone: "America/New_York" })) },
}));

const { ScheduledJob } = require("../../../../../../models/scheduledJob");
const { ScheduledJobRun } = require("../../../../../../models/scheduledJobRun");
const {
  ReadScheduledJobs,
} = require("../../../../../../utils/agents/aibitat/plugins/scheduled-jobs/read-scheduled-jobs");
const {
  MAX_RUN_OUTPUT_CHARS,
} = require("../../../../../../utils/agents/aibitat/plugins/scheduled-jobs/lib");

// New York is UTC-4 on this date.
const NOW = new Date("2026-09-30T12:00:00Z");

const JOB = {
  id: 3,
  name: "Inbox summary",
  prompt: "Summarize my unread inbox emails.",
  tools: JSON.stringify(["gmail-agent#gmail-get-inbox"]),
  schedule: "0 13 * * 1-5",
  enabled: true,
  lastRunAt: new Date("2026-09-29T13:00:00Z"),
  nextRunAt: new Date("2026-09-30T13:00:00Z"),
};

function makeRun(overrides = {}) {
  return {
    id: 42,
    jobId: JOB.id,
    status: "completed",
    result: JSON.stringify({
      text: "You have 2 unread emails.",
      toolCalls: [
        { toolName: "gmail-get-inbox" },
        { toolName: "gmail-get-inbox" },
        { toolName: "web-scraping" },
      ],
    }),
    error: null,
    startedAt: new Date("2026-09-29T13:00:00Z"),
    completedAt: new Date("2026-09-29T13:01:00Z"),
    readAt: null,
    ...overrides,
  };
}

function setupPlugin() {
  const aibitat = {
    introspect: jest.fn(),
    handlerProps: { log: jest.fn(), invocation: { user_id: null } },
    function: (config) => (aibitat._fn = config),
  };
  ReadScheduledJobs.plugin().setup(aibitat);
  return aibitat._fn.handler.bind(aibitat._fn);
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers({ now: NOW });
});
afterEach(() => jest.useRealTimers());

describe("read-scheduled-jobs: list", () => {
  it("lists each job with its local schedule, run times and last run status", async () => {
    ScheduledJob.where.mockResolvedValue([
      { ...JOB, runs: [makeRun()] },
      {
        ...JOB,
        id: 4,
        name: "Never ran",
        enabled: false,
        lastRunAt: null,
        runs: [],
      },
    ]);

    const output = await setupPlugin()({ action: "list" });

    expect(output).toContain('#3 "Inbox summary"');
    expect(output).toContain("enabled: yes");
    expect(output).toContain("schedule: `0 9 * * 1-5` (America/New_York)");
    expect(output).toContain("next run: 2026-09-30T13:00:00.000Z");
    expect(output).toContain("last run: 2026-09-29T13:00:00.000Z");
    expect(output).toContain("last run status: completed (run #42)");

    expect(output).toContain('#4 "Never ran"');
    expect(output).toContain("enabled: no");
    expect(output).toContain("next run: none, the job is disabled");
    expect(output).toContain("last run: never");
    expect(output).toContain("last run status: none");
  });

  it("shows a schedule in UTC when it has no single local expression", async () => {
    ScheduledJob.where.mockResolvedValue([
      { ...JOB, schedule: "0 * * * 1", runs: [] },
    ]);

    const output = await setupPlugin()({ action: "list" });

    expect(output).toContain("schedule: `0 * * * 1` (UTC)");
  });
});

describe("read-scheduled-jobs: get", () => {
  it("returns the job with its prompt, tools and recent runs without their output", async () => {
    ScheduledJob.get.mockResolvedValue(JOB);
    ScheduledJobRun.where.mockResolvedValue([
      makeRun(),
      makeRun({ id: 41, status: "failed", error: "Provider timed out" }),
    ]);

    const output = await setupPlugin()({ action: "get", jobId: 3 });

    expect(ScheduledJobRun.where).toHaveBeenCalledWith({ jobId: 3 }, 10, {
      startedAt: "desc",
    });
    expect(output).toContain("prompt: Summarize my unread inbox emails.");
    expect(output).toContain("tools: gmail-agent#gmail-get-inbox");
    expect(output).toContain("schedule: `0 9 * * 1-5` (America/New_York)");
    expect(output).toContain(
      "Run #42: completed, started 2026-09-29T13:00:00.000Z, completed 2026-09-29T13:01:00.000Z"
    );
    expect(output).toContain("Run #41: failed");
    expect(output).toContain("error: Provider timed out");
    expect(output).not.toContain("You have 2 unread emails.");
    expect(ScheduledJobRun.markRead).not.toHaveBeenCalled();
  });

  it("asks for an id when neither jobId nor runId is given", async () => {
    const handler = setupPlugin();
    expect(await handler({ action: "get" })).toContain(
      "needs a `jobId` or a `runId`"
    );
    expect(await handler({ action: "get", jobId: null, runId: null })).toContain(
      "needs a `jobId` or a `runId`"
    );
  });
});

describe("read-scheduled-jobs: get run", () => {
  it("returns the response text first, then the tools that were called, and marks the run read", async () => {
    ScheduledJobRun.get.mockResolvedValue(makeRun());

    const output = await setupPlugin()({ action: "get", runId: 42 });

    expect(ScheduledJobRun.get).toHaveBeenCalledWith({ id: 42 });
    expect(output.indexOf("You have 2 unread emails.")).toBeLessThan(
      output.indexOf("Tools called: gmail-get-inbox (x2), web-scraping.")
    );
    expect(output).not.toContain("toolCalls");
    expect(ScheduledJobRun.markRead).toHaveBeenCalledWith(42);
  });

  it("only finds the run inside the given job", async () => {
    ScheduledJobRun.get.mockResolvedValue(null);

    const output = await setupPlugin()({ action: "get", jobId: 7, runId: 42 });

    expect(ScheduledJobRun.get).toHaveBeenCalledWith({ id: 42, jobId: 7 });
    expect(output).toContain("No run has the id 42 for job 7");
    expect(ScheduledJobRun.markRead).not.toHaveBeenCalled();
  });

  it("cuts a long response and notes that it was cut", async () => {
    const text = "a".repeat(MAX_RUN_OUTPUT_CHARS) + "TAIL";
    ScheduledJobRun.get.mockResolvedValue(
      makeRun({ result: JSON.stringify({ text, toolCalls: [] }) })
    );

    const output = await setupPlugin()({ action: "get", runId: 42 });

    expect(output).not.toContain("TAIL");
    expect(output).toContain(
      `[Output cut to the first ${MAX_RUN_OUTPUT_CHARS} of ${text.length} characters.`
    );
    expect(output).toContain("No tools were called.");
  });

  it("says so when a completed run has no response text", async () => {
    ScheduledJobRun.get.mockResolvedValue(
      makeRun({ result: JSON.stringify({ toolCalls: [] }) })
    );

    const output = await setupPlugin()({ action: "get", runId: 42 });

    expect(output).toContain("The run finished without any response text.");
    expect(output).toContain("No tools were called.");
  });

  it("returns the error of a failed run that has no result", async () => {
    ScheduledJobRun.get.mockResolvedValue(
      makeRun({ status: "failed", result: null, error: "Provider timed out" })
    );

    const output = await setupPlugin()({ action: "get", runId: 42 });

    expect(output).toContain("Run #42: failed");
    expect(output).toContain("error: Provider timed out");
    expect(ScheduledJobRun.markRead).toHaveBeenCalledWith(42);
  });

  it("leaves a run that is still in flight unread", async () => {
    ScheduledJobRun.get.mockResolvedValue(
      makeRun({ status: "running", result: null, completedAt: null })
    );

    const output = await setupPlugin()({ action: "get", runId: 42 });

    expect(output).toContain("The run has not finished");
    expect(ScheduledJobRun.markRead).not.toHaveBeenCalled();
  });
});
