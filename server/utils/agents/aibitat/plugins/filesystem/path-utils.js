function isPathWithinDirectory(comparablePath, comparableDir, separator) {
  if (comparablePath === comparableDir) return true;
  if (comparableDir.endsWith(separator))
    return comparablePath.startsWith(comparableDir);
  return comparablePath.startsWith(comparableDir + separator);
}

module.exports = { isPathWithinDirectory };
