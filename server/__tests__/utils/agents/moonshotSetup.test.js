/* global describe, afterEach, test, expect */
process.env.STORAGE_DIR = __dirname;

jest.mock("../../../utils/MCP", () =>
  jest.fn().mockImplementation(() => ({
    activeMCPServers: jest.fn().mockResolvedValue([]),
  }))
);

const { AgentHandler } = require("../../../utils/agents");

describe("AgentHandler Moonshot setup", () => {
  const originalApiKey = process.env.MOONSHOT_AI_API_KEY;
  const originalModel = process.env.MOONSHOT_AI_MODEL_PREF;

  afterEach(() => {
    if (originalApiKey === undefined) delete process.env.MOONSHOT_AI_API_KEY;
    else process.env.MOONSHOT_AI_API_KEY = originalApiKey;

    if (originalModel === undefined) delete process.env.MOONSHOT_AI_MODEL_PREF;
    else process.env.MOONSHOT_AI_MODEL_PREF = originalModel;
  });

  test("requires the API key even when a model preference is configured", () => {
    delete process.env.MOONSHOT_AI_API_KEY;
    process.env.MOONSHOT_AI_MODEL_PREF = "moonshot-v1-32k";
    const handler = new AgentHandler({ uuid: "test" });
    handler.provider = "moonshotai";

    expect(() => handler.checkSetup()).toThrow(
      "Moonshot AI API key must be provided to use agents."
    );
  });

  test("accepts the API key without an explicit model preference", () => {
    process.env.MOONSHOT_AI_API_KEY = "mock-api-key";
    delete process.env.MOONSHOT_AI_MODEL_PREF;
    const handler = new AgentHandler({ uuid: "test" });
    handler.provider = "moonshotai";

    expect(() => handler.checkSetup()).not.toThrow();
  });

  test("uses the default model when the model preference is empty", () => {
    process.env.MOONSHOT_AI_API_KEY = "mock-api-key";
    process.env.MOONSHOT_AI_MODEL_PREF = "";
    const handler = new AgentHandler({ uuid: "test" });
    handler.provider = "moonshotai";

    expect(() => handler.checkSetup()).not.toThrow();
    expect(handler.providerDefault()).toBe("moonshot-v1-32k");
  });
});
