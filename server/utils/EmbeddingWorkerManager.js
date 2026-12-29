const path = require("path");
const { EventLogs } = require("../models/eventLogs");

/** @type {Map<string, { worker: ChildProcess, jobId: string, pendingBatches: Array<{ files: string[], workspaceId: number, userId: number|null }>, closing: boolean }>} */
const runningWorkers = new Map();

/** @type {Map<string, { queuedFiles: string[] }>} */
const spawningWorkers = new Map();

function sendIpcMessage(worker, payload) {
  return new Promise((resolve) => {
    if (!worker || worker.connected === false) {
      resolve(new Error("Worker IPC channel is not connected"));
      return;
    }
    try {
      worker.send(payload, (err) => resolve(err || null));
    } catch (err) {
      resolve(err);
    }
  });
}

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
  if (spawningWorkers.has(slug)) {
    spawningWorkers.get(slug).queuedFiles.push(...files);
    return;
  }

  if (runningWorkers.has(slug)) {
    const entry = runningWorkers.get(slug);
    if (!entry.closing && entry.worker.connected !== false) {
      const batch = { files: [...files], workspaceId, userId };
      entry.pendingBatches.push(batch);
      const sendErr = await sendIpcMessage(entry.worker, {
        type: "add_files",
        files,
      });
      if (!sendErr) return;
      const idx = entry.pendingBatches.indexOf(batch);
      if (idx !== -1) entry.pendingBatches.splice(idx, 1);
    }
    if (runningWorkers.get(slug) === entry) {
      runningWorkers.delete(slug);
    }
  }

  // Clear stale event history from any previous run so new SSE
  // connections don't replay old events (including all_complete).
  eventHistory.delete(slug);

  const spawnState = { queuedFiles: [...files] };
  spawningWorkers.set(slug, spawnState);

  let worker;
  let jobId;
  const { BackgroundService } = require("./BackgroundWorkers");
  const bg = new BackgroundService();
  try {
    const scriptPath = path.resolve(bg.jobsRoot, "embedding-worker.js");
    ({ worker, jobId } = await bg.spawnWorker(scriptPath));
  } finally {
    spawningWorkers.delete(slug);
  }

  const initialFiles = spawnState.queuedFiles;
  const entry = { worker, jobId, pendingBatches: [], closing: false };
  runningWorkers.set(slug, entry);
  let workerCompleted = false;
  worker.on("message", (msg) => {
    if (!msg || !msg.type) return;
    if (msg.type === "add_files_ack") {
      entry.pendingBatches.shift();
      return;
    }
    if (msg.type === "all_complete") {
      logEmbeddingEvent(msg);
      // If add_files was sent before all_complete arrived, keep the worker
      // registered and alive until it processes those in-flight files.
      if (entry.pendingBatches.length > 0) return;

      workerCompleted = true;
      entry.closing = true;
      if (runningWorkers.get(slug)?.worker === worker) {
        runningWorkers.delete(slug);
      }
      if (worker.connected !== false) {
        try {
          worker.send({ type: "shutdown" }, () => {});
        } catch {
          // Worker already disconnected
        }
      }
    }
    emitProgress(slug, msg);
  });

  worker.on("exit", (code) => {
    if (runningWorkers.get(slug)?.worker === worker) {
      runningWorkers.delete(slug);
    }
    bg.removeJob(jobId).catch(() => {});

    // Re-dispatch any add_files batches that were sent right before exit
    // and never acknowledged by the worker.
    if (entry.pendingBatches.length > 0) {
      const unacked = entry.pendingBatches.splice(0);
      const retryFiles = unacked.flatMap((b) => b.files);
      const first = unacked[0];
      embedFiles(slug, retryFiles, first.workspaceId, first.userId).catch(
        (err) => {
          console.error(
            `[EmbeddingWorkerManager] Failed to re-dispatch unacked files for ${slug}:`,
            err.message
          );
        }
      );
      return;
    }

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
    files: initialFiles,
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
  if (!entry || entry.closing || entry.worker.connected === false) return false;
  try {
    entry.worker.send({ type: "remove_file", filename }, () => {});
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

module.exports = {
  emitProgress,
  addSSEConnection,
  removeSSEConnection,
  embedFiles,
  removeQueuedFile,
  isNativeEmbedder,
};
