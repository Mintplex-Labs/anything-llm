jest.mock("../../../../utils/AiProviders/modelMap", () => ({
  MODEL_MAP: { get: jest.fn() },
}));

const { MODEL_MAP } = require("../../../../utils/AiProviders/modelMap");
const { MistralLLM } = require("../../../../utils/AiProviders/mistral");

describe("MistralLLM.promptWindowLimit", () => {
  beforeEach(() => {
    MODEL_MAP.get.mockImplementation((provider, model) =>
      provider === "mistral" && model === "mistral-large-latest" ? 262144 : null
    );
  });

  it("uses the model map context window for the model", () => {
    expect(MistralLLM.promptWindowLimit("mistral-large-latest")).toBe(262144);
  });

  it("falls back to 32,000 tokens for a model the map does not list", () => {
    expect(MistralLLM.promptWindowLimit("my-fine-tune")).toBe(32000);
  });
});
