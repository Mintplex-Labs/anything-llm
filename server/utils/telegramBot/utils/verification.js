const crypto = require("crypto");
const {
  ExternalCommunicationConnector,
} = require("../../../models/externalCommunicationConnector");
const { markdownToTelegram } = require("./format");

/**
 * The maximum number of pending pairings to allow.
 * This is to prevent abuse and ensure the bot is not responding to too many requests.
 * @type {number}
 */
const MAX_PENDING_PAIRINGS = 10;

/**
 * Generate a random 6-digit pairing code.
 * @returns {string}
 */
function generatePairingCode() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, "0");
}

/**
 * Enforce the max pending pairings cap using LIFO (evict oldest first).
 * @param {Map} pendingPairings
 */
function enforcePendingCap(pendingPairings) {
  if (pendingPairings.size < MAX_PENDING_PAIRINGS) return;

  // Sort by requestedAt ascending (oldest first) and remove excess
  const entries = [...pendingPairings.entries()].sort(
    (a, b) => new Date(a[1].requestedAt) - new Date(b[1].requestedAt)
  );

  const toRemove = entries.length - MAX_PENDING_PAIRINGS + 1;
  for (let i = 0; i < toRemove; i++) {
    pendingPairings.delete(entries[i][0]);
  }
}

/**
 * The approval record of a chat, if any.
 * Handles both legacy string format and new object format.
 * @param {Array} approvedUsers
 * @param {number|string} chatId
 * @returns {string|object|null}
 */
function approvedUser(approvedUsers, chatId) {
  return (
    (approvedUsers || []).find(
      (u) => (typeof u === "string" ? u : u.chatId) === String(chatId)
    ) || null
  );
}

/**
 * Check if a chat ID is in the approved users list.
 * @param {Array} approvedUsers
 * @param {number|string} chatId
 * @returns {boolean}
 */
function isVerified(approvedUsers, chatId) {
  return approvedUser(approvedUsers, chatId) !== null;
}

/**
 * The Telegram user id that approved a chat. Approvals made before the user id
 * was stored fall back to the chat id, which is the same in a private chat.
 * @param {string|object|null} approved
 * @param {number|string} chatId
 * @returns {string}
 */
function approverIdOf(approved, chatId) {
  if (!approved || typeof approved === "string") return String(chatId);
  return String(approved.userId ?? approved.chatId ?? chatId);
}

/**
 * Whether the sender of a message or callback may use the bot.
 *
 * By default everyone in an approved chat may. When the connector is set to
 * `respond_to: "approver"`, only the Telegram user who approved the chat can,
 * which keeps a bot added to a group personal. Without an approval nothing is
 * allowed - callers start the pairing flow instead.
 * @param {object} config - Connector config
 * @param {{chatId: number|string, fromId?: number|string}} sender
 * @returns {boolean}
 */
function canRespond(config, { chatId, fromId } = {}) {
  const approved = approvedUser(config?.approved_users, chatId);
  if (!approved) return false;
  if ((config?.respond_to || "chat") !== "approver") return true;
  if (fromId === undefined || fromId === null) return false;
  return String(fromId) === approverIdOf(approved, chatId);
}

/**
 * Send a pairing request message to an unverified user.
 * @param {TelegramBot} bot
 * @param {object} msg - Telegram message object
 * @param {Map} pendingPairings
 */
async function sendPairingRequest(bot, msg, pendingPairings) {
  const chatId = msg.chat.id;
  const firstName = msg.from?.first_name || "Unknown";
  const username = msg.from?.username || null;

  // Reuse existing code if the user already has a pending request
  const existing = pendingPairings.get(chatId);
  const code = existing?.code || generatePairingCode();

  // Enforce cap before adding new entries (not for existing users)
  if (!existing) enforcePendingCap(pendingPairings);

  pendingPairings.set(chatId, {
    code,
    // The pairing code is per chat, so the record follows the last member who
    // asked and is shown to the admin: that member becomes the approver.
    userId: String(msg.from?.id ?? chatId),
    telegramUsername: username,
    firstName,
    chatType: msg.chat.type || null,
    chatTitle: msg.chat.title || null,
    requestedAt: existing?.requestedAt || new Date().toISOString(),
  });

  const formattedMessage = markdownToTelegram(
    `You need to be **approved** before using this bot.

Your pairing code is: <code>${code}</code>

In AnythingLLM, go to Settings → Connections → Telegram and approve your request.

Make sure the pairing code shown here matches what is displayed in the settings page.

This ensures no one else is trying to connect on your behalf.`,
    { escapeHtml: false }
  );

  await bot.sendMessage(chatId, formattedMessage, { parse_mode: "HTML" });
}

/**
 * Approve a pending user by their chat ID.
 * @param {TelegramBot|null} bot
 * @param {string|number} chatId
 * @param {object} config - Current connector config (mutated in place)
 * @param {Map} pendingPairings
 */
async function approveUser(bot, chatId, config, pendingPairings) {
  const approved = config.approved_users || [];
  const alreadyApproved = isVerified(approved, chatId);

  if (!alreadyApproved) {
    const pending = pendingPairings.get(Number(chatId));
    approved.push({
      chatId: String(chatId),
      userId: pending?.userId || String(chatId),
      username: pending?.telegramUsername || null,
      firstName: pending?.firstName || null,
      chatType: pending?.chatType || null,
      chatTitle: pending?.chatTitle || null,
    });
    config.approved_users = approved;
    await ExternalCommunicationConnector.updateConfig("telegram", {
      approved_users: approved,
    });
  }
  pendingPairings.delete(Number(chatId));

  if (bot) {
    try {
      await bot.sendMessage(
        chatId,
        "You've been approved! Send a message to start chatting."
      );
    } catch {
      // User may have blocked bot
    }
  }
}

/**
 * Deny a pending user by their chat ID.
 * @param {TelegramBot|null} bot
 * @param {string|number} chatId
 * @param {Map} pendingPairings
 */
async function denyUser(bot, chatId, pendingPairings) {
  pendingPairings.delete(Number(chatId));

  if (bot) {
    try {
      await bot.sendMessage(chatId, "Your access request was denied.");
    } catch {
      // User may have blocked bot
    }
  }
}

/**
 * Revoke an already-approved user.
 * @param {string|number} chatId
 * @param {object} config - Current connector config (mutated in place)
 */
async function revokeUser(chatId, config) {
  const approved = (config.approved_users || []).filter(
    (u) => (typeof u === "string" ? u : u.chatId) !== String(chatId)
  );
  config.approved_users = approved;
  await ExternalCommunicationConnector.updateConfig("telegram", {
    approved_users: approved,
  });
}

module.exports = {
  MAX_PENDING_PAIRINGS,
  approvedUser,
  approverIdOf,
  canRespond,
  isVerified,
  sendPairingRequest,
  approveUser,
  denyUser,
  revokeUser,
};
