const fs = require("fs");
const path = require("path");
const { default: slugify } = require("slugify");
const { log, conclude } = require("./helpers/index.js");
const { scanById } = require("./helpers/referenced-storage-files.js");
const prisma = require("../utils/prisma");
const { directUploadsPath } = require("../utils/files");
const { safeJsonParse } = require("../utils/http/index.js");

// Ignore files younger than this so a freshly uploaded file isn't deleted in
// the window between writing it to disk and persisting its attachment record.
const MIN_AGE_MS = 60 * 60 * 1000;

async function batchDeleteFiles(filesToDelete, batchSize = 500) {
  let deletedCount = 0;
  let failedCount = 0;

  for (let i = 0; i < filesToDelete.length; i += batchSize) {
    const batch = filesToDelete.slice(i, i + batchSize);

    try {
      await Promise.all(
        batch.map((filePath) => {
          if (!fs.existsSync(filePath)) return;
          if (fs.lstatSync(filePath).isDirectory())
            fs.rmSync(filePath, { recursive: true });
          else fs.unlinkSync(filePath);
        })
      );
      deletedCount += batch.length;

      log(
        `Deleted batch ${Math.floor(i / batchSize) + 1}: ${batch.length} files`
      );
    } catch {
      // If batch fails, try individual files sync
      for (const filePath of batch) {
        try {
          fs.unlinkSync(filePath);
          deletedCount++;
        } catch (fileErr) {
          failedCount++;
          log(`Failed to delete ${filePath}: ${fileErr.message}`);
        }
      }
    }
  }

  return { deletedCount, failedCount };
}

(async () => {
  try {
    const filesToDelete = [];
    const knownFiles = new Set();
    for await (const file of scanById(prisma.workspace_parsed_files, {
      select: { filename: true, metadata: true },
    })) {
      // Keep the file getContextFiles reads, since collector output names
      // (e.g. MBOX "-msg-N" files) can differ from the record filename.
      const metadata = safeJsonParse(file.metadata, {});
      if (typeof metadata?.location === "string" && metadata.location)
        knownFiles.add(path.basename(metadata.location));
      // Records without a location match the slugified direct-uploads name.
      else knownFiles.add(slugify(file.filename));
    }

    if (!fs.existsSync(directUploadsPath))
      return log("No direct uploads path found - exiting.");
    const filesInDirectUploadsPath = fs.readdirSync(directUploadsPath);
    if (filesInDirectUploadsPath.length === 0) return;

    const now = Date.now();
    for (let i = 0; i < filesInDirectUploadsPath.length; i++) {
      const file = filesInDirectUploadsPath[i];
      if (knownFiles.has(file)) continue;
      const filePath = path.resolve(directUploadsPath, file);
      if (now - fs.statSync(filePath).mtimeMs < MIN_AGE_MS) continue;
      filesToDelete.push(filePath);
    }

    if (filesToDelete.length === 0) return; // No orphaned files to delete
    log(`Found ${filesToDelete.length} orphaned files to delete`);
    const { deletedCount, failedCount } = await batchDeleteFiles(filesToDelete);
    log(`Deleted ${deletedCount} orphaned files`);
    if (failedCount > 0) log(`Failed to delete ${failedCount} files`);
  } catch (e) {
    console.error(e);
    log(`errored with ${e.message}`);
  } finally {
    conclude();
  }
})();
