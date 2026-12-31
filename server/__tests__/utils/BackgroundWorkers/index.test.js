/* eslint-env jest */
const fs = require("fs");
const os = require("os");
const path = require("path");

const mockDocumentSyncEnabled = jest.fn().mockResolvedValue(false);
const mockAutoMemoriesEnabled = jest.fn().mockResolvedValue(false);
const mockIsMultiUserMode = jest.fn().mockResolvedValue(false);
const mockFailOrphanedRuns = jest.fn().mockResolvedValue(0);
const mockAllEnabledScheduledJobs = jest.fn().mockResolvedValue([]);

jest.mock("../../../models/documentSyncQueue", () => ({
  DocumentSyncQueue: { enabled: mockDocumentSyncEnabled },
}));
jest.mock("../../../models/systemSettings", () => ({
  SystemSettings: {
    autoMemoriesEnabled: mockAutoMemoriesEnabled,
    isMultiUserMode: mockIsMultiUserMode,
  },
}));
jest.mock("../../../models/scheduledJobRun", () => ({
  ScheduledJobRun: { failOrphanedRuns: mockFailOrphanedRuns },
}));
jest.mock("../../../models/scheduledJob", () => ({
  ScheduledJob: { allEnabled: mockAllEnabledScheduledJobs },
}));
jest.mock("@ladjs/graceful", () =>
  jest.fn().mockImplementation(() => ({
    listen: jest.fn(),
    stopBree: jest.fn((bree) => bree?.stop?.()),
  }))
);

const JOB_NAMES = [
  "cleanup-orphan-documents",
  "cleanup-generated-files",
  "cleanup-generated-images",
  "optimize-lancedb",
  "cleanup-tts-audio",
  "extract-memories",
  "sync-watched-documents",
];

function createTempJobsDir(prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  const jobsDir = path.join(dir, "jobs");
  fs.mkdirSync(jobsDir, { recursive: true });
  for (const name of JOB_NAMES) {
    fs.writeFileSync(
      path.join(jobsDir, `${name}.js`),
      "process.send && process.send({ silent: true }); process.exit(0);\n"
    );
  }
  return { dir, jobsDir };
}

async function waitForWorkerExit(bree, jobName) {
  const worker = bree.workers.get(jobName);
  if (!worker) return null;
  return new Promise((resolve, reject) => {
    worker.once("exit", (code) => resolve(code));
    worker.once("error", reject);
  });
}

describe("BackgroundService", () => {
  let tempDirs = [];
  let bg = null;
  let logSpy;
  let infoSpy;
  let warnSpy;

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
    mockDocumentSyncEnabled.mockResolvedValue(false);
    mockAutoMemoriesEnabled.mockResolvedValue(false);
    logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    infoSpy = jest.spyOn(console, "info").mockImplementation(() => {});
    warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(async () => {
    if (bg?.bree) {
      await bg.bree.stop();
      await bg.stop();
    }
    bg = null;
    logSpy.mockRestore();
    infoSpy.mockRestore();
    warnSpy.mockRestore();
    jest.restoreAllMocks();
    for (const dir of tempDirs) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
    tempDirs = [];
  });

  function loadServiceWithJobsRoot(jobsDir) {
    const origResolve = path.resolve;
    const resolveSpy = jest
      .spyOn(path, "resolve")
      .mockImplementation((...args) => {
        if (args.length === 2 && args[1] === "../../jobs") {
          resolveSpy.mockRestore();
          return jobsDir;
        }
        return origResolve(...args);
      });
    const { BackgroundService } = require("../../../utils/BackgroundWorkers");
    BackgroundService._instance = null;
    bg = new BackgroundService();
    return bg;
  }

  async function bootAndWaitForStart(service) {
    await service.boot();
    // BackgroundService.boot() calls bree.start() without awaiting it; wait
    // until Bree finishes registering its initial job timers.
    while (!service.bree.timeouts.has("cleanup-orphan-documents")) {
      await new Promise((r) => setTimeout(r, 10));
    }
  }

  it("includes explicit script paths on all configured jobs", () => {
    const { dir, jobsDir } = createTempJobsDir("allm-standard-");
    tempDirs.push(dir);
    const service = loadServiceWithJobsRoot(jobsDir);

    service.memoryExtractionEnabled = true;
    service.documentSyncEnabled = true;
    const jobs = service.jobs();

    expect(jobs).toHaveLength(JOB_NAMES.length);
    for (const job of jobs) {
      expect(job.path).toBe(path.resolve(jobsDir, `${job.name}.js`));
    }
  });

  it("boots and runs jobs on standard paths", async () => {
    const { dir, jobsDir } = createTempJobsDir("allm-standard-");
    tempDirs.push(dir);
    const service = loadServiceWithJobsRoot(jobsDir);

    await bootAndWaitForStart(service);
    await service.bree.run("cleanup-orphan-documents");
    expect(
      await waitForWorkerExit(service.bree, "cleanup-orphan-documents")
    ).toBe(0);
  });

  it("boots and runs jobs when the jobs directory path contains parentheses", async () => {
    const { dir, jobsDir } = createTempJobsDir("allm-user (Work)-");
    tempDirs.push(dir);
    const service = loadServiceWithJobsRoot(jobsDir);

    await bootAndWaitForStart(service);
    await service.bree.run("cleanup-orphan-documents");
    const exitCode = await waitForWorkerExit(
      service.bree,
      "cleanup-orphan-documents"
    );
    expect(exitCode).toBe(0);
  });

  it("adds and runs dynamically toggled memory and document-sync jobs when path contains parentheses", async () => {
    const { dir, jobsDir } = createTempJobsDir("allm-user (Work)-");
    tempDirs.push(dir);
    const service = loadServiceWithJobsRoot(jobsDir);

    await bootAndWaitForStart(service);

    await service.syncMemoryJob(true);
    await service.bree.run("extract-memories");
    expect(await waitForWorkerExit(service.bree, "extract-memories")).toBe(0);

    await service.syncDocumentSyncJob(true);
    await service.bree.run("sync-watched-documents");
    expect(
      await waitForWorkerExit(service.bree, "sync-watched-documents")
    ).toBe(0);
  });
});
