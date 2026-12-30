const Formatter = Intl.NumberFormat("en", { notation: "compact" });

export function numberWithCommas(input) {
  return input.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function nFormatter(input) {
  return Formatter.format(input);
}

export function toPercentString(input = null, decimals = 0) {
  if (isNaN(input) || input === null) return "";
  const percentage = input * 100;
  return (
    (decimals > 0
      ? percentage.toFixed(decimals)
      : Math.round(percentage).toString()) + "%"
  );
}

export function humanFileSize(bytes, si = false, dp = 1) {
  const thresh = si ? 1000 : 1024;

  if (Math.abs(bytes) < thresh) {
    return bytes + " B";
  }

  const units = si
    ? ["kB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"]
    : ["KiB", "MiB", "GiB", "TiB", "PiB", "EiB", "ZiB", "YiB"];
  let u = -1;
  const r = 10 ** dp;

  do {
    bytes /= thresh;
    ++u;
  } while (
    Math.round(Math.abs(bytes) * r) / r >= thresh &&
    u < units.length - 1
  );

  return bytes.toFixed(dp) + " " + units[u];
}

export function milliToHms(milli = 0) {
  // Round to centiseconds first so values like 59.999s carry over to 1m
  // instead of displaying as "60.00s".
  const d = Math.round((parseFloat(milli) / 1_000.0) * 100) / 100;
  var h = Math.floor(d / 3600);
  var m = Math.floor((d % 3600) / 60);
  var s = parseFloat((d % 3600.0) % 60);

  var hDisplay = h >= 1 ? h + "h " : "";
  var mDisplay = m >= 1 ? m + "m " : "";
  var sDisplay =
    s >= 0.01 || hDisplay || mDisplay ? s.toFixed(2) + "s" : "";
  return hDisplay + mDisplay + sDisplay;
}

/**
 * Format duration in seconds to human readable format
 * @param {number} duration - Duration in seconds
 * @returns {string} Formatted duration
 */
export function formatDuration(duration) {
  try {
    if (duration < 0) return "";
    if (duration < 60) {
      // Round first so values like 59.96s carry over to 1m instead of
      // displaying as "60.0s".
      const rounded = Number(duration.toFixed(1));
      if (rounded < 1) return `${(duration * 1000).toFixed(0)}ms`;
      if (rounded < 60) return `${rounded.toFixed(1)}s`;
      duration = rounded;
    }
    if (duration < 3600) {
      const minutes = Math.floor(duration / 60);
      const seconds = Math.floor(duration % 60);
      return `${minutes}m ${seconds}s`;
    }
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    const seconds = Math.floor(duration % 60);
    return `${hours}h ${minutes}m ${seconds}s`;
  } catch {
    return "";
  }
}
