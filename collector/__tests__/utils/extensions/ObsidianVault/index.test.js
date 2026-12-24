/* eslint-env jest, node */
process.env.STORAGE_DIR = "test-storage";

const os = require("os");
const path = require("path");

// Keep the loader off the real documents folder and out of the filesystem
// writes, but leave the tokenizer real so the estimate is actually exercised.
jest.mock("../../../../utils/files", () => ({
  writeToServerDocuments: jest.fn(({ data }) => data),
  sanitizeFileName: jest.fn((name) => name),
  documentsFolder: require("path").resolve(
    require("os").tmpdir(),
    "anythingllm-obsidian-test-documents"
  ),
}));

const { writeToServerDocuments } = require("../../../../utils/files");
const { tokenizeString } = require("../../../../utils/tokenizer");
const {
  loadObsidianVault,
} = require("../../../../utils/extensions/ObsidianVault");

// Convenience: run the loader over one note and return the document it wrote.
async function loadOne(content, name = "note.md") {
  const response = await loadObsidianVault({
    files: [{ path: `vault/${name}`, name, content }],
  });
  return {
    response,
    data: writeToServerDocuments.mock.calls[0]?.[0]?.data,
  };
}

beforeEach(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
  writeToServerDocuments.mockClear();
});

afterAll(() => {
  require("fs").rmSync(
    path.resolve(os.tmpdir(), "anythingllm-obsidian-test-documents"),
    { recursive: true, force: true }
  );
});

describe("loadObsidianVault token_count_estimate", () => {
  test("uses the shared tokenizer for an ASCII note", async () => {
    const content = "The quick brown fox jumps over the lazy dog.";
    const { data } = await loadOne(content);

    expect(data.token_count_estimate).toBe(tokenizeString(content));
  });

  test("does not undercount a CJK note the way length / 4 does", async () => {
    // cl100k maps a CJK character to roughly one token, so the old
    // `content.length / 4` estimate was about four times too low.
    const content = "黑体字的笔记内容需要被正确地统计出它的令牌数量。".repeat(
      4
    );
    const { data } = await loadOne(content, "中文笔记.md");

    expect(data.token_count_estimate).toBe(tokenizeString(content));
    expect(data.token_count_estimate).toBeGreaterThan(content.length / 4);
  });

  test("is always an integer", async () => {
    const { data } = await loadOne("five chars and some more text here");

    expect(Number.isInteger(data.token_count_estimate)).toBe(true);
  });

  test("still skips whitespace-only notes", async () => {
    const { response } = await loadOne("   \n\t  ");

    expect(writeToServerDocuments).not.toHaveBeenCalled();
    expect(response.success).toBe(true);
  });
});
