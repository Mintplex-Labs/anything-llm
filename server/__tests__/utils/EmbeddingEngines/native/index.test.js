const fs = require("fs");
const os = require("os");
const path = require("path");

process.env.STORAGE_DIR = fs.mkdtempSync(
  path.join(os.tmpdir(), "anythingllm-native-embedder-")
);

jest.mock("../../../../utils/helpers", () => ({
  toChunks: (arr, size) =>
    Array.from({ length: Math.ceil(arr.length / size) }, (_v, i) =>
      arr.slice(i * size, i * size + size)
    ),
  reportEmbeddingProgress: jest.fn(),
}));

const {
  NativeEmbedder,
} = require("../../../../utils/EmbeddingEngines/native");

describe("NativeEmbedder.embedChunks", () => {
  let embedder;

  const vectorsFor = (chunk) => ({
    length: chunk.length,
    tolist: () => chunk.map((text) => [text.length]),
  });

  const tempFiles = () => {
    const tmpDir = path.join(process.env.STORAGE_DIR, "tmp");
    return fs.existsSync(tmpDir) ? fs.readdirSync(tmpDir) : [];
  };

  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
    embedder = new NativeEmbedder();
    embedder.maxConcurrentChunks = 2;
  });

  afterEach(() => {
    jest.restoreAllMocks();
    for (const file of tempFiles())
      fs.rmSync(path.join(process.env.STORAGE_DIR, "tmp", file), {
        force: true,
      });
  });

  it("returns no vectors for empty input without loading the pipeline", async () => {
    const clientSpy = jest.spyOn(embedder, "embedderClient");
    await expect(embedder.embedChunks([])).resolves.toEqual([]);
    expect(clientSpy).not.toHaveBeenCalled();
  });

  it("returns one vector per chunk, in order, across groups", async () => {
    jest
      .spyOn(embedder, "embedderClient")
      .mockResolvedValue(async (chunk) => vectorsFor(chunk));
    await expect(embedder.embedChunks(["a", "bb", "ccc"])).resolves.toEqual([
      [1],
      [2],
      [3],
    ]);
    expect(tempFiles()).toEqual([]);
  });

  it("rejects when a group returns no vectors instead of corrupting the result", async () => {
    jest
      .spyOn(embedder, "embedderClient")
      .mockResolvedValue(async (chunk) =>
        chunk.includes("ccc") ? { length: 0, tolist: () => [] } : vectorsFor(chunk)
      );
    await expect(embedder.embedChunks(["a", "bb", "ccc"])).rejects.toThrow(
      "returned 0 vector(s) for 1 chunk(s)"
    );
    expect(tempFiles()).toEqual([]);
  });

  it("rejects when a group returns fewer vectors than chunks", async () => {
    jest
      .spyOn(embedder, "embedderClient")
      .mockResolvedValue(async (chunk) => ({
        length: 1,
        tolist: () => [[1]],
      }));
    await expect(embedder.embedChunks(["a", "bb"])).rejects.toThrow(
      "misaligned vectors"
    );
    expect(tempFiles()).toEqual([]);
  });
});
