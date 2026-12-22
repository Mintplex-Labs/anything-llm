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

/**
 * Poll a condition only real event delivery can settle (an in-flight HTTP
 * request being accepted, a deferred close timer firing).
 */
function waitFor(predicate, timeoutMs = 5_000, stepMs = 10) {
  return new Promise((resolve, reject) => {
    const startedAt = Date.now();
    const tick = () => {
      if (predicate()) return resolve();
      if (Date.now() - startedAt > timeoutMs)
        return reject(new Error("waitFor: condition not met in time"));
      setTimeout(tick, stepMs);
    };
    tick();
  });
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
    // Fake timers make the deferred transport close deterministic: it can
    // neither fire early nor miss the assertions.
    jest.useFakeTimers();
    try {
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
      // The stale transport is left open for in-flight requests during the
      // recovery and only closes once the grace period has passed.
      expect(stale.transport.close).not.toHaveBeenCalled();
      jest.advanceTimersByTime(mcpLayer.getToolCallTimeout("recoverable"));
      expect(stale.transport.close).toHaveBeenCalled();
      expect(fresh.callTool).toHaveBeenCalledTimes(1);
      expect(mcpLayer.mcps.recoverable).toBe(fresh);
      expect(mcpLayer.mcpLoadingResults.recoverable.status).toBe("success");
    } finally {
      jest.useRealTimers();
    }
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

  it("does not tear down the fresh client when a late dropped-session 404 arrives", async () => {
    // A's 404 arrives immediately and starts the recovery; B ran on the old
    // client too, but its 404 only lands after that recovery has finished.
    const stale = fakeClient({
      callTool: jest
        .fn()
        .mockRejectedValueOnce(droppedSessionError())
        .mockImplementationOnce(
          () =>
            new Promise((_, reject) =>
              setTimeout(() => reject(droppedSessionError()), 80)
            )
        ),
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

    // One recovery only - the late 404 belongs to a request whose client
    // was already replaced, so it reuses the fresh client instead of
    // starting a second recovery that would close it.
    expect(first).toEqual({ content: [] });
    expect(second).toEqual({ content: [] });
    expect(startSpy).toHaveBeenCalledTimes(1);
    expect(fresh.transport.close).not.toHaveBeenCalled();
    expect(fresh.callTool).toHaveBeenCalledTimes(2); // A's retry + B rerouted
    expect(mcpLayer.mcps.recoverable).toBe(fresh);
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
  function startStreamableTestServer({ slowMs = 0, recordIdentity = false } = {}) {
    const transports = new Map();
    const stats = {
      initialized: 0,
      brokenRestart: false,
      executed: 0,
      requests: [],
    };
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
          if (recordIdentity)
            stats.requests.push({
              rpc: parsed?.method ?? null,
              user: req.headers["x-anythingllm-user-id"] ?? null,
          });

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
          mcpServer.tool("echo", "Echoes", async () => {
            stats.executed += 1;
            if (slowMs)
              await new Promise((resolve) => setTimeout(resolve, slowMs));
            return { content: [{ type: "text", text: "ok" }] };
          });
          await mcpServer.connect(freshTransport);
          await freshTransport.handleRequest(req, res, parsed);
        });
        return;
      }

      if (recordIdentity)
        stats.requests.push({
          rpc: null,
          user: req.headers["x-anythingllm-user-id"] ?? null,
        });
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

  it(
    "returns an accepted in-flight tool call as-is instead of retrying it",
    async () => {
      const server = await startStreamableTestServer({ slowMs: 500 });
      try {
        await bootRemoteServer(server.httpServer);
        const oldClient = mcpLayer.mcps["remote"];

        // R1 is accepted by the server and starts executing the tool.
        const inFlight = mcpLayer.withSessionRecovery("remote", (mcp) =>
          mcp.callTool({ name: "echo", arguments: {} })
        );
        await waitFor(() => server.stats.executed >= 1);

        // The server drops the session while R1 is mid-flight - a graceful
        // drain / rolling deploy keeps the endpoint up, forgets the session
        // and does not interrupt the execution it already accepted.
        server.transports.clear();

        // R2 arrives with the now-unknown session id and triggers recovery.
        const retry = mcpLayer.withSessionRecovery("remote", (mcp) =>
          mcp.callTool({ name: "echo", arguments: {} })
        );

        // R1 finishes on the old transport and returns its own result; only
        // R2 runs on the fresh session, so the tool executed exactly twice.
        await expect(inFlight).resolves.toMatchObject({
          content: [{ type: "text", text: "ok" }],
        });
        await expect(retry).resolves.toMatchObject({
          content: [{ type: "text", text: "ok" }],
        });
        expect(server.stats.executed).toBe(2);
        expect(server.stats.initialized).toBe(2); // one boot + one recovery
        expect(mcpLayer.mcps["remote"]).not.toBe(oldClient);
      } finally {
        stopStreamableTestServer(server.httpServer);
      }
    },
    TIMEOUT
  );

  it(
    "starts a recovered session without the triggering user's identity",
    async () => {
      const server = await startStreamableTestServer({ recordIdentity: true });
      try {
        writeMCPConfig({
          remote: {
            type: "streamable",
            url: `http://127.0.0.1:${server.httpServer.address().port}/mcp`,
            anythingllm: { forwardIdentity: ["user.id"] },
          },
        });
        mcpLayer = new MCPCompatibilityLayer();
        const started = await mcpLayer.startMCPServer("remote");
        expect(started.success).toBe(true);
        const bootRequestCount = server.stats.requests.length;
        // The shared session is anonymous at boot: initialize, the
        // initialized notification and the SSE GET carry no user headers.
        for (const request of server.stats.requests)
          expect(request.user).toBeNull();

        restartStreamableTestServer(server);

        // The agent tool-listing path with a caller identity: the recovery
        // it triggers must not initialize the shared session (and its SSE
        // stream) as that user.
        const aibitat = { handlerProps: { invocation: { user_id: 42 } } };
        const plugins = await mcpLayer.convertServerToolsToPlugins(
          "remote",
          aibitat
        );
        expect(plugins).not.toBeNull();

        // The agent tool execution path forwards the caller on the request.
        const plugin = plugins.find((p) => p.name === "remote-echo");
        expect(plugin).toBeDefined();
        let registered;
        plugin.plugin().setup({
          handlerProps: { log: () => {} },
          introspect: () => {},
          function: (def) => {
            registered = def;
          },
        });
        await expect(registered.handler({})).resolves.toBe("ok");

        const recoveryRequests = server.stats.requests.slice(bootRequestCount);
        // Only the caller's own MCP requests (the retried tools/list and the
        // tools/call) carry their identity. The recovery's initialize,
        // notifications/initialized and long-lived SSE GET stay anonymous:
        // the session and its SSE stream are shared across the whole instance.
        for (const request of recoveryRequests) {
          if (request.user === null) continue;
          expect(["tools/list", "tools/call"]).toContain(request.rpc);
        }
        expect(
          recoveryRequests.some(
            (request) => request.rpc === "initialize" && request.user !== null
          )
        ).toBe(false);
        const calls = recoveryRequests.filter(
          (request) => request.rpc === "tools/call"
        );
        expect(calls).toHaveLength(1);
        expect(calls[0].user).toBe("42");
      } finally {
        stopStreamableTestServer(server.httpServer);
      }
    },
    TIMEOUT
  );
});
