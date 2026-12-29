// Set required env vars before requiring modules.
// utils/files resolves its documents path from STORAGE_DIR at require time.
process.env.STORAGE_DIR = __dirname;
process.env.NODE_ENV = "test";

const fs = require("fs");
const os = require("os");
const path = require("path");
const { AgentFlows } = require("../../../utils/agentFlows");
const { FlowExecutor } = require("../../../utils/agentFlows/executor");
const { Telemetry } = require("../../../models/telemetry");
const { resolveAgentSkill } = require("../../../utils/agents/defaults");

// Load the stored steps through the real plugin and capture the registered tool.
function registerFlow(steps) {
  jest.spyOn(AgentFlows, "getAllFlows").mockReturnValue({});
  jest.spyOn(AgentFlows, "loadFlow").mockReturnValue({
    name: "Test Flow",
    uuid: "test-uuid",
    config: {
      name: "Test Flow",
      description: "A test flow",
      steps,
    },
  });

  const plugin = AgentFlows.loadFlowPlugin("test-uuid");
  let registered = null;
  const aibitat = {
    function: (config) => (registered = config),
    introspect: jest.fn(),
    handlerProps: { log: jest.fn() },
    skipHandleExecution: false,
  };
  plugin.plugin().setup(aibitat);
  return { fn: registered, aibitat };
}

function registerFlowWithVariables(variables) {
  return registerFlow([{ type: "start", config: { variables } }]).fn;
}

function mockExecuteFlow(result = null) {
  return jest.spyOn(AgentFlows, "executeFlow").mockResolvedValue(
    result || {
      success: true,
      results: [],
      variables: {},
      directOutput: null,
    }
  );
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe("AgentFlows.loadFlowPlugin - legacy flows without variable types", () => {
  // Flows saved before variable categories existed store variables as bare
  // { name, value } objects with no `type` or `description`. These must keep
  // working exactly as they always have: every named variable exposed to the
  // LLM as an optional string param. The categorized shape
  // ({ name, value, type, description }) is covered in the next describe block.
  it("exposes all named variables as optional string params (previous behavior)", () => {
    const fn = registerFlowWithVariables([
      { name: "city", value: "San Francisco" },
      { name: "units", value: "u" },
      { name: "", value: "ignored" },
    ]);

    expect(Object.keys(fn.parameters.properties)).toEqual(["city", "units"]);
    expect(fn.parameters.required).toEqual([]);
    expect(fn.parameters.properties.city).toEqual({
      type: "string",
      description: "Value for variable city",
    });
  });

  it("passes LLM-provided values through to executeFlow unchanged", async () => {
    const fn = registerFlowWithVariables([
      { name: "city", value: "San Francisco" },
    ]);
    const executeSpy = mockExecuteFlow();

    await fn.handler({ city: "New York" });
    expect(executeSpy).toHaveBeenCalledWith(
      "test-uuid",
      { city: "New York" },
      expect.anything()
    );
  });
});

describe("AgentFlows.loadFlowPlugin - categorized variables", () => {
  const variables = [
    { name: "query", type: "required", description: "The search query" },
    { name: "limit", value: "10", type: "optional" },
    { name: "apiKey", value: "secret", type: "static" },
  ];

  it("only exposes required and optional variables in the tool schema", () => {
    const fn = registerFlowWithVariables(variables);
    expect(Object.keys(fn.parameters.properties)).toEqual(["query", "limit"]);
    expect(fn.parameters.required).toEqual(["query"]);
    expect(fn.parameters.properties.query.description).toBe("The search query");
  });

  it("executes with valid args and drops keys for static or unknown variables", async () => {
    const fn = registerFlowWithVariables(variables);
    const executeSpy = mockExecuteFlow();

    await fn.handler({
      query: "weather",
      limit: "5",
      apiKey: "OVERRIDDEN",
      bogusInjectedKey: "value",
    });
    expect(executeSpy).toHaveBeenCalledWith(
      "test-uuid",
      { query: "weather", limit: "5" },
      expect.anything()
    );
  });

  it("refuses to execute when a required variable is missing", async () => {
    const fn = registerFlowWithVariables(variables);
    const executeSpy = mockExecuteFlow();

    const result = await fn.handler({ limit: "5" });
    expect(result).toContain("missing required parameter");
    expect(result).toContain("query");
    expect(executeSpy).not.toHaveBeenCalled();
  });

  it("treats an empty-string required variable as missing", async () => {
    const fn = registerFlowWithVariables(variables);
    const executeSpy = mockExecuteFlow();

    const result = await fn.handler({ query: "" });
    expect(result).toContain("missing required parameter");
    expect(executeSpy).not.toHaveBeenCalled();
  });

  it("handles a call with no args at all without throwing", async () => {
    const fn = registerFlowWithVariables(variables);
    const executeSpy = mockExecuteFlow();

    const result = await fn.handler();
    expect(result).toContain("missing required parameter");
    expect(executeSpy).not.toHaveBeenCalled();
  });

  it("ignores prototype-polluting arg keys", async () => {
    const fn = registerFlowWithVariables(variables);
    const executeSpy = mockExecuteFlow();

    await fn.handler(
      JSON.parse(
        '{"query": "ok", "__proto__": {"polluted": true}, "constructor": "x"}'
      )
    );
    const passedArgs = executeSpy.mock.calls[0][1];
    expect(passedArgs).toEqual({ query: "ok" });
    expect({}.polluted).toBeUndefined();
  });
});

describe("AgentFlows.loadFlowPlugin - Direct Output", () => {
  function apiCall(directOutput) {
    return {
      type: "apiCall",
      config: { method: "GET", url: "https://example.com", directOutput },
    };
  }

  beforeEach(() => {
    jest.spyOn(Telemetry, "sendTelemetry").mockResolvedValue();
    jest.spyOn(global, "fetch").mockReset();
  });

  it.each(["false", "0", "null", "true"])(
    "returns the API body %j directly and skips model processing",
    async (body) => {
      fetch.mockResolvedValueOnce(new Response(body));
      const { fn, aibitat } = registerFlow([apiCall(true)]);

      expect(await fn.handler()).toBe(body);
      expect(aibitat.skipHandleExecution).toBe(true);
    }
  );

  it("hands an empty API body back to the model", async () => {
    fetch.mockResolvedValueOnce(new Response(""));
    const { fn, aibitat } = registerFlow([apiCall(true)]);

    await fn.handler();
    expect(aibitat.skipHandleExecution).toBe(false);
  });

  it("keeps directOutput in an API response as data and runs the next block", async () => {
    const first = { directOutput: true, result: "first" };
    fetch
      .mockResolvedValueOnce(Response.json(first))
      .mockResolvedValueOnce(new Response("second"));
    const { fn, aibitat } = registerFlow([apiCall(false), apiCall(false)]);

    const reply = await fn.handler();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(JSON.parse(reply).results).toEqual([
      { success: true, result: first },
      { success: true, result: "second" },
    ]);
    expect(aibitat.skipHandleExecution).toBe(false);
  });

  it("reports a failed API call without enabling direct output", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    fetch.mockResolvedValueOnce(new Response(null, { status: 503 }));
    const { fn, aibitat } = registerFlow([apiCall(true)]);

    expect(await fn.handler()).toBe(
      "Flow execution failed: API Call failed: HTTP error! status: 503"
    );
    expect(aibitat.skipHandleExecution).toBe(false);
  });
});

describe("AgentFlows.loadFlowPlugin - failure reporting", () => {
  it("returns the error of the step that failed, not the first step", async () => {
    const fn = registerFlowWithVariables([]);
    mockExecuteFlow({
      success: false,
      results: [
        { success: true, result: {} },
        { success: false, error: "API Call JSON body is not valid JSON" },
      ],
      variables: {},
      directOutput: null,
    });

    const reply = await fn.handler({});
    expect(reply).toBe(
      "Flow execution failed: API Call JSON body is not valid JSON"
    );
  });
});

describe("FlowExecutor.executeFlow - variable initialization", () => {
  beforeEach(() => {
    jest.spyOn(Telemetry, "sendTelemetry").mockResolvedValue();
  });

  it("merges start-block defaults with passed args, args winning", async () => {
    const flow = {
      config: {
        steps: [
          {
            type: "start",
            config: {
              variables: [
                { name: "city", value: "San Francisco", type: "optional" },
                { name: "apiKey", value: "secret", type: "static" },
              ],
            },
          },
        ],
      },
    };

    const executor = new FlowExecutor();
    const result = await executor.executeFlow(flow, { city: "New York" });
    expect(result.success).toBe(true);
    expect(result.variables.city).toBe("New York");
  });

  it("keeps static variables out of the flow result", async () => {
    const flow = {
      config: {
        steps: [
          {
            type: "start",
            config: {
              variables: [
                { name: "city", value: "San Francisco", type: "optional" },
                { name: "apiKey", value: "secret", type: "static" },
              ],
            },
          },
        ],
      },
    };

    const executor = new FlowExecutor();
    const result = await executor.executeFlow(flow, { city: "New York" });
    expect(result.variables).toEqual({ city: "New York" });
    expect(JSON.stringify(result)).not.toContain("secret");
  });

  it("masks static variable values in status messages", async () => {
    const introspect = jest.fn();
    const executor = new FlowExecutor();
    executor.staticVariables = new Set(["apiKey"]);
    executor.variables = { apiKey: "secret" };
    executor.attachLogging(introspect, jest.fn());
    executor.introspect("Sending body to https://example.com?key=secret");
    expect(introspect).toHaveBeenCalledWith(
      "Sending body to https://example.com?key=[redacted]"
    );
  });
});

describe("AgentFlows - flows whose names make the same tool name", () => {
  const originalFlowsDir = AgentFlows.flowsDir;

  beforeEach(() => {
    AgentFlows.flowsDir = fs.mkdtempSync(path.join(os.tmpdir(), "flows-"));
  });

  afterEach(() => {
    fs.rmSync(AgentFlows.flowsDir, { recursive: true, force: true });
    AgentFlows.flowsDir = originalFlowsDir;
  });

  function saveFlow(name) {
    return AgentFlows.saveFlow(name, { description: name, steps: [] }).uuid;
  }

  // Register the flows the way the agent does: one function per tool name.
  function registerFlows(uuids) {
    const functions = new Map();
    const aibitat = {
      function: (config) => functions.set(config.name, config),
      introspect: jest.fn(),
    };
    for (const uuid of uuids)
      AgentFlows.loadFlowPlugin(uuid).plugin().setup(aibitat);
    return functions;
  }

  it.each([
    ["non-Latin names with the same Latin part", "天气 API", "新闻 API"],
    ["Persian names with the same digit", "گزارش 1", "خلاصه 1"],
    ["names that only differ in punctuation", "Daily report", "Daily report!"],
    ["names cut to the same 64 characters", `${"a".repeat(64)}b`, `${"a".repeat(64)}c`],
  ])("keeps both flows callable: %s", async (_, first, second) => {
    const uuids = [saveFlow(first), saveFlow(second)];
    const functions = [...registerFlows(uuids).values()];
    const executeSpy = mockExecuteFlow();

    expect(functions.map((fn) => fn.description)).toEqual([first, second]);
    for (const fn of functions) {
      expect(fn.name).toMatch(/^[a-zA-Z0-9_-]{1,64}$/);
      await fn.handler();
    }
    expect(executeSpy.mock.calls.map(([uuid]) => uuid)).toEqual(uuids);
  });

  it("does not change the tool name of a flow that shares it with no other", () => {
    const uuids = [saveFlow("Daily report"), saveFlow("天气")];
    expect([...registerFlows(uuids).keys()]).toEqual([
      "daily_report",
      `flow_${uuids[1]}`,
    ]);
  });

  it("disables only the toggled flow in a running session", () => {
    const [first, second] = [saveFlow("天气 API"), saveFlow("新闻 API")];
    const functions = registerFlows([first, second]);

    for (const name of resolveAgentSkill(`@@flow_${first}`).registered)
      functions.delete(name);
    expect([...functions.values()].map((fn) => fn.description)).toEqual([
      "新闻 API",
    ]);
  });
});
