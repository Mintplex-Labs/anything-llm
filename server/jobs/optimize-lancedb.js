const { log, conclude } = require("./helpers/index.js");
const { getVectorDbClass, humanFileSize } = require("../utils/helpers");

(async () => {
  try {
    const VectorDb = getVectorDbClass();
    if (typeof VectorDb.optimizeTables !== "function") return;

    const { optimized, skipped, bytesRemoved } =
      await VectorDb.optimizeTables();
    if (optimized + skipped === 0) return;
    log(
      `Optimized ${optimized} LanceDB tables (${skipped} skipped) and freed ${humanFileSize(bytesRemoved)}.`
    );
  } catch (e) {
    console.error(e);
    log(`errored with ${e.message}`);
  } finally {
    conclude();
  }
})();
