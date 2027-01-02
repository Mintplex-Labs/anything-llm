const path = require("path");
const { EventLogs } = require("../models/eventLogs");

/** @type {Map<string, { worker: ChildProcess, jobId: string }>} */
const runningWorkers = new Map();

/** @type {Map<string, Set<import("express").Response>>} */
const sseConnections = new Map();

/** @type {Map<string, object[]>} Buffered events per workspace for SSE replay */
const eventHistory = new Map();

/**
 * Write an SSE event payload to all connected clients for a workspace.
 * Also called by Document.addDocuments for the non-native embedder path.
 */
function emitProgress(slug, event) {
  if (typeof event === "object" && event !== null) {
    if (!eventHistory.has(slug)) eventHistory.set(slug, []);
    eventHistory.get(slug).push(event);

    if (event.type === "all_complete")
      setTimeout(() => eventHistory.delete(slug), 10_000);
  }

  const connections = sseConnections.get(slug);
  if (!connections || connections.size === 0) return;
  const data = `data: ${typeof event === "string" ? event : JSON.stringify(event)}\n\n`;
  for (const res of connections) {
    try {
      res.write(data);
    } catch {
      connections.delete(res);
    }
  }
}

function logEmbeddingEvent(msg) {
  EventLogs.logEvent(
    "workspace_documents_added",
    {
      workspaceName: msg.workspaceSlug,
      embeddedFiles: msg.embeddedFiles ?? [],
      failedFiles: msg.failedFiles ?? [],
      embedded: msg.embedded ?? 0,
      failed: msg.failed ?? 0,
    },
    msg.userId ?? null
  ).catch(() => {});
}

function addSSEConnection(slug, res) {
  if (!sseConnections.has(slug)) sseConnections.set(slug, new Set());
  sseConnections.get(slug).add(res);

  // Only replay buffered events when a worker is actively running.
  // If the worker has already exited the history is stale (e.g. contains
  // all_complete from a previous run) and replaying it would poison a
  // new SSE connection opened for a subsequent embedding job.
  if (!runningWorkers.has(slug)) return;

  const history = eventHistory.get(slug);
  if (history) {
    for (const event of history) {
      try {
        res.write(`data: ${JSON.stringify(event)}\n\n`);
      } catch {
        break;
      }
    }
  }
}

function removeSSEConnection(slug, res) {
  const set = sseConnections.get(slug);
  if (!set) return;
  set.delete(res);
  if (set.size === 0) sseConnections.delete(slug);
}

/**
 * Dispatch files to an embedding worker for the native embedder.
 * If a worker is already running for this workspace, appends files to it.
 * Otherwise spawns a new worker via BackgroundService.
 *
 * @param {string} slug - Workspace slug
 * @param {string[]} files - Document paths to embed
 * @param {number} workspaceId - Workspace DB id
 * @param {number|null} userId
 */
async function embedFiles(slug, files, workspaceId, userId) {
  if (runningWorkers.has(slug)) {
    const { worker } = runningWorkers.get(slug);
    try {
      worker.send({ type: "add_files", files });
      return;
    } catch {
      runningWorkers.delete(slug);
    }
  }

  // Clear stale event history from any previous run so new SSE
  // connections don't replay old events (including all_complete).
  eventHistory.delete(slug);

  const { BackgroundService } = require("./BackgroundWorkers");
  const bg = new BackgroundService();
  const scriptPath = path.resolve(bg.jobsRoot, "embedding-worker.js");
  const { worker, jobId } = await bg.spawnWorker(scriptPath);

  runningWorkers.set(slug, { worker, jobId });
  let workerCompleted = false;
  worker.on("message", (msg) => {
    if (!msg || !msg.type) return;
    if (msg.type === "all_complete") {
      workerCompleted = true;
      logEmbeddingEvent(msg);
    }
    emitProgress(slug, msg);
  });

  worker.on("exit", (code) => {
    if (runningWorkers.get(slug)?.worker === worker) {
      runningWorkers.delete(slug);
    }
    bg.removeJob(jobId).catch(() => {});

    if (!workerCompleted) {
      emitProgress(slug, {
        type: "all_complete",
        workspaceSlug: slug,
        error: `Worker exited unexpectedly (code ${code ?? "unknown"})`,
        embedded: 0,
        failed: 0,
      });
    }
  });

  worker.on("error", (err) => {
    console.error(
      `[EmbeddingWorkerManager] Worker error for ${slug}:`,
      err.message
    );
    if (runningWorkers.get(slug)?.worker === worker) {
      runningWorkers.delete(slug);
    }
  });

  worker.send({
    type: "embed",
    files,
    workspaceSlug: slug,
    workspaceId,
    userId,
  });
}

/**
 * Remove a queued (not yet processing) file from the embedding worker.
 * @param {string} slug - Workspace slug
 * @param {string} filename - Document path to dequeue
 * @returns {boolean} true if the message was sent to the worker
 */
function removeQueuedFile(slug, filename) {
  const entry = runningWorkers.get(slug);
  if (!entry) return false;
  try {
    entry.worker.send({ type: "remove_file", filename });
  } catch {
    return false;
  }

  // Scrub the file from the event history so replayed SSE state is consistent.
  const history = eventHistory.get(slug);
  if (history) {
    const cleaned = history.filter(
      (e) => !(e.filename === filename && e.type !== "file_removed")
    );
    for (const e of cleaned) {
      if (e.type === "batch_starting" && e.filenames) {
        e.filenames = e.filenames.filter((f) => f !== filename);
        e.totalDocs = e.filenames.length;
      }
    }
    eventHistory.set(slug, cleaned);
  }
  return true;
}

function isNativeEmbedder() {
  const engine = process.env.EMBEDDING_ENGINE;
  return !engine || engine === "native";
}

// Long-lived worker for native embedChunks() calls made from the main server
// process. Requests are queued and processed one at a time so memory use stays
// bounded, and the worker is respawned on demand after an unexpected exit.
/** @type {null | { worker: import("child_process").ChildProcess, jobId: string, bg: object, failed: boolean }} */
let computeWorker = null;
/** @type {Promise<{ worker: import("child_process").ChildProcess, jobId: string, bg: object, failed: boolean }> | null} */
let computeWorkerSpawn = null;
/** @type {null | { id: number, resolve: Function, reject: Function }} */
let activeComputeJob = null;
/** @type {Array<{ textChunks: string[], progress: object|null, resolve: Function, reject: Function }>} */
const computeQueue = [];
let computeJobSeq = 0;

/**
 * Native embedChunks() calls can be offloaded to the compute worker only from
 * the main server process, and only once BackgroundService has been booted.
 * Worker processes already run outside the main event loop and compute inline.
 * @returns {boolean}
 */
function canOffloadEmbeddings() {
  if (typeof process.send === "function") return false;
  const { BackgroundService } = require("./BackgroundWorkers");
  return !!new BackgroundService().bree;
}

function onComputeWorkerMessage(msg) {
  if (!msg || typeof msg !== "object") return;
  if (msg.type === "chunk_progress") {
    emitProgress(msg.workspaceSlug, msg);
    return;
  }
  if (!activeComputeJob || msg.id !== activeComputeJob.id) return;

  if (msg.type === "embed_chunks_result") {
    const job = activeComputeJob;
    activeComputeJob = null;
    job.resolve(msg.embeddings);
    pumpComputeQueue();
    return;
  }

  if (msg.type === "embed_chunks_error") {
    const job = activeComputeJob;
    activeComputeJob = null;
    job.reject(new Error(msg.error || "Failed to embed chunks"));
    pumpComputeQueue();
  }
}

function failComputeWorker(entry, error) {
  if (entry.failed) return;
  entry.failed = true;
  if (computeWorker === entry) computeWorker = null;
  entry.bg.removeJob(entry.jobId).catch(() => {});

  if (activeComputeJob) {
    const job = activeComputeJob;
    activeComputeJob = null;
    job.reject(error);
  }
  while (computeQueue.length > 0) {
    computeQueue.shift().reject(error);
  }
}

async function spawnComputeWorker() {
  const { BackgroundService } = require("./BackgroundWorkers");
  const bg = new BackgroundService();
  const scriptPath = path.resolve(bg.jobsRoot, "embedding-compute-worker.js");
  const { worker, jobId } = await bg.spawnWorker(scriptPath);
  const entry = { worker, jobId, bg, failed: false };

  worker.on("message", onComputeWorkerMessage);
  worker.on("exit", (code) => {
    failComputeWorker(
      entry,
      new Error(
        `Embedding compute worker exited unexpectedly (code ${code ?? "unknown"})`
      )
    );
  });
  worker.on("error", (err) => {
    console.error(
      "[EmbeddingWorkerManager] Compute worker error:",
      err.message
    );
    failComputeWorker(entry, err);
  });

  computeWorker = entry;
  return entry;
}

async function pumpComputeQueue() {
  if (activeComputeJob || computeWorkerSpawn || computeQueue.length === 0)
    return;

  const job = computeQueue.shift();
  let entry = computeWorker;
  if (!entry) {
    computeWorkerSpawn = spawnComputeWorker();
    try {
      entry = await computeWorkerSpawn;
    } catch (error) {
      job.reject(error);
      while (computeQueue.length > 0) computeQueue.shift().reject(error);
      return;
    } finally {
      computeWorkerSpawn = null;
    }
  }

  if (entry.failed || computeWorker !== entry) {
    job.reject(new Error("Embedding compute worker exited before dispatch"));
    pumpComputeQueue();
    return;
  }

  const id = ++computeJobSeq;
  activeComputeJob = { id, resolve: job.resolve, reject: job.reject };
  try {
    entry.worker.send(
      {
        type: "embed_chunks",
        id,
        textChunks: job.textChunks,
        progress: job.progress,
      },
      (error) => {
        if (!error) return;
        console.error(
          "[EmbeddingWorkerManager] Failed to send compute job:",
          error.message
        );
        failComputeWorker(entry, error);
      }
    );
  } catch (error) {
    failComputeWorker(entry, error);
  }
}

/**
 * Run native embedChunks() in the embedding compute worker.
 * @param {string[]} textChunks
 * @param {object|null} progress
 * @returns {Promise<number[][]|null>}
 */
function embedChunksInWorker(textChunks = [], progress = null) {
  return new Promise((resolve, reject) => {
    computeQueue.push({ textChunks, progress, resolve, reject });
    pumpComputeQueue();
  });
}

module.exports = {
  emitProgress,
  addSSEConnection,
  removeSSEConnection,
  embedFiles,
  removeQueuedFile,
  isNativeEmbedder,
  canOffloadEmbeddings,
  embedChunksInWorker,
};
