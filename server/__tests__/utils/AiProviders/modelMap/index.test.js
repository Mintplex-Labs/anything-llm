/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");

const previousStorageDir = process.env.STORAGE_DIR;
const storageDir = fs.mkdtempSync(path.join(os.tmpdir(), "model-map-"));
const cacheDir = path.join(storageDir, "models", "context-windows");
fs.mkdirSync(cacheDir, { recursive: true });
fs.writeFileSync(
  path.join(cacheDir, "context-windows.json"),
  '{"openai": {"gpt-4o": 128000'
);
fs.writeFileSync(path.join(cacheDir, ".cached_at"), String(Date.now()));
process.env.STORAGE_DIR = storageDir;

const { MODEL_MAP } = require("../../../../utils/AiProviders/modelMap");

afterAll(() => {
  if (previousStorageDir === undefined) delete process.env.STORAGE_DIR;
  else process.env.STORAGE_DIR = previousStorageDir;
  fs.rmSync(storageDir, { recursive: true, force: true });
});

describe("ContextWindowFinder", () => {
  test("ignores a corrupt cache file instead of throwing", () => {
    expect(() => MODEL_MAP.get("openai", "gpt-4o")).not.toThrow();
    expect(MODEL_MAP.get("openai", "gpt-4o")).toBeNull();
  });
});
