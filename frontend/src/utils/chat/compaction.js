import { v4 } from "uuid";
import i18n from "@/i18n";
import showToast from "@/utils/toast";

/** The `type` of the chat history item that marks where a chat was compacted. */
export const CHAT_COMPACTION = "chatCompaction";

/**
 * Whether a message runs the /compact command. Mirrors how the server matches
 * built-in commands, so /compact-foo is left to user presets.
 * @param {string} text
 * @returns {boolean}
 */
export function isCompactCommand(text = "") {
  return /^\/compact(?![a-z0-9_-])/i.test(String(text));
}

/**
 * Whether the chat is being compacted right now. Nothing may be sent until it
 * is done or stopped.
 * @param {Object[]} history
 * @returns {boolean}
 */
export function isCompacting(history = []) {
  const last = history[history.length - 1];
  return last?.type === CHAT_COMPACTION && !!last.pending;
}

/**
 * The chat history item shown while the chat is being compacted. The command
 * is not part of the conversation, so it takes the place of the usual prompt
 * and pending reply. `userMessage` is what gets sent to the server.
 * @param {string} command
 * @returns {Object}
 */
export function pendingCompaction(command) {
  return {
    type: CHAT_COMPACTION,
    uuid: v4(),
    role: "system",
    // Messages without content are swept from the history by agent events.
    content: command,
    pending: true,
    userMessage: command,
  };
}

/**
 * Handles the stream of the /compact command, in place of `handleChat`.
 * Only a finished summary changes the chat. When the user stops it, when it
 * fails and when there is nothing to summarize, the chat is put back as it was.
 * @param {Object} chatResult - a chunk from the server, or the client's `stopGeneration`
 * @param {function} setLoadingResponse
 * @param {function} setChatHistory
 * @param {Object[]} remHistory - the chat history without the pending compaction
 * @param {Object} pending - the pending compaction, from `pendingCompaction`
 */
export default function handleCompaction(
  chatResult,
  setLoadingResponse,
  setChatHistory,
  remHistory,
  pending
) {
  const { type, error, textResponse, step, steps, summary } = chatResult;

  if (type === "chatCompactionPending") {
    if (!(steps > 1)) return;
    // Without `userMessage`, or the updated history would send the command again.
    const { userMessage: _sent, ...marker } = pending;
    setChatHistory([...remHistory, { ...marker, step, steps }]);
    return;
  }

  if (type === CHAT_COMPACTION) {
    setChatHistory([...remHistory, summary]);
    setLoadingResponse(false);
    return;
  }

  let notice = null;
  if (type === "stopGeneration")
    notice = [i18n.t("chat_window.compaction.stopped"), "info"];
  else if (type === "abort")
    notice = [error || i18n.t("chat_window.compaction.failed"), "error"];
  else if (type === "textResponse") notice = [textResponse, "info"];
  if (!notice) return;

  setChatHistory([...remHistory]);
  setLoadingResponse(false);
  showToast(notice[0], notice[1], { clear: true });
}
