/* eslint-env jest */
const fs = require("fs");
const os = require("os");
const path = require("path");

// With the collector offline, head and tail read the file themselves.
jest.mock("../../../../../../utils/collectorApi", () => ({
  CollectorApi: class {
    async online() {
      return false;
    }
  },
}));

const filesystem = require("../../../../../../utils/agents/aibitat/plugins/filesystem/lib");

let tmpDir;

beforeAll(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "filesystem-lib-test-"));
});

afterAll(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

function writeFile(name, content) {
  const filePath = path.join(tmpDir, name);
  fs.writeFileSync(filePath, content);
  return filePath;
}

describe("FilesystemManager raw head and tail reads of CRLF files", () => {
  test("head returns CRLF lines without their carriage return", async () => {
    const filePath = writeFile("head.txt", "first\r\nsecond\r\nthird\r\n");
    expect(await filesystem.headFile(filePath, 2)).toBe("first\nsecond");
  });

  test("head drops the carriage return of a CRLF split across chunks", async () => {
    const longLine = "a".repeat(1023);
    const filePath = writeFile("head-split.txt", `${longLine}\r\nsecond\r\n`);
    expect(await filesystem.headFile(filePath, 2)).toBe(`${longLine}\nsecond`);
  });

  test("tail returns CRLF lines without their carriage return", async () => {
    const filePath = writeFile("tail.txt", "first\r\nsecond\r\nthird\r\n");
    expect(await filesystem.tailFile(filePath, 2)).toBe("second\nthird");
  });

  test("tail drops the carriage return of a CRLF split across chunks", async () => {
    const longLine = "b".repeat(1023);
    const filePath = writeFile("tail-split.txt", `a\r\n${longLine}`);
    expect(await filesystem.tailFile(filePath, 2)).toBe(`a\n${longLine}`);
  });

  test("LF files read the same as before", async () => {
    const filePath = writeFile("lf.txt", "first\nsecond\nthird\n");
    expect(await filesystem.headFile(filePath, 2)).toBe("first\nsecond");
    expect(await filesystem.tailFile(filePath, 2)).toBe("second\nthird");
  });
});
