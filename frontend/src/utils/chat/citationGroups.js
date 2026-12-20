export function combineLikeSources(sources) {
  const combined = new Map();
  sources.forEach((source) => {
    const {
      id,
      title,
      text,
      chunkSource = "",
      score = null,
      url = "",
    } = source;
    // Keep legacy title-only records grouped when they have no source locator.
    const key = JSON.stringify([title, chunkSource || url]);
    const chunk = { id, text, chunkSource, score };
    const group = combined.get(key);
    if (group) {
      group.chunks.push(chunk);
      group.references += 1;
    } else {
      combined.set(key, { key, title, chunks: [chunk], references: 1 });
    }
  });
  return Array.from(combined.values());
}
