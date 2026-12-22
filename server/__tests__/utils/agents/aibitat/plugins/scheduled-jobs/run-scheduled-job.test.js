/* eslint-env jest */
const mockEnqueue = jest.fn();
jest.mock("../../../../../../models/scheduledJob", () => ({
  ScheduledJob: { get: jest.fn() },
}));
jest.mock("../../../../../../models/scheduledJobRun", () => ({
  ScheduledJobRun: {
    nonTerminalStatuses: ["queued", "running"],
    get: jest.fn(),
    markRead: jest.fn(),
  },
}));
jest.mock("../../../../../../utils/BackgroundWorkers", () => ({
  BackgroundService: jest.fn(() => ({ enqueueScheduledJob: mockEnqueue })),
}));

const { ScheduledJob } = require("../../../../../../models/scheduledJob");
const { ScheduledJobRun } = require("../../../../../../models/scheduledJobRun");
const {
  RunScheduledJob,
} = require("../../../../../../utils/agents/aibitat/plugins/scheduled-jobs/run-scheduled-job");
const {
  RUN_WAIT_MS,
} = require("../../../../../../utils/agents/aibitat/plugins/scheduled-jobs/lib");

const JOB = {
  id: 3,
  name: "Inbox summary",
  prompt: "Summarize my unread inbox emails.",
  enabled: true,
};
const QUEUED_RUN = { id: 42, jobId: 3, status: "queued" };
const COMPLETED_RUN = {
  ...QUEUED_RUN,
  status: "completed",
  result: JSON.stringify({
    text: "You have 2 unread emails.",
    toolCalls: [{ toolName: "gmail-get-inbox" }],
  }),
  error: null,
  startedAt: new Date("2026-09-29T13:00:00Z"),
  completedAt: new Date("2026-09-29T13:01:00Z"),
};

function setupPlugin({ approved = true } = {}) {
  const aibitat = {
    abortController: new AbortController(),
    introspect: jest.fn(),
    handlerProps: { log: jest.fn() },
    socket: { send: jest.fn() },
    requestToolApproval: jest.fn().mockResolvedValue({
      approved,
      message: approved ? "Approved." : "The user rejected this request.",
    }),
    function: (config) => (aibitat._fn = config),
  };
  RunScheduledJob.plugin().setup(aibitat);
  return { aibitat, handler: aibitat._fn.handler.bind(aibitat._fn) };
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  ScheduledJob.get.mockResolvedValue(JOB);
});
afterEach(() => jest.useRealTimers());

describe("run-scheduled-job", () => {
  it("returns the run's output and shows a finished card when the run ends within the wait", async () => {
    mockEnqueue.mockResolvedValue(QUEUED_RUN);
    ScheduledJobRun.get
      .mockResolvedValueOnce({ ...QUEUED_RUN, status: "running" })
      .mockResolvedValue(COMPLETED_RUN);
    const { aibitat, handler } = setupPlugin();

    const pending = handler({ jobId: 3 });
    await jest.advanceTimersByTimeAsync(RUN_WAIT_MS);
    const output = await pending;

    expect(aibitat.requestToolApproval).toHaveBeenCalledWith(
      expect.objectContaining({
        skillName: "run-scheduled-job",
        payload: { name: JOB.name, prompt: JOB.prompt },
      })
    );
    expect(mockEnqueue).toHaveBeenCalledWith(3);
    expect(output).toContain("You have 2 unread emails.");
    expect(output).toContain("Tools called: gmail-get-inbox.");
    expect(ScheduledJobRun.markRead).toHaveBeenCalledWith(42);

    const card = { jobId: 3, jobName: JOB.name, runId: 42, status: "completed" };
    expect(aibitat.socket.send).toHaveBeenCalledWith("scheduledJobRun", card);
    expect(aibitat._pendingOutputs).toEqual([
      { type: "scheduledJobRun", payload: card },
    ]);
  });

  it("returns the run id and shows a running card when the run outlasts the wait", async () => {
    mockEnqueue.mockResolvedValue(QUEUED_RUN);
    ScheduledJobRun.get.mockResolvedValue({ ...QUEUED_RUN, status: "running" });
    const { aibitat, handler } = setupPlugin();

    const pending = handler({ jobId: 3 });
    await jest.advanceTimersByTimeAsync(RUN_WAIT_MS);
    const output = await pending;

    expect(output).toContain("Started run #42");
    expect(output).toContain("still running in the background");
    expect(output).toContain("`runId: 42`");
    expect(ScheduledJobRun.markRead).not.toHaveBeenCalled();
    expect(aibitat._pendingOutputs[0].payload.status).toBe("running");
  });

  it("does not queue a second run or show a card when one is already in flight", async () => {
    mockEnqueue.mockResolvedValue(null);
    ScheduledJobRun.get.mockResolvedValue({ id: 41, status: "running" });
    const { aibitat, handler } = setupPlugin();

    const output = await handler({ jobId: 3 });

    expect(mockEnqueue).toHaveBeenCalledTimes(1);
    expect(output).toContain("already has a run in progress (run #41)");
    expect(aibitat.socket.send).not.toHaveBeenCalled();
    expect(aibitat._pendingOutputs).toBeUndefined();
  });

  it("says the job is gone when it was deleted while the approval was open", async () => {
    ScheduledJob.get.mockResolvedValueOnce(JOB).mockResolvedValue(null);
    mockEnqueue.mockResolvedValue(null);
    ScheduledJobRun.get.mockResolvedValue(null);
    const { handler } = setupPlugin();

    const output = await handler({ jobId: 3 });

    expect(output).toContain("no longer exists, so it was not run");
    expect(output).not.toContain("already has a run in progress");
  });

  it("does not claim a run is in progress when the run could not be queued", async () => {
    mockEnqueue.mockResolvedValue(null);
    ScheduledJobRun.get.mockResolvedValue(null);
    const { handler } = setupPlugin();

    expect(await handler({ jobId: 3 })).toContain("could not be queued");
  });

  it("shows no card when the job is deleted while its run is in flight", async () => {
    mockEnqueue.mockResolvedValue(QUEUED_RUN);
    ScheduledJobRun.get
      .mockResolvedValueOnce({ ...QUEUED_RUN, status: "running" })
      .mockResolvedValue(null);
    const { aibitat, handler } = setupPlugin();

    const pending = handler({ jobId: 3 });
    await jest.advanceTimersByTimeAsync(RUN_WAIT_MS);
    const output = await pending;

    expect(output).toContain("Run #42");
    expect(output).toContain("no longer exists");
    expect(aibitat.socket.send).not.toHaveBeenCalled();
    expect(aibitat._pendingOutputs).toBeUndefined();
  });

  it("does not run the job when the user rejects the approval", async () => {
    const { aibitat, handler } = setupPlugin({ approved: false });

    const output = await handler({ jobId: 3 });

    expect(output).toBe("The user rejected this request.");
    expect(mockEnqueue).not.toHaveBeenCalled();
    expect(aibitat.socket.send).not.toHaveBeenCalled();
  });

  it("stops waiting when the chat is aborted", async () => {
    mockEnqueue.mockResolvedValue(QUEUED_RUN);
    ScheduledJobRun.get.mockResolvedValue({ ...QUEUED_RUN, status: "running" });
    const { aibitat, handler } = setupPlugin();

    const pending = handler({ jobId: 3 });
    await jest.advanceTimersByTimeAsync(5_000);
    const pollsBeforeAbort = ScheduledJobRun.get.mock.calls.length;
    aibitat.abortController.abort();
    await jest.advanceTimersByTimeAsync(RUN_WAIT_MS);
    await pending;

    expect(ScheduledJobRun.get.mock.calls.length).toBeLessThanOrEqual(
      pollsBeforeAbort + 1
    );
  });
});
