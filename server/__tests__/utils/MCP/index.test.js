const path = require("path");
const fs = require("fs");
const os = require("os");
const http = require("http");
const {
  Server: MCPTestServer,
} = require("@modelcontextprotocol/sdk/server/index.js");
const {
  SSEServerTransport,
} = require("@modelcontextprotocol/sdk/server/sse.js");
const {
  ListToolsRequestSchema,
} = require("@modelcontextprotocol/sdk/types.js");

// pkce-challenge (used by the MCP SDK's OAuth support, which these tests
// never exercise) is ESM-only under the hood and cannot be loaded by jest
// without --experimental-vm-modules.
jest.mock("pkce-challenge", () => ({
  default: async () => ({ code_verifier: "", code_challenge: "" }),
}));

const MCPCompatibilityLayer = require("../../../utils/MCP");
const MCPHypervisor = require("../../../utils/MCP/hypervisor");

const GOOD_TOOL = {
  name: "echo",
  description: "Echoes input back",
  inputSchema: { type: "object", properties: { text: { type: "string" } } },
};

// A tool whose outputSchema contains a $ref Ajv cannot resolve. The MCP
// SDK eagerly compiles outputSchema validators inside client.listTools(),
// so listing this tool throws - the exact failure from issue #5917 that
// used to hide the entire server list.
const BAD_REF_TOOL = {
  name: "bad-ref",
  description: "Advertises an unresolvable outputSchema $ref",
  inputSchema: { type: "object", properties: {} },
  outputSchema: {
    type: "object",
    $ref: "#/definitions/does-not-exist",
  },
};

/**
 * Minimal in-process SSE MCP server advertising the given tools. GET opens
 * the event stream, POST /messages carries the JSON-RPC messages.
 */
function startSSETestServer(tools) {
  const transports = {};
  const httpServer = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (req.method === "GET") {
      const transport = new SSEServerTransport("/messages", res);
      transports[transport.sessionId] = transport;
      const mcpServer = new MCPTestServer(
        { name: "test-sse-server", version: "1.0.0" },
        { capabilities: { tools: {} } }
      );
      mcpServer.setRequestHandler(ListToolsRequestSchema, async () => ({
        tools,
      }));
      await mcpServer.connect(transport);
      return;
    }

    if (req.method === "POST" && url.pathname === "/messages") {
      const transport = transports[url.searchParams.get("sessionId")];
      if (!transport) {
        res.writeHead(400).end();
        return;
      }
      let body = "";
      req.on("data", (chunk) => (body += chunk));
      req.on("end", () =>
        transport.handlePostMessage(req, res, JSON.parse(body))
      );
      return;
    }

    res.writeHead(404).end();
  });

  return new Promise((resolve) =>
    httpServer.listen(0, () => resolve(httpServer))
  );
}

function stopSSETestServer(httpServer) {
  if (typeof httpServer.closeAllConnections === "function")
    httpServer.closeAllConnections();
  httpServer.close();
}

describe("MCPCompatibilityLayer.servers", () => {
  let storageDir;
  let mcpLayer;

  beforeEach(() => {
    storageDir = fs.mkdtempSync(path.join(os.tmpdir(), "mcp-compat-"));
    process.env.STORAGE_DIR = storageDir;
    MCPCompatibilityLayer._instance = undefined;
    MCPHypervisor._instance = undefined;
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    if (mcpLayer) mcpLayer.pruneMCPServers();
    MCPCompatibilityLayer._instance = undefined;
    MCPHypervisor._instance = undefined;
    mcpLayer = undefined;
    delete process.env.STORAGE_DIR;
    fs.rmSync(storageDir, { recursive: true, force: true });
    jest.restoreAllMocks();
  });

  function writeMCPConfig(servers) {
    fs.mkdirSync(path.join(storageDir, "plugins"), { recursive: true });
    fs.writeFileSync(
      path.join(storageDir, "plugins", "anythingllm_mcp_servers.json"),
      JSON.stringify({ mcpServers: servers }, null, 2)
    );
  }

  it("keeps a server visible with its error when listTools throws on an unresolvable outputSchema $ref (issue #5917)", async () => {
    const goodServer = await startSSETestServer([GOOD_TOOL]);
    const badServer = await startSSETestServer([BAD_REF_TOOL]);

    try {
      writeMCPConfig({
        "good-server": {
          url: `http://localhost:${goodServer.address().port}`,
        },
        "bad-ref-server": {
          url: `http://localhost:${badServer.address().port}`,
        },
      });
      mcpLayer = new MCPCompatibilityLayer();
      const servers = await mcpLayer.servers();

      expect(servers).toHaveLength(2);

      const good = servers.find((s) => s.name === "good-server");
      expect(good.running).toBe(true);
      expect(good.tools.map((t) => t.name)).toEqual(["echo"]);
      expect(good.error).toBeNull();

      const bad = servers.find((s) => s.name === "bad-ref-server");
      expect(bad.running).toBe(false);
      expect(bad.tools).toEqual([]);
      expect(bad.error).toMatch(/resolve reference/);
    } finally {
      stopSSETestServer(goodServer);
      stopSSETestServer(badServer);
    }
  });

  it("keeps a server visible with its error when ping fails after boot", async () => {
    writeMCPConfig({});
    mcpLayer = new MCPCompatibilityLayer();

    // Simulate a server that connected at boot but has since died - its
    // ping() rejects.
    mcpLayer.mcps = {
      "dead-server": {
        ping: () => Promise.reject(new Error("fetch failed")),
        transport: { close: () => {} },
        close: () => {},
      },
      "alive-server": {
        ping: () => Promise.resolve(true),
        listTools: () => Promise.resolve({ tools: [GOOD_TOOL] }),
        transport: { close: () => {} },
        close: () => {},
      },
    };
    mcpLayer.mcpLoadingResults = {
      "dead-server": { status: "success", message: "connected" },
      "alive-server": { status: "success", message: "connected" },
    };

    const servers = await mcpLayer.servers();

    expect(servers).toHaveLength(2);

    const dead = servers.find((s) => s.name === "dead-server");
    expect(dead.running).toBe(false);
    expect(dead.error).toBe("fetch failed");

    const alive = servers.find((s) => s.name === "alive-server");
    expect(alive.running).toBe(true);
    expect(alive.tools.map((t) => t.name)).toEqual(["echo"]);
  });

  it("treats a server whose ping is not implemented (-32601) as online and lists its tools (issue #6797)", async () => {
    writeMCPConfig({});
    mcpLayer = new MCPCompatibilityLayer();

    // The MCP SDK surfaces a server's JSON-RPC "Method not found" answer to
    // `ping` as an error with code -32601. The server is alive - it just does
    // not implement ping - so it must stay usable instead of being marked
    // unavailable.
    const pingNotImplemented = new Error(
      "MCP error -32601: Unknown method: ping"
    );
    pingNotImplemented.code = -32601;
    mcpLayer.mcps = {
      "no-ping-server": {
        ping: () => Promise.reject(pingNotImplemented),
        listTools: () => Promise.resolve({ tools: [GOOD_TOOL] }),
        transport: { close: () => {} },
        close: () => {},
      },
      "dead-server": {
        ping: () => Promise.reject(new Error("fetch failed")),
        transport: { close: () => {} },
        close: () => {},
      },
    };
    mcpLayer.mcpLoadingResults = {
      "no-ping-server": { status: "success", message: "connected" },
      "dead-server": { status: "success", message: "connected" },
    };

    const servers = await mcpLayer.servers();

    expect(servers).toHaveLength(2);

    const noPing = servers.find((s) => s.name === "no-ping-server");
    expect(noPing.running).toBe(true);
    expect(noPing.tools.map((t) => t.name)).toEqual(["echo"]);
    expect(noPing.error).toBeNull();

    // Genuine connectivity failures are still reported as down.
    const dead = servers.find((s) => s.name === "dead-server");
    expect(dead.running).toBe(false);
    expect(dead.error).toBe("fetch failed");
  });
});

describe("MCPCompatibilityLayer.returnMCPResult", () => {
  it("returns text content without wrapping it in the MCP envelope", () => {
    const raw = MCPCompatibilityLayer.returnMCPResult({
      content: [{ type: "text", text: '{"success":true,"count":3}' }],
      isError: false,
    });

    expect(raw).toBe('{"success":true,"count":3}');
    expect(JSON.parse(raw)).toEqual({ success: true, count: 3 });
  });

  it("prefers text content over structuredContent", () => {
    const raw = MCPCompatibilityLayer.returnMCPResult({
      content: [{ type: "text", text: "Found 3 issues. Top: #12 Login" }],
      structuredContent: { count: 3 },
      isError: false,
    });

    expect(raw).toBe("Found 3 issues. Top: #12 Login");
  });

  it("uses structuredContent when there are no content blocks", () => {
    const raw = MCPCompatibilityLayer.returnMCPResult({
      content: [],
      structuredContent: { success: true, count: 3 },
      isError: false,
    });

    expect(JSON.parse(raw)).toEqual({ success: true, count: 3 });
  });

  it("joins multiple text blocks with newlines", () => {
    const raw = MCPCompatibilityLayer.returnMCPResult({
      content: [
        { type: "text", text: "hello" },
        { type: "text", text: "world" },
      ],
      isError: false,
    });

    expect(raw).toBe("hello\nworld");
  });

  it("keeps the envelope for error results so isError is visible", () => {
    const raw = MCPCompatibilityLayer.returnMCPResult({
      content: [{ type: "text", text: "tool failed: missing id" }],
      structuredContent: { ok: false },
      isError: true,
    });

    expect(JSON.parse(raw)).toMatchObject({
      content: [{ type: "text", text: "tool failed: missing id" }],
      isError: true,
    });
  });

  it("stringifies non-text results so images are not dropped", () => {
    const raw = MCPCompatibilityLayer.returnMCPResult({
      content: [{ type: "image", data: "abc", mimeType: "image/png" }],
      isError: false,
    });

    expect(JSON.parse(raw).content[0]).toEqual({
      type: "image",
      data: "abc",
      mimeType: "image/png",
    });
  });

  it("stringifies an empty content list", () => {
    const raw = MCPCompatibilityLayer.returnMCPResult({
      content: [],
      isError: false,
    });

    expect(JSON.parse(raw)).toEqual({ content: [], isError: false });
  });

  it("turns bigints into strings and marks circular references", () => {
    const payload = { count: 1n };
    payload.self = payload;

    const raw = MCPCompatibilityLayer.returnMCPResult({
      structuredContent: payload,
    });

    expect(JSON.parse(raw)).toEqual({ count: "1", self: "[Circular]" });
  });

  it("stringifies values that are not objects", () => {
    expect(MCPCompatibilityLayer.returnMCPResult("already text")).toBe(
      "already text"
    );
    expect(MCPCompatibilityLayer.returnMCPResult(null)).toBe("null");
  });
});

describe("MCPCompatibilityLayer crashed server recovery", () => {
  const TIMEOUT = 30_000;
  let storageDir;
  let mcpLayer;

  beforeEach(() => {
    storageDir = fs.mkdtempSync(path.join(os.tmpdir(), "mcp-toggle-"));
    process.env.STORAGE_DIR = storageDir;
    MCPCompatibilityLayer._instance = undefined;
    MCPHypervisor._instance = undefined;
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(async () => {
    // Wait for the servers to exit so their close events land inside this test.
    const pids = Object.keys(mcpLayer?.mcps ?? {})
      .map(pidOf)
      .filter(Boolean);
    if (mcpLayer) mcpLayer.pruneMCPServers();
    for (const pid of pids) await waitFor(() => hasExited(pid));
    if (pids.length) await new Promise((resolve) => setTimeout(resolve, 250));
    MCPCompatibilityLayer._instance = undefined;
    MCPHypervisor._instance = undefined;
    mcpLayer = undefined;
    delete process.env.STORAGE_DIR;
    fs.rmSync(storageDir, { recursive: true, force: true });
    jest.restoreAllMocks();
  });

  function writeMCPConfig(servers) {
    fs.mkdirSync(path.join(storageDir, "plugins"), { recursive: true });
    fs.writeFileSync(
      path.join(storageDir, "plugins", "anythingllm_mcp_servers.json"),
      JSON.stringify({ mcpServers: servers }, null, 2)
    );
  }

  /** Writes a real stdio MCP server script and returns configs that run it. */
  function stdioServers(...names) {
    const script = path.join(storageDir, "stdio-server.js");
    fs.writeFileSync(
      script,
      `const { McpServer } = require(${JSON.stringify(require.resolve("@modelcontextprotocol/sdk/server/mcp.js"))});
const { StdioServerTransport } = require(${JSON.stringify(require.resolve("@modelcontextprotocol/sdk/server/stdio.js"))});
const server = new McpServer({ name: "stdio-test", version: "1.0.0" });
server.tool("echo", "Echoes", async () => ({ content: [{ type: "text", text: "ok" }] }));
server.connect(new StdioServerTransport());`
    );
    return Object.fromEntries(
      names.map((name) => [name, { command: process.execPath, args: [script] }])
    );
  }

  async function waitFor(check, timeout = 10_000) {
    const deadline = Date.now() + timeout;
    while (!check()) {
      if (Date.now() > deadline) throw new Error("waitFor timed out");
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
  }

  const pidOf = (name) => mcpLayer.mcps[name]?.transport?._process?.pid;
  const hasExited = (pid) => {
    try {
      process.kill(pid, 0);
      return false;
    } catch {
      return true;
    }
  };
  /** A client left registered after its server died: every request rejects. */
  const deadClient = (error = new Error("Not connected")) => ({
    ping: () => Promise.reject(error),
    transport: { close: () => {} },
    close: () => {},
  });

  it("returns an error for a server that is not in the config", async () => {
    writeMCPConfig({});
    mcpLayer = new MCPCompatibilityLayer();

    expect(await mcpLayer.toggleServerStatus("missing")).toEqual({
      success: false,
      error: "MCP server missing not found in config file.",
    });
  });

  it(
    "stops a running server",
    async () => {
      writeMCPConfig(stdioServers("alive"));
      mcpLayer = new MCPCompatibilityLayer();
      await mcpLayer.startMCPServer("alive");
      const pid = pidOf("alive");

      expect(await mcpLayer.toggleServerStatus("alive")).toEqual({
        success: true,
        error: null,
      });
      expect(mcpLayer.mcps["alive"]).toBeUndefined();
      expect(mcpLayer.mcpLoadingResults["alive"].manuallyStopped).toBe(true);
      await waitFor(() => hasExited(pid));
    },
    TIMEOUT
  );

  it(
    "starts a stopped server",
    async () => {
      writeMCPConfig(stdioServers("stopped"));
      mcpLayer = new MCPCompatibilityLayer();
      await mcpLayer.startMCPServer("stopped");
      mcpLayer.pruneMCPServer("stopped");

      expect(await mcpLayer.toggleServerStatus("stopped")).toMatchObject({
        success: true,
      });
      await expect(mcpLayer.mcps["stopped"].ping()).resolves.toBeDefined();
      expect(mcpLayer.mcpLoadingResults["stopped"].status).toBe("success");
    },
    TIMEOUT
  );

  it(
    "restarts a server whose process died",
    async () => {
      writeMCPConfig(stdioServers("crashy"));
      mcpLayer = new MCPCompatibilityLayer();
      await mcpLayer.startMCPServer("crashy");
      process.kill(pidOf("crashy"), "SIGKILL");
      await waitFor(() => !mcpLayer.mcps["crashy"]);

      expect(await mcpLayer.toggleServerStatus("crashy")).toMatchObject({
        success: true,
      });
      await expect(mcpLayer.mcps["crashy"].ping()).resolves.toBeDefined();
      expect(mcpLayer.mcpLoadingResults["crashy"].status).toBe("success");
    },
    TIMEOUT
  );

  it(
    "restarts a server whose dead client is still registered",
    async () => {
      writeMCPConfig(stdioServers("dead"));
      mcpLayer = new MCPCompatibilityLayer();
      mcpLayer.mcps = { dead: deadClient() };
      mcpLayer.mcpLoadingResults = { dead: { status: "success" } };

      expect(await mcpLayer.toggleServerStatus("dead")).toMatchObject({
        success: true,
      });
      await expect(mcpLayer.mcps["dead"].ping()).resolves.toBeDefined();
      expect(mcpLayer.mcpLoadingResults["dead"].status).toBe("success");
    },
    TIMEOUT
  );

  it(
    "returns the startup error when restarting a dead server fails",
    async () => {
      writeMCPConfig({
        broken: { command: process.execPath, args: ["-e", "process.exit(3)"] },
      });
      mcpLayer = new MCPCompatibilityLayer();
      mcpLayer.mcps = { broken: deadClient(new Error("fetch failed")) };
      mcpLayer.mcpLoadingResults = { broken: { status: "success" } };

      const result = await mcpLayer.toggleServerStatus("broken");

      expect(result.success).toBe(false);
      expect(typeof result.error).toBe("string");
      expect(mcpLayer.mcps["broken"]).toBeUndefined();
      expect(mcpLayer.mcpLoadingResults["broken"].status).toBe("failed");
    },
    TIMEOUT
  );

  it("treats a -32601 ping answer as online and stops the server", async () => {
    writeMCPConfig(stdioServers("no-ping"));
    mcpLayer = new MCPCompatibilityLayer();
    const pingNotImplemented = new Error("MCP error -32601: Unknown method");
    pingNotImplemented.code = -32601;
    mcpLayer.mcps = { "no-ping": deadClient(pingNotImplemented) };
    const startSpy = jest.spyOn(mcpLayer, "startMCPServer");

    expect(await mcpLayer.toggleServerStatus("no-ping")).toEqual({
      success: true,
      error: null,
    });
    expect(startSpy).not.toHaveBeenCalled();
    expect(mcpLayer.mcps["no-ping"]).toBeUndefined();
    expect(mcpLayer.mcpLoadingResults["no-ping"].manuallyStopped).toBe(true);
  });

  it(
    "stops offering a crashed server's tools to agents",
    async () => {
      writeMCPConfig(stdioServers("crashy", "steady"));
      mcpLayer = new MCPCompatibilityLayer();
      expect((await mcpLayer.activeMCPServers()).sort()).toEqual([
        "@@mcp_crashy",
        "@@mcp_steady",
      ]);

      process.kill(pidOf("crashy"), "SIGKILL");
      await waitFor(() => !mcpLayer.mcps["crashy"]);

      expect(await mcpLayer.activeMCPServers()).toEqual(["@@mcp_steady"]);
    },
    TIMEOUT
  );
});

describe("MCPCompatibilityLayer expired HTTP session", () => {
  const { randomUUID } = require("crypto");
  const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
  const {
    StreamableHTTPServerTransport,
  } = require("@modelcontextprotocol/sdk/server/streamableHttp.js");

  let storageDir;
  let mcpLayer;

  /**
   * In-process Streamable HTTP MCP server with one `echo` tool.
   * `forgetSessions()` drops every session, as a restart or an idle timeout
   * does: the server then answers 404 to requests with the old session id.
   */
  async function startStreamableTestServer() {
    let sessions = {};
    const httpServer = http.createServer((req, res) => {
      let body = "";
      req.on("data", (chunk) => (body += chunk));
      req.on("end", async () => {
        const sessionId = req.headers["mcp-session-id"];
        let transport = sessionId && sessions[sessionId];
        if (sessionId && !transport) {
          res.writeHead(404, { "content-type": "application/json" }).end(
            JSON.stringify({
              jsonrpc: "2.0",
              id: null,
              error: { code: -32600, message: "Session not found" },
            })
          );
          return;
        }
        if (!transport) {
          transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: () => randomUUID(),
            onsessioninitialized: (id) => (sessions[id] = transport),
          });
          const server = new McpServer({ name: "http-test", version: "1.0.0" });
          server.tool("echo", "Echoes", async () => ({
            content: [{ type: "text", text: "ok" }],
          }));
          await server.connect(transport);
        }
        await transport.handleRequest(
          req,
          res,
          body ? JSON.parse(body) : undefined
        );
      });
    });
    await new Promise((resolve) => httpServer.listen(0, resolve));
    return {
      url: `http://localhost:${httpServer.address().port}/mcp`,
      forgetSessions: () => (sessions = {}),
      stop: () => {
        httpServer.closeAllConnections();
        httpServer.close();
      },
    };
  }

  /** Builds the agent plugin of one MCP tool and returns its handler. */
  async function toolHandler(serverName, toolName) {
    const plugins = await mcpLayer.convertServerToolsToPlugins(serverName);
    const plugin = plugins.find((p) => p.name === `${serverName}-${toolName}`);
    let handler;
    plugin.plugin().setup({
      function: (definition) => (handler = definition.handler),
      handlerProps: { log: () => {} },
      introspect: () => {},
    });
    return handler;
  }

  beforeEach(() => {
    storageDir = fs.mkdtempSync(path.join(os.tmpdir(), "mcp-session-"));
    process.env.STORAGE_DIR = storageDir;
    MCPCompatibilityLayer._instance = undefined;
    MCPHypervisor._instance = undefined;
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    if (mcpLayer) mcpLayer.pruneMCPServers();
    MCPCompatibilityLayer._instance = undefined;
    MCPHypervisor._instance = undefined;
    mcpLayer = undefined;
    delete process.env.STORAGE_DIR;
    fs.rmSync(storageDir, { recursive: true, force: true });
    jest.restoreAllMocks();
  });

  async function bootWith(url) {
    fs.mkdirSync(path.join(storageDir, "plugins"), { recursive: true });
    fs.writeFileSync(
      path.join(storageDir, "plugins", "anythingllm_mcp_servers.json"),
      JSON.stringify({ mcpServers: { remote: { type: "streamable", url } } })
    );
    mcpLayer = new MCPCompatibilityLayer();
    await mcpLayer.bootMCPServers();
  }

  it("starts a new session when a tool call gets 404 for the old one", async () => {
    const server = await startStreamableTestServer();
    try {
      await bootWith(server.url);
      const echo = await toolHandler("remote", "echo");
      expect(await echo({})).toBe("ok");

      server.forgetSessions();

      expect(await echo({})).toBe("ok");
      expect(await echo({})).toBe("ok");
    } finally {
      server.stop();
    }
  });

  it("starts a new session when listing tools gets 404 for the old one", async () => {
    const server = await startStreamableTestServer();
    try {
      await bootWith(server.url);
      server.forgetSessions();

      const plugins = await mcpLayer.convertServerToolsToPlugins("remote");

      expect(plugins?.map((p) => p.name)).toEqual(["remote-echo"]);
    } finally {
      server.stop();
    }
  });

  it("shows the server as running in the MCP panel after its session expired", async () => {
    const server = await startStreamableTestServer();
    try {
      await bootWith(server.url);
      server.forgetSessions();

      const [status] = await mcpLayer.servers();

      expect(status.running).toBe(true);
      expect(status.error).toBeNull();
      expect(status.tools.map((t) => t.name)).toEqual(["echo"]);
    } finally {
      server.stop();
    }
  });
});
