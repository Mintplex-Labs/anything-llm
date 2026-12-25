/* eslint-env jest, node */
process.env.STORAGE_DIR = "test-storage";

const fs = require("fs");

// Keep the loader off the real documents folder and out of filesystem writes.
jest.mock("../../../../utils/files", () => ({
  writeToServerDocuments: jest.fn(({ data }) => data),
  sanitizeFileName: jest.fn((name) => name),
  documentsFolder: require("path").resolve(
    require("os").tmpdir(),
    "anythingllm-obsidian-test-documents"
  ),
}));

const { documentsFolder } = require("../../../../utils/files");
const {
  loadObsidianVault,
} = require("../../../../utils/extensions/ObsidianVault");

function note(name, content) {
  return { path: `vault/${name}`, name, content };
}

beforeEach(() => jest.spyOn(console, "log").mockImplementation(() => {}));
afterEach(() => jest.restoreAllMocks());
afterAll(() => fs.rmSync(documentsFolder, { recursive: true, force: true }));

describe("loadObsidianVault counts", () => {
  it("accounts for every input file when the vault has empty notes", async () => {
    const { data } = await loadObsidianVault({
      files: [
        note("a.md", "first note"),
        note("blank.md", ""),
        note("spaces.md", "   \n\t  "),
        note("b.md", "second note"),
      ],
    });

    expect(data.processed).toBe(2);
    expect(data.failed).toBe(0);
    expect(data.skipped).toBe(2);
    expect(data.processed + data.failed + data.skipped).toBe(data.total);
    expect(data.results).toHaveLength(data.total);
  });

  it("reports no skips for a vault without empty notes", async () => {
    const { data } = await loadObsidianVault({
      files: [note("a.md", "first note"), note("b.md", "second note")],
    });

    expect(data.processed).toBe(2);
    expect(data.skipped).toBe(0);
    expect(data.processed + data.failed + data.skipped).toBe(data.total);
  });

  it("records a reason for each skipped note", async () => {
    const { data } = await loadObsidianVault({
      files: [note("blank.md", "")],
    });

    expect(data.results).toEqual([
      { file: "vault/blank.md", status: "skipped", reason: "empty" },
    ]);
  });
});
