const path = require("path");
const fs = require("fs");
const os = require("os");
const http = require("http");
const { randomUUID } = require("crypto");
const {
  McpServer,
} = require("@modelcontextprotocol/sdk/server/mcp.js");
const {
  StreamableHTTPServerTransport,
} = require("@modelcontextprotocol/sdk/server/streamableHttp.js");

// pkce-challenge (used by the MCP SDK's OAuth support, which these tests
// never exercise) is ESM-only under the hood and cannot be loaded by jest
// without --experimental-vm-modules.
jest.mock("pkce-challenge", () => ({
  default: async () => ({ code_verifier: "", code_challenge: "" }),
}));

const MCPCompatibilityLayer = require("../../../utils/MCP");
const MCPHypervisor = require("../../../utils/MCP/hypervisor");

/**
 * The error the MCP SDK raises when a streamable HTTP server answers 404 for
 * a request carrying a session it no longer knows - the exact shape from
 * issue #7879.
 */
function droppedSessionError() {
  const error = new Error(
    'Streamable HTTP error: Error POSTing to endpoint: {"jsonrpc":"2.0","id":null,"error":{"code":-32600,"message":"Session not found"}}'
  );
  error.code = 404;
  return error;
}

function fakeClient({ callTool } = {}) {
  return {
    ping: () => Promise.resolve(true),
    callTool:
      callTool ??
      jest.fn(() => Promise.resolve({ content: [] })),
    transport: { close: jest.fn() },
    close: jest.fn(),
  };
}

describe("MCPHypervisor.withSessionRecovery", () => {
  let storageDir;
  let mcpLayer;

  beforeEach(() => {
    storageDir = fs.mkdtempSync(path.join(os.tmpdir(), "mcp-session-"));
    process.env.STORAGE_DIR = storageDir;
    MCPCompatibilityLayer._instance = undefined;
    MCPHypervisor._instance = undefined;
    jest.spyOn(console, "log").mockImplementation(() => {});
    writeMCPConfig({
      recoverable: { type: "streamable", url: "http://127.0.0.1:9/mcp" },
    });
    mcpLayer = new MCPCompatibilityLayer();
  });

  afterEach(() => {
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

  it("runs the request without recovering when the first attempt succeeds", async () => {
    const client = fakeClient({
      callTool: jest.fn().mockResolvedValue({ content: [{ type: "text", text: "ok" }] }),
    });
    mcpLayer.mcps = { recoverable: client };
    const startSpy = jest.spyOn(mcpLayer, "startMCPServer");

    const result = await mcpLayer.withSessionRecovery("recoverable", (mcp) =>
      mcp.callTool({ name: "echo", arguments: {} })
    );

    expect(result).toEqual({ content: [{ type: "text", text: "ok" }] });
    expect(startSpy).not.toHaveBeenCalled();
    expect(mcpLayer.mcps.recoverable).toBe(client);
  });

  it("starts a new session and retries once after the server drops the session", async () => {
    const stale = fakeClient({
      callTool: jest.fn().mockRejectedValue(droppedSessionError()),
    });
    const fresh = fakeClient({
      callTool: jest.fn().mockResolvedValue({ content: [{ type: "text", text: "ok" }] }),
    });
    mcpLayer.mcps = { recoverable: stale };
    mcpLayer.mcpLoadingResults = {
      recoverable: { status: "success", message: "connected" },
    };
    const startSpy = jest
      .spyOn(mcpLayer, "startMCPServer")
      .mockImplementation(async (name) => {
        mcpLayer.mcps[name] = fresh;
        return { success: true };
      });

    const result = await mcpLayer.withSessionRecovery("recoverable", (mcp) =>
      mcp.callTool({ name: "echo", arguments: {} })
    );

    expect(result).toEqual({ content: [{ type: "text", text: "ok" }] });
    expect(startSpy).toHaveBeenCalledTimes(1);
    expect(stale.transport.close).toHaveBeenCalled();
    expect(fresh.callTool).toHaveBeenCalledTimes(1);
    expect(mcpLayer.mcps.recoverable).toBe(fresh);
    expect(mcpLayer.mcpLoadingResults.recoverable.status).toBe("success");
  });

  it("shares one recovery between concurrent dropped-session failures", async () => {
    const stale = fakeClient({
      callTool: jest.fn().mockRejectedValue(droppedSessionError()),
    });
    const fresh = fakeClient();
    mcpLayer.mcps = { recoverable: stale };
    const startSpy = jest
      .spyOn(mcpLayer, "startMCPServer")
      .mockImplementation(async (name) => {
        mcpLayer.mcps[name] = fresh;
        return { success: true };
      });

    const [first, second] = await Promise.all([
      mcpLayer.withSessionRecovery("recoverable", (mcp) =>
        mcp.callTool({ name: "echo", arguments: {} })
      ),
      mcpLayer.withSessionRecovery("recoverable", (mcp) =>
        mcp.callTool({ name: "echo", arguments: {} })
      ),
    ]);

    expect(startSpy).toHaveBeenCalledTimes(1);
    expect(first).toEqual({ content: [] });
    expect(second).toEqual({ content: [] });
    expect(fresh.callTool).toHaveBeenCalledTimes(2);
  });

  it("passes unrelated errors through without recovering", async () => {
    const stale = fakeClient({
      callTool: jest.fn().mockRejectedValue(new Error("tool exploded")),
    });
    mcpLayer.mcps = { recoverable: stale };
    const startSpy = jest.spyOn(mcpLayer, "startMCPServer");

    await expect(
      mcpLayer.withSessionRecovery("recoverable", (mcp) =>
        mcp.callTool({ name: "echo", arguments: {} })
      )
    ).rejects.toThrow("tool exploded");

    // A 404 that is not the SDK's streamable-HTTP session signal (no
    // "Streamable HTTP error" prefix) is not a dropped session either.
    const plainNotFound = new Error("Not Found");
    plainNotFound.code = 404;
    stale.callTool.mockRejectedValue(plainNotFound);
    await expect(
      mcpLayer.withSessionRecovery("recoverable", (mcp) =>
        mcp.callTool({ name: "echo", arguments: {} })
      )
    ).rejects.toThrow("Not Found");

    expect(startSpy).not.toHaveBeenCalled();
    expect(mcpLayer.mcps.recoverable).toBe(stale);
  });

  it("rethrows the original error when the recovery cannot start", async () => {
    const stale = fakeClient({
      callTool: jest.fn().mockRejectedValue(droppedSessionError()),
    });
    mcpLayer.mcps = { recoverable: stale };
    mcpLayer.mcpLoadingResults = {
      recoverable: { status: "success", message: "connected" },
    };
    jest
      .spyOn(mcpLayer, "startMCPServer")
      .mockImplementation(async (name) => {
        mcpLayer.mcpLoadingResults[name] = {
          status: "failed",
          message: `Failed to start MCP server: ${name} [NO_CODE] connect ECONNREFUSED`,
        };
        return { success: false, error: "connect ECONNREFUSED" };
      });

    await expect(
      mcpLayer.withSessionRecovery("recoverable", (mcp) =>
        mcp.callTool({ name: "echo", arguments: {} })
      )
    ).rejects.toThrow("Session not found");

    expect(mcpLayer.mcps.recoverable).toBeUndefined();
    expect(mcpLayer.mcpLoadingResults.recoverable.status).toBe("failed");
    expect(mcpLayer.mcpLoadingResults.recoverable.message).toMatch(
      /Failed to start MCP server/
    );
  });

  it("does not retry again when the new session drops the request too", async () => {
    const stale = fakeClient({
      callTool: jest.fn().mockRejectedValue(droppedSessionError()),
    });
    const flaky = fakeClient({
      callTool: jest.fn().mockRejectedValue(droppedSessionError()),
    });
    mcpLayer.mcps = { recoverable: stale };
    const startSpy = jest
      .spyOn(mcpLayer, "startMCPServer")
      .mockImplementation(async (name) => {
        mcpLayer.mcps[name] = flaky;
        return { success: true };
      });

    await expect(
      mcpLayer.withSessionRecovery("recoverable", (mcp) =>
        mcp.callTool({ name: "echo", arguments: {} })
      )
    ).rejects.toThrow("Session not found");

    expect(startSpy).toHaveBeenCalledTimes(1);
    expect(flaky.callTool).toHaveBeenCalledTimes(1);
  });

  it("rejects when the server has no running client", async () => {
    mcpLayer.mcps = {};

    await expect(
      mcpLayer.withSessionRecovery("ghost", (mcp) => mcp.ping())
    ).rejects.toThrow(/not currently running/);
  });
});

describe("MCP streamable session recovery end to end", () => {
  const TIMEOUT = 30_000;
  let storageDir;
  let mcpLayer;

  beforeEach(() => {
    storageDir = fs.mkdtempSync(path.join(os.tmpdir(), "mcp-stream-"));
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

  /**
   * A real streamable HTTP MCP server (SDK server transport) advertising an
   * `echo` tool. `restart` throws away every session the server issued while
   * the HTTP endpoint stays up on the same port - a restart/redeploy keeps
   * the URL but forgets the `Mcp-Session-Id` it gave out, exactly the setup
   * of issue #7879.
   */
  function startStreamableTestServer() {
    const transports = new Map();
    const stats = { initialized: 0, brokenRestart: false };
    const notFound = (res) =>
      res
        .writeHead(404)
        .end(
          JSON.stringify({
            jsonrpc: "2.0",
            id: null,
            error: { code: -32600, message: "Session not found" },
          })
        );

    const httpServer = http.createServer((req, res) => {
      const sessionId = req.headers["mcp-session-id"];
      const transport = sessionId ? transports.get(sessionId) : undefined;

      if (req.method === "POST") {
        let body = "";
        req.on("data", (chunk) => (body += chunk));
        req.on("end", async () => {
          let parsed = null;
          try {
            parsed = JSON.parse(body);
          } catch {
            parsed = null;
          }

          if (transport) {
            await transport.handleRequest(req, res, parsed);
            return;
          }
          // Session management: only an initialize request may establish a
          // session. Anything else with an unknown session is answered the
          // way a restarted server answers - 404 "Session not found".
          if (parsed?.method !== "initialize") {
            notFound(res);
            return;
          }
          // A restart that never comes healthy again: it answers the fresh
          // initialize with an HTTP 500 instead of a new session.
          if (stats.brokenRestart) {
            res.writeHead(500).end("still broken");
            return;
          }

          const freshTransport = new StreamableHTTPServerTransport({
            sessionIdGenerator: () => randomUUID(),
            onsessioninitialized: (id) => {
              transports.set(id, freshTransport);
              stats.initialized += 1;
            },
          });
          const mcpServer = new McpServer({
            name: "streamable-test",
            version: "1.0.0",
          });
          mcpServer.tool("echo", "Echoes", async () => ({
            content: [{ type: "text", text: "ok" }],
          }));
          await mcpServer.connect(freshTransport);
          await freshTransport.handleRequest(req, res, parsed);
        });
        return;
      }

      if (transport) {
        void transport.handleRequest(req, res);
        return;
      }
      notFound(res);
    });

    return new Promise((resolve) =>
      httpServer.listen(0, "127.0.0.1", () =>
        resolve({ httpServer, transports, stats })
      )
    );
  }

  function restartStreamableTestServer(server, { broken = false } = {}) {
    for (const transport of server.transports.values())
      void transport.close();
    server.transports.clear();
    server.stats.brokenRestart = broken;
  }

  function stopStreamableTestServer(httpServer) {
    if (typeof httpServer.closeAllConnections === "function")
      httpServer.closeAllConnections();
    httpServer.close();
  }

  async function bootRemoteServer(httpServer) {
    writeMCPConfig({
      remote: {
        type: "streamable",
        url: `http://127.0.0.1:${httpServer.address().port}/mcp`,
      },
    });
    mcpLayer = new MCPCompatibilityLayer();
    const started = await mcpLayer.startMCPServer("remote");
    expect(started.success).toBe(true);
    return mcpLayer.mcps["remote"];
  }

  it(
    "retries a tool call on a fresh session after the server restarts",
    async () => {
      const server = await startStreamableTestServer();
      try {
        const firstClient = await bootRemoteServer(server.httpServer);
        const firstSessionId = firstClient.transport.sessionId;
        await expect(
          firstClient.callTool({ name: "echo", arguments: {} })
        ).resolves.toMatchObject({ content: [{ type: "text", text: "ok" }] });

        restartStreamableTestServer(server);

        await expect(
          mcpLayer.withSessionRecovery("remote", (mcp) =>
            mcp.callTool({ name: "echo", arguments: {} })
          )
        ).resolves.toMatchObject({ content: [{ type: "text", text: "ok" }] });

        expect(mcpLayer.mcps["remote"]).not.toBe(firstClient);
        expect(mcpLayer.mcps["remote"].transport.sessionId).toBeDefined();
        expect(mcpLayer.mcps["remote"].transport.sessionId).not.toBe(
          firstSessionId
        );
        expect(server.stats.initialized).toBe(2); // one boot + one recovery
        expect(mcpLayer.mcpLoadingResults["remote"].status).toBe("success");
      } finally {
        stopStreamableTestServer(server.httpServer);
      }
    },
    TIMEOUT
  );

  it(
    "keeps tools listed and callable after the server restarts (issue #7879)",
    async () => {
      const server = await startStreamableTestServer();
      try {
        await bootRemoteServer(server.httpServer);

        restartStreamableTestServer(server);

        // Agent tool listing used to return null after a server restart.
        const plugins = await mcpLayer.convertServerToolsToPlugins("remote");
        expect(plugins).not.toBeNull();
        const plugin = plugins.find((p) => p.toolName === "remote:echo");
        expect(plugin).toBeDefined();

        // The MCP panel used to flip the server to running: false.
        const servers = await mcpLayer.servers();
        const remote = servers.find((s) => s.name === "remote");
        expect(remote.running).toBe(true);
        expect(remote.tools.map((tool) => tool.name)).toEqual(["echo"]);

        // The agent tool execution used to fail with "Session not found".
        let registered;
        plugin.plugin().setup({
          handlerProps: { log: () => {} },
          introspect: () => {},
          function: (def) => {
            registered = def;
          },
        });
        await expect(registered.handler({})).resolves.toBe("ok");
      } finally {
        stopStreamableTestServer(server.httpServer);
      }
    },
    TIMEOUT
  );

  it(
    "shares one recovered session between concurrent agent calls",
    async () => {
      const server = await startStreamableTestServer();
      try {
        await bootRemoteServer(server.httpServer);

        restartStreamableTestServer(server);

        const results = await Promise.all([
          mcpLayer.withSessionRecovery("remote", (mcp) =>
            mcp.callTool({ name: "echo", arguments: {} })
          ),
          mcpLayer.withSessionRecovery("remote", (mcp) =>
            mcp.callTool({ name: "echo", arguments: {} })
          ),
        ]);

        for (const result of results)
          expect(result).toMatchObject({
            content: [{ type: "text", text: "ok" }],
          });
        expect(server.stats.initialized).toBe(2); // one boot + one shared recovery
      } finally {
        stopStreamableTestServer(server.httpServer);
      }
    },
    TIMEOUT
  );

  it(
    "reports the failure honestly when the restart never comes healthy back",
    async () => {
      const server = await startStreamableTestServer();
      try {
        await bootRemoteServer(server.httpServer);

        // The restarted server drops every session but never gets healthy:
        // fresh initialize requests are answered with a 500.
        restartStreamableTestServer(server, { broken: true });

        await expect(
          mcpLayer.withSessionRecovery("remote", (mcp) =>
            mcp.callTool({ name: "echo", arguments: {} })
          )
        ).rejects.toThrow(/Session not found/);

        expect(mcpLayer.mcps["remote"]).toBeUndefined();
        expect(mcpLayer.mcpLoadingResults["remote"].status).toBe("failed");
      } finally {
        stopStreamableTestServer(server.httpServer);
      }
    },
    TIMEOUT
  );
});
