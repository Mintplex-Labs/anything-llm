process.env.STORAGE_DIR = __dirname;

const fs = require("fs");
const os = require("os");
const path = require("path");
const { fileToPickerData } = require("../../../utils/files");

// Must match FILE_READ_SIZE_THRESHOLD in utils/files/index.js: files above
// this size are stream-parsed instead of read into memory.
const FILE_READ_SIZE_THRESHOLD = 150 * 1024 * 1024;

describe("fileToPickerData", () => {
  let basePath;

  beforeEach(() => {
    basePath = fs.mkdtempSync(path.join(os.tmpdir(), "picker-data-test-"));
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    fs.rmSync(basePath, { recursive: true, force: true });
  });

  /** Makes one file look bigger than the in-memory read threshold. */
  function asLargeFile(filePath) {
    const realStatSync = fs.statSync;
    jest.spyOn(fs, "statSync").mockImplementation((target, ...args) => {
      if (target === filePath) return { size: FILE_READ_SIZE_THRESHOLD + 1 };
      return realStatSync(target, ...args);
    });
  }

  it("parses a large document from the stream and drops pageContent", async () => {
    const docPath = path.join(basePath, "large.json");
    fs.writeFileSync(
      docPath,
      JSON.stringify({
        title: "large",
        id: "abc",
        pageContent: "x".repeat(10),
      })
    );
    asLargeFile(docPath);

    const data = await fileToPickerData({ pathToFile: docPath });
    expect(data).toMatchObject({
      name: "large.json",
      type: "file",
      title: "large",
      id: "abc",
    });
    expect(data.pageContent).toBeUndefined();
  });

  it("returns null instead of throwing when a large document is not valid JSON", async () => {
    const docPath = path.join(basePath, "corrupt.json");
    fs.writeFileSync(docPath, "{ not valid json");
    asLargeFile(docPath);

    await expect(fileToPickerData({ pathToFile: docPath })).resolves.toBeNull();
    expect(console.error).toHaveBeenCalled();
  });
});
