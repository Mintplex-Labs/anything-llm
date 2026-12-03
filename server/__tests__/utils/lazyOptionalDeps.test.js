/* eslint-env jest */
// These modules are mockLoaded at boot; the optional packages they use must only
// be required when the feature is actually used.
const mockLoaded = new Set();
jest.mock("node-telegram-bot-api", () => {
  mockLoaded.add("node-telegram-bot-api");
  return jest.fn();
});
jest.mock("pptxgenjs", () => {
  mockLoaded.add("pptxgenjs");
  return jest.fn();
});
jest.mock("@modelcontextprotocol/sdk/client/index.js", () => {
  mockLoaded.add("@modelcontextprotocol/sdk");
  return {};
});
jest.mock("@modelcontextprotocol/sdk/client/stdio.js", () => {
  mockLoaded.add("@modelcontextprotocol/sdk");
  return {};
});
jest.mock("@modelcontextprotocol/sdk/client/sse.js", () => {
  mockLoaded.add("@modelcontextprotocol/sdk");
  return {};
});
jest.mock("@modelcontextprotocol/sdk/client/streamableHttp.js", () => {
  mockLoaded.add("@modelcontextprotocol/sdk");
  return {};
});

describe("optional packages are not mockLoaded at boot", () => {
  beforeEach(() => mockLoaded.clear());

  it.each([
    ["../../utils/telegramBot", "node-telegram-bot-api"],
    ["../../utils/MCP/hypervisor", "@modelcontextprotocol/sdk"],
    [
      "../../utils/agents/aibitat/plugins/create-files/pptx/render.js",
      "pptxgenjs",
    ],
  ])("requiring %s does not load %s", (modulePath, pkg) => {
    jest.isolateModules(() => require(modulePath));
    expect(mockLoaded.has(pkg)).toBe(false);
  });
});
