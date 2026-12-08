const mockClient = {
  checkHealth: jest.fn(),
  listCollections: jest.fn(),
  count: jest.fn(),
};

jest.mock("@zilliz/milvus2-sdk-node", () => ({
  DataType: {},
  MetricType: {},
  IndexType: {},
  MilvusClient: jest.fn(() => mockClient),
}));

// `utils/files` needs STORAGE_DIR and the prisma client at require time;
// counting vectors never touches it.
jest.mock("../../../../utils/files", () => ({}));

const { Milvus } = require("../../../../utils/vectorDbProviders/milvus");

describe("Milvus.namespaceCount", () => {
  const milvus = new Milvus();
  const originalVectorDb = process.env.VECTOR_DB;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.VECTOR_DB = "milvus";
    mockClient.checkHealth.mockResolvedValue({ isHealthy: true });
  });

  afterAll(() => {
    process.env.VECTOR_DB = originalVectorDb;
  });

  it("returns 0 for a workspace whose collection does not exist yet", async () => {
    mockClient.listCollections.mockResolvedValue({
      collection_names: ["anythingllm_other_workspace"],
    });
    // The SDK's count() throws on a missing collection, so it must not be called.
    mockClient.count.mockRejectedValue(
      new TypeError("Cannot read properties of undefined (reading 'count(*)')")
    );

    await expect(milvus.namespaceCount("new-workspace")).resolves.toBe(0);
    expect(mockClient.count).not.toHaveBeenCalled();
  });

  it("returns the vector count of an existing collection", async () => {
    mockClient.listCollections.mockResolvedValue({
      collection_names: ["anythingllm_my_workspace"],
    });
    mockClient.count.mockResolvedValue({ data: 42 });

    await expect(milvus.namespaceCount("my-workspace")).resolves.toBe(42);
    expect(mockClient.count).toHaveBeenCalledWith({
      collection_name: "anythingllm_my_workspace",
    });
  });

  it("still throws when counting an existing collection fails", async () => {
    mockClient.listCollections.mockResolvedValue({
      collection_names: ["anythingllm_my_workspace"],
    });
    mockClient.count.mockRejectedValue(new Error("connection lost"));

    await expect(milvus.namespaceCount("my-workspace")).rejects.toThrow(
      "connection lost"
    );
  });
});
