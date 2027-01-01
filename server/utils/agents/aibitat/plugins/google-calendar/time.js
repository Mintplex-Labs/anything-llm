const { tzOffsetMinutes } = require("../create-scheduled-job/cronUtils.js");

// All of these take the calendar's time zone (see GoogleCalendarBridge.getTimeZone).
// `undefined` means the time zone of the server.

/** e.g. "1/5/2027" */
function formatDate(date, timeZone) {
  return new Date(date).toLocaleDateString([], { timeZone });
}

/** e.g. "09:00 AM GMT+7" */
function formatTime(date, timeZone) {
  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
    timeZoneName: "short",
  });
}

/** e.g. "1/5/2027, 9:00:00 AM GMT+7" */
function formatDateTime(date, timeZone) {
  return new Date(date).toLocaleString([], { timeZone, timeZoneName: "short" });
}

/**
 * The moment a day starts in a time zone.
 * @param {number} daysFromToday - 0 for today, 1 for tomorrow
 * @param {string} [timeZone] - IANA time zone
 * @returns {Date}
 */
function startOfDay(daysFromToday, timeZone) {
  const offset = (at) => tzOffsetMinutes(timeZone, at) * 60_000;
  const now = new Date();
  const local = new Date(now.getTime() + offset(now));
  const midnight = Date.UTC(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    local.getUTCDate() + daysFromToday
  );
  // The clocks can change between 00:00 UTC and local midnight, so the offset
  // is read again at the first estimate.
  const estimate = new Date(midnight - offset(new Date(midnight)));
  return new Date(midnight - offset(estimate));
}

module.exports = { formatDate, formatTime, formatDateTime, startOfDay };
