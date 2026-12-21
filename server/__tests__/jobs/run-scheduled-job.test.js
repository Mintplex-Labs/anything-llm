const AIbitat = require("../../utils/agents/aibitat");
const {
  httpSocket,
} = require("../../utils/agents/aibitat/plugins/http-socket");
const { ScheduledJobRun } = require("../../models/scheduledJobRun");
const {
  SCHEDULED_JOB_TIMEOUT_MS,
} = require("../../jobs/helpers/scheduled-job-helper");

let mockRun;
const mockNotify = jest.fn();
const provider = {
  attachHandlerProps: jest.fn(),
  resetCumulativeUsage: jest.fn(),
  getCumulativeUsage: () => ({}),
  isModelLoaded: () => true,
  complete: jest.fn(),
  stream: jest.fn(),
};

jest.mock("../../jobs/helpers", () => ({
  log: jest.fn(),
  conclude: jest.fn(),
}));
jest.mock("../../models/scheduledJob", () => ({
  ScheduledJob: {
    get: async () => ({ id: 1, name: "Report", tools: "[]" }),
    updateRunTimestamps: jest.fn(),
  },
}));
jest.mock("../../utils/prisma", () => ({
  scheduled_job_runs: {
    updateMany: async ({ where, data }) => {
      const statuses = where.status.in || [where.status];
      if (where.id !== mockRun.id || !statuses.includes(mockRun.status))
        return { count: 0 };
      Object.assign(mockRun, data);
      return { count: 1 };
    },
    findFirst: async () => mockRun,
  },
}));
jest.mock("../../utils/PushNotifications", () => ({
  pushNotificationService: {
    loadSubscriptions: jest.fn(),
    sendNotification: mockNotify,
  },
}));
jest.mock("../../utils/http", () => ({ safeJsonParse: JSON.parse }));
jest.mock("../../utils/helpers", () => ({
  stripThinkingFromText: (text) => text,
}));
jest.mock("../../models/telemetry", () => ({
  Telemetry: { sendTelemetry: jest.fn() },
}));
jest.mock("../../utils/helpers/agents", () => ({}));
jest.mock("../../utils/agents/aibitat/providers", () => ({}));
jest.mock("../../utils/agents/aibitat/utils/toolReranker", () => ({
  ToolReranker: { isEnabled: () => false },
}));
jest.mock("../../utils/agents/ephemeral", () => ({
  EphemeralAgentHandler: jest.fn(),
}));

async function runJob() {
  const { EphemeralAgentHandler } = require("../../utils/agents/ephemeral");
  const aibitat = new AIbitat({ maxRounds: 1 });
  aibitat.agent("USER", { interrupt: "ALWAYS" });
  aibitat.agent("@agent", { provider, functions: ["lookup"] });
  aibitat.function({ name: "lookup", handler: async () => "found" });
  EphemeralAgentHandler.mockImplementation(() => ({
    init: () => ({
      aibitat,
      createAIbitat: ({ handler }) =>
        aibitat.use(httpSocket.plugin({ handler, introspection: true })),
      startAgentCluster: () =>
        aibitat.start({ from: "USER", to: "@agent", content: "Report" }),
      getPendingOutputs: () => [],
    }),
  }));

  // Capture the worker's entry point without registering process listeners.
  const on = jest.spyOn(process, "on").mockReturnThis();
  require("../../jobs/run-scheduled-job");
  const [, run] = on.mock.calls.find(([event]) => event === "message");
  on.mockRestore();
  await run({ jobId: 1, runId: 2 });
}

beforeEach(() => {
  jest.resetModules();
  jest.clearAllMocks();
  mockRun = { id: 2, status: "queued" };
  provider.supportsAgentStreaming = false;
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test.each(["complete", "stream"])(
  "fails the run when %s throws",
  async (method) => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    provider.supportsAgentStreaming = method === "stream";
    if (method === "stream")
      provider.stream.mockResolvedValueOnce({
        functionCall: { name: "lookup", arguments: {} },
      });
    provider[method].mockImplementationOnce(async (_, __, emit) => {
      emit?.("reportStreamEvent", {
        type: "textResponseChunk",
        content: "partial",
      });
      throw new Error("provider offline");
    });

    await runJob();

    expect(mockRun.status).toBe("failed");
    expect(mockRun.error).toContain("provider offline");
    expect(mockNotify).not.toHaveBeenCalled();
  }
);

test.each(["report ready", ""])(
  "completes a successful reply %j",
  async (textResponse) => {
    provider.complete.mockResolvedValueOnce({ textResponse });
    await runJob();

    expect(mockRun.status).toBe("completed");
    expect(JSON.parse(mockRun.result).text).toBe(textResponse);
    expect(mockNotify).toHaveBeenCalledTimes(1);
  }
);

test("times out a stalled provider without a success push", async () => {
  jest.useFakeTimers();
  provider.complete.mockReturnValueOnce(new Promise(() => {}));
  const job = runJob();
  await jest.advanceTimersByTimeAsync(SCHEDULED_JOB_TIMEOUT_MS);
  await job;

  expect(mockRun.status).toBe("timed_out");
  expect(mockNotify).not.toHaveBeenCalled();
});

test.each(["reply", "error"])(
  "preserves cancellation after a late %s",
  async (outcome) => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    provider.complete.mockImplementationOnce(async () => {
      await ScheduledJobRun.kill(2);
      if (outcome === "error") throw new Error("too late");
      return { textResponse: "too late" };
    });
    await runJob();

    expect(mockRun.status).toBe("failed");
    expect(mockRun.error).toBe("Job killed by user");
    expect(mockNotify).not.toHaveBeenCalled();
  }
);
