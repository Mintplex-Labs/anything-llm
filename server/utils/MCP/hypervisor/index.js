const { safeJsonParse } = require("../../http");
const path = require("path");
const fs = require("fs");
const { patchShellEnvironmentPath } = require("../../helpers/shell");
const { isCloud } = require("../../helpers/runtime");
const {
  forwardIdentityFields,
  identityFetch,
  stripReservedHeaders,
  withoutMCPIdentity,
} = require("../identity");

/**
 * Detect the MCP spec's session invalidation signal: the server answered HTTP
 * 404 for a request carrying the `mcp-session-id` it no longer knows. The SDK
 * reports streamable HTTP failures as errors with the HTTP status in `code`
 * and a "Streamable HTTP error" message prefix (issue #7879).
 * @param {Error} error
 * @returns {boolean}
 */
function isDroppedSessionError(error) {
  return (
    error?.code === 404 &&
    /streamable http error/i.test(String(error?.message ?? ""))
  );
}

/**
 * @typedef {'stdio' | 'http'} MCPServerTypes
 */

/**
 * @class MCPHypervisor
 * @description A class that manages MCP servers found in the storage/plugins/anythingllm_mcp_servers.json file.
 * This class is responsible for booting, stopping, and reloading MCP servers - it is the user responsibility for the MCP server definitions
 * to me correct and also functioning tools depending on their deployment (docker vs local) as well as the security of said tools
 * since MCP is basically arbitrary code execution.
 *
 * @notice This class is a singleton.
 * @notice Each MCP tool has dependencies specific to it and this call WILL NOT check for them.
 * For example, if the tools requires `npx` then the context in which AnythingLLM mains process is running will need to access npx.
 * This is typically not common in our pre-built image so may not function. But this is the case anywhere MCP is used.
 *
 * AnythingLLM will take care of porting MCP servers to agent-callable functions via @agent directive.
 * @see MCPCompatibilityLayer.convertServerToolsToPlugins
 */
class MCPHypervisor {
  static _instance;
  /**
   * The path to the JSON file containing the MCP server definitions.
   * @type {string}
   */
  mcpServerJSONPath;

  /**
   * The MCP servers currently running.
   * @type { { [key: string]: import("@modelcontextprotocol/sdk/client/index.js").Client & {transport: {_process: import('child_process').ChildProcess}, aibitatToolIds: string[]} } }
   */
  mcps = {};
  /**
   * The results of the MCP server loading process.
   * @type { { [key: string]: {status: 'success' | 'failed', message: string} } }
   */
  mcpLoadingResults = {};
  #booted = false;
  #bootPromise = null;
  /**
   * In-flight session recoveries keyed by server name, so concurrent calls
   * that hit the same dropped session share one reconnect instead of racing
   * each other with parallel starts.
   * @type { { [key: string]: Promise<import("@modelcontextprotocol/sdk/client/index.js").Client | null> } }
   */
  #sessionRecoveries = {};
  /**
   * Transports retired by a session recovery, keyed by server name. They
   * stay open for in-flight requests until the grace timer closes them -
   * and are tracked so pruneMCPServer(s) can close them sooner and a
   * reload never leaves one reconnecting in the background.
   * @type { Map<string, Set<import("@modelcontextprotocol/sdk/shared/transport.js").Transport>> }
   */
  #retiredTransports = new Map();

  constructor() {
    if (MCPHypervisor._instance) return MCPHypervisor._instance;
    MCPHypervisor._instance = this;
    this.className = "MCPHypervisor";
    this.log("Initializing MCP Hypervisor - subsequent calls will boot faster");
    this.#setupConfigFile();
    return this;
  }

  /**
   * Setup the MCP server definitions file.
   * Will create the file/directory if it doesn't exist already in storage/plugins with blank options
   */
  #setupConfigFile() {
    this.mcpServerJSONPath =
      process.env.NODE_ENV === "development"
        ? path.resolve(
            __dirname,
            `../../../storage/plugins/anythingllm_mcp_servers.json`
          )
        : path.resolve(
            process.env.STORAGE_DIR ??
              path.resolve(__dirname, `../../../storage`),
            `plugins/anythingllm_mcp_servers.json`
          );

    if (!fs.existsSync(this.mcpServerJSONPath)) {
      fs.mkdirSync(path.dirname(this.mcpServerJSONPath), { recursive: true });
      fs.writeFileSync(
        this.mcpServerJSONPath,
        JSON.stringify({ mcpServers: {} }, null, 2),
        { encoding: "utf8" }
      );
    }

    this.log(`MCP Config File: ${this.mcpServerJSONPath}`);
  }

  log(text, ...args) {
    console.log(`\x1b[36m[${this.className}]\x1b[0m ${text}`, ...args);
  }

  /**
   * Get the MCP servers from the JSON file.
   * @returns { { name: string, server: { command: string, args: string[], env: { [key: string]: string } } }[] } The MCP servers.
   */
  get mcpServerConfigs() {
    const servers = safeJsonParse(
      fs.readFileSync(this.mcpServerJSONPath, "utf8"),
      { mcpServers: {} }
    );
    return Object.entries(servers.mcpServers).map(([name, server]) => ({
      name,
      server,
    }));
  }

  /**
   * Remove the MCP server from the config file
   * @param {string} name - The name of the MCP server to remove
   * @returns {boolean} - True if the MCP server was removed, false otherwise
   */
  removeMCPServerFromConfig(name) {
    const servers = safeJsonParse(
      fs.readFileSync(this.mcpServerJSONPath, "utf8"),
      { mcpServers: {} }
    );
    if (!servers.mcpServers[name]) return false;

    delete servers.mcpServers[name];
    fs.writeFileSync(
      this.mcpServerJSONPath,
      JSON.stringify(servers, null, 2),
      "utf8"
    );
    this.log(`MCP server ${name} removed from config file`);
    return true;
  }

  /**
   * Validate a server definition and write it to the config file under `name`,
   * replacing any existing definition with that name.
   * @param {string} name - The name of the MCP server
   * @param {Object} server - The server definition (same shape as an entry in `mcpServers`)
   * @returns {{success: boolean, error: string | null}}
   */
  writeMCPServerToConfig(name, server) {
    try {
      if (typeof name !== "string" || !name.trim() || name === "__proto__")
        throw new Error("MCP server name is required.");
      if (!server || typeof server !== "object" || Array.isArray(server))
        throw new Error("MCP server config must be an object.");

      const serverType = this.#parseServerType(server);
      if (!serverType)
        throw new Error("MCP server config must have a command or url.");
      this.#validateServerDefinitionByType(name, server, serverType);

      const servers = safeJsonParse(
        fs.readFileSync(this.mcpServerJSONPath, "utf8"),
        { mcpServers: {} }
      );
      servers.mcpServers[name] = server;
      fs.writeFileSync(
        this.mcpServerJSONPath,
        JSON.stringify(servers, null, 2),
        "utf8"
      );
      this.log(`MCP server ${name} written to config file`);
      return { success: true, error: null };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Update the suppressed tools for an MCP server
   * @param {string} serverName - The name of the MCP server
   * @param {string} toolName - The name of the tool to toggle
   * @param {boolean} enabled - Whether the tool should be enabled (true) or suppressed (false)
   * @returns {{success: boolean, error: string | null, suppressedTools: string[]}}
   */
  updateSuppressedTools(serverName, toolName, enabled) {
    const servers = safeJsonParse(
      fs.readFileSync(this.mcpServerJSONPath, "utf8"),
      { mcpServers: {} }
    );

    // Own-key check so names like "constructor" don't resolve to Object built-ins.
    if (!Object.prototype.hasOwnProperty.call(servers.mcpServers, serverName)) {
      return {
        success: false,
        error: `MCP server ${serverName} not found in config file.`,
        suppressedTools: [],
      };
    }

    const server = servers.mcpServers[serverName];
    if (!server.anythingllm) server.anythingllm = {};
    if (!Array.isArray(server.anythingllm.suppressedTools))
      server.anythingllm.suppressedTools = [];

    const suppressedTools = server.anythingllm.suppressedTools;

    if (enabled) {
      const index = suppressedTools.indexOf(toolName);
      if (index > -1) suppressedTools.splice(index, 1);
    } else {
      if (!suppressedTools.includes(toolName)) suppressedTools.push(toolName);
    }

    server.anythingllm.suppressedTools = suppressedTools;
    servers.mcpServers[serverName] = server;

    fs.writeFileSync(
      this.mcpServerJSONPath,
      JSON.stringify(servers, null, 2),
      "utf8"
    );

    this.log(
      `MCP server ${serverName} tool ${toolName} ${enabled ? "enabled" : "suppressed"}`
    );
    return { success: true, error: null, suppressedTools };
  }

  /**
   * Which identity fields to forward to an MCP server.
   * Set per server via `anythingllm.forwardIdentity` - true, or a list of
   * "user", "workspace" and/or single fields like "user.id", "workspace.slug".
   * @param {string} serverName - The name of the MCP server
   * @returns {string[]} e.g. ["user.id", "workspace.slug"]
   */
  getForwardIdentityFields(serverName) {
    const config = this.mcpServerConfigs.find((s) => s.name === serverName);
    return forwardIdentityFields(config?.server?.anythingllm?.forwardIdentity);
  }

  /**
   * Get the suppressed tools for an MCP server
   * @param {string} serverName - The name of the MCP server
   * @returns {string[]} - Array of suppressed tool names
   */
  getSuppressedTools(serverName) {
    const config = this.mcpServerConfigs.find((s) => s.name === serverName);
    return config?.server?.anythingllm?.suppressedTools || [];
  }

  /**
   * Get the tool call timeout for an MCP server in milliseconds.
   * Set per server via `anythingllm.timeout` (in seconds) in the MCP config file.
   * Falls back to 60 seconds when unset or not a positive number.
   * @param {string} serverName - The name of the MCP server
   * @returns {number} - Timeout in milliseconds
   */
  getToolCallTimeout(serverName) {
    const DEFAULT_TIMEOUT_SECONDS = 60;
    const config = this.mcpServerConfigs.find((s) => s.name === serverName);
    const timeout = Number(config?.server?.anythingllm?.timeout);
    if (!Number.isFinite(timeout) || timeout <= 0)
      return DEFAULT_TIMEOUT_SECONDS * 1000;
    return timeout * 1000;
  }

  /**
   * Reload the MCP servers - can be used to reload the MCP servers without restarting the server or app
   * and will also apply changes to the config file if any where made.
   */
  async reloadMCPServers() {
    // Let an in-flight scan finish before replacing its clients and results.
    while (this.#bootPromise) await this.#bootPromise.catch(() => {});
    this.pruneMCPServers();
    await this.bootMCPServers();
  }

  /**
   * Start a single MCP server by its server name - public method
   * @param {string} name - The name of the MCP server to start
   * @returns {Promise<{success: boolean, error: string | null}>}
   */
  async startMCPServer(name) {
    if (this.mcps[name])
      return { success: false, error: `MCP server ${name} already running` };
    const config = this.mcpServerConfigs.find((s) => s.name === name);
    if (!config)
      return {
        success: false,
        error: `MCP server ${name} not found in config file`,
      };

    try {
      await this.#startMCPServer(config);
      this.mcpLoadingResults[name] = {
        status: "success",
        message: `Successfully connected to MCP server: ${name}`,
      };

      return { success: true, message: `MCP server ${name} started` };
    } catch (e) {
      this.log(`Failed to start single MCP server: ${name}`, {
        error: e.message,
        code: e.code,
        syscall: e.syscall,
        path: e.path,
        stack: e.stack,
      });
      this.mcpLoadingResults[name] = {
        status: "failed",
        message: `Failed to start MCP server: ${name} [${e.code || "NO_CODE"}] ${e.message}`,
      };

      // Clean up failed connection
      if (this.mcps[name]) {
        this.mcps[name].close();
        delete this.mcps[name];
      }

      return { success: false, error: e.message };
    }
  }
  /**
   * Run a request against an MCP server, recovering the session when the
   * server answers HTTP 404 for our `mcp-session-id`. Per the MCP session
   * management spec, that 404 means the server dropped the session (restart,
   * redeploy) and the client MUST re-initialize - streamable HTTP transports
   * stay open through such a restart, so nothing else notices the drop.
   * The replacement session is shared by concurrent callers that fail at the
   * same moment, and the request runs once more on the new client. A second
   * dropped-session error is surfaced instead of retried again.
   * @param {string} name - The name of the MCP server
   * @param {(mcp: import("@modelcontextprotocol/sdk/client/index.js").Client) => Promise<any>} run - The request to run against the (possibly renewed) client
   * @returns {Promise<any>} - Whatever `run` resolved to
   */
  async withSessionRecovery(name, run) {
    let mcp = this.mcps[name];
    // A recovery already in flight installs the replacement client when it
    // finishes - requests arriving inside that window wait for it instead of
    // failing as if the server were gone.
    if (!mcp && this.#sessionRecoveries[name]) {
      mcp = await this.#sessionRecoveries[name];
    }
    if (!mcp) throw new Error(`MCP server ${name} is not currently running`);

    let droppedSession;
    try {
      return await run(mcp);
    } catch (error) {
      droppedSession = error;
      if (!this.#isRecoverableFailure(error)) throw error;
      // Another caller's recovery already replaced the client this request
      // ran on - reuse it instead of starting a second recovery that would
      // tear the healthy replacement client down. Wait for an in-flight
      // recovery first: its client is registered before connect() resolves,
      // so the live entry can still be a sessionless half-open client.
      if (this.mcps[name] !== mcp) {
        const current =
          (await this.#sessionRecoveries[name]) ?? this.mcps[name];
        if (!current) throw droppedSession;
        return run(current);
      }
      this.log(`${name} - session dropped (HTTP 404), starting a new session`);
    }

    const recovered = await this.#recoverSession(name);
    // Surface the caller's own dropped-session error when recovery could not
    // start - the server stayed down and that is the honest failure.
    if (!recovered) throw droppedSession;
    return run(recovered);
  }

  /**
   * Whether a failed request should trigger (or join) a session recovery:
   * only the spec's dropped-session 404. Requests that die any other way -
   * including ones aborted when a replaced transport is eventually closed -
   * fail honestly instead of being retried, so a tool call the server had
   * already accepted is never re-run.
   * @param {Error} error - The failure the request ended with
   * @returns {boolean}
   */
  #isRecoverableFailure(error) {
    return isDroppedSessionError(error);
  }

  /**
   * Replace a server's client whose session the remote no longer recognizes
   * with a fresh connection. Concurrent recoveries for the same server share
   * one attempt. Resolves to the new client, or null when the server could
   * not be started again - callers then surface their original error.
   * @param {string} name - The name of the MCP server
   * @returns {Promise<import("@modelcontextprotocol/sdk/client/index.js").Client | null>}
   */
  #recoverSession(name) {
    this.#sessionRecoveries[name] ??= this.#recoverSessionNow(name).finally(
      () => {
        delete this.#sessionRecoveries[name];
      }
    );
    return this.#sessionRecoveries[name];
  }

  async #recoverSessionNow(name) {
    const stale = this.mcps[name];
    if (stale) {
      this.log(`${name} - dropping stale MCP client`);
      const childProcess = stale.transport?._process;
      if (childProcess) childProcess.kill("SIGTERM");
      // Forget the client first: whenever its transport does close, the
      // close handler sees the name no longer points at it and does not
      // mark the server as crashed while it is in fact being recovered.
      if (this.mcps[name] === stale) delete this.mcps[name];
      // Leave the stale transport open: requests the server already
      // accepted keep running there and return their own results, instead
      // of being aborted into a retry that would execute a tool twice.
      // The transport is unregistered, so no new request can land on it;
      // close it once one tool-call timeout has given in-flight requests
      // room to finish. Tracking it lets pruneMCPServer(s) close it sooner
      // - a reload must not leave it reconnecting in the background.
      const retired = this.#retiredTransports.get(name) ?? new Set();
      retired.add(stale.transport);
      this.#retiredTransports.set(name, retired);
      setTimeout(() => {
        // pruneMCPServer(s) may have closed it already; closing twice would
        // only fire onclose and log again.
        const set = this.#retiredTransports.get(name);
        if (!set?.delete(stale.transport)) return;
        try {
          stale.transport?.close();
        } catch {}
      }, this.getToolCallTimeout(name)).unref();
    }

    const started = await withoutMCPIdentity(() => this.startMCPServer(name));
    if (!started.success) {
      this.log(
        `Failed to recover MCP server session: ${name} - ${started.error}`
      );
      return null;
    }
    return this.mcps[name] ?? null;
  }

  /**
   * Prune a single MCP server by its server name
   * @param {string} name - The name of the MCP server to prune
   * @returns {boolean} - True if the MCP server was pruned, false otherwise
   */
  pruneMCPServer(name) {
    if (!name) return true;

    this.log(`Pruning MCP server: ${name}`);
    const mcp = this.mcps[name];
    if (!mcp) {
      // Nothing running, but a session recovery may have retired a
      // transport that is still finishing in-flight requests - close it
      // so it does not keep reconnecting in the background.
      this.#closeRetiredTransports(name);
      return true;
    }
    if (!mcp.transport) return true;
    const childProcess = mcp.transport._process;
    if (childProcess) childProcess.kill("SIGTERM");
    // Set before close(): HTTP transports call onclose synchronously.
    this.mcpLoadingResults[name] = {
      status: "failed",
      message: `Server was stopped manually by the administrator.`,
      manuallyStopped: true,
    };
    mcp.transport.close();

    delete this.mcps[name];
    this.#closeRetiredTransports(name);
    return true;
  }

  /**
   * Close the transports a session recovery retired for one server.
   * @param {string} name - The name of the MCP server
   * @returns {void}
   */
  #closeRetiredTransports(name) {
    const retired = this.#retiredTransports.get(name);
    if (!retired) return;
    for (const transport of retired) {
      try {
        transport?.close();
      } catch {}
    }
    this.#retiredTransports.delete(name);
  }

  /**
   * Prune the MCP servers - pkills and forgets all MCP servers
   * @returns {void}
   */
  pruneMCPServers() {
    this.log(`Pruning ${Object.keys(this.mcps).length} MCP servers...`);

    for (const name of Object.keys(this.mcps)) {
      if (!this.mcps[name]) continue;
      const mcp = this.mcps[name];
      if (!mcp.transport) continue;
      const childProcess = mcp.transport._process;
      if (childProcess)
        this.log(`Killing MCP ${name} (PID: ${childProcess.pid})`, {
          killed: childProcess.kill("SIGTERM"),
        });

      mcp.transport.close();
      mcp.close();
    }
    // Transports retired by session recoveries may still be finishing
    // in-flight requests - close them too, so a reload leaves nothing
    // reconnecting in the background.
    for (const retired of this.#retiredTransports.values())
      for (const transport of retired) {
        try {
          transport?.close();
        } catch {}
      }
    this.#retiredTransports.clear();
    this.mcps = {};
    this.mcpLoadingResults = {};
    this.#booted = false;
  }

  /**
   * Build the MCP server environment variables - ensures proper PATH and NODE_PATH
   * inheritance across all platforms and deployment scenarios.
   * @param {Object} server - The server definition
   * @returns {Promise<{env: { [key: string]: string } | {}}}> - The environment variables
   */
  async #buildMCPServerENV(server) {
    const shellEnv = await patchShellEnvironmentPath();
    let baseEnv = {
      PATH:
        shellEnv.PATH ||
        process.env.PATH ||
        "/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin",
      NODE_PATH:
        shellEnv.NODE_PATH ||
        process.env.NODE_PATH ||
        "/usr/local/lib/node_modules",
      ...shellEnv, // Include all shell environment variables
    };

    // Docker-specific environment setup
    if (process.env.ANYTHING_LLM_RUNTIME === "docker") {
      baseEnv = {
        // Fixed: NODE_PATH should point to modules directory, not node binary
        NODE_PATH: "/usr/local/lib/node_modules",
        PATH: "/usr/local/bin:/usr/bin:/bin",
        ...baseEnv, // Allow inheritance to override docker defaults if needed
      };
    }

    // No custom environment specified - return base environment
    if (!server?.env || Object.keys(server.env).length === 0) {
      return { env: baseEnv };
    }

    // Merge user-specified environment with base environment
    // User environment takes precedence over defaults
    return {
      env: {
        ...baseEnv,
        ...server.env,
      },
    };
  }

  /**
   * Parse the server type from the server definition
   * @param {Object} server - The server definition
   * @returns {MCPServerTypes | null} - The server type
   */
  #parseServerType(server) {
    if (
      server.type === "sse" ||
      server.type === "streamable" ||
      server.type === "http"
    )
      return "http";
    if (Object.prototype.hasOwnProperty.call(server, "command")) return "stdio";
    if (Object.prototype.hasOwnProperty.call(server, "url")) return "http";
    return null;
  }

  /**
   * Validate the server definition by type
   * - Will throw an error if the server definition is invalid
   * @param {string} name - The name of the MCP server
   * @param {Object} server - The server definition
   * @param {MCPServerTypes} type - The server type
   * @returns {void}
   */
  #validateServerDefinitionByType(name, server, type) {
    if (type === "http") {
      // "type" is optional for http servers - when omitted, SSE is assumed
      // (see createHttpTransport). An explicit unknown value is a config error.
      if (
        server.type !== undefined &&
        !["sse", "streamable", "http"].includes(server.type)
      ) {
        throw new Error("MCP server type must have sse or streamable value.");
      }

      if (!server.url) {
        throw new Error(
          `MCP server "${name}": missing required "url" for ${server.type || "sse"} transport`
        );
      }

      try {
        new URL(server.url);
      } catch {
        throw new Error(`MCP server "${name}": invalid URL "${server.url}"`);
      }
      return;
    }

    if (type === "stdio") {
      if (
        Object.prototype.hasOwnProperty.call(server, "args") &&
        !Array.isArray(server.args)
      )
        throw new Error("MCP server args must be an array");
    }
    return;
  }

  /**
   * Setup the server transport by type and server definition
   * @param {Object} server - The server definition
   * @param {MCPServerTypes} type - The server type
   * @returns {Promise<import("@modelcontextprotocol/sdk/shared/transport.js").Transport>} - The server transport
   */
  async #setupServerTransport(server, type) {
    // if not stdio then it is http or sse
    if (type !== "stdio") return this.createHttpTransport(server);

    const {
      StdioClientTransport,
    } = require("@modelcontextprotocol/sdk/client/stdio.js");
    return new StdioClientTransport({
      command: server.command,
      args: server?.args ?? [],
      ...(await this.#buildMCPServerENV(server)),
    });
  }

  /**
   * Create MCP client transport for http MCP server.
   * @param {Object} server - The server definition
   * @returns {import("@modelcontextprotocol/sdk/shared/transport.js").Transport} - The server transport
   */
  createHttpTransport(server) {
    const url = new URL(server.url);
    // Reserved X-AnythingLLM-* config headers are only dropped for servers that
    // opt in to identity forwarding - other servers send their headers as-is.
    const forwardsIdentity =
      forwardIdentityFields(server.anythingllm?.forwardIdentity).length > 0;
    const options = {
      requestInit: {
        headers: forwardsIdentity
          ? stripReservedHeaders(server.headers, (msg) => this.log(msg))
          : server.headers,
      },
      fetch: identityFetch,
    };

    // If the server block has a type property then use that to determine the transport type
    switch (server.type) {
      case "streamable":
      case "http": {
        const {
          StreamableHTTPClientTransport,
        } = require("@modelcontextprotocol/sdk/client/streamableHttp.js");
        return new StreamableHTTPClientTransport(url, options);
      }
      default: {
        const {
          SSEClientTransport,
        } = require("@modelcontextprotocol/sdk/client/sse.js");
        return new SSEClientTransport(url, options);
      }
    }
  }

  /**
   * @private Start a single MCP server by its server definition from the JSON file
   * @param {string} name - The name of the MCP server to start
   * @param {Object} server - The server definition
   * @returns {Promise<boolean>}
   */
  async #startMCPServer({ name, server }) {
    if (!name) throw new Error("MCP server name is required");
    if (!server) throw new Error("MCP server definition is required");
    const serverType = this.#parseServerType(server);
    if (!serverType) throw new Error("MCP server command or url is required");

    this.#validateServerDefinitionByType(name, server, serverType);
    this.log(`Attempting to start MCP server: ${name}`);
    const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
    const mcp = new Client({ name: name, version: "1.0.0" });
    const transport = await this.#setupServerTransport(server, serverType);

    // Add connection event listeners
    transport.onclose = () => {
      this.log(`${name} - Transport closed`);
      // Only a running client closing on its own is a crash. Stdio fires this
      // after the process exits, so by then the name may belong to a new client.
      if (
        this.mcps[name] !== mcp ||
        this.mcpLoadingResults[name]?.status !== "success"
      )
        return;
      delete this.mcps[name];
      this.mcpLoadingResults[name] = {
        status: "failed",
        message: `MCP server ${name} closed unexpectedly and can be started again.`,
      };
    };
    transport.onerror = (error) =>
      this.log(`${name} - Transport error:`, error);
    transport.onmessage = (message) =>
      this.log(`${name} - Transport message:`, message);

    // Connect and await the connection with a timeout
    this.mcps[name] = mcp;
    const connectionPromise = mcp.connect(transport);

    let timeoutId;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(
        () => reject(new Error("Connection timeout")),
        30_000
      ); // 30 second timeout
    });

    try {
      await Promise.race([connectionPromise, timeoutPromise]);
      if (timeoutId) clearTimeout(timeoutId);
    } catch (error) {
      if (timeoutId) clearTimeout(timeoutId);
      throw error;
    }
    return true;
  }

  /**
   * Scan the MCP server definitions and allow retry if no server could start.
   * @returns { Promise<{ [key: string]: {status: string, message: string} }> } The results of the boot process.
   */
  async bootMCPServers() {
    if (isCloud()) return this.mcpLoadingResults; // MCP servers are not offered on cloud
    if (this.#booted) return this.mcpLoadingResults;
    this.#bootPromise ??= this.#bootConfiguredMCPServers().finally(() => {
      this.#bootPromise = null;
    });
    return this.#bootPromise;
  }

  async #bootConfiguredMCPServers() {
    const serverDefinitions = this.mcpServerConfigs;
    for (const { name, server } of serverDefinitions) {
      // Preserve servers already started or explicitly stopped through the API.
      if (
        Object.hasOwn(this.mcps, name) ||
        this.mcpLoadingResults[name]?.manuallyStopped
      )
        continue;

      if (
        server.anythingllm?.hasOwnProperty("autoStart") &&
        server.anythingllm.autoStart === false
      ) {
        this.log(
          `MCP server ${name} has anythingllm.autoStart property set to false, skipping boot!`
        );
        this.mcpLoadingResults[name] = {
          status: "failed",
          message: `MCP server ${name} has anythingllm.autoStart property set to false, boot skipped!`,
        };
        continue;
      }

      try {
        await this.#startMCPServer({ name, server });
        // Verify the connection is alive?
        // if (!(await mcp.ping())) throw new Error('Connection failed to establish');
        this.mcpLoadingResults[name] = {
          status: "success",
          message: `Successfully connected to MCP server: ${name}`,
        };
      } catch (e) {
        this.log(`Failed to start MCP server: ${name}`, {
          error: e.message,
          code: e.code,
          syscall: e.syscall,
          path: e.path,
          stack: e.stack, // Adding stack trace for better debugging
        });
        this.mcpLoadingResults[name] = {
          status: "failed",
          message: `Failed to start MCP server: ${name} [${e.code || "NO_CODE"}] ${e.message}`,
        };

        // Clean up failed connection
        if (this.mcps[name]) {
          this.mcps[name].close();
          delete this.mcps[name];
        }
      }
    }

    const runningServers = Object.keys(this.mcps);
    this.#booted = runningServers.length > 0;
    this.log(
      `Successfully started ${runningServers.length} MCP servers:`,
      runningServers
    );
    return this.mcpLoadingResults;
  }
}

module.exports = MCPHypervisor;
