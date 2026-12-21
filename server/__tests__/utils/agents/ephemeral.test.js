/* eslint-env jest, node */
// ephemeral.js resolves storage paths from STORAGE_DIR at require time.
process.env.STORAGE_DIR = __dirname;

// Stop createAIbitat right after it builds the agent, capturing its config.
jest.mock("../../../utils/agents/aibitat", () =>
  jest.fn().mockImplementation(() => {
    throw new Error("stop after AIbitat config");
  })
);

const AIbitat = require("../../../utils/agents/aibitat");
const helpers = require("../../../utils/helpers");
const { EphemeralAgentHandler } = require("../../../utils/agents/ephemeral");
const { capabilityCache } = require("../../../utils/helpers/reasoningEffort");

const ORIGINAL_ENV = process.env;

/** The reasoning effort the agent was built with. */
async function agentEffort({ reasoningEffort }) {
  const handler = new EphemeralAgentHandler({
    uuid: "test-uuid",
    workspace: null,
    prompt: "hi",
    reasoningEffort,
  });
  handler.provider = "bedrock";
  handler.model = "test-model";
  await handler.createAIbitat({ handler: null }).catch(() => {});
  return AIbitat.mock.calls[0][0].reasoningEffort;
}

describe("EphemeralAgentHandler reasoning effort", () => {
  let getLLMProvider;

  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV };
    delete process.env.LLM_PROVIDER;
    jest.clearAllMocks();
    capabilityCache.clear();
    jest.spyOn(console, "log").mockImplementation(() => {});
    getLLMProvider = jest.spyOn(helpers, "getLLMProvider").mockReturnValue({
      model: "test-model",
      getModelCapabilities: async () => ({
        reasoning: true,
        reasoningOptions: ["low", "high"],
      }),
    });
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
    jest.restoreAllMocks();
  });

  it("builds the agent with an effort the model supports", async () => {
    expect(await agentEffort({ reasoningEffort: "low" })).toBe("low");
    expect(getLLMProvider).toHaveBeenCalledWith({
      provider: "bedrock",
      model: "test-model",
    });
  });

  it("drops an effort the model does not support", async () => {
    expect(await agentEffort({ reasoningEffort: "max" })).toBeNull();
  });

  it("applies no effort and looks nothing up when none was requested", async () => {
    expect(await agentEffort({})).toBeNull();
    expect(getLLMProvider).not.toHaveBeenCalled();
  });

  it("applies no effort when the model router picks the model", async () => {
    process.env.LLM_PROVIDER = "anythingllm-router";
    expect(await agentEffort({ reasoningEffort: "low" })).toBeNull();
    expect(getLLMProvider).not.toHaveBeenCalled();
  });
});
