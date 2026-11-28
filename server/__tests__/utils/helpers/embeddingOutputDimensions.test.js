/* eslint-env jest */
jest.mock("../../../models/telemetry", () => ({ Telemetry: {} }));
jest.mock("../../../models/eventLogs", () => ({
  EventLogs: { logEvent: jest.fn() },
}));
jest.mock("../../../utils/vectorStore/resetAllVectorStores", () => ({
  resetAllVectorStores: jest.fn(),
}));

const {
  resetAllVectorStores,
} = require("../../../utils/vectorStore/resetAllVectorStores");
const { updateENV } = require("../../../utils/helpers/updateENV");

const ORIGINAL_ENV = process.env;

beforeEach(() => {
  process.env = { ...ORIGINAL_ENV, VECTOR_DB: "lancedb" };
  delete process.env.EMBEDDING_OUTPUT_DIMENSIONS;
  resetAllVectorStores.mockClear();
});

afterAll(() => {
  process.env = ORIGINAL_ENV;
});

describe("EmbeddingOutputDimensions update", () => {
  it("resets the vector stores when the dimensions change", async () => {
    process.env.EMBEDDING_OUTPUT_DIMENSIONS = "1024";
    const { error } = await updateENV({ EmbeddingOutputDimensions: "256" });
    expect(error).toBe(false);
    expect(process.env.EMBEDDING_OUTPUT_DIMENSIONS).toBe("256");
    expect(resetAllVectorStores).toHaveBeenCalledTimes(1);
    expect(resetAllVectorStores).toHaveBeenCalledWith({
      vectorDbKey: "lancedb",
    });
  });

  it("resets the vector stores when dimensions are set from the model default", async () => {
    await updateENV({ EmbeddingOutputDimensions: "768" });
    expect(resetAllVectorStores).toHaveBeenCalledTimes(1);
  });

  it("resets the vector stores when dimensions are cleared back to the model default", async () => {
    process.env.EMBEDDING_OUTPUT_DIMENSIONS = "768";
    await updateENV({ EmbeddingOutputDimensions: "" });
    expect(resetAllVectorStores).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["768", "768"],
    [undefined, ""],
    ["", "0"],
    [undefined, "not-a-number"],
  ])(
    "keeps the vector stores when %p is saved as %p (same dimensions)",
    async (prev, next) => {
      if (prev !== undefined) process.env.EMBEDDING_OUTPUT_DIMENSIONS = prev;
      await updateENV({ EmbeddingOutputDimensions: next });
      expect(resetAllVectorStores).not.toHaveBeenCalled();
    }
  );
});
