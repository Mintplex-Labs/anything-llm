/* eslint-env jest */
const { EventEmitter } = require("events");

class FakeWorker extends EventEmitter {
  constructor() {
    super();
    this.connected = true;
    this.sent = [];
    this.failSendWith = null;
  }

  send(msg, cb) {
    if (this.failSendWith) {
      const err = this.failSendWith;
      if (typeof cb === "function") process.nextTick(() => cb(err));
      return false;
    }
    this.sent.push(msg);
    if (typeof cb === "function") process.nextTick(() => cb(null));
    return true;
  }
}

describe("EmbeddingWorkerManager", () => {
  let spawnedWorkers;
  let removedJobs;
  let spawnDelayMs;
  let manager;

  beforeEach(() => {
    jest.resetModules();
    spawnedWorkers = [];
    removedJobs = [];
    spawnDelayMs = 0;

    jest.doMock("../../models/eventLogs", () => ({
      EventLogs: {
        logEvent: jest.fn().mockResolvedValue(undefined),
      },
    }));

    jest.doMock("../../utils/BackgroundWorkers", () => ({
      BackgroundService: class {
        constructor() {
          this.jobsRoot = "/tmp/jobs";
        }
        async spawnWorker() {
          if (spawnDelayMs > 0) {
            await new Promise((r) => setTimeout(r, spawnDelayMs));
          }
          const worker = new FakeWorker();
          const jobId = `job-${spawnedWorkers.length + 1}`;
          spawnedWorkers.push(worker);
          return { worker, jobId };
        }
        async removeJob(jobId) {
          removedJobs.push(jobId);
        }
      },
    }));

    manager = require("../../utils/EmbeddingWorkerManager");
  });

  it("spawns a new worker when embedFiles is called after all_complete before worker exit", async () => {
    const sseEvents = [];
    const res = { write: (chunk) => sseEvents.push(chunk) };
    manager.addSSEConnection("ws-race", res);

    await manager.embedFiles("ws-race", ["a.json"], 1, 42);
    expect(spawnedWorkers).toHaveLength(1);
    const worker1 = spawnedWorkers[0];

    worker1.emit("message", {
      type: "all_complete",
      workspaceSlug: "ws-race",
      embedded: 1,
      failed: 0,
      embeddedFiles: ["a.json"],
      failedFiles: [],
    });

    expect(worker1.sent).toContainEqual({ type: "shutdown" });

    await manager.embedFiles("ws-race", ["b.json"], 1, 42);
    expect(spawnedWorkers).toHaveLength(2);
    expect(spawnedWorkers[1].sent[0]).toMatchObject({
      type: "embed",
      files: ["b.json"],
      workspaceSlug: "ws-race",
    });

    worker1.emit("exit", 0);
    expect(removedJobs).toContain("job-1");
    manager.removeSSEConnection("ws-race", res);
  });

  it("keeps worker alive when add_files is in flight before all_complete arrives", async () => {
    const sseEvents = [];
    const res = {
      write: (chunk) => {
        const payload = JSON.parse(chunk.replace(/^data: /, "").trim());
        sseEvents.push(payload);
      },
    };
    manager.addSSEConnection("ws-inflight", res);

    await manager.embedFiles("ws-inflight", ["a.json"], 1, 42);
    const worker1 = spawnedWorkers[0];

    await manager.embedFiles("ws-inflight", ["b.json"], 1, 42);
    expect(spawnedWorkers).toHaveLength(1);
    expect(worker1.sent).toContainEqual({ type: "add_files", files: ["b.json"] });

    worker1.emit("message", {
      type: "all_complete",
      workspaceSlug: "ws-inflight",
      embedded: 1,
      failed: 0,
    });
    expect(worker1.sent).not.toContainEqual({ type: "shutdown" });
    expect(sseEvents.filter((e) => e.type === "all_complete")).toHaveLength(0);

    worker1.emit("message", { type: "add_files_ack", workspaceSlug: "ws-inflight" });
    worker1.emit("message", {
      type: "all_complete",
      workspaceSlug: "ws-inflight",
      embedded: 1,
      failed: 0,
    });
    expect(worker1.sent).toContainEqual({ type: "shutdown" });
    expect(sseEvents.filter((e) => e.type === "all_complete")).toHaveLength(1);
    manager.removeSSEConnection("ws-inflight", res);
  });

  it("falls back to spawning a fresh worker if async worker.send fails on a closed channel", async () => {
    await manager.embedFiles("ws-broken", ["a.json"], 1, 42);
    const worker1 = spawnedWorkers[0];
    worker1.failSendWith = new Error("Channel closed");

    await manager.embedFiles("ws-broken", ["b.json"], 1, 42);
    expect(spawnedWorkers).toHaveLength(2);
    expect(spawnedWorkers[1].sent[0]).toMatchObject({
      type: "embed",
      files: ["b.json"],
    });
  });

  it("coalesces concurrent embedFiles calls arriving while a worker is spawning", async () => {
    spawnDelayMs = 15;
    await Promise.all([
      manager.embedFiles("ws-spawn", ["a.json"], 1, 42),
      manager.embedFiles("ws-spawn", ["b.json"], 1, 42),
    ]);
    expect(spawnedWorkers).toHaveLength(1);
    expect(spawnedWorkers[0].sent[0]).toMatchObject({
      type: "embed",
      files: ["a.json", "b.json"],
    });
  });

  it("re-dispatches unacked add_files batches if the worker exits before acknowledging", async () => {
    await manager.embedFiles("ws-crash", ["a.json"], 1, 42);
    const worker1 = spawnedWorkers[0];

    await manager.embedFiles("ws-crash", ["b.json"], 1, 42);
    // Worker exits before sending add_files_ack
    worker1.emit("exit", 0);
    await new Promise((r) => setTimeout(r, 15));

    expect(spawnedWorkers).toHaveLength(2);
    expect(spawnedWorkers[1].sent[0]).toMatchObject({
      type: "embed",
      files: ["b.json"],
      workspaceSlug: "ws-crash",
    });
  });
});
