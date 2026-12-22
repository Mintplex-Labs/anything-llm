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

const MCPHypervisor = require("../../../utils/MCP/hypervisor");

/**
 * Minimal in-process SSE MCP server so the hypervisor has something real
 * to connect to. GET opens the event stream, POST /messages carries the
 * JSON-RPC messages.
 */
function startSSETestServer() {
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
        tools: [],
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

describe("MCPHypervisor server definition parsing & validation", () => {
  let storageDir;
  let hypervisor;

  beforeEach(() => {
    storageDir = fs.mkdtempSync(path.join(os.tmpdir(), "mcp-hypervisor-"));
    process.env.STORAGE_DIR = storageDir;
    MCPHypervisor._instance = undefined;
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    if (hypervisor) hypervisor.pruneMCPServers();
    MCPHypervisor._instance = undefined;
    hypervisor = undefined;
    delete process.env.STORAGE_DIR;
    fs.rmSync(storageDir, { recursive: true, force: true });
    jest.restoreAllMocks();
  });

  function bootWithConfig(servers) {
    fs.mkdirSync(path.join(storageDir, "plugins"), { recursive: true });
    fs.writeFileSync(
      path.join(storageDir, "plugins", "anythingllm_mcp_servers.json"),
      JSON.stringify({ mcpServers: servers }, null, 2)
    );
    hypervisor = new MCPHypervisor();
    return hypervisor.bootMCPServers();
  }

  it("assumes SSE for a url-only server definition (issue #5917)", async () => {
    const sseServer = await startSSETestServer();
    const port = sseServer.address().port;

    try {
      const results = await bootWithConfig({
        "url-only": { url: `http://localhost:${port}` },
      });
      expect(results["url-only"].status).toBe("success");
    } finally {
      if (typeof sseServer.closeAllConnections === "function")
        sseServer.closeAllConnections();
      sseServer.close();
    }
  });

  it("rejects an explicit unknown type value", async () => {
    const results = await bootWithConfig({
      "bogus-type": { type: "websocket", url: "http://localhost:1/mcp" },
    });
    expect(results["bogus-type"].status).toBe("failed");
    expect(results["bogus-type"].message).toMatch(
      /type must have sse or streamable value/
    );
  });

  it("rejects an http type definition without a url", async () => {
    const results = await bootWithConfig({
      "missing-url": { type: "sse" },
    });
    expect(results["missing-url"].status).toBe("failed");
    expect(results["missing-url"].message).toMatch(/missing required "url"/);
  });

  it("rejects an http type definition with an invalid url", async () => {
    const results = await bootWithConfig({
      "bad-url": { type: "streamable", url: "not a url" },
    });
    expect(results["bad-url"].status).toBe("failed");
    expect(results["bad-url"].message).toMatch(/invalid URL/);
  });

  it("rejects a definition with neither command nor url", async () => {
    const results = await bootWithConfig({
      "empty-def": {},
    });
    expect(results["empty-def"].status).toBe("failed");
    expect(results["empty-def"].message).toMatch(/command or url is required/);
  });

  it("rejects a stdio definition with non-array args", async () => {
    const results = await bootWithConfig({
      "bad-args": { command: "node", args: "not-an-array" },
    });
    expect(results["bad-args"].status).toBe("failed");
    expect(results["bad-args"].message).toMatch(/args must be an array/);
  });
});

describe("MCPHypervisor crashed server cleanup", () => {
  const TIMEOUT = 30_000;
  let storageDir;
  let hypervisor;

  beforeEach(() => {
    storageDir = fs.mkdtempSync(path.join(os.tmpdir(), "mcp-crash-"));
    process.env.STORAGE_DIR = storageDir;
    MCPHypervisor._instance = undefined;
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(async () => {
    // Wait for the servers to exit so their close events land inside this test.
    const pids = Object.keys(hypervisor?.mcps ?? {})
      .map(pidOf)
      .filter(Boolean);
    if (hypervisor) hypervisor.pruneMCPServers();
    for (const pid of pids) await waitForExit(pid);
    MCPHypervisor._instance = undefined;
    hypervisor = undefined;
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

  const pidOf = (name) => hypervisor.mcps[name]?.transport?._process?.pid;
  const hasExited = (pid) => {
    try {
      process.kill(pid, 0);
      return false;
    } catch {
      return true;
    }
  };
  // The stdio transport reports a close only after the process has exited.
  const waitForExit = async (pid) => {
    await waitFor(() => hasExited(pid));
    await new Promise((resolve) => setTimeout(resolve, 250));
  };

  it(
    "forgets a stdio server whose process dies",
    async () => {
      writeMCPConfig(stdioServers("crashy"));
      hypervisor = new MCPHypervisor();
      expect((await hypervisor.startMCPServer("crashy")).success).toBe(true);

      process.kill(pidOf("crashy"), "SIGKILL");
      await waitFor(() => !hypervisor.mcps["crashy"]);

      const result = hypervisor.mcpLoadingResults["crashy"];
      expect(result.status).toBe("failed");
      expect(result.message).toMatch(/closed unexpectedly/);
      expect(result.manuallyStopped).toBeUndefined();
    },
    TIMEOUT
  );

  it(
    "starts a crashed server again",
    async () => {
      writeMCPConfig(stdioServers("crashy"));
      hypervisor = new MCPHypervisor();
      await hypervisor.startMCPServer("crashy");
      const firstPid = pidOf("crashy");
      process.kill(firstPid, "SIGKILL");
      await waitFor(() => !hypervisor.mcps["crashy"]);

      expect(await hypervisor.startMCPServer("crashy")).toMatchObject({
        success: true,
      });
      expect(pidOf("crashy")).not.toBe(firstPid);
      await expect(hypervisor.mcps["crashy"].ping()).resolves.toBeDefined();
      expect(hypervisor.mcpLoadingResults["crashy"].status).toBe("success");
    },
    TIMEOUT
  );

  it(
    "leaves other servers running when one crashes",
    async () => {
      writeMCPConfig(stdioServers("crashy", "steady"));
      hypervisor = new MCPHypervisor();
      await hypervisor.bootMCPServers();

      process.kill(pidOf("crashy"), "SIGKILL");
      await waitFor(() => !hypervisor.mcps["crashy"]);

      expect(Object.keys(hypervisor.mcps)).toEqual(["steady"]);
      await expect(hypervisor.mcps["steady"].ping()).resolves.toBeDefined();
      expect(hypervisor.mcpLoadingResults["steady"].status).toBe("success");
    },
    TIMEOUT
  );

  it(
    "keeps the manual stop state after a stopped process exits",
    async () => {
      writeMCPConfig(stdioServers("manual"));
      hypervisor = new MCPHypervisor();
      await hypervisor.startMCPServer("manual");
      const pid = pidOf("manual");

      hypervisor.pruneMCPServer("manual");
      await waitForExit(pid);

      expect(hypervisor.mcps["manual"]).toBeUndefined();
      expect(hypervisor.mcpLoadingResults["manual"]).toMatchObject({
        status: "failed",
        manuallyStopped: true,
      });
    },
    TIMEOUT
  );

  it(
    "keeps a restarted client when the old process exits after the restart",
    async () => {
      writeMCPConfig(stdioServers("restarted"));
      hypervisor = new MCPHypervisor();
      await hypervisor.startMCPServer("restarted");
      const oldPid = pidOf("restarted");

      hypervisor.pruneMCPServer("restarted");
      await hypervisor.startMCPServer("restarted");
      await waitForExit(oldPid);

      expect(hypervisor.mcps["restarted"]).toBeDefined();
      expect(pidOf("restarted")).not.toBe(oldPid);
      await expect(hypervisor.mcps["restarted"].ping()).resolves.toBeDefined();
      expect(hypervisor.mcpLoadingResults["restarted"].status).toBe("success");
    },
    TIMEOUT
  );

  it(
    "keeps the clients a reload starts when the old processes exit late",
    async () => {
      writeMCPConfig(stdioServers("first", "second"));
      hypervisor = new MCPHypervisor();
      await hypervisor.bootMCPServers();
      const oldPids = [pidOf("first"), pidOf("second")];

      await hypervisor.reloadMCPServers();
      for (const pid of oldPids) await waitForExit(pid);

      expect(Object.keys(hypervisor.mcps).sort()).toEqual(["first", "second"]);
      for (const name of ["first", "second"]) {
        expect(oldPids).not.toContain(pidOf(name));
        await expect(hypervisor.mcps[name].ping()).resolves.toBeDefined();
        expect(hypervisor.mcpLoadingResults[name].status).toBe("success");
      }
    },
    TIMEOUT
  );

  it(
    "keeps the startup error when a server exits during startup",
    async () => {
      writeMCPConfig({
        broken: { command: process.execPath, args: ["-e", "process.exit(3)"] },
      });
      hypervisor = new MCPHypervisor();

      const result = await hypervisor.startMCPServer("broken");
      await new Promise((resolve) => setTimeout(resolve, 250));

      expect(result.success).toBe(false);
      expect(hypervisor.mcps["broken"]).toBeUndefined();
      expect(hypervisor.mcpLoadingResults["broken"].message).toMatch(
        /^Failed to start MCP server: broken/
      );
    },
    TIMEOUT
  );

  it(
    "keeps the manual stop state for a transport that reports its close immediately",
    async () => {
      // SSE calls onclose from inside close(), before pruneMCPServer forgets the client.
      const sseServer = await startSSETestServer();
      try {
        writeMCPConfig({
          manual: { url: `http://localhost:${sseServer.address().port}` },
        });
        hypervisor = new MCPHypervisor();
        expect((await hypervisor.startMCPServer("manual")).success).toBe(true);

        hypervisor.pruneMCPServer("manual");

        expect(hypervisor.mcps["manual"]).toBeUndefined();
        expect(hypervisor.mcpLoadingResults["manual"]).toMatchObject({
          status: "failed",
          manuallyStopped: true,
        });
      } finally {
        if (typeof sseServer.closeAllConnections === "function")
          sseServer.closeAllConnections();
        sseServer.close();
      }
    },
    TIMEOUT
  );
});
