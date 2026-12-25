const binaryExtensions = require("./binaryExtensions.json");

// Same list as binary-extensions@2.3.0.
const extensions = new Set(binaryExtensions);

/**
 * Whether a path points at a file with a known binary extension.
 * Repo loaders use this to skip such files instead of storing their bytes as text.
 * @param {string} name
 * @returns {boolean}
 */
function isBinaryPath(name) {
  return extensions.has(name.split(".").pop().toLowerCase());
}

module.exports = { isBinaryPath };
