jest.mock("../../../utils/EmbeddingWorkerManager", () => ({
  canOffloadEmbeddings: jest.fn(),
  embedChunksInWorker: jest.fn(),
}));

const fs = require("fs");
const os = require("os");
const path = require("path");
const {
  canOffloadEmbeddings,
  embedChunksInWorker,
} = require("../../../utils/EmbeddingWorkerManager");
const {
  NativeEmbedder,
} = require("../../../utils/EmbeddingEngines/native");

describe("NativeEmbedder compute worker offload", () => {
  let tmpDir;

  beforeEach(() => {
    jest.clearAllMocks();
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "native-embedder-test-"));
    process.env.STORAGE_DIR = tmpDir;
    delete global.__embeddingProgress;
  });

  afterEach(() => {
    delete process.env.STORAGE_DIR;
    delete global.__embeddingProgress;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  test("embedChunks delegates to the compute worker with a progress snapshot", async () => {
    canOffloadEmbeddings.mockReturnValue(true);
    embedChunksInWorker.mockResolvedValue([[0.25, 0.5]]);
    global.__embeddingProgress = {
      workspaceSlug: "docs",
      filename: "custom-documents/a.json",
      userId: 7,
    };

    const embedder = new NativeEmbedder();
    const result = await embedder.embedChunks(["first", "second"]);

    expect(embedChunksInWorker).toHaveBeenCalledWith(
      ["first", "second"],
      {
        workspaceSlug: "docs",
        filename: "custom-documents/a.json",
        userId: 7,
      }
    );
    expect(result).toEqual([[0.25, 0.5]]);
  });

  test("embedChunks computes locally when offload is unavailable", async () => {
    canOffloadEmbeddings.mockReturnValue(false);
    const embedder = new NativeEmbedder();
    embedder.embedderClient = jest.fn().mockResolvedValue(async (chunk) => ({
      length: chunk.length,
      tolist: () => chunk.map(() => [0.1, 0.2]),
    }));

    const result = await embedder.embedChunks(["only"]);

    expect(embedChunksInWorker).not.toHaveBeenCalled();
    expect(result).toEqual([[0.1, 0.2]]);
  });

  test("embedTextInput stays in-process even when offload is available", async () => {
    canOffloadEmbeddings.mockReturnValue(true);
    const embedder = new NativeEmbedder();
    embedder.embedderClient = jest.fn().mockResolvedValue(async (chunk) => ({
      length: chunk.length,
      tolist: () => chunk.map(() => [0.3, 0.4]),
    }));

    const result = await embedder.embedTextInput("query text");

    expect(embedChunksInWorker).not.toHaveBeenCalled();
    expect(result).toEqual([0.3, 0.4]);
  });
});
