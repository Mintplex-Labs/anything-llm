const binaryExtensions = require("./binaryExtensions.json");

// Same list as binary-extensions@2.3.0.
const extensions = new Set(binaryExtensions);

/**
 * Whether a path points at a file with a known binary extension.
 * @param {string} name
 * @returns {boolean}
 */
function isBinaryPath(name) {
  return extensions.has(name.split(".").pop().toLowerCase());
}

module.exports = { isBinaryPath };
