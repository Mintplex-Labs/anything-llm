/* eslint-env jest */
// Drives the manager with fake workers so the moment a worker exits can be controlled.
const { EventEmitter } = require("events");

const mockSpawnWorker = jest.fn();
jest.mock("../../utils/BackgroundWorkers", () => ({
  BackgroundService: jest.fn(() => ({
    jobsRoot: "/jobs",
    spawnWorker: mockSpawnWorker,
    removeJob: jest.fn().mockResolvedValue(),
  })),
}));
jest.mock("../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn().mockResolvedValue() },
}));

const {
  embedFiles,
  removeQueuedFile,
} = require("../../utils/EmbeddingWorkerManager");

const flush = () => new Promise((resolve) => setImmediate(resolve));

describe("EmbeddingWorkerManager.embedFiles", () => {
  let slug;
  let workers;
  let runs = 0;

  const start = (worker, filenames) =>
    worker.emit("message", { type: "batch_starting", filenames });
  const finish = (worker) => worker.emit("message", { type: "all_complete" });
  const embed = (files) => embedFiles(slug, files, 1, 7);

  beforeEach(() => {
    jest.useFakeTimers({ doNotFake: ["setImmediate"] });
    slug = `workspace-${++runs}`;
    workers = [];
    mockSpawnWorker.mockReset().mockImplementation(async () => {
      const worker = Object.assign(new EventEmitter(), { send: jest.fn() });
      workers.push(worker);
      return { worker, jobId: `job-${workers.length}` };
    });
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it("embeds files sent to a worker that was already exiting", async () => {
    await embed(["a.json"]);
    start(workers[0], ["a.json"]);
    finish(workers[0]);
    await embed(["b.json", "c.json"]);
    expect(workers).toHaveLength(1);

    workers[0].emit("exit", 0);
    await flush();

    expect(workers).toHaveLength(2);
    expect(workers[1].send).toHaveBeenCalledWith({
      type: "embed",
      files: ["b.json", "c.json"],
      workspaceSlug: slug,
      workspaceId: 1,
      userId: 7,
    });
  });

  it("embeds them when the channel to the exiting worker was already closed", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    await embed(["a.json"]);
    start(workers[0], ["a.json"]);
    finish(workers[0]);
    await embed(["b.json"]);
    workers[0].emit("error", new Error("Channel closed"));

    workers[0].emit("exit", 0);
    await flush();

    expect(workers).toHaveLength(2);
    expect(workers[1].send.mock.calls[0][0].files).toEqual(["b.json"]);
  });

  it("does not embed files again that the running worker picked up", async () => {
    await embed(["a.json"]);
    start(workers[0], ["a.json"]);
    await embed(["b.json"]);
    start(workers[0], ["b.json"]);
    finish(workers[0]);

    workers[0].emit("exit", 0);
    await flush();

    expect(workers).toHaveLength(1);
  });

  it("does not embed a file that was removed from the queue", async () => {
    await embed(["a.json"]);
    start(workers[0], ["a.json"]);
    finish(workers[0]);
    await embed(["b.json"]);
    expect(removeQueuedFile(slug, "b.json")).toBe(true);

    workers[0].emit("exit", 0);
    await flush();

    expect(workers).toHaveLength(1);
  });

  it("does not start another worker after a crash", async () => {
    await embed(["a.json"]);
    start(workers[0], ["a.json"]);
    await embed(["b.json"]);

    workers[0].emit("exit", 1);
    await flush();

    expect(workers).toHaveLength(1);
  });
});
