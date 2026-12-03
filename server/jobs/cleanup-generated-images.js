const fs = require("fs");
const path = require("path");
const { log, conclude } = require("./helpers/index.js");
const {
  referencedStorageFilenames,
} = require("./helpers/referenced-storage-files.js");
const {
  generatedImagesPath,
  GENERATED_IMAGE_FILENAME_PATTERN,
} = require("../utils/files/index.js");

// Ignore images younger than this so a freshly generated file isn't deleted in
// the window between writing it to disk and persisting its chat reference.
const MIN_AGE_MS = 60 * 60 * 1000;

(async () => {
  try {
    if (!fs.existsSync(generatedImagesPath)) return;

    const now = Date.now();
    const candidates = fs
      .readdirSync(generatedImagesPath)
      .filter((name) => GENERATED_IMAGE_FILENAME_PATTERN.test(name))
      .filter(
        (name) =>
          now - fs.statSync(path.join(generatedImagesPath, name)).mtimeMs >
          MIN_AGE_MS
      );
    if (candidates.length === 0) return;

    // Throws if the references cannot be read completely; nothing is deleted then.
    // The `img-` filter narrows the scan to rows that can hold an image reference.
    const referenced = await referencedStorageFilenames({
      contains: "img-",
      accept: (name) => GENERATED_IMAGE_FILENAME_PATTERN.test(name),
    });
    const orphans = candidates.filter((name) => !referenced.has(name));
    if (orphans.length === 0) return;

    log(`Found ${orphans.length} orphaned images to delete.`);
    let deleted = 0;
    for (const name of orphans) {
      try {
        fs.unlinkSync(path.join(generatedImagesPath, name));
        deleted++;
      } catch (error) {
        log(`Failed to delete ${name}: ${error.message}`);
      }
    }
    log(`Cleanup complete: deleted ${deleted}/${orphans.length} images.`);
  } catch (error) {
    console.error(error);
    log(`Error during cleanup: ${error.message}`);
  } finally {
    conclude();
  }
})();
