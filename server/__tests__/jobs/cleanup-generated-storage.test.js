/* eslint-env jest */
const fs = require("fs");
const os = require("os");
const path = require("path");

/**
 * In-memory stand-in for the two Prisma delegates the reference scan reads.
 * Supports the subset of findMany these jobs use: id > n, include/status
 * equality, `contains`, select, orderBy id asc, skip, take.
 */
function fakeTable(rows, { failOnCall = null } = {}) {
  let calls = 0;
  return {
    calls: () => calls,
    findMany: jest.fn(async ({ where = {}, select, skip = 0, take }) => {
      calls++;
      if (failOnCall && calls === failOnCall)
        throw new Error("SQLITE_BUSY: database is locked");
      return rows
        .filter((row) =>
          Object.entries(where).every(([key, cond]) => {
            if (key === "id") return row.id > cond.gt;
            if (cond && typeof cond === "object" && "contains" in cond)
              return String(row[key] ?? "").includes(cond.contains);
            return row[key] === cond;
          })
        )
        .sort((a, b) => a.id - b.id)
        .slice(skip, take === undefined ? undefined : skip + take)
        .map((row) =>
          select
            ? Object.fromEntries(Object.keys(select).map((k) => [k, row[k]]))
            : row
        );
    }),
  };
}

const chatWith = (id, storageFilename, extra = {}) => ({
  id,
  include: true,
  response: JSON.stringify({
    text: "done",
    outputs: storageFilename
      ? [{ type: "file", payload: { storageFilename } }]
      : [],
  }),
  ...extra,
});

const mockPrisma = {};
jest.mock("../../utils/prisma", () => mockPrisma);

let mockResolveConcluded;
jest.mock("../../jobs/helpers/index.js", () => ({
  log: jest.fn(),
  conclude: jest.fn(() => mockResolveConcluded()),
}));

let mockOutputDir;
jest.mock("../../utils/agents/aibitat/plugins/create-files/lib.js", () => ({
  getOutputDirectory: jest.fn(async () => mockOutputDir),
}));

let mockImagesDir;
let mockUploadsDir;
jest.mock("../../utils/files/index.js", () => ({
  get generatedImagesPath() {
    return mockImagesDir;
  },
  get directUploadsPath() {
    return mockUploadsDir;
  },
  GENERATED_IMAGE_FILENAME_PATTERN: /^img-[a-f0-9-]{36}\.png$/i,
}));

const OLD = new Date(Date.now() - 2 * 60 * 60 * 1000); // past the 1h grace period
function touch(dir, name, { old = true } = {}) {
  const file = path.join(dir, name);
  fs.writeFileSync(file, "x");
  if (old) fs.utimesSync(file, OLD, OLD);
  return file;
}

async function runJob(jobPath) {
  const concluded = new Promise((resolve) => (mockResolveConcluded = resolve));
  jest.isolateModules(() => require(jobPath));
  await concluded;
}

beforeEach(() => {
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("referencedStorageFilenames", () => {
  const {
    referencedStorageFilenames,
  } = require("../../jobs/helpers/referenced-storage-files.js");

  it("collects references across many batches using keyset pagination", async () => {
    const chats = Array.from({ length: 25 }, (_, i) =>
      chatWith(i + 1, `file-${i + 1}.pdf`)
    );
    chats.push(chatWith(26, "excluded.pdf", { include: false }));
    chats.push(chatWith(27, null)); // no outputs
    mockPrisma.workspace_chats = fakeTable(chats);
    mockPrisma.scheduled_job_runs = fakeTable([
      {
        id: 1,
        status: "completed",
        result: chatWith(0, "from-run.pdf").response,
      },
      {
        id: 2,
        status: "failed",
        result: chatWith(0, "failed-run.pdf").response,
      },
    ]);

    const refs = await referencedStorageFilenames({ batchSize: 10 });

    expect(refs.size).toBe(26);
    expect(refs.has("file-1.pdf")).toBe(true);
    expect(refs.has("file-25.pdf")).toBe(true);
    expect(refs.has("from-run.pdf")).toBe(true);
    expect(refs.has("excluded.pdf")).toBe(false);
    expect(refs.has("failed-run.pdf")).toBe(false);

    const cursors = mockPrisma.workspace_chats.findMany.mock.calls.map(
      ([args]) => args.where.id.gt
    );
    expect(cursors).toEqual([0, 10, 20]);
    for (const [args] of mockPrisma.workspace_chats.findMany.mock.calls)
      expect(args).not.toHaveProperty("skip");
  });

  it("ignores rows whose JSON is malformed or has a non-array outputs", async () => {
    mockPrisma.workspace_chats = fakeTable([
      { id: 1, include: true, response: "{not json storageFilename" },
      {
        id: 2,
        include: true,
        response: JSON.stringify({ outputs: { storageFilename: "x" } }),
      },
      chatWith(3, "kept.pdf"),
    ]);
    mockPrisma.scheduled_job_runs = fakeTable([]);

    const refs = await referencedStorageFilenames();
    expect([...refs]).toEqual(["kept.pdf"]);
  });

  it("rejects instead of returning a partial set when a batch fails", async () => {
    mockPrisma.workspace_chats = fakeTable(
      Array.from({ length: 30 }, (_, i) => chatWith(i + 1, `f-${i}.pdf`)),
      { failOnCall: 2 }
    );
    mockPrisma.scheduled_job_runs = fakeTable([]);

    await expect(referencedStorageFilenames({ batchSize: 10 })).rejects.toThrow(
      "database is locked"
    );
  });
});

describe("cleanup-generated-files job", () => {
  const JOB = "../../jobs/cleanup-generated-files.js";
  const KEPT = "pdf-11111111-1111-1111-1111-111111111111.pdf";
  const ORPHAN = "pdf-22222222-2222-2222-2222-222222222222.pdf";
  const FRESH = "pdf-33333333-3333-3333-3333-333333333333.pdf";

  beforeEach(() => {
    mockOutputDir = fs.mkdtempSync(path.join(os.tmpdir(), "allm-files-"));
  });
  afterEach(() => {
    fs.rmSync(mockOutputDir, { recursive: true, force: true });
  });

  it("deletes only old files that nothing references", async () => {
    touch(mockOutputDir, KEPT);
    touch(mockOutputDir, ORPHAN);
    touch(mockOutputDir, FRESH, { old: false });
    mockPrisma.workspace_chats = fakeTable([chatWith(1, KEPT)]);
    mockPrisma.scheduled_job_runs = fakeTable([]);

    await runJob(JOB);

    expect(fs.readdirSync(mockOutputDir).sort()).toEqual([KEPT, FRESH].sort());
  });

  it("deletes nothing when the chat table cannot be read completely", async () => {
    touch(mockOutputDir, KEPT);
    touch(mockOutputDir, ORPHAN);
    // KEPT is referenced only by a chat in the batch that fails to load
    const chats = Array.from({ length: 250 }, (_, i) =>
      chatWith(
        i + 1,
        `pdf-${String(i).padStart(8, "0")}-0000-0000-0000-000000000000.pdf`
      )
    );
    chats.push(chatWith(251, KEPT));
    mockPrisma.workspace_chats = fakeTable(chats, { failOnCall: 2 });
    mockPrisma.scheduled_job_runs = fakeTable([]);

    await runJob(JOB);

    expect(fs.readdirSync(mockOutputDir).sort()).toEqual([KEPT, ORPHAN].sort());
  });
});

describe("cleanup-generated-images job", () => {
  const JOB = "../../jobs/cleanup-generated-images.js";
  const KEPT = "img-11111111-1111-1111-1111-111111111111.png";
  const ORPHAN = "img-22222222-2222-2222-2222-222222222222.png";

  beforeEach(() => {
    mockImagesDir = fs.mkdtempSync(path.join(os.tmpdir(), "allm-images-"));
  });
  afterEach(() => {
    fs.rmSync(mockImagesDir, { recursive: true, force: true });
  });

  it("deletes only old images that nothing references", async () => {
    touch(mockImagesDir, KEPT);
    touch(mockImagesDir, ORPHAN);
    mockPrisma.workspace_chats = fakeTable([]);
    mockPrisma.scheduled_job_runs = fakeTable([
      { id: 1, status: "completed", result: chatWith(0, KEPT).response },
    ]);

    await runJob(JOB);

    expect(fs.readdirSync(mockImagesDir)).toEqual([KEPT]);
  });

  it("deletes nothing when the scheduled job runs cannot be read", async () => {
    touch(mockImagesDir, KEPT);
    touch(mockImagesDir, ORPHAN);
    mockPrisma.workspace_chats = fakeTable([]);
    mockPrisma.scheduled_job_runs = fakeTable([], { failOnCall: 1 });

    await runJob(JOB);

    expect(fs.readdirSync(mockImagesDir).sort()).toEqual([KEPT, ORPHAN].sort());
  });
});

describe("cleanup-orphan-documents job", () => {
  const JOB = "../../jobs/cleanup-orphan-documents.js";
  const parsedFile = (id, filename, location = null) => ({
    id,
    filename,
    metadata: JSON.stringify(location ? { location } : {}),
  });

  beforeEach(() => {
    mockUploadsDir = fs.mkdtempSync(path.join(os.tmpdir(), "allm-uploads-"));
  });
  afterEach(() => {
    fs.rmSync(mockUploadsDir, { recursive: true, force: true });
  });

  it("deletes only uploads that no parsed-file record points to", async () => {
    touch(mockUploadsDir, "My-Report.pdf"); // matched via slugified filename
    touch(mockUploadsDir, "export.mbox-msg-1.json"); // matched via metadata.location
    touch(mockUploadsDir, "orphan.pdf");
    mockPrisma.workspace_parsed_files = fakeTable([
      parsedFile(1, "My Report.pdf"),
      parsedFile(
        2,
        "export.mbox",
        "/storage/direct-uploads/export.mbox-msg-1.json"
      ),
    ]);

    await runJob(JOB);

    expect(fs.readdirSync(mockUploadsDir).sort()).toEqual(
      ["My-Report.pdf", "export.mbox-msg-1.json"].sort()
    );
  });

  it("deletes nothing when the parsed-file records cannot be read", async () => {
    touch(mockUploadsDir, "My-Report.pdf");
    touch(mockUploadsDir, "orphan.pdf");
    mockPrisma.workspace_parsed_files = fakeTable(
      [parsedFile(1, "My Report.pdf")],
      { failOnCall: 1 }
    );

    await runJob(JOB);

    expect(fs.readdirSync(mockUploadsDir).sort()).toEqual(
      ["My-Report.pdf", "orphan.pdf"].sort()
    );
  });
});
