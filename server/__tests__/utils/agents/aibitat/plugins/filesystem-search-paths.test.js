const fs = require("fs");
const os = require("os");
const path = require("path");

const storageDir = fs.realpathSync(
  fs.mkdtempSync(path.join(os.tmpdir(), "anythingllm-fs-search-"))
);
const originalStorageDir = process.env.STORAGE_DIR;
process.env.STORAGE_DIR = storageDir;

const {
  FilesystemSearchFiles,
} = require("../../../../../utils/agents/aibitat/plugins/filesystem/search-files");

const root = path.join(storageDir, "anythingllm-fs");

beforeAll(() => {
  const files = {
    "reports/summary.csv": "total,42\n",
    "reports/2026/q1.csv": "total,7\n",
    "src/app/main.js": "const total = 42;\n",
  };
  for (const [name, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), content);
  }
});

afterAll(() => {
  if (originalStorageDir === undefined) delete process.env.STORAGE_DIR;
  else process.env.STORAGE_DIR = originalStorageDir;
  fs.rmSync(storageDir, { recursive: true, force: true });
});

/** Calls the tool the way an agent does and returns the lines of its answer. */
async function search(args) {
  let tool = null;
  FilesystemSearchFiles.plugin().setup({ function: (def) => (tool = def) });
  tool.super = { handlerProps: { log: () => {} }, introspect: () => {} };
  return (await tool.handler(args)).split("\n").sort();
}

const inRoot = (...names) => names.map((name) => path.join(root, name)).sort();

describe("filesystem-search-files path patterns", () => {
  it.each([
    ["reports/*.csv", ["reports/summary.csv"]],
    ["reports/**/*.csv", ["reports/summary.csv", "reports/2026/q1.csv"]],
    ["src/**/*.js", ["src/app/main.js"]],
    // Patterns that do not start at the searched directory
    ["*.csv", ["reports/summary.csv", "reports/2026/q1.csv"]],
    ["**/2026/*.csv", ["reports/2026/q1.csv"]],
    ["summary", ["reports/summary.csv"]],
  ])("finds files for %s", async (pattern, expected) => {
    expect(await search({ pattern })).toEqual(inRoot(...expected));
  });

  it("leaves out files that match an excluded path", async () => {
    expect(
      await search({ pattern: "*.csv", excludePatterns: ["reports/2026/*"] })
    ).toEqual(inRoot("reports/summary.csv"));
  });

  it("limits a content search to a file path pattern", async () => {
    expect(
      await search({
        mode: "content",
        pattern: "total",
        filePattern: "reports/**/*.csv",
      })
    ).toEqual(
      [
        `${path.join(root, "reports/summary.csv")}:1: total,42`,
        `${path.join(root, "reports/2026/q1.csv")}:1: total,7`,
      ].sort()
    );
  });
});
