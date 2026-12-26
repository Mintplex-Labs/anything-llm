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
const script = path.join(root, "app.js");
const unreadable = path.join(root, "lost+found");

beforeAll(() => {
  fs.mkdirSync(root, { recursive: true });
  fs.writeFileSync(script, "function sendInvoice(id) {}\n");
});

afterEach(() => fs.rmSync(unreadable, { recursive: true, force: true }));

afterAll(() => {
  if (originalStorageDir === undefined) delete process.env.STORAGE_DIR;
  else process.env.STORAGE_DIR = originalStorageDir;
  fs.rmSync(storageDir, { recursive: true, force: true });
});

/** Calls the tool the way an agent does. */
async function search(args) {
  let tool = null;
  FilesystemSearchFiles.plugin().setup({ function: (def) => (tool = def) });
  tool.super = { handlerProps: { log: () => {} }, introspect: () => {} };
  return await tool.handler(args);
}

describe("filesystem-search-files when ripgrep reports an error", () => {
  it.each([
    ["glob", { pattern: "*.js" }, script],
    [
      "content",
      { mode: "content", pattern: "sendInvoice" },
      `${script}:1: function sendInvoice(id) {}`,
    ],
  ])(
    "keeps the %s matches when another folder cannot be read",
    async (_, args, expected) => {
      fs.mkdirSync(unreadable, { mode: 0o000 });
      expect(await search(args)).toBe(expected);
    }
  );

  it.each([{ pattern: "*.pdf" }, { mode: "content", pattern: "refund" }])(
    "says that a folder was skipped when %j matches nothing else",
    async (args) => {
      fs.mkdirSync(unreadable, { mode: 0o000 });
      expect(await search(args)).toMatch(
        /^Error searching files: .*lost\+found: Permission denied/s
      );
    }
  );

  it("tells the agent that its regex is invalid", async () => {
    const result = await search({ mode: "content", pattern: "sendInvoice(" });
    expect(result).toMatch(/^Error searching files: .*unclosed group/s);
  });

  it("tells the agent that its glob is invalid", async () => {
    const result = await search({ pattern: "*.{js,ts" });
    expect(result).toMatch(/^Error searching files: .*error parsing glob/s);
  });

  it("still answers that nothing matched when the search worked", async () => {
    expect(await search({ mode: "content", pattern: "refund" })).toBe(
      "No matches found"
    );
    expect(await search({ pattern: "*.pdf" })).toBe("No matches found");
  });
});
