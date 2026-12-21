process.env.STORAGE_DIR = __dirname;

// These singletons otherwise fetch remote model data when the routes load.
jest.mock("../../../utils/AiProviders/modelMap", () => ({}));
jest.mock("../../../utils/helpers/modelPricing", () => ({}));

const helpers = require("../../../utils/helpers");

describe("POST /v1/workspace/:slug/vector-search", () => {
  afterEach(() => jest.restoreAllMocks());

  it("searches a populated workspace without initializing a chat provider", async () => {
    const embedder = { embedTextInput: jest.fn().mockResolvedValue([0.5]) };
    jest
      .spyOn(helpers, "getEmbeddingEngineSelection")
      .mockReturnValue(embedder);
    const resolveChat = jest
      .spyOn(helpers, "resolveProviderConnector")
      .mockRejectedValue(new Error("No OpenAI API key was set."));
    const db = {
      hasNamespace: async () => true,
      namespaceCount: async () => 1,
      performSimilaritySearch: async ({ LLMConnector, input }) => {
        await LLMConnector.embedTextInput(input);
        return { sources: [{ id: "source", text: "cached text" }] };
      },
    };
    jest.spyOn(helpers, "getVectorDbClass").mockReturnValue(db);
    const {
      apiWorkspaceEndpoints,
    } = require("../../../endpoints/api/workspace");
    const app = { post: jest.fn(), get: jest.fn(), delete: jest.fn() };
    apiWorkspaceEndpoints(app);
    const [, , search] = app.post.mock.calls.find(
      ([path]) => path === "/v1/workspace/:slug/vector-search"
    );
    const response = {
      locals: { workspace: { slug: "example" } },
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      sendStatus: jest.fn().mockReturnThis(),
      end: jest.fn(),
    };

    await search({ body: { query: "example" } }, response);

    expect(resolveChat).not.toHaveBeenCalled();
    expect(embedder.embedTextInput).toHaveBeenCalledWith("example");
    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith({
      results: [expect.objectContaining({ id: "source", text: "cached text" })],
    });
  });
});
