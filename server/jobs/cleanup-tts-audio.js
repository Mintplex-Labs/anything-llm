const fs = require("fs");
const path = require("path");
const { log, conclude } = require("./helpers/index.js");
const prisma = require("../utils/prisma");
const { scanById } = require("./helpers/referenced-storage-files.js");
const {
  ttsCachePath,
  TTS_AUDIO_FILENAME_PATTERN,
} = require("../utils/TextToSpeech/audioCache.js");
const { safeJsonParse } = require("../utils/http/index.js");

// Ignore audio younger than this so a freshly generated file isn't deleted in
// the window between writing it to disk and persisting its chat reference.
const MIN_AGE_MS = 60 * 60 * 1000;

(async () => {
  try {
    if (!fs.existsSync(ttsCachePath)) return;

    const now = Date.now();
    const candidates = fs
      .readdirSync(ttsCachePath)
      .filter((name) => TTS_AUDIO_FILENAME_PATTERN.test(name))
      .filter(
        (name) =>
          now - fs.statSync(path.join(ttsCachePath, name)).mtimeMs > MIN_AGE_MS
      );
    if (candidates.length === 0) return;

    const referenced = await referencedAudioFilenames();
    const orphans = candidates.filter((name) => !referenced.has(name));
    if (orphans.length === 0) return;

    log(`Found ${orphans.length} orphaned TTS audio files to delete.`);
    let deleted = 0;
    for (const name of orphans) {
      try {
        fs.unlinkSync(path.join(ttsCachePath, name));
        deleted++;
      } catch (error) {
        log(`Failed to delete ${name}: ${error.message}`);
      }
    }
    log(`Cleanup complete: deleted ${deleted}/${orphans.length} files.`);
  } catch (error) {
    console.error(error);
    log(`Error during cleanup: ${error.message}`);
  } finally {
    conclude();
  }
})();

/**
 * Collects every TTS audio filename referenced by an active chat, one batch of
 * chats at a time so the full chat table is never held in memory. Throws if the
 * database cannot be read completely, so nothing is deleted on a partial read.
 * @returns {Promise<Set<string>>}
 */
async function referencedAudioFilenames() {
  const filenames = new Set();
  for await (const chat of scanById(prisma.workspace_chats, {
    where: { include: true, response: { contains: '"ttsAudio"' } },
    select: { response: true },
  })) {
    const filename = safeJsonParse(chat.response, {})?.ttsAudio?.filename;
    if (typeof filename === "string" && filename) filenames.add(filename);
  }
  return filenames;
}
