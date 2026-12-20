/* eslint-env jest, node */
process.env.STORAGE_DIR ??= __dirname;

const fs = require("fs");
const os = require("os");
const { Readable } = require("stream");
const path = require("path");
const { fileToPickerData } = require("../../../utils/files");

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

  function asLargeFile(filePath) {
    const realStatSync = fs.statSync;
    jest.spyOn(fs, "statSync").mockImplementation((target, ...args) => {
      if (target === filePath) return { size: Number.MAX_SAFE_INTEGER };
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
        pageContent: "body",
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
    expect(console.error).toHaveBeenCalledTimes(1);
  });

  it("reports a stream error once and returns null", async () => {
    const docPath = path.join(basePath, "unreadable.json");
    asLargeFile(docPath);
    const error = new Error("Read failed");
    const stream = new Readable({
      read() {
        this.destroy(error);
      },
    });
    jest.spyOn(fs, "createReadStream").mockReturnValueOnce(stream);

    await expect(fileToPickerData({ pathToFile: docPath })).resolves.toBeNull();
    expect(console.error).toHaveBeenCalledTimes(1);
    expect(console.error).toHaveBeenCalledWith("Error parsing file", error);
  });
});
