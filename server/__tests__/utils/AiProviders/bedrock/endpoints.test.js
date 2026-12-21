/* eslint-env jest, node */
const {
  openaiBaseURL,
  isMantleOpenAIRouteModel,
} = require("../../../../utils/AiProviders/bedrock/endpoints");

const MANTLE = "https://bedrock-mantle.us-east-1.api.aws";
const RUNTIME = "https://bedrock-runtime.us-east-1.amazonaws.com";

describe("openaiBaseURL", () => {
  const ORIGINAL_ENV = process.env;
  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV };
    delete process.env.AWS_BEDROCK_LLM_MANTLE_ENDPOINT;
    delete process.env.AWS_BEDROCK_LLM_RUNTIME_ENDPOINT;
  });
  afterEach(() => (process.env = ORIGINAL_ENV));

  it.each([
    ["google.gemma-3-27b-it"],
    ["openai.gpt-oss-120b"],
    ["qwen.qwen3-32b"],
    ["minimax.minimax-m2.5"],
    ["mistral.devstral-2-123b"],
    [""],
    [null],
  ])("routes catalog model %p to Mantle /v1", (modelId) => {
    expect(openaiBaseURL("us-east-1", modelId)).toBe(`${MANTLE}/v1`);
  });

  it.each([
    ["openai.gpt-6-sol"],
    ["google.gemma-4-31b"],
    ["google.gemma-4-26b-a4b"],
    ["google.gemma-4-e2b"],
    ["xai.grok-4.3"],
    ["xai.grok-4.6"],
  ])("routes catalog model %s to Mantle /openai/v1", (modelId) => {
    expect(openaiBaseURL("us-east-1", modelId)).toBe(`${MANTLE}/openai/v1`);
  });

  it.each([
    ["us.openai.gpt-5.5"],
    ["global.xai.grok-4.7"],
    ["us.moonshotai.kimi-k3"],
    ["global.zai.glm-5.4"],
    ["us-gov.nvidia.nemotron-nano-3-30b"],
  ])("routes inference profile %s to bedrock-runtime /openai/v1", (modelId) => {
    expect(openaiBaseURL("us-east-1", modelId)).toBe(`${RUNTIME}/openai/v1`);
  });

  it("keeps the configured endpoint overrides", () => {
    process.env.AWS_BEDROCK_LLM_MANTLE_ENDPOINT = "https://mantle.example";
    process.env.AWS_BEDROCK_LLM_RUNTIME_ENDPOINT = "https://runtime.example";
    expect(openaiBaseURL("us-east-1", "google.gemma-4-31b")).toBe(
      "https://mantle.example/openai/v1"
    );
    expect(openaiBaseURL("us-east-1", "us.xai.grok-4.6")).toBe(
      "https://runtime.example/openai/v1"
    );
  });
});

describe("isMantleOpenAIRouteModel", () => {
  it.each([
    ["google.gemma-4-31b", true],
    ["xai.grok-4.6", true],
    ["openai.gpt-6-sol", true],
    ["google.gemma-3-27b-it", false],
    ["openai.gpt-oss-120b", false],
    ["zai.glm-5", false],
    ["", false],
  ])("%s -> %s", (modelId, expected) => {
    expect(isMantleOpenAIRouteModel(modelId)).toBe(expected);
  });
});
