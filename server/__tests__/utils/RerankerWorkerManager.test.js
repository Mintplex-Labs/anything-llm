/* eslint-env jest */
const { EventEmitter } = require("events");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { fork } = require("child_process");
const { RerankerWorkerManager } = require("../../utils/RerankerWorkerManager");

const REAL_WORKER_SCRIPT = path.resolve(
  __dirname,
  "../../jobs/reranker-worker.js"
);

function createTempWorker(source) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "reranker-worker-test-"));
  const scriptPath = path.join(dir, "worker.js");
  fs.writeFileSync(scriptPath, source, "utf8");
  return {
    dir,
    scriptPath,
    cleanup: () => fs.rmSync(dir, { recursive: true, force: true }),
  };
}

function waitForChildExit(child, timeoutMs = 3000) {
  if (child.exitCode !== null || child.signalCode !== null) {
    return Promise.resolve({ code: child.exitCode, signal: child.signalCode });
  }
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timed out waiting for child ${child.pid} to exit`));
    }, timeoutMs);
    child.once("exit", (code, signal) => {
      clearTimeout(timer);
      resolve({ code, signal });
    });
  });
}

async function waitForFile(filePath, timeoutMs = 3000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (fs.existsSync(filePath)) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error(`Timed out waiting for readiness file ${filePath}`);
}

async function waitForPidGone(pid, timeoutMs = 3000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      process.kill(pid, 0);
    } catch (err) {
      if (err && err.code === "ESRCH") return;
    }
    await new Promise((resolve) => setTimeout(resolve, 15));
  }
  throw new Error(`Timed out waiting for pid ${pid} to exit`);
}

describe("RerankerWorkerManager", () => {
  const fixtures = [];
  const managers = [];
  const realChildren = [];

  function makeManager(scriptPath, extra = {}) {
    const manager = new RerankerWorkerManager({ scriptPath, ...extra });
    managers.push(manager);
    return manager;
  }

  function makeFixture(source) {
    const fixture = createTempWorker(source);
    fixtures.push(fixture);
    return fixture;
  }

  function spawnRealWorker() {
    const child = fork(REAL_WORKER_SCRIPT, [], {
      execArgv: process.execArgv.filter(
        (arg) => !arg.startsWith("--inspect") && !arg.startsWith("--debug")
      ),
    });
    realChildren.push(child);
    return child;
  }

  afterEach(() => {
    for (const manager of managers.splice(0)) {
      manager.shutdown();
    }
    for (const child of realChildren.splice(0)) {
      try {
        if (child.exitCode === null && child.signalCode === null) {
          child.kill("SIGKILL");
        }
      } catch {
        // Child may already be exiting
      }
    }
  });

  afterAll(() => {
    for (const fixture of fixtures.splice(0)) {
      fixture.cleanup();
    }
  });

  test("starts lazily on first use and reuses the same worker PID", async () => {
    const { scriptPath } = makeFixture(`
      process.on("message", (msg) => {
        if (msg.type === "init") {
          process.send({ id: msg.id, ok: true, host: "hf.test" });
        } else if (msg.type === "rerank") {
          process.send({
            id: msg.id,
            ok: true,
            host: "hf.test",
            results: [{ index: 0, score: process.pid }],
          });
        }
      });
      process.on("disconnect", () => process.exit(0));
    `);
    const manager = makeManager(scriptPath);
    expect(manager.isRunning).toBe(false);
    expect(manager.workerPid).toBeNull();
    expect(manager.pendingCount).toBe(0);

    const initReply = await manager.init({ model: "m", cacheDir: "/tmp" });
    const firstPid = manager.workerPid;
    expect(initReply).toEqual({ host: "hf.test" });
    expect(manager.isRunning).toBe(true);
    expect(typeof firstPid).toBe("number");

    const r1 = await manager.rerank({ query: "q1", texts: ["a"], topK: 1 });
    const r2 = await manager.rerank({ query: "q2", texts: ["b"], topK: 1 });
    expect(r1.results[0].score).toBe(firstPid);
    expect(r2.results[0].score).toBe(firstPid);
    expect(manager.workerPid).toBe(firstPid);
    expect(manager.pendingCount).toBe(0);
  });

  test("queues concurrent requests strictly FIFO and matches replies by id", async () => {
    const { scriptPath } = makeFixture(`
      let active = 0;
      let maxActive = 0;
      const order = [];
      process.on("message", (msg) => {
        active += 1;
        if (active > maxActive) maxActive = active;
        order.push(msg.query);
        const delay = msg.query === "q0" ? 80 : msg.query === "q1" ? 50 : 10;
        setTimeout(() => {
          active -= 1;
          process.send({
            id: msg.id,
            ok: true,
            host: "hf.test",
            results: [{ index: 0, score: Number(msg.query.slice(1)), order: [...order], maxActive }],
          });
        }, delay);
      });
      process.on("disconnect", () => process.exit(0));
    `);
    const manager = makeManager(scriptPath);

    const promises = [0, 1, 2, 3, 4].map((i) =>
      manager.rerank({ query: `q${i}`, texts: [`doc-${i}`], topK: 1 })
    );
    expect(manager.pendingCount).toBe(5);
    const replies = await Promise.all(promises);
    expect(manager.pendingCount).toBe(0);

    replies.forEach((reply, i) => {
      expect(reply.results[0].score).toBe(i);
      expect(reply.results[0].maxActive).toBe(1);
    });
    expect(replies[4].results[0].order).toEqual(["q0", "q1", "q2", "q3", "q4"]);
  });

  test("fails all pending requests on SIGKILL crash and restarts on next request", async () => {
    const fixture = makeFixture(`
      const fs = require("fs");
      process.on("message", (msg) => {
        if (msg.query === "hang") {
          fs.writeFileSync(msg.texts[0], "started");
          return;
        }
        process.send({
          id: msg.id,
          ok: true,
          host: "hf.test",
          results: [{ index: 0, score: process.pid }],
        });
      });
      process.on("disconnect", () => process.exit(0));
    `);
    const readyFile = path.join(fixture.dir, "started.flag");
    const manager = makeManager(fixture.scriptPath);

    const boot = await manager.rerank({
      query: "boot",
      texts: ["a"],
      topK: 1,
    });
    const oldPid = boot.results[0].score;
    expect(manager.workerPid).toBe(oldPid);

    const p1 = manager.rerank({ query: "hang", texts: [readyFile], topK: 1 });
    const p2 = manager.rerank({ query: "queued-1", texts: ["b"], topK: 1 });
    const p3 = manager.rerank({ query: "queued-2", texts: ["c"], topK: 1 });
    expect(manager.pendingCount).toBe(3);

    await waitForFile(readyFile);
    process.kill(oldPid, "SIGKILL");

    const settled = await Promise.allSettled([p1, p2, p3]);
    expect(settled).toHaveLength(3);
    for (const outcome of settled) {
      expect(outcome.status).toBe("rejected");
      expect(outcome.reason.message).toMatch(/exited unexpectedly.*SIGKILL/i);
    }
    expect(manager.isRunning).toBe(false);
    expect(manager.pendingCount).toBe(0);

    const recovered = await manager.rerank({
      query: "after-crash",
      texts: ["d"],
      topK: 1,
    });
    expect(recovered.results[0].score).toBe(manager.workerPid);
    expect(manager.workerPid).not.toBe(oldPid);
    expect(manager.isRunning).toBe(true);
  });

  test("terminates disconnected worker and lets requests during the exit window succeed on a fresh worker", async () => {
    const fixture = makeFixture(`
      const fs = require("fs");
      const keepAlive = setInterval(() => {}, 10000);
      process.on("message", (msg) => {
        if (msg.query === "disconnect") {
          process.disconnect();
          fs.writeFileSync(msg.texts[0], "disconnected");
          return;
        }
        process.send({
          id: msg.id,
          ok: true,
          host: "hf.test",
          results: [{ index: 0, score: process.pid }],
        });
      });
      process.on("SIGTERM", () => {
        clearInterval(keepAlive);
        process.exit(0);
      });
    `);
    const flagFile = path.join(fixture.dir, "disconnected.flag");
    const manager = makeManager(fixture.scriptPath);

    const boot = await manager.rerank({ query: "boot", texts: ["a"], topK: 1 });
    const oldPid = boot.results[0].score;

    const preDisconnect = manager.rerank({
      query: "disconnect",
      texts: [flagFile],
      topK: 1,
    });
    await waitForFile(flagFile);
    const waitDeadline = Date.now() + 1000;
    while (manager.isRunning && Date.now() < waitDeadline) {
      await new Promise((resolve) => setTimeout(resolve, 5));
    }
    expect(manager.isRunning).toBe(false);

    // Enqueue immediately after disconnect (inside the 50ms exit grace window).
    const postDisconnect = manager.rerank({
      query: "during-window",
      texts: ["b"],
      topK: 1,
    });

    const [preOutcome, postOutcome] = await Promise.allSettled([
      preDisconnect,
      postDisconnect,
    ]);
    expect(preOutcome.status).toBe("rejected");
    expect(preOutcome.reason.message).toMatch(/disconnected unexpectedly/i);
    expect(postOutcome.status).toBe("fulfilled");
    expect(postOutcome.value.results[0].score).not.toBe(oldPid);
    expect(postOutcome.value.results[0].score).toBe(manager.workerPid);

    await waitForPidGone(oldPid);
  });

  test("rejects only the failing request on worker error and keeps the same worker alive", async () => {
    const { scriptPath } = makeFixture(`
      process.on("message", (msg) => {
        if (msg.query === "boom") {
          process.send({ id: msg.id, ok: false, error: "bad input" });
          return;
        }
        process.send({
          id: msg.id,
          ok: true,
          host: "hf.test",
          results: [{ index: 0, score: process.pid }],
        });
      });
      process.on("disconnect", () => process.exit(0));
    `);
    const manager = makeManager(scriptPath);

    const ok1 = await manager.rerank({ query: "ok", texts: ["a"], topK: 1 });
    const pid = ok1.results[0].score;
    await expect(
      manager.rerank({ query: "boom", texts: ["a"], topK: 1 })
    ).rejects.toThrow("bad input");
    expect(manager.isRunning).toBe(true);
    expect(manager.workerPid).toBe(pid);

    const ok2 = await manager.rerank({ query: "ok2", texts: ["a"], topK: 1 });
    expect(ok2.results[0].score).toBe(pid);
  });

  test("rejects only the failing request on synchronous send error while keeping a healthy worker", async () => {
    const child = new EventEmitter();
    child.connected = true;
    child.killed = false;
    child.exitCode = null;
    child.signalCode = null;
    child.pid = 424242;
    child.ref = jest.fn();
    child.unref = jest.fn();
    child.disconnect = jest.fn(() => {
      child.connected = false;
    });
    child.kill = jest.fn(() => {
      child.killed = true;
    });
    child.send = jest.fn((msg, cb) => {
      if (msg.query === "unserializable") {
        throw new TypeError("Do not know how to serialize a BigInt");
      }
      cb?.(null);
      setImmediate(() => {
        child.emit("message", {
          id: msg.id,
          ok: true,
          host: "hf.test",
          results: [{ index: 0, score: 1 }],
        });
      });
    });

    const manager = makeManager("/unused", { forkFn: () => child });
    const bad = manager.rerank({
      query: "unserializable",
      texts: ["a"],
      topK: 1,
    });
    const good = manager.rerank({ query: "ok", texts: ["a"], topK: 1 });

    await expect(bad).rejects.toThrow(/serialize a BigInt/i);
    await expect(good).resolves.toEqual({
      host: "hf.test",
      results: [{ index: 0, score: 1 }],
    });
    expect(child.kill).not.toHaveBeenCalled();
    expect(manager.isRunning).toBe(true);
  });

  test("keeps the parent event loop responsive while the worker burns CPU", async () => {
    const { scriptPath } = makeFixture(`
      process.on("message", (msg) => {
        const end = Date.now() + 250;
        while (Date.now() < end) {}
        process.send({
          id: msg.id,
          ok: true,
          host: "hf.test",
          results: [{ index: 0, score: 1 }],
        });
      });
      process.on("disconnect", () => process.exit(0));
    `);
    const manager = makeManager(scriptPath);

    let ticks = 0;
    const timer = setInterval(() => {
      ticks += 1;
    }, 25);
    try {
      await manager.rerank({ query: "burn", texts: ["a"], topK: 1 });
    } finally {
      clearInterval(timer);
    }
    expect(ticks).toBeGreaterThanOrEqual(4);
  });

  test("shutdown rejects pending requests, terminates old PID, and allows restart", async () => {
    const { scriptPath } = makeFixture(`
      process.on("message", (msg) => {
        if (msg.query === "hang") return;
        process.send({
          id: msg.id,
          ok: true,
          host: "hf.test",
          results: [{ index: 0, score: process.pid }],
        });
      });
      process.on("disconnect", () => process.exit(0));
    `);
    const manager = makeManager(scriptPath);

    const first = await manager.rerank({ query: "ok", texts: ["a"], topK: 1 });
    const oldPid = first.results[0].score;
    const pending = manager.rerank({ query: "hang", texts: ["a"], topK: 1 });
    manager.shutdown();

    await expect(pending).rejects.toThrow(/shut down/i);
    expect(manager.isRunning).toBe(false);
    expect(manager.pendingCount).toBe(0);
    await waitForPidGone(oldPid);

    const restarted = await manager.rerank({
      query: "ok2",
      texts: ["a"],
      topK: 1,
    });
    expect(restarted.results[0].score).not.toBe(oldPid);
  });

  test("real reranker-worker.js handles empty rerank, rejects unknown types, and exits on shutdown", async () => {
    const child = spawnRealWorker();

    const emptyReply = await new Promise((resolve, reject) => {
      child.once("message", resolve);
      child.once("error", reject);
      child.send({ id: 8, type: "rerank", query: "q", texts: [] });
    });
    expect(emptyReply).toEqual({
      id: 8,
      ok: true,
      results: [],
      host: "https://huggingface.co",
    });

    const badReply = await new Promise((resolve, reject) => {
      child.once("message", resolve);
      child.once("error", reject);
      child.send({ id: 7, type: "bogus" });
    });
    expect(badReply).toEqual({
      id: 7,
      ok: false,
      error: "Unknown reranker worker message type: bogus",
    });

    child.send({ type: "shutdown" });
    const exit = await waitForChildExit(child);
    expect(exit.code).toBe(0);
  });

  test("real reranker-worker.js exits cleanly when parent disconnects", async () => {
    const child = spawnRealWorker();
    child.disconnect();
    const exit = await waitForChildExit(child);
    expect(exit.code).toBe(0);
  });
});
