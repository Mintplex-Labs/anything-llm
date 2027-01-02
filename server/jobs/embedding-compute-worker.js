/**
 * Embedding Compute Worker
 *
 * Runs native embedder inference for embedChunks() calls made from the main
 * server process, so model inference never blocks the event loop serving chats
 * and other requests.
 *
 * Spawned on-demand by EmbeddingWorkerManager via BackgroundService/Bree.
 *
 * IPC protocol (receives from parent):
 *   { type: "embed_chunks", id, textChunks, progress }
 *
 * IPC protocol (sends to parent):
 *   { type: "embed_chunks_result", id, embeddings, silent: true }
 *   { type: "embed_chunks_error", id, error, silent: true }
 *   plus chunk_progress events emitted by reportEmbeddingProgress.
 */

const { NativeEmbedder } = require("../utils/EmbeddingEngines/native");

let embedder = null;

function reply(payload) {
  try {
    process.send({ ...payload, silent: true });
  } catch {
    // Parent may have disconnected
  }
}

process.on("disconnect", () => process.exit(0));

process.on("message", async (msg) => {
  if (!msg || msg.type !== "embed_chunks") return;

  const { id, textChunks = [], progress = null } = msg;
  try {
    global.__embeddingProgress = progress || undefined;
    if (!embedder) embedder = new NativeEmbedder();
    const embeddings = await embedder.embedChunks(textChunks);
    reply({ type: "embed_chunks_result", id, embeddings });
  } catch (error) {
    reply({
      type: "embed_chunks_error",
      id,
      error: error?.message || "Unknown error",
    });
  } finally {
    global.__embeddingProgress = undefined;
  }
});
