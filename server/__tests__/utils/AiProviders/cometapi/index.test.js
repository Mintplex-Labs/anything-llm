const fs = require("fs");
const os = require("os");
const path = require("path");

const ORIGINAL_ENV = process.env;
const storageDir = fs.mkdtempSync(
  path.join(os.tmpdir(), "anythingllm-cometapi-")
);

process.env = {
  ...ORIGINAL_ENV,
  COMETAPI_LLM_API_KEY: "test-key",
  STORAGE_DIR: storageDir,
};
delete process.env.COMETAPI_LLM_MODEL_PREF;

const { CometApiLLM } = require("../../../../utils/AiProviders/cometapi");
const CometApiProvider = require("../../../../utils/agents/aibitat/providers/cometapi");
const { AgentHandler } = require("../../../../utils/agents");

afterAll(() => {
  process.env = ORIGINAL_ENV;
  fs.rmSync(storageDir, { recursive: true, force: true });
});

describe("CometAPI default model", () => {
  test("uses gpt-6.1-terra for chat when no model preference is set", () => {
    expect(new CometApiLLM().model).toBe("gpt-6.1-terra");
  });

  test("keeps an explicit chat model preference", () => {
    const originalModelPreference = process.env.COMETAPI_LLM_MODEL_PREF;

    try {
      process.env.COMETAPI_LLM_MODEL_PREF = "saved-model";

      expect(new CometApiLLM().model).toBe("saved-model");
      expect(new CometApiLLM(null, "explicit-model").model).toBe(
        "explicit-model"
      );

      const handler = new AgentHandler({ uuid: "test-invocation" });
      expect(handler.providerDefault("cometapi")).toBe("saved-model");
    } finally {
      if (originalModelPreference === undefined) {
        delete process.env.COMETAPI_LLM_MODEL_PREF;
      } else {
        process.env.COMETAPI_LLM_MODEL_PREF = originalModelPreference;
      }
    }
  });

  test("uses gpt-6.1-terra for the agent provider when no model is supplied", () => {
    expect(new CometApiProvider().model).toBe("gpt-6.1-terra");
  });

  test("uses gpt-6.1-terra in the agent handler provider defaults", () => {
    const handler = new AgentHandler({ uuid: "test-invocation" });

    expect(handler.providerDefault("cometapi")).toBe("gpt-6.1-terra");
  });
});
