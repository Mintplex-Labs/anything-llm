import { constants, copyFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** Example ENV files and the location each one is copied to, relative to the repo root. */
const ENV_FILES = [
  ["frontend/.env.example", "frontend/.env"],
  ["server/.env.example", "server/.env.development"],
  ["collector/.env.example", "collector/.env"],
  ["docker/.env.example", "docker/.env"],
];

/**
 * Copies an example ENV file to its destination, leaving an existing destination untouched.
 * @param {string} source - Path of the example file, relative to the repo root.
 * @param {string} destination - Path of the ENV file to create, relative to the repo root.
 * @returns {boolean} True if the file was created, false if it already existed.
 */
function copyEnvFile(source, destination) {
  try {
    copyFileSync(
      path.join(ROOT, source),
      path.join(ROOT, destination),
      constants.COPYFILE_EXCL
    );
    return true;
  } catch (error) {
    if (error.code === "EEXIST") return false;
    throw error;
  }
}

for (const [source, destination] of ENV_FILES) {
  const created = copyEnvFile(source, destination);
  console.log(`${created ? "Created" : "Skipped (exists)"} ${destination}`);
}
console.log("All ENV files copied!\n");
