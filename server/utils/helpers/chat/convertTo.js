// Helpers that convert workspace chats to some supported format
// for external use by the user.

const { WorkspaceChats } = require("../../../models/workspaceChats");
const { EmbedChats } = require("../../../models/embedChats");
const { Workspace } = require("../../../models/workspace");
const { EmbedConfig } = require("../../../models/embedConfig");
const { safeJsonParse } = require("../../http");
const { SystemSettings } = require("../../../models/systemSettings");
const {
  CURRENCY_EXCHANGE,
  convertMetricsCost,
} = require("../currencyExchange");

async function convertToCSV(preparedData) {
  const headers = new Set(["id", "workspace", "prompt", "response", "sent_at"]);
  preparedData.forEach((item) =>
    Object.keys(item).forEach((key) => headers.add(key))
  );

  const rows = [Array.from(headers).join(",")];

  for (const item of preparedData) {
    const record = Array.from(headers)
      .map((header) => {
        const value = item[header] ?? "";
        return escapeCsv(String(value));
      })
      .join(",");
    rows.push(record);
  }
  return rows.join("\n");
}

async function convertToJSON(preparedData) {
  return JSON.stringify(preparedData, null, 4);
}

// ref: https://raw.githubusercontent.com/gururise/AlpacaDataCleaned/main/alpaca_data.json
async function convertToJSONAlpaca(preparedData) {
  return JSON.stringify(preparedData, null, 4);
}

// You can validate JSONL outputs on https://jsonlines.org/validator/
async function convertToJSONL(workspaceChatsMap) {
  return Object.values(workspaceChatsMap)
    .map((workspaceChats) => JSON.stringify(workspaceChats))
    .join("\n");
}

async function prepareChatsForExport(
  format = "jsonl",
  chatType = "workspace",
  currency = "USD"
) {
  if (!exportMap.hasOwnProperty(format))
    throw new Error(`Invalid export type: ${format}`);

  let chats;
  if (chatType === "workspace") {
    chats = await WorkspaceChats.whereWithData({}, null, null, {
      id: "asc",
    });
  } else if (chatType === "embed") {
    chats = await EmbedChats.whereWithEmbedAndWorkspace(
      {},
      null,
      {
        id: "asc",
      },
      null
    );
  } else {
    throw new Error(`Invalid chat type: ${chatType}`);
  }

  if (format === "csv" || format === "json") {
    const preparedData = chats.map((chat) => {
      const responseJson = safeJsonParse(chat.response, {});
      const baseData = {
        id: chat.id,
        prompt: chat.prompt,
        response: responseJson.text,
        sent_at: chat.createdAt,
        ...metricsExportFields(responseJson.metrics, currency),
        // Only add attachments to the json format since we cannot arrange attachments in csv format
        ...(format === "json"
          ? {
              attachments:
                responseJson.attachments?.length > 0
                  ? responseJson.attachments.map((attachment) => ({
                      type: "image",
                      image: attachmentToDataUrl(attachment),
                    }))
                  : [],
            }
          : {}),
      };

      if (chatType === "embed") {
        return {
          ...baseData,
          workspace: chat.embed_config
            ? chat.embed_config.workspace.name
            : "unknown workspace",
          rating: chat.feedbackScore ? "GOOD" : "--",
        };
      }

      return {
        ...baseData,
        workspace: chat.workspace ? chat.workspace.name : "unknown workspace",
        username: chat.user?.username ?? null,
        rating:
          chat.feedbackScore === null
            ? "--"
            : chat.feedbackScore
              ? "GOOD"
              : "BAD",
      };
    });

    return preparedData;
  }

  // Chat rows only carry the workspace name; look up its prompt and id once.
  const workspaces = {};
  const chatsWithWorkspace = [];
  for (const chat of chats) {
    const key = chatType === "embed" ? chat.embed_id : chat.workspaceId;
    if (!(key in workspaces)) {
      workspaces[key] =
        chatType === "embed"
          ? (await EmbedConfig.getWithWorkspace({ id: chat.embed_id }))
              ?.workspace
          : await Workspace.get({ id: chat.workspaceId });
    }
    const workspace = workspaces[key];
    chatsWithWorkspace.push({
      ...chat,
      workspace,
      workspaceId: workspace?.id ?? chat.workspaceId,
    });
  }
  chats = chatsWithWorkspace;

  // jsonAlpaca format does not support array outputs
  if (format === "jsonAlpaca") {
    const preparedData = chats.map((chat) => {
      const responseJson = safeJsonParse(chat.response, {});
      return {
        instruction: buildSystemPrompt(
          chat,
          chat.workspace ? chat.workspace.openAiPrompt : null
        ),
        input: chat.prompt,
        output: responseJson.text,
      };
    });

    return preparedData;
  }

  // Export to JSONL format (recommended for fine-tuning)
  const workspaceChatsMap = chats.reduce((acc, chat) => {
    const { prompt, response, workspaceId } = chat;
    const responseJson = safeJsonParse(response, { attachments: [] });
    const attachments = responseJson.attachments;

    if (!acc[workspaceId]) {
      acc[workspaceId] = {
        messages: [
          {
            role: "system",
            content: [
              {
                type: "text",
                text:
                  chat.workspace?.openAiPrompt ??
                  SystemSettings.saneDefaultSystemPrompt,
              },
            ],
          },
        ],
      };
    }

    acc[workspaceId].messages.push(
      {
        role: "user",
        content: [
          {
            type: "text",
            text: prompt,
          },
          ...(attachments?.length > 0
            ? attachments.map((attachment) => ({
                type: "image",
                image: attachmentToDataUrl(attachment),
              }))
            : []),
        ],
      },
      {
        role: "assistant",
        content: [
          {
            type: "text",
            text: responseJson.text,
          },
        ],
      }
    );

    return acc;
  }, {});

  return workspaceChatsMap;
}

const exportMap = {
  json: {
    contentType: "application/json",
    func: convertToJSON,
  },
  csv: {
    contentType: "text/csv",
    func: convertToCSV,
  },
  jsonl: {
    contentType: "application/jsonl",
    func: convertToJSONL,
  },
  jsonAlpaca: {
    contentType: "application/json",
    func: convertToJSONAlpaca,
  },
};

function escapeCsv(str) {
  if (str === null || str === undefined) return '""';
  // Prefix formula-leading characters so spreadsheets treat the cell as text (CWE-1236).
  if (/^[=+\-@\t\r]/.test(str)) str = `'${str}`;
  return `"${str.replace(/"/g, '""').replace(/\n/g, " ")}"`;
}

async function exportChatsAsType(
  format = "jsonl",
  chatType = "workspace",
  currency = "USD"
) {
  const { contentType, func } = exportMap.hasOwnProperty(format)
    ? exportMap[format]
    : exportMap.jsonl;
  if (currency !== "USD") await CURRENCY_EXCHANGE.getRates();
  const chats = await prepareChatsForExport(format, chatType, currency);
  return {
    contentType,
    data: await func(chats),
  };
}

/**
 * Token and cost columns for an exported chat. Costs are stored in USD and
 * converted into the export currency. Chats recorded before cost tracking
 * existed export empty cost columns, and `cost_known` is false for chats
 * whose model had no known price (their costs are zero).
 * @param {Object} [metrics] - the chat's response metrics
 * @param {string} currency - supported currency code
 * @returns {{prompt_tokens: number|null, completion_tokens: number|null, input_cost: number|null, output_cost: number|null, total_cost: number|null, cost_known: boolean|null, currency: string|null}}
 */
function metricsExportFields(metrics, currency = "USD") {
  const converted = convertMetricsCost(metrics ?? {}, currency);
  return {
    prompt_tokens: metrics?.prompt_tokens ?? null,
    completion_tokens: metrics?.completion_tokens ?? null,
    input_cost: converted.inputCost ?? null,
    output_cost: converted.outputCost ?? null,
    total_cost: converted.totalCost ?? null,
    cost_known:
      typeof converted.totalCost === "number"
        ? converted.costKnown !== false
        : null,
    currency: converted.currency ?? null,
  };
}

function buildSystemPrompt(chat, prompt = null) {
  const sources = safeJsonParse(chat.response)?.sources || [];
  const contextTexts = sources.map((source) => source.text);
  const context =
    sources.length > 0
      ? "\nContext:\n" +
        contextTexts
          .map((text, i) => {
            return `[CONTEXT ${i}]:\n${text}\n[END CONTEXT ${i}]\n\n`;
          })
          .join("")
      : "";
  return `${prompt ?? SystemSettings.saneDefaultSystemPrompt}${context}`;
}

/**
 * Converts an attachment's content string to a proper data URL format if needed
 * @param {Object} attachment - The attachment object containing contentString and mime type
 * @returns {string} The properly formatted data URL
 */
function attachmentToDataUrl(attachment) {
  return attachment.contentString.startsWith("data:")
    ? attachment.contentString
    : `data:${attachment.mime};base64,${attachment.contentString}`;
}

const validExportTypes = ["json", "csv", "jsonl", "jsonAlpaca"];

module.exports = {
  prepareChatsForExport,
  exportChatsAsType,
  validExportTypes,
};
