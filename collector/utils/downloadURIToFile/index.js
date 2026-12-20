const { WATCH_DIRECTORY } = require("../constants");
const fs = require("fs");
const path = require("path");
const { pipeline } = require("stream/promises");
const { Readable, Transform } = require("stream");
const { validURL } = require("../url");
const { filenameFromURL } = require("./utils");
const { default: slugify } = require("slugify");

// Add a custom slugify extension for slashing to handle URLs with paths.
slugify.extend({ "/": "-" });

// How long the response body may make no progress (receive no bytes) before the
// download is treated as stalled. This is idle-based, not a total time limit,
// so slow but steady downloads are never aborted.
const BODY_IDLE_TIMEOUT = 30_000;

/**
 * Download a file to the hotdir
 * @param {string} url - The URL of the file to download
 * @param {number} maxTimeout - Max time in milliseconds to wait for the response headers
 * @param {number} bodyIdleTimeout - Max time in milliseconds the response body may go without receiving any data before it is treated as stalled
 * @returns {Promise<{success: boolean, fileLocation: string|null, reason: string|null}>} - The path to the downloaded file
 */
async function downloadURIToFile(
  url,
  maxTimeout = 10_000,
  bodyIdleTimeout = BODY_IDLE_TIMEOUT
) {
  if (!url || typeof url !== "string" || !validURL(url))
    return { success: false, reason: "Not a valid URL.", fileLocation: null };

  try {
    const abortController = new AbortController();
    const timeout = setTimeout(() => {
      abortController.abort();
      console.error(
        `Timeout ${maxTimeout}ms reached while downloading file for URL:`,
        url.toString()
      );
    }, maxTimeout);

    const res = await fetch(url, { signal: abortController.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        return res;
      })
      .finally(() => clearTimeout(timeout));

    // The Content-Type supplies the extension for paths without one
    // (eg: https://arxiv.org/pdf/2307.10265 is served as application/pdf).
    const { parseContentType } = require("../../processLink/helpers");
    const filename = filenameFromURL(
      new URL(url),
      parseContentType(res.headers.get("Content-Type"))
    );

    const localFilePath = path.join(WATCH_DIRECTORY, filename);
    const writeStream = fs.createWriteStream(localFilePath);

    // The timeout above only guards the response headers - it is cleared as soon
    // as fetch() resolves. Without a guard on the body itself, a server that
    // sends headers and then stops sending data would hang here forever. Watch
    // for progress instead: as long as bytes keep flowing the download is left
    // alone, and only a body that goes idle for `bodyIdleTimeout` is aborted.
    const body = Readable.fromWeb(res.body);
    let idleTimer = null;
    let watchdog;
    const armIdleTimeout = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        watchdog.destroy(
          new Error(
            `Response body stalled for ${bodyIdleTimeout}ms while downloading file for URL: ${url}`
          )
        );
      }, bodyIdleTimeout);
    };
    watchdog = new Transform({
      transform(chunk, encoding, callback) {
        armIdleTimeout();
        callback(null, chunk);
      },
    });

    try {
      armIdleTimeout();
      await pipeline(body, watchdog, writeStream);
    } finally {
      clearTimeout(idleTimer);
    }

    console.log(`[SUCCESS]: File ${localFilePath} downloaded to hotdir.`);
    return { success: true, fileLocation: localFilePath, reason: null };
  } catch (error) {
    console.error(`Error writing to hotdir: ${error} for URL: ${url}`);
    return { success: false, reason: error.message, fileLocation: null };
  }
}

module.exports = {
  downloadURIToFile,
};
