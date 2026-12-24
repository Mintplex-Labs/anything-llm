const fs = require("fs/promises");
const os = require("os");
const path = require("path");

const filesystem = require(
  path.resolve(
    __dirname,
    "../../../../../..",
    "utils/agents/aibitat/plugins/filesystem/lib.js"
  )
);

// fs.realpath fails with errors like EISDIR on every directory of some
// filesystems (e.g. Windows RAM drives mounted with OSFMount), even though the
// paths themselves are perfectly usable with lstat/readdir/readFile.
describe("FilesystemManager.validatePath when fs.realpath fails", () => {
  let allowedRoot;
  let outsideDir;

  const eisdirError = (p) =>
    Object.assign(
      new Error(`EISDIR: illegal operation on a directory, realpath '${p}'`),
      { code: "EISDIR", errno: -21, syscall: "realpath", path: p }
    );

  const enoentError = (p) =>
    Object.assign(
      new Error(`ENOENT: no such file or directory, realpath '${p}'`),
      {
        code: "ENOENT",
        errno: -2,
        syscall: "realpath",
        path: p,
      }
    );

  beforeAll(async () => {
    await filesystem.ensureInitialized();
    allowedRoot = filesystem.getAllowedDirectories()[0];
    outsideDir = await fs.mkdtemp(path.join(os.tmpdir(), "fs-agent-outside-"));
  });

  afterAll(async () => {
    await fs.rm(outsideDir, { recursive: true, force: true });
    await fs.rm(path.join(allowedRoot, "validatepath-jest"), {
      recursive: true,
      force: true,
    });
  });

  afterEach(() => jest.restoreAllMocks());

  test("falls back to the validated absolute path when realpath fails with EISDIR", async () => {
    const dir = path.join(allowedRoot, "validatepath-jest", "ramdrive-dir");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, "hello.txt"), "hello", "utf-8");

    jest.spyOn(fs, "realpath").mockRejectedValue(eisdirError(dir));

    // Before the fix this threw the raw EISDIR error.
    await expect(filesystem.validatePath(dir)).resolves.toBe(dir);
  });

  test("stays denied when a path component is a symlink pointing outside", async () => {
    const dir = path.join(allowedRoot, "validatepath-jest", "with-symlink");
    await fs.mkdir(dir, { recursive: true });
    const link = path.join(dir, "escape");
    await fs.symlink(outsideDir, link, "dir");

    jest.spyOn(fs, "realpath").mockRejectedValue(eisdirError(link));

    await expect(filesystem.validatePath(link)).rejects.toThrow(/EISDIR/);
  });

  test("fails closed when a component cannot be lstat'ed", async () => {
    const dir = path.join(allowedRoot, "validatepath-jest", "unreadable");
    await fs.mkdir(dir, { recursive: true });

    jest.spyOn(fs, "realpath").mockRejectedValue(eisdirError(dir));
    jest.spyOn(fs, "lstat").mockRejectedValue(
      Object.assign(new Error(`EACCES: permission denied, lstat '${dir}'`), {
        code: "EACCES",
      })
    );

    await expect(filesystem.validatePath(dir)).rejects.toThrow(/EISDIR/);
  });

  test("ENOENT on the target still resolves against the parent (unchanged)", async () => {
    const dir = path.join(allowedRoot, "validatepath-jest", "enoent-parent");
    await fs.mkdir(dir, { recursive: true });
    const missing = path.join(dir, "missing.txt");

    jest
      .spyOn(fs, "realpath")
      .mockImplementation(async (p) =>
        path.resolve(p) === missing ? Promise.reject(enoentError(p)) : p
      );

    await expect(filesystem.validatePath(missing)).resolves.toBe(missing);
  });

  test("ENOENT target on a realpath-failing parent falls back instead of 'Parent directory does not exist'", async () => {
    const dir = path.join(allowedRoot, "validatepath-jest", "ram-parent");
    await fs.mkdir(dir, { recursive: true });
    const missing = path.join(dir, "missing.txt");

    jest
      .spyOn(fs, "realpath")
      .mockImplementation(async (p) =>
        path.resolve(p) === missing
          ? Promise.reject(enoentError(p))
          : Promise.reject(eisdirError(p))
      );

    // Before the fix this threw "Parent directory does not exist".
    await expect(filesystem.validatePath(missing)).resolves.toBe(missing);
  });

  test("truly missing parent still reports 'Parent directory does not exist'", async () => {
    const missing = path.join(
      allowedRoot,
      "validatepath-jest",
      "no-such-parent",
      "missing.txt"
    );
    jest.spyOn(fs, "realpath").mockRejectedValue(enoentError(missing));

    await expect(filesystem.validatePath(missing)).rejects.toThrow(
      /Parent directory does not exist/
    );
  });

  test("successful realpath still denies symlink targets outside allowed directories", async () => {
    const dir = path.join(allowedRoot, "validatepath-jest", "real-symlink");
    await fs.mkdir(dir, { recursive: true });
    const link = path.join(dir, "escape");
    await fs.symlink(outsideDir, link, "dir");

    await expect(filesystem.validatePath(link)).rejects.toThrow(
      /symlink target outside allowed directories/
    );
  });

  test("missing child under a symlinked parent is denied with the outside-parent error", async () => {
    const dir = path.join(allowedRoot, "validatepath-jest", "parent-symlink");
    await fs.mkdir(dir, { recursive: true });
    const link = path.join(dir, "escape");
    await fs.symlink(outsideDir, link);

    await expect(
      filesystem.validatePath(path.join(link, "missing.txt"))
    ).rejects.toThrow(/parent directory outside allowed directories/);
  });
});
