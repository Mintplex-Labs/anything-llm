/**
 * Reranker Worker
 *
 * Long-lived child process that runs the native ONNX reranker off the main
 * server event loop so scoring chunks does not block chats, API calls, or UI
 * requests, and so an OOM only terminates this worker rather than the server.
 *
 * Managed by RerankerWorkerManager over Node IPC.
 *
 * IPC protocol (receives from parent):
 *   { id, type: "init", model?, cacheDir?, maxQueryTokens? }
 *   { id, type: "rerank", query, texts, topK?, model?, cacheDir?, maxQueryTokens?, maxBatchSize? }
 *   { type: "shutdown" }
 *
 * IPC protocol (sends to parent):
 *   { id, ok: true, host }
 *   { id, ok: true, results: [{ index, score }], host }
 *   { id, ok: false, error }
 */

const {
  NativeRerankerEngine,
} = require("../utils/EmbeddingRerankers/native/engine");

let engine = null;
let queue = Promise.resolve();

function getEngine(
  { model, cacheDir, maxQueryTokens } = {},
  { updateMaxQueryTokens = false } = {}
) {
  const targetModel = model || NativeRerankerEngine.defaultModel;
  const targetCacheDir = NativeRerankerEngine.resolveCacheDir(cacheDir);
  const needsNewEngine =
    engine === null ||
    engine.model !== targetModel ||
    engine.cacheDir !== targetCacheDir;

  if (needsNewEngine) {
    engine = new NativeRerankerEngine({ model, cacheDir, maxQueryTokens });
  } else if (
    updateMaxQueryTokens &&
    Number.isInteger(maxQueryTokens) &&
    maxQueryTokens > 0
  ) {
    engine.maxQueryTokens = maxQueryTokens;
  }
  return engine;
}

function sendReply(payload) {
  if (typeof process.send !== "function" || !process.connected) return;
  try {
    process.send(payload);
  } catch {
    // Parent may have disconnected while the request was running
  }
}

async function handleMessage(msg) {
  if (!msg || typeof msg !== "object") return;
  if (msg.type === "shutdown") {
    process.exit(0);
    return;
  }

  try {
    if (msg.type === "init") {
      const current = getEngine(msg, { updateMaxQueryTokens: true });
      await current.initClient();
      sendReply({ id: msg.id, ok: true, host: current.host });
      return;
    }

    if (msg.type === "rerank") {
      const current = getEngine(msg);
      const results = await current.rerank(msg.query, msg.texts, {
        topK: msg.topK,
        maxQueryTokens: msg.maxQueryTokens,
        maxBatchSize: msg.maxBatchSize,
      });
      sendReply({ id: msg.id, ok: true, results, host: current.host });
      return;
    }

    if (msg.id !== undefined) {
      sendReply({
        id: msg.id,
        ok: false,
        error: `Unknown reranker worker message type: ${msg.type}`,
      });
    }
  } catch (err) {
    if (msg.id !== undefined) {
      sendReply({
        id: msg.id,
        ok: false,
        error: err?.message || String(err),
      });
    }
  }
}

process.on("message", (msg) => {
  queue = queue.then(() => handleMessage(msg)).catch(() => {});
});

process.on("disconnect", () => process.exit(0));
