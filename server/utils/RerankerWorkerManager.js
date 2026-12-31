const path = require("path");
const { fork } = require("child_process");

const DEFAULT_WORKER_SCRIPT = path.resolve(
  __dirname,
  "../jobs/reranker-worker.js"
);
const DISCONNECT_EXIT_WAIT_MS = 50;
const SHUTDOWN_KILL_GRACE_MS = 1000;

class RerankerWorkerManager {
  #scriptPath;
  #env;
  #forkFn;
  #worker = null;
  #queue = [];
  #inFlight = null;
  #nextId = 1;
  #onParentExit = null;

  constructor({
    scriptPath = DEFAULT_WORKER_SCRIPT,
    env = null,
    forkFn = fork,
  } = {}) {
    this.#scriptPath = scriptPath;
    this.#env = env;
    this.#forkFn = forkFn;
  }

  get isRunning() {
    return Boolean(
      this.#worker &&
        this.#worker.connected &&
        !this.#worker.killed &&
        this.#worker.exitCode === null &&
        this.#worker.signalCode === null
    );
  }

  get workerPid() {
    return this.#worker?.pid ?? null;
  }

  get pendingCount() {
    return this.#queue.length + (this.#inFlight ? 1 : 0);
  }

  #setIdleRef(isBusy) {
    const child = this.#worker;
    if (!child) return;
    if (isBusy) {
      child.ref?.();
      child.channel?.ref?.();
    } else if (!this.#inFlight && this.#queue.length === 0) {
      child.unref?.();
      child.channel?.unref?.();
    }
  }

  #suppressErrors(child) {
    child.removeAllListeners("error");
    child.on("error", () => {});
  }

  #detachActiveWorker(child) {
    if (this.#worker === child) this.#worker = null;
    if (this.#onParentExit) {
      process.off("exit", this.#onParentExit);
      this.#onParentExit = null;
    }
    child.removeAllListeners("message");
    child.removeAllListeners("exit");
    child.removeAllListeners("disconnect");
    this.#suppressErrors(child);
  }

  #terminateChild(child) {
    this.#suppressErrors(child);
    try {
      if (child.connected) child.disconnect();
    } catch {
      // Channel may already be closed
    }
    if (child.exitCode !== null || child.signalCode !== null) return;
    try {
      child.kill("SIGTERM");
    } catch {
      // Child may already be exiting
      return;
    }
    const killTimer = setTimeout(() => {
      if (child.exitCode === null && child.signalCode === null) {
        try {
          child.kill("SIGKILL");
        } catch {
          // Child may already be exiting
        }
      }
    }, SHUTDOWN_KILL_GRACE_MS);
    killTimer.unref?.();
    child.once("exit", () => clearTimeout(killTimer));
  }

  #takePending() {
    const pending = [
      ...(this.#inFlight ? [this.#inFlight] : []),
      ...this.#queue,
    ];
    this.#inFlight = null;
    this.#queue.length = 0;
    return pending;
  }

  #rejectPending(pending, error) {
    for (const item of pending) {
      item.reject(error);
    }
  }

  #handleWorkerDown(child, reason) {
    if (this.#worker !== child) return;
    this.#detachActiveWorker(child);
    this.#terminateChild(child);
    this.#rejectPending(this.#takePending(), new Error(reason));
  }

  #handleDisconnect(child) {
    if (this.#worker !== child) return;
    this.#detachActiveWorker(child);
    const pending = this.#takePending();

    if (child.exitCode !== null || child.signalCode !== null) {
      this.#rejectPending(
        pending,
        new Error(
          `Reranker worker exited unexpectedly (code ${child.exitCode ?? "null"}, signal ${child.signalCode ?? "none"})`
        )
      );
      return;
    }

    let settled = false;
    const onParentExit = () => {
      try {
        if (child.exitCode === null && child.signalCode === null) {
          child.kill("SIGKILL");
        }
      } catch {
        // Child may already be exiting
      }
    };
    const cleanup = () => {
      clearTimeout(timer);
      process.off("exit", onParentExit);
      child.off("exit", onExit);
    };
    const onExit = (code, signal) => {
      if (settled) return;
      settled = true;
      cleanup();
      this.#rejectPending(
        pending,
        new Error(
          `Reranker worker exited unexpectedly (code ${code ?? "null"}, signal ${signal ?? "none"})`
        )
      );
    };
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      this.#terminateChild(child);
      this.#rejectPending(
        pending,
        new Error("Reranker worker disconnected unexpectedly")
      );
    }, DISCONNECT_EXIT_WAIT_MS);
    timer.unref?.();

    process.once("exit", onParentExit);
    child.once("exit", onExit);
  }

  #ensureWorker() {
    if (this.isRunning) return this.#worker;
    if (this.#worker) {
      const stale = this.#worker;
      this.#detachActiveWorker(stale);
      this.#terminateChild(stale);
    }

    const execArgv = process.execArgv.filter(
      (arg) => !arg.startsWith("--inspect") && !arg.startsWith("--debug")
    );
    const child = this.#forkFn(this.#scriptPath, [], {
      env: this.#env ? { ...this.#env } : { ...process.env },
      execArgv,
    });

    this.#worker = child;
    this.#onParentExit = () => {
      try {
        child.kill();
      } catch {
        // Child may already be exiting
      }
    };
    process.once("exit", this.#onParentExit);

    child.on("message", (msg) => this.#handleMessage(child, msg));
    child.on("exit", (code, signal) =>
      this.#handleWorkerDown(
        child,
        `Reranker worker exited unexpectedly (code ${code ?? "null"}, signal ${signal ?? "none"})`
      )
    );
    child.on("error", (err) =>
      this.#handleWorkerDown(
        child,
        `Reranker worker error: ${err?.message || String(err)}`
      )
    );
    child.on("disconnect", () => this.#handleDisconnect(child));

    return child;
  }

  #handleMessage(child, msg) {
    if (this.#worker !== child) return;
    if (!msg || typeof msg !== "object" || msg.id === undefined) return;
    if (!this.#inFlight || this.#inFlight.id !== msg.id) return;

    const current = this.#inFlight;
    this.#inFlight = null;

    if (msg.ok) {
      current.resolve(msg);
    } else {
      current.reject(new Error(msg.error || "Reranker worker request failed"));
    }

    this.#drain();
  }

  #drain() {
    if (this.#inFlight !== null) return;
    if (this.#queue.length === 0) {
      this.#setIdleRef(false);
      return;
    }

    const next = this.#queue.shift();
    let worker;
    try {
      worker = this.#ensureWorker();
    } catch (err) {
      const error =
        err instanceof Error ? err : new Error(err?.message || String(err));
      this.#rejectPending([next, ...this.#takePending()], error);
      return;
    }

    this.#inFlight = next;
    this.#setIdleRef(true);

    try {
      worker.send({ id: next.id, ...next.payload }, (err) => {
        if (err) {
          this.#handleWorkerDown(
            worker,
            `Failed to send request to reranker worker: ${err.message}`
          );
        }
      });
    } catch (err) {
      if (!worker.connected) {
        this.#handleWorkerDown(
          worker,
          `Failed to send request to reranker worker: ${err?.message || String(err)}`
        );
        return;
      }
      this.#inFlight = null;
      next.reject(
        err instanceof Error ? err : new Error(err?.message || String(err))
      );
      this.#drain();
    }
  }

  #enqueue(payload) {
    return new Promise((resolve, reject) => {
      this.#queue.push({
        id: this.#nextId++,
        payload,
        resolve,
        reject,
      });
      this.#drain();
    });
  }

  async init({ model, cacheDir, maxQueryTokens } = {}) {
    const reply = await this.#enqueue({
      type: "init",
      model,
      cacheDir,
      maxQueryTokens,
    });
    return { host: reply.host };
  }

  async rerank({
    query,
    texts,
    topK,
    model,
    cacheDir,
    maxQueryTokens,
    maxBatchSize,
  }) {
    const reply = await this.#enqueue({
      type: "rerank",
      query,
      texts,
      topK,
      model,
      cacheDir,
      maxQueryTokens,
      maxBatchSize,
    });
    return { results: reply.results, host: reply.host };
  }

  shutdown() {
    const child = this.#worker;
    if (child) this.#detachActiveWorker(child);
    this.#rejectPending(
      this.#takePending(),
      new Error("Reranker worker shut down")
    );
    if (child) this.#terminateChild(child);
  }
}

const rerankerWorkerManager = new RerankerWorkerManager();

module.exports = {
  RerankerWorkerManager,
  rerankerWorkerManager,
  init: (options) => rerankerWorkerManager.init(options),
  rerank: (options) => rerankerWorkerManager.rerank(options),
  shutdown: () => rerankerWorkerManager.shutdown(),
};
