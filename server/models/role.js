const { createHash } = require("crypto");
const { v4 } = require("uuid");
const prisma = require("../utils/prisma");
const { safeJsonParse } = require("../utils/http");
const {
  ALL_PERMISSIONS,
  BUILT_IN_ROLE_PERMISSIONS,
  isBuiltInRole,
  isPermission,
} = require("../utils/permissions");

/**
 * Custom roles for multi-user mode.
 *
 * A custom role holds exactly the permissions an admin picks from the registry
 * (utils/permissions). With none, its users can only chat in the workspaces
 * they belong to. The built-in roles (admin, manager, default) are fixed and
 * are not stored.
 *
 * `users.role` holds a role's `name`, which never changes once the role is
 * created. Deleting a role moves its users back to `default`.
 *
 * @typedef {Object} CustomRole
 * @property {number} id
 * @property {string} name - What `users.role` holds. Made from the label when the role is created, or a UUID when a renamed role still holds that name.
 * @property {string} label - The name shown to people. Can be changed.
 * @property {string[]} permissions
 */

/** The role users fall back to when theirs is deleted. */
const FALLBACK_ROLE = "default";

/** Names that can never be given to a custom role. */
const RESERVED_NAMES = [...Object.keys(BUILT_IN_ROLE_PERMISSIONS), "all"];

const Role = {
  FALLBACK_ROLE,
  nameRegex: /^[a-z0-9][a-z0-9-]{0,62}[a-z0-9]$/,

  /**
   * Whether a string could be the name of a custom role. It says nothing
   * about whether that role exists.
   * @param {string} name
   * @returns {boolean}
   */
  isValidName: function (name) {
    return (
      typeof name === "string" &&
      this.nameRegex.test(name) &&
      !RESERVED_NAMES.includes(name)
    );
  },

  validations: {
    /** @returns {string} The trimmed label, or throws. */
    label: (label) => {
      const value = typeof label === "string" ? label.trim() : "";
      if (value.length < 2)
        throw new Error("Role name must be at least 2 characters");
      if (value.length > 64)
        throw new Error("Role name cannot be longer than 64 characters");
      return value;
    },
    /** @returns {string[]} The permissions with no repeats, or throws. */
    permissions: (permissions) => {
      if (!Array.isArray(permissions))
        throw new Error("Permissions must be a list");
      const unknown = permissions.filter((item) => !isPermission(item));
      if (unknown.length)
        throw new Error(`Unknown permissions: ${unknown.join(", ")}`);
      return ALL_PERMISSIONS.filter((item) => permissions.includes(item));
    },
  },

  /**
   * Makes a role name from a label: lowercase letters, numbers and dashes.
   * A label with letters or numbers outside a-z and 0-9 gets a hash of itself
   * instead. Either way, labels that differ only in case or punctuation make
   * the same name.
   * @param {string} label
   * @returns {string}
   */
  nameFromLabel: function (label) {
    const text = String(label).normalize("NFKC").toLowerCase();
    if (/(?![a-z0-9])[\p{L}\p{N}]/u.test(text)) {
      const words = text
        .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
        .replace(/^-+|-+$/g, "");
      const hash = createHash("sha256").update(words).digest("hex");
      return `role-${hash.slice(0, 12)}`;
    }
    return text
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64)
      .replace(/-+$/g, "");
  },

  /**
   * Throws when another role has a label that makes the same name, so two
   * roles never show the same label. Labels that differ only in case or
   * punctuation count as the same.
   * @param {string} label
   * @param {number|null} [exceptId] - The role being renamed, which may keep its own label.
   * @returns {Promise<void>}
   */
  checkLabelFree: async function (label, exceptId = null) {
    const name = this.nameFromLabel(label);
    const records = await prisma.roles.findMany({
      select: { id: true, label: true },
    });
    const holder = records.find(
      (record) =>
        record.id !== exceptId && this.nameFromLabel(record.label) === name
    );
    if (holder)
      throw new Error(`A role named "${holder.label}" already exists`);
  },

  /**
   * @param {Object} record - A row of the roles table.
   * @returns {CustomRole}
   */
  serialize: function (record) {
    return {
      id: record.id,
      name: record.name,
      label: record.label,
      permissions: (safeJsonParse(record.permissions, []) || []).filter(
        isPermission
      ),
      createdAt: record.createdAt,
      lastUpdatedAt: record.lastUpdatedAt,
    };
  },

  /**
   * @param {{label: string, permissions: string[]}} params
   * @returns {Promise<{role: CustomRole|null, error: string|null}>}
   */
  create: async function ({ label, permissions = [] } = {}) {
    try {
      const validLabel = this.validations.label(label);
      const name = this.nameFromLabel(validLabel);
      if (!this.isValidName(name))
        throw new Error(
          "Role name must contain letters or numbers and cannot be the name of a built-in role"
        );
      await this.checkLabelFree(validLabel);

      const taken = await prisma.roles.findUnique({ where: { name } });
      const uniqueName = taken ? v4() : name;

      const record = await prisma.roles.create({
        data: {
          name: uniqueName,
          label: validLabel,
          permissions: JSON.stringify(
            this.validations.permissions(permissions)
          ),
        },
      });
      return { role: this.serialize(record), error: null };
    } catch (error) {
      console.error("FAILED TO CREATE ROLE.", error.message);
      return { role: null, error: error.message };
    }
  },

  /**
   * Changes a role's label or permissions. Its name stays the same.
   * @param {number} id
   * @param {{label?: string, permissions?: string[]}} updates
   * @returns {Promise<{role: CustomRole|null, error: string|null}>}
   */
  update: async function (id, updates = {}) {
    try {
      const data = {};
      if (Object.hasOwn(updates, "label")) {
        data.label = this.validations.label(updates.label);
        if (!this.isValidName(this.nameFromLabel(data.label)))
          throw new Error(
            "Role name must contain letters or numbers and cannot be the name of a built-in role"
          );
        await this.checkLabelFree(data.label, Number(id));
      }
      if (Object.hasOwn(updates, "permissions"))
        data.permissions = JSON.stringify(
          this.validations.permissions(updates.permissions)
        );
      if (Object.keys(data).length === 0)
        throw new Error("No valid updates applied.");

      const record = await prisma.roles.update({
        where: { id: Number(id) },
        data: { ...data, lastUpdatedAt: new Date() },
      });
      return { role: this.serialize(record), error: null };
    } catch (error) {
      console.error("FAILED TO UPDATE ROLE.", error.message);
      return { role: null, error: error.message };
    }
  },

  /**
   * Deletes a role. Its users become default users, and pending invites that
   * carried it create default users.
   * @param {number} id
   * @returns {Promise<{success: boolean, movedUsers: number, error: string|null}>}
   */
  delete: async function (id) {
    try {
      const record = await prisma.roles.findUnique({
        where: { id: Number(id) },
      });
      if (!record) throw new Error("Role not found");

      const [moved] = await prisma.$transaction([
        prisma.users.updateMany({
          where: { role: record.name },
          data: { role: FALLBACK_ROLE },
        }),
        prisma.invites.updateMany({
          where: { role: record.name },
          data: { role: null },
        }),
        prisma.roles.delete({ where: { id: record.id } }),
      ]);
      return { success: true, movedUsers: moved.count, error: null };
    } catch (error) {
      console.error("FAILED TO DELETE ROLE.", error.message);
      return { success: false, movedUsers: 0, error: error.message };
    }
  },

  /**
   * @param {Object} clause
   * @returns {Promise<CustomRole|null>}
   */
  get: async function (clause = {}) {
    try {
      const record = await prisma.roles.findFirst({ where: clause });
      return record ? this.serialize(record) : null;
    } catch (error) {
      console.error(error.message);
      return null;
    }
  },

  /**
   * Every custom role with how many users hold it.
   * @returns {Promise<(CustomRole & {userCount: number})[]>}
   */
  all: async function () {
    try {
      const [records, counts] = await Promise.all([
        prisma.roles.findMany({ orderBy: { label: "asc" } }),
        prisma.users.groupBy({ by: ["role"], _count: { _all: true } }),
      ]);
      const countOf = Object.fromEntries(
        counts.map((row) => [row.role, row._count._all])
      );
      return records.map((record) => ({
        ...this.serialize(record),
        userCount: countOf[record.name] ?? 0,
      }));
    } catch (error) {
      console.error(error.message);
      return [];
    }
  },

  /**
   * The permissions of a role by name, built-in or custom.
   * @param {string} name
   * @returns {Promise<string[]|null>} Null when no such role exists.
   */
  permissionsOf: async function (name) {
    if (isBuiltInRole(name)) return [...BUILT_IN_ROLE_PERMISSIONS[name]];
    if (!this.isValidName(name)) return null;
    const role = await this.get({ name });
    return role ? role.permissions : null;
  },

  /**
   * The permissions of several roles at once, for lists of users.
   * A name with no role is left out.
   * @param {string[]} names
   * @returns {Promise<Object<string, string[]>>}
   */
  permissionsByName: async function (names = []) {
    const custom = [...new Set(names)].filter((name) => this.isValidName(name));
    if (custom.length === 0) return {};
    try {
      const records = await prisma.roles.findMany({
        where: { name: { in: custom } },
      });
      return Object.fromEntries(
        records.map((record) => [
          record.name,
          this.serialize(record).permissions,
        ])
      );
    } catch (error) {
      console.error(error.message);
      return {};
    }
  },

  /**
   * The labels of several custom roles at once, for lists of users.
   * A name with no custom role is left out.
   * @param {string[]} names
   * @returns {Promise<Object<string, string>>}
   */
  labelsByName: async function (names = []) {
    const custom = [...new Set(names)].filter((name) => this.isValidName(name));
    if (custom.length === 0) return {};
    try {
      const records = await prisma.roles.findMany({
        where: { name: { in: custom } },
      });
      return Object.fromEntries(
        records.map((record) => [record.name, record.label])
      );
    } catch (error) {
      console.error(error.message);
      return {};
    }
  },

  /**
   * @param {string} name - A built-in or custom role name.
   * @returns {Promise<boolean>}
   */
  exists: async function (name) {
    return (await this.permissionsOf(name)) !== null;
  },
};

module.exports = { Role };
