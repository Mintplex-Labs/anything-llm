const { v4 } = require("uuid");
const prisma = require("../utils/prisma");
/**
 * Valid chat modes for embeds.
 * - chat: Chat mode will use the workspace's chat mode.
 * - query: Query mode will use the workspace's query mode.
 * - automatic: Automatic mode is NOT supported for embeds.
 */
const VALID_CHAT_MODE = ["chat", "query"];

const EmbedConfig = {
  writable: [
    // Used for generic updates so we can validate keys in request body
    "enabled",
    "allowlist_domains",
    "allow_model_override",
    "allow_temperature_override",
    "allow_prompt_override",
    "max_chats_per_day",
    "max_chats_per_session",
    "chat_mode",
    "workspace_id",
    "message_limit",
  ],

  new: async function (data, creatorId = null) {
    try {
      const embed = await prisma.embed_configs.create({
        data: {
          uuid: v4(),
          enabled: true,
          chat_mode: validatedCreationData(data?.chat_mode, "chat_mode"),
          allowlist_domains: validatedCreationData(
            data?.allowlist_domains,
            "allowlist_domains"
          ),
          allow_model_override: validatedCreationData(
            data?.allow_model_override,
            "allow_model_override"
          ),
          allow_temperature_override: validatedCreationData(
            data?.allow_temperature_override,
            "allow_temperature_override"
          ),
          allow_prompt_override: validatedCreationData(
            data?.allow_prompt_override,
            "allow_prompt_override"
          ),
          max_chats_per_day: validatedCreationData(
            data?.max_chats_per_day,
            "max_chats_per_day"
          ),
          max_chats_per_session: validatedCreationData(
            data?.max_chats_per_session,
            "max_chats_per_session"
          ),
          message_limit: validatedCreationData(
            data?.message_limit,
            "message_limit"
          ),
          createdBy: creatorId != null ? Number(creatorId) : null,
          workspace: {
            connect: { id: Number(data.workspace_id) },
          },
        },
      });

      // If the embed was created with no allowed-domains allowlist
      // and the EMBED_REQUIRE_ALLOWLIST environment variable is not set, warn the user
      // since this would mean the embed will accept requests from ANY origin.
      // If the ENV is set, then it would just mean the embed wont respond to requests from ANY origin.
      if (
        !embed.allowlist_domains &&
        !("EMBED_REQUIRE_ALLOWLIST" in process.env)
      ) {
        console.warn(
          `[EmbedConfig] Embed ${embed.uuid} was created with no allowed-domains allowlist; it will accept requests from ANY origin. Set EMBED_REQUIRE_ALLOWLIST="true" to require an allowlist before an embed will respond.`
        );
      }
      return { embed, message: null };
    } catch (error) {
      console.error(error.message);
      return { embed: null, message: error.message };
    }
  },

  update: async function (embedId = null, data = {}) {
    if (!embedId) throw new Error("No embed id provided for update");
    const validKeys = Object.keys(data).filter((key) =>
      this.writable.includes(key)
    );
    if (validKeys.length === 0)
      return { embed: { id: embedId }, message: "No valid fields to update!" };

    const updates = {};
    validKeys.map((key) => {
      updates[key] = validatedCreationData(data[key], key);
    });

    try {
      await prisma.embed_configs.update({
        where: { id: Number(embedId) },
        data: updates,
      });
      return { success: true, error: null };
    } catch (error) {
      console.error(error.message);
      return { success: false, error: error.message };
    }
  },

  get: async function (clause = {}) {
    try {
      const embedConfig = await prisma.embed_configs.findFirst({
        where: clause,
      });

      return embedConfig || null;
    } catch (error) {
      console.error(error.message);
      return null;
    }
  },

  getWithWorkspace: async function (clause = {}) {
    try {
      const embedConfig = await prisma.embed_configs.findFirst({
        where: clause,
        include: {
          workspace: true,
        },
      });

      return embedConfig || null;
    } catch (error) {
      console.error(error.message);
      return null;
    }
  },

  delete: async function (clause = {}) {
    try {
      await prisma.embed_configs.delete({
        where: clause,
      });
      return true;
    } catch (error) {
      console.error(error.message);
      return false;
    }
  },

  where: async function (clause = {}, limit = null, orderBy = null) {
    try {
      const results = await prisma.embed_configs.findMany({
        where: clause,
        ...(limit !== null ? { take: limit } : {}),
        ...(orderBy !== null ? { orderBy } : {}),
      });
      return results;
    } catch (error) {
      console.error(error.message);
      return [];
    }
  },

  whereWithWorkspace: async function (
    clause = {},
    limit = null,
    orderBy = null
  ) {
    try {
      const results = await prisma.embed_configs.findMany({
        where: clause,
        include: {
          workspace: true,
          _count: {
            select: { embed_chats: true },
          },
        },
        ...(limit !== null ? { take: limit } : {}),
        ...(orderBy !== null ? { orderBy } : {}),
      });
      return results;
    } catch (error) {
      console.error(error.message);
      return [];
    }
  },

  // Will return null if process should be skipped
  // an empty array means the system will check. This
  // prevents a bad parse from allowing all requests
  parseAllowedHosts: function (embed) {
    if (!embed.allowlist_domains) return null;

    try {
      // Compare origins, not the raw text typed: for an ordinary HTTP or HTTPS
      // page the browser's Origin header is `scheme://host[:port]` in lowercase
      // with no path. "null" (the origin of view-source: or data: entries) is
      // dropped so it cannot match requests that send `Origin: null`.
      return JSON.parse(embed.allowlist_domains)
        .map((entry) => {
          if (typeof entry !== "string") return null;
          // An entry with a second scheme after the first (https://HTTPS://...)
          // parses to a host named after the inner scheme. Drop it rather than
          // allow that host.
          if (/^https?:\/\/[a-z][a-z\d+.-]*:\/\//i.test(entry)) return null;
          try {
            return new URL(entry).origin;
          } catch {
            return null;
          }
        })
        .filter((origin) => !!origin && origin !== "null");
    } catch {
      console.error(`Failed to parse allowlist_domains for Embed ${embed.id}!`);
      return [];
    }
  },
};

const BOOLEAN_KEYS = [
  "allow_model_override",
  "allow_temperature_override",
  "allow_prompt_override",
  "enabled",
];

const NUMBER_KEYS = [
  "max_chats_per_day",
  "max_chats_per_session",
  "workspace_id",
];

// Helper to validate a data object strictly into the proper format
function validatedCreationData(value, field) {
  if (field === "chat_mode") {
    if (!value || !VALID_CHAT_MODE.includes(value)) return "query";
    return value;
  }

  if (field === "allowlist_domains") {
    try {
      // Only an absent or empty allowlist means no restriction. A supplied
      // but malformed value must fail closed below, not widen access.
      if (value === null || value === undefined || value === "") return null;
      const inputs = typeof value === "string" ? value.split(",") : value;
      if (!Array.isArray(inputs)) return JSON.stringify([]);
      if (inputs.length === 0) return null;
      return JSON.stringify(
        // Iterate and force all domains to URL objects. Non-string/invalids are dropped.
        inputs
          .filter((input) => typeof input === "string")
          .map((input) => {
            let url = input.trim();
            if (!url) return null;
            if (!/https?:\/\//i.test(url)) url = `https://${url}`;
            try {
              new URL(url);
              return url;
            } catch {
              return null;
            }
          })
          .filter((u) => !!u)
      );
    } catch {
      return JSON.stringify([]);
    }
  }

  // 0 is valid (no history); invalid values fall back to the default.
  if (field === "message_limit") {
    const limit = parseInt(value);
    return limit >= 0 ? limit : null;
  }

  if (BOOLEAN_KEYS.includes(field)) {
    return value === true || value === false ? value : false;
  }

  if (NUMBER_KEYS.includes(field)) {
    return isNaN(value) || Number(value) <= 0 ? null : Number(value);
  }

  return null;
}

module.exports = { EmbedConfig };
