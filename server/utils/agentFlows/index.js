const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const { FlowExecutor, FLOW_TYPES } = require("./executor");
const { normalizePath, isWithin } = require("../files");
const { safeJsonParse } = require("../http");

/**
 * @typedef {Object} LoadedFlow
 * @property {string} name - The name of the flow
 * @property {string} uuid - The UUID of the flow
 * @property {Object} config - The flow configuration details
 * @property {string} config.description - The description of the flow
 * @property {Array<{type: string, config: Object, [key: string]: any}>} config.steps - The steps of the flow. Each step has at least a type and config
 */

class AgentFlows {
  static flowsDir = process.env.STORAGE_DIR
    ? path.join(process.env.STORAGE_DIR, "plugins", "agent-flows")
    : path.join(process.cwd(), "storage", "plugins", "agent-flows");

  constructor() {}

  /**
   * Ensure flows directory exists
   * @returns {Boolean} True if directory exists, false otherwise
   */
  static createOrCheckFlowsDir() {
    try {
      if (fs.existsSync(AgentFlows.flowsDir)) return true;
      fs.mkdirSync(AgentFlows.flowsDir, { recursive: true });
      return true;
    } catch (error) {
      console.error("Failed to create flows directory:", error);
      return false;
    }
  }

  /**
   * Helper to get all flow files with their contents
   * @returns {Object} Map of flow UUID to flow config
   */
  static getAllFlows() {
    AgentFlows.createOrCheckFlowsDir();
    const files = fs.readdirSync(AgentFlows.flowsDir);
    const flows = {};

    for (const file of files) {
      if (!file.endsWith(".json")) continue;
      try {
        const filePath = path.join(AgentFlows.flowsDir, file);
        const content = fs.readFileSync(normalizePath(filePath), "utf8");
        const config = JSON.parse(content);
        const id = file.replace(".json", "");
        flows[id] = config;
      } catch (error) {
        console.error(`Error reading flow file ${file}:`, error);
      }
    }

    return flows;
  }

  /**
   * Load a flow configuration by UUID
   * @param {string} uuid - The UUID of the flow to load
   * @returns {LoadedFlow|null} Flow configuration or null if not found
   */
  static loadFlow(uuid) {
    try {
      const flowJsonPath = normalizePath(
        path.join(AgentFlows.flowsDir, `${uuid}.json`)
      );
      if (
        !uuid ||
        !fs.existsSync(flowJsonPath) ||
        !isWithin(AgentFlows.flowsDir, flowJsonPath)
      )
        return null;
      const flow = safeJsonParse(fs.readFileSync(flowJsonPath, "utf8"), null);
      if (!flow) return null;

      return {
        name: flow.name,
        uuid,
        config: flow,
      };
    } catch (error) {
      console.error("Failed to load flow:", error);
      return null;
    }
  }

  /**
   * Save a flow configuration
   * @param {string} name - The name of the flow
   * @param {Object} config - The flow configuration
   * @param {string|null} uuid - Optional UUID for the flow
   * @returns {Object} Result of the save operation
   */
  static saveFlow(name, config, uuid = null) {
    try {
      AgentFlows.createOrCheckFlowsDir();

      if (!uuid) uuid = uuidv4();
      const normalizedUuid = normalizePath(`${uuid}.json`);
      const filePath = path.join(AgentFlows.flowsDir, normalizedUuid);
      if (!isWithin(AgentFlows.flowsDir, filePath)) return null;

      // Prevent saving flows with unsupported blocks or importing
      // flows with unsupported blocks (eg: file writing or code execution on Desktop importing to Docker)
      const supportedFlowTypes = Object.values(FLOW_TYPES).map(
        (definition) => definition.type
      );
      const supportsAllBlocks = config.steps.every((step) =>
        supportedFlowTypes.includes(step.type)
      );
      if (!supportsAllBlocks)
        throw new Error(
          "This flow includes unsupported blocks. They may not be supported by your version of AnythingLLM or are not available on this platform."
        );

      fs.writeFileSync(filePath, JSON.stringify({ ...config, name }, null, 2));
      return { success: true, uuid };
    } catch (error) {
      console.error("Failed to save flow:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * List all available flows
   * @returns {Array} Array of flow summaries
   */
  static listFlows() {
    try {
      const flows = AgentFlows.getAllFlows();
      return Object.entries(flows).map(([uuid, flow]) => ({
        name: flow.name,
        uuid,
        description: flow.description,
        active: flow.active !== false,
      }));
    } catch (error) {
      console.error("Failed to list flows:", error);
      return [];
    }
  }

  /**
   * Delete a flow by UUID
   * @param {string} uuid - The UUID of the flow to delete
   * @returns {Object} Result of the delete operation
   */
  static deleteFlow(uuid) {
    try {
      const filePath = normalizePath(
        path.join(AgentFlows.flowsDir, `${uuid}.json`)
      );
      if (!fs.existsSync(filePath) || !isWithin(AgentFlows.flowsDir, filePath))
        throw new Error(`Flow ${uuid} not found`);
      fs.rmSync(filePath);
      return { success: true };
    } catch (error) {
      console.error("Failed to delete flow:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Execute a flow by UUID
   * @param {string} uuid - The UUID of the flow to execute
   * @param {Object} variables - Initial variables for the flow
   * @param {Object} aibitat - The aibitat instance from the agent handler
   * @returns {Promise<Object>} Result of flow execution
   */
  static async executeFlow(uuid, variables = {}, aibitat = null) {
    const flow = AgentFlows.loadFlow(uuid);
    if (!flow) throw new Error(`Flow ${uuid} not found`);
    const flowExecutor = new FlowExecutor();
    return await flowExecutor.executeFlow(flow, variables, aibitat);
  }

  /**
   * Get all active flows as plugins that can be loaded into the agent
   * @returns {string[]} Array of flow names in @@flow_{uuid} format
   */
  static activeFlowPlugins() {
    const flows = AgentFlows.getAllFlows();
    return Object.entries(flows)
      .filter(([_, flow]) => flow.active !== false)
      .map(([uuid]) => `@@flow_${uuid}`);
  }

  /**
   * Sanitize a flow name into a valid OpenAI-compatible tool name.
   * Must match ^[a-zA-Z0-9_-]{1,64}$
   * @param {string} flowName - The human-readable flow name
   * @returns {string|null} Sanitized tool name, or null if empty after sanitization
   */
  static sanitizeToolName(flowName) {
    const sanitized = flowName
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_-]/g, "")
      .replace(/_+/g, "_")
      .replace(/^[-_]+|[-_]+$/g, "");
    if (!sanitized) return null;
    return sanitized.slice(0, 64);
  }

  /**
   * Get the tool name a flow is registered under.
   * Different flow names can sanitize to the same tool name (eg: "天气 API" and
   * "新闻 API" both become "api") and the agent keeps one function per name, so
   * flows that share a name get part of their UUID added to it.
   * @param {string} uuid - The UUID of the flow
   * @param {string} flowName - The human-readable flow name
   * @returns {string} Tool name that no other flow uses
   */
  static toolNameFor(uuid, flowName) {
    const toolName = AgentFlows.sanitizeToolName(flowName);
    if (!toolName) return `flow_${uuid}`;

    const isShared = Object.entries(AgentFlows.getAllFlows()).some(
      ([otherUuid, flow]) =>
        otherUuid !== uuid &&
        AgentFlows.sanitizeToolName(flow?.name || "") === toolName
    );
    if (!isShared) return toolName;

    const suffix = `_${uuid.slice(0, 8)}`;
    return `${toolName.slice(0, 64 - suffix.length)}${suffix}`;
  }

  /**
   * Load a flow plugin by its UUID
   * @param {string} uuid - The UUID of the flow to load
   * @returns {Object|null} Plugin configuration or null if not found
   */
  static loadFlowPlugin(uuid) {
    const flow = AgentFlows.loadFlow(uuid);
    if (!flow) return null;

    const startBlock = flow.config.steps?.find((s) => s.type === "start");
    const variables = startBlock?.config?.variables || [];
    const toolName = AgentFlows.toolNameFor(uuid, flow.name);

    // Variables with no `type` predate categories and behave as "optional".
    // Only required/optional variables are exposed to the LLM - "static"
    // variables are fixed at design time and invisible to the model.
    const llmVariables = variables.filter(
      (v) => v.name && (v.type || "optional") !== "static"
    );
    const requiredNames = llmVariables
      .filter((v) => v.type === "required")
      .map((v) => v.name);

    return {
      name: toolName,
      description: `Execute agent flow: ${flow.name}`,
      plugin: (_runtimeArgs = {}) => ({
        name: toolName,
        description:
          flow.config.description || `Execute agent flow: ${flow.name}`,
        setup: (aibitat) => {
          aibitat.function({
            name: toolName,
            description:
              flow.config.description || `Execute agent flow: ${flow.name}`,
            parameters: {
              type: "object",
              properties: llmVariables.reduce((acc, v) => {
                acc[v.name] = {
                  type: "string",
                  description: v.description || `Value for variable ${v.name}`,
                };
                return acc;
              }, {}),
              required: requiredNames,
            },
            handler: async (args = {}) => {
              // Drop any args the LLM hallucinated for variables it should not
              // control, and enforce required variables ourselves since not all
              // provider paths honor the JSON-schema `required` array.
              const flowArgs = Object.fromEntries(
                Object.entries(args).filter(([key]) =>
                  llmVariables.some((v) => v.name === key)
                )
              );
              const missing = requiredNames.filter(
                (name) => flowArgs[name] === undefined || flowArgs[name] === ""
              );
              if (missing.length > 0)
                return `Flow execution failed: missing required parameter(s): ${missing.join(", ")}`;

              aibitat.introspect(`Executing flow: ${flow.name}`);
              const result = await AgentFlows.executeFlow(
                uuid,
                flowArgs,
                aibitat
              );
              if (!result.success) {
                const error = result.results.at(-1)?.error || "Unknown error";
                aibitat.introspect(`Flow failed: ${error}`);
                return `Flow execution failed: ${error}`;
              }
              aibitat.introspect(`${flow.name} completed successfully`);

              // An empty result has nothing to show, so the model answers instead.
              const directValue = result.directOutput?.value;
              if (
                result.directOutput &&
                ![undefined, ""].includes(directValue)
              ) {
                aibitat.skipHandleExecution = true;
                return AgentFlows.stringifyResult(directValue);
              }

              return AgentFlows.stringifyResult(result);
            },
          });
        },
      }),
      flowName: flow.name,
    };
  }

  /**
   * Stringify the result of a flow execution or return the input as is
   * @param {*} input - The result to stringify
   * @returns {string} The stringified result
   */
  static stringifyResult(input) {
    return typeof input === "object" ? JSON.stringify(input) : String(input);
  }
}

module.exports.AgentFlows = AgentFlows;
