const { FLOW_TYPES } = require("./flowTypes");
const executeApiCall = require("./executors/api-call");
const executeLLMInstruction = require("./executors/llm-instruction");
const executeWebScraping = require("./executors/web-scraping");
const { Telemetry } = require("../../models/telemetry");
const { safeJsonParse } = require("../http");

/**
 * Whether a position in a JSON text is inside a string literal.
 * Inside a string a backslash escapes the next character, so \" does not end
 * the string but the quote after \\ does.
 * @param {string} text - The JSON text
 * @param {number} position - The position to check
 * @returns {boolean} True if the position is inside a string literal
 */
function isInsideJsonString(text, position) {
  let inString = false;
  for (let i = 0; i < position; i++) {
    if (inString && text[i] === "\\") {
      i++;
      continue;
    }
    if (text[i] === '"') inString = !inString;
  }
  return inString;
}

/**
 * URL-encodes a query parameter value. A value that is already encoded is returned as is.
 * @param {string} value
 * @returns {string}
 */
function encodeQueryValue(value) {
  const isEncoded =
    /%[0-9a-f]{2}/i.test(value) &&
    /^(?:[\w.!~*'()+-]|%[0-9a-f]{2})*$/i.test(value);
  return isEncoded ? value : encodeURIComponent(value);
}

class FlowExecutor {
  constructor() {
    this.variables = {};
    this.staticVariables = new Set();
    this.introspect = (...args) => console.log("[introspect] ", ...args);
    this.logger = console.info;
    this.aibitat = null;
  }

  attachLogging(introspectFn = null, loggerFn = null) {
    const introspect =
      introspectFn || ((...args) => console.log("[introspect] ", ...args));
    this.introspect = (message, ...args) =>
      introspect(this.redactStaticValues(message), ...args);
    this.logger = loggerFn || console.info;
  }

  /**
   * Returns a copy of the flow variables without static variables. Static
   * variables are hidden from the LLM, so they must never be part of what the
   * flow reports back as its result.
   * @returns {Object}
   */
  publicVariables() {
    return Object.fromEntries(
      Object.entries(this.variables).filter(
        ([name]) => !this.staticVariables.has(name)
      )
    );
  }

  /**
   * Masks static variable values in a status message shown to the user.
   * @param {*} message
   * @returns {*}
   */
  redactStaticValues(message) {
    if (typeof message !== "string") return message;
    let redacted = message;
    for (const name of this.staticVariables) {
      const value = String(this.variables[name] ?? "");
      if (value) redacted = redacted.split(value).join("[redacted]");
    }
    return redacted;
  }

  /**
   * Resolves nested values from objects using dot notation and array indices
   * Supports paths like "data.items[0].name" or "response.users[2].address.city"
   * Returns undefined for invalid paths or errors
   * @param {Object|string} obj - The object to resolve the value from
   * @param {string} path - The path to the value
   * @returns {string} The resolved value
   */
  getValueFromPath(obj = {}, path = "") {
    if (typeof obj === "string") obj = safeJsonParse(obj, {});

    if (
      !obj ||
      !path ||
      typeof obj !== "object" ||
      Object.keys(obj).length === 0 ||
      typeof path !== "string"
    )
      return "";

    // First split by dots that are not inside brackets
    const parts = [];
    let currentPart = "";
    let inBrackets = false;

    for (let i = 0; i < path.length; i++) {
      const char = path[i];
      if (char === "[") {
        inBrackets = true;
        if (currentPart) {
          parts.push(currentPart);
          currentPart = "";
        }
        currentPart += char;
      } else if (char === "]") {
        inBrackets = false;
        currentPart += char;
        parts.push(currentPart);
        currentPart = "";
      } else if (char === "." && !inBrackets) {
        if (currentPart) {
          parts.push(currentPart);
          currentPart = "";
        }
      } else {
        currentPart += char;
      }
    }

    if (currentPart) parts.push(currentPart);
    let current = obj;

    for (const part of parts) {
      if (current === null || typeof current !== "object") return undefined;

      // Handle bracket notation
      if (part.startsWith("[") && part.endsWith("]")) {
        const key = part.slice(1, -1);
        const cleanKey = key.replace(/^['"]|['"]$/g, "");

        if (!isNaN(cleanKey)) {
          if (!Array.isArray(current)) return undefined;
          current = current[parseInt(cleanKey)];
        } else {
          if (!(cleanKey in current)) return undefined;
          current = current[cleanKey];
        }
      } else {
        // Handle dot notation
        if (!(part in current)) return undefined;
        current = current[part];
      }

      if (current === undefined || current === null) return undefined;
    }

    return typeof current === "object" ? JSON.stringify(current) : current;
  }

  /**
   * Replaces variables in the config with their values
   * @param {Object} config - The config to replace variables in
   * @returns {Object} The config with variables replaced
   */
  replaceVariables(config) {
    const deepReplace = (obj) => {
      if (typeof obj === "string") {
        return obj.replace(/\${([^}]+)}/g, (match, varName) => {
          const value = this.getValueFromPath(this.variables, varName);
          return value !== undefined ? value : match;
        });
      }

      if (Array.isArray(obj)) return obj.map((item) => deepReplace(item));

      if (obj && typeof obj === "object") {
        const result = {};
        for (const [key, value] of Object.entries(obj)) {
          result[key] = deepReplace(value);
        }
        return result;
      }
      return obj;
    };

    const replaced = deepReplace(config);
    if (config?.bodyType === "json" && typeof config.body === "string")
      replaced.body = this.replaceJsonBodyVariables(config.body);
    if (typeof config?.url === "string")
      replaced.url = this.replaceUrlVariables(config.url);
    return replaced;
  }

  /**
   * Replaces variables in a URL template.
   * A ${var} in the value of a query parameter (eg: ?company=${company}) is URL-encoded
   * so a & or # in the value does not cut it short or change the other parameters.
   * Anywhere else (eg: a whole URL, a path, or a full query string) it is used as is.
   * @param {string} url - The URL template
   * @returns {string} The URL with variables replaced
   */
  replaceUrlVariables(url) {
    return url.replace(/\${([^}]+)}/g, (match, varName, offset) => {
      const value = this.getValueFromPath(this.variables, varName);
      if (value === undefined) return match;
      const inQueryValue = /[?&][^=&#]*=[^&#]*$/.test(url.slice(0, offset));
      return inQueryValue ? encodeQueryValue(String(value)) : value;
    });
  }

  /**
   * Replaces variables in a JSON body template.
   * A ${var} inside a string literal (eg: "prompt": "Do ${plan}") is JSON-escaped
   * so quotes/newlines in the value do not break the body.
   * A bare ${var} (eg: "messages": ${history}) is spliced raw so objects,
   * arrays, and numbers stay structural.
   * @param {string} body - The JSON body template
   * @returns {string} The body with variables replaced
   */
  replaceJsonBodyVariables(body) {
    return body.replace(/\${([^}]+)}/g, (match, varName, offset) => {
      const value = this.getValueFromPath(this.variables, varName);
      if (value === undefined) return match;
      const inString = isInsideJsonString(body, offset);
      // JSON.stringify wraps in quotes, slice them off since the template already has its own
      return inString ? JSON.stringify(String(value)).slice(1, -1) : value;
    });
  }

  /**
   * Executes a single step of the flow
   * @param {Object} step - The step to execute
   * @returns {Promise<*>} The result of the step
   */
  async executeStep(step) {
    const config = this.replaceVariables(step.config);
    let result;
    // Create execution context with introspect
    const context = {
      introspect: this.introspect,
      variables: this.variables,
      logger: this.logger,
      aibitat: this.aibitat,
    };

    switch (step.type) {
      case FLOW_TYPES.START.type:
        // For start blocks, we just initialize variables if they're not already set
        if (config.variables) {
          config.variables.forEach((v) => {
            if (v.name && !this.variables[v.name]) {
              this.variables[v.name] = v.value || "";
            }
          });
        }
        result = this.publicVariables();
        break;
      case FLOW_TYPES.API_CALL.type:
        result = await executeApiCall(config, context);
        break;
      case FLOW_TYPES.LLM_INSTRUCTION.type:
        result = await executeLLMInstruction(config, context);
        break;
      case FLOW_TYPES.WEB_SCRAPING.type:
        result = await executeWebScraping(config, context);
        break;
      default:
        throw new Error(`Unknown flow type: ${step.type}`);
    }

    // Store result in variable if specified
    if (config.resultVariable || config.responseVariable) {
      const varName = config.resultVariable || config.responseVariable;
      this.variables[varName] = result;
    }

    return result;
  }

  /**
   * Execute entire flow
   * @param {Object} flow - The flow to execute
   * @param {Object} initialVariables - Initial variables for the flow
   * @param {Object} aibitat - The aibitat instance from the agent handler
   */
  async executeFlow(flow, initialVariables = {}, aibitat) {
    await Telemetry.sendTelemetry("agent_flow_execution_started");

    const startVariables =
      flow.config.steps.find((s) => s.type === "start")?.config?.variables ||
      [];
    this.staticVariables = new Set(
      startVariables
        .filter((v) => v.name && v.type === "static")
        .map((v) => v.name)
    );

    // Initialize variables with both initial values and any passed-in values
    this.variables = {
      ...startVariables.reduce((acc, v) => ({ ...acc, [v.name]: v.value }), {}),
      ...initialVariables, // This will override any default values with passed-in values
    };

    this.aibitat = aibitat;
    this.attachLogging(aibitat?.introspect, aibitat?.handlerProps?.log);
    const results = [];
    let directOutput = null;

    for (const step of flow.config.steps) {
      try {
        aibitat?.abortController?.signal.throwIfAborted();
        const result = await this.executeStep(step);

        // Direct output follows the block setting, not the response body.
        if (step.config.directOutput) {
          directOutput = { value: result };
          break;
        }

        results.push({ success: true, result });
      } catch (error) {
        results.push({ success: false, error: error.message });
        break;
      }
    }

    return {
      success: results.every((r) => r.success),
      results,
      variables: this.publicVariables(),
      directOutput,
    };
  }
}

module.exports = {
  FlowExecutor,
  FLOW_TYPES,
};
