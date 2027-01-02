const { EventEmitter } = require("events");

const mockState = {
  bg: null,
  spawnCount: 0,
  workerFactory: null,
};

jest.mock("../../utils/BackgroundWorkers", () => ({
  BackgroundService: jest.fn(function () {
    return mockState.bg;
  }),
}));

jest.mock("../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn().mockResolvedValue(true) },
}));

const flush = () => new Promise((resolve) => setImmediate(resolve));

function makeWorker() {
  const worker = new EventEmitter();
  worker.sent = [];
  worker.send = (msg, cb) => {
    worker.sent.push(msg);
    if (cb) cb();
  };
  return worker;
}

function setup() {
  const workers = [];
  mockState.spawnCount = 0;
  mockState.workerFactory = () => {
    const worker = makeWorker();
    workers.push(worker);
    return worker;
  };
  mockState.bg = {
    bree: {},
    jobsRoot: "/fake/jobs",
    spawnWorker: jest.fn(async () => {
      const worker = mockState.workerFactory();
      mockState.spawnCount += 1;
      return { worker, jobId: `embedding-compute-worker-${mockState.spawnCount}` };
    }),
    removeJob: jest.fn().mockResolvedValue(undefined),
  };
  const manager = require("../../utils/EmbeddingWorkerManager");
  return { manager, workers, bg: mockState.bg };
}

describe("EmbeddingWorkerManager compute worker", () => {
  beforeEach(() => {
    jest.resetModules();
    mockState.bg = null;
    mockState.spawnCount = 0;
    mockState.workerFactory = null;
  });

  test("serializes compute requests and resolves results by id", async () => {
    const { manager, workers, bg } = setup();

    const first = manager.embedChunksInWorker(["a"], {
      workspaceSlug: "docs",
      filename: "file-a.json",
      userId: 1,
    });
    const second = manager.embedChunksInWorker(["b", "c"], null);
    await flush();

    expect(bg.spawnWorker).toHaveBeenCalledTimes(1);
    expect(bg.spawnWorker.mock.calls[0][0]).toMatch(
      /embedding-compute-worker\.js$/
    );
    expect(workers[0].sent).toHaveLength(1);
    expect(workers[0].sent[0]).toMatchObject({
      type: "embed_chunks",
      id: 1,
      textChunks: ["a"],
      progress: {
        workspaceSlug: "docs",
        filename: "file-a.json",
        userId: 1,
      },
    });

    workers[0].emit("message", {
      type: "embed_chunks_result",
      id: 1,
      embeddings: [[0.1, 0.2]],
    });
    await expect(first).resolves.toEqual([[0.1, 0.2]]);
    await flush();

    expect(workers[0].sent).toHaveLength(2);
    expect(workers[0].sent[1]).toMatchObject({
      type: "embed_chunks",
      id: 2,
      textChunks: ["b", "c"],
      progress: null,
    });
    workers[0].emit("message", {
      type: "embed_chunks_result",
      id: 2,
      embeddings: [[0.3, 0.4]],
    });
    await expect(second).resolves.toEqual([[0.3, 0.4]]);
  });

  test("forwards worker progress events to workspace SSE subscribers", async () => {
    const { manager, workers } = setup();
    const subscriber = { write: jest.fn(), status: jest.fn() };
    manager.addSSEConnection("docs", subscriber);

    const pending = manager.embedChunksInWorker(["a"], null);
    await flush();
    workers[0].emit("message", {
      type: "chunk_progress",
      workspaceSlug: "docs",
      filename: "a.json",
      chunksProcessed: 25,
      totalChunks: 50,
      silent: true,
    });

    expect(subscriber.write).toHaveBeenCalledWith(
      expect.stringContaining('"type":"chunk_progress"')
    );
    workers[0].emit("message", {
      type: "embed_chunks_result",
      id: 1,
      embeddings: [[1, 2]],
    });
    await expect(pending).resolves.toEqual([[1, 2]]);
  });

  test("rejects active and queued requests when the worker exits, then restarts on demand", async () => {
    const { manager, workers, bg } = setup();

    const active = manager.embedChunksInWorker(["a"], null);
    const queued = manager.embedChunksInWorker(["b"], null);
    await flush();
    expect(workers).toHaveLength(1);
    expect(workers[0].sent).toHaveLength(1);

    workers[0].emit("exit", 1);
    await expect(active).rejects.toThrow(/exited unexpectedly/);
    await expect(queued).rejects.toThrow(/exited unexpectedly/);
    expect(bg.removeJob).toHaveBeenCalledWith("embedding-compute-worker-1");

    const next = manager.embedChunksInWorker(["c"], null);
    await flush();
    expect(bg.spawnWorker).toHaveBeenCalledTimes(2);
    expect(workers).toHaveLength(2);
    expect(workers[1].sent[0]).toMatchObject({
      type: "embed_chunks",
      id: 2,
      textChunks: ["c"],
    });
    workers[1].emit("message", {
      type: "embed_chunks_result",
      id: 2,
      embeddings: [[5, 6]],
    });
    await expect(next).resolves.toEqual([[5, 6]]);
  });

  test("rejects the request when the worker reports an embedding error", async () => {
    const { manager, workers } = setup();

    const pending = manager.embedChunksInWorker(["a"], null);
    await flush();
    workers[0].emit("message", {
      type: "embed_chunks_error",
      id: 1,
      error: "model failure",
    });

    await expect(pending).rejects.toThrow("model failure");
  });
});
