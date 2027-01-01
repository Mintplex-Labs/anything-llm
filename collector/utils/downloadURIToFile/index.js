const { WATCH_DIRECTORY } = require("../constants");
const fs = require("fs");
const path = require("path");
const { pipeline } = require("stream/promises");
const { v4 } = require("uuid");
const { validURL } = require("../url");
const { filenameFromURL } = require("./utils");
const { default: slugify } = require("slugify");

// Add a custom slugify extension for slashing to handle URLs with paths.
slugify.extend({ "/": "-" });

/**
 * Download a file to the hotdir
 * @param {string} url - The URL of the file to download
 * @param {Object} options
 * @param {number} options.maxTimeout - The maximum timeout in milliseconds
 * @param {{[key: string]: string}} options.headers - Custom headers to use when making the request
 * @returns {Promise<{success: boolean, fileLocation: string|null, originalFilename?: string, reason: string|null}>} - The temporary path and display name of the downloaded file
 */
async function downloadURIToFile(
  url,
  { maxTimeout = 10_000, headers = {} } = {}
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

    const res = await fetch(url, { headers, signal: abortController.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        return res;
      })
      .finally(() => clearTimeout(timeout));

    // The Content-Type supplies the extension for paths without one
    // (eg: https://arxiv.org/pdf/2307.10265 is served as application/pdf).
    const { parseContentType } = require("../../processLink/helpers");
    const originalFilename = filenameFromURL(
      new URL(url),
      parseContentType(res.headers.get("Content-Type"))
    );

    const localFilePath = path.join(
      WATCH_DIRECTORY,
      `${v4()}${path.extname(originalFilename)}`
    );
    const writeStream = fs.createWriteStream(localFilePath);
    await pipeline(res.body, writeStream);

    console.log(`[SUCCESS]: File ${localFilePath} downloaded to hotdir.`);
    return {
      success: true,
      fileLocation: localFilePath,
      originalFilename,
      reason: null,
    };
  } catch (error) {
    console.error(`Error writing to hotdir: ${error} for URL: ${url}`);
    return { success: false, reason: error.message, fileLocation: null };
  }
}

module.exports = {
  downloadURIToFile,
};
