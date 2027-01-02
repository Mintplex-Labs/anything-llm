const fs = require("fs");
const path = require("path");
const prisma = require("../utils/prisma");
const { PERMISSIONS, userCan } = require("../utils/permissions");

/**
 * Canonicalizes a relative document path to forward-slash `folder/file.json`
 * form so Windows and POSIX paths match consistently in `document_uploads`.
 * @param {string} docpath
 * @returns {string|null}
 */
function normalizeDocpath(docpath = "") {
  if (!docpath || typeof docpath !== "string") return null;
  const normalized = path.posix
    .normalize(docpath.trim().replace(/\\/g, "/"))
    .replace(/^(\.\.\/)+/, "")
    .replace(/^\/+/, "");
  if (!normalized || [".", ".."].includes(normalized)) return null;
  return normalized;
}

const DocumentUpload = {
  normalizeDocpath,

  /**
   * True when the request comes from a signed-in user without `documents.viewAll`.
   * Single-user mode (`user === null`) and roles with `documents.viewAll` are unrestricted.
   * @param {{id?: number, role?: string, permissions?: string[]}|null|undefined} user
   * @returns {boolean}
   */
  isScoped: function (user = null) {
    return Boolean(user && !userCan(user, PERMISSIONS.documentsViewAll));
  },

  /**
   * Records the uploader for a single library document.
   * Unauthenticated / single-user / Dev API uploads stay unowned.
   * @param {string} docpath
   * @param {number|null|undefined} userId
   * @returns {Promise<boolean>}
   */
  record: async function (docpath = null, userId = null) {
    const normalized = normalizeDocpath(docpath);
    const parsedUserId = Number(userId);
    if (!normalized || !Number.isInteger(parsedUserId) || parsedUserId <= 0)
      return false;

    try {
      await prisma.document_uploads.upsert({
        where: { docpath: normalized },
        update: { userId: parsedUserId },
        create: { docpath: normalized, userId: parsedUserId },
      });
      return true;
    } catch (error) {
      console.error("Failed to record document upload:", error.message);
      return false;
    }
  },

  /**
   * Records the uploader for multiple library documents.
   * @param {string[]} docpaths
   * @param {number|null|undefined} userId
   * @returns {Promise<boolean>}
   */
  recordMany: async function (docpaths = [], userId = null) {
    if (!Array.isArray(docpaths) || docpaths.length === 0 || !userId)
      return false;

    const unique = [...new Set(docpaths.map(normalizeDocpath).filter(Boolean))];
    if (unique.length === 0) return false;

    let ok = true;
    for (const docpath of unique) {
      const recorded = await this.record(docpath, userId);
      if (!recorded) ok = false;
    }
    return ok;
  },

  /**
   * Records the uploader for all `.json` documents inside a library folder.
   * Intended for data connectors that write into a fresh, unique folder.
   * @param {string} folderName
   * @param {number|null|undefined} userId
   * @returns {Promise<boolean>}
   */
  recordFolder: async function (folderName = null, userId = null) {
    if (!folderName || !userId || typeof folderName !== "string") return false;
    const {
      documentsPath,
      normalizePath,
      isWithin,
    } = require("../utils/files");
    const safeFolder = normalizePath(path.basename(folderName));
    const folderPath = path.resolve(documentsPath, safeFolder);
    if (
      !isWithin(documentsPath, folderPath) ||
      !fs.existsSync(folderPath) ||
      !fs.lstatSync(folderPath).isDirectory()
    )
      return false;

    const docpaths = fs
      .readdirSync(folderPath)
      .filter((file) => path.extname(file) === ".json")
      .map((file) => `${safeFolder}/${file}`);
    return await this.recordMany(docpaths, userId);
  },

  /**
   * Returns all docpaths uploaded by the given user.
   * @param {number} userId
   * @returns {Promise<string[]>}
   */
  forUser: async function (userId = null) {
    const parsedUserId = Number(userId);
    if (!Number.isInteger(parsedUserId) || parsedUserId <= 0) return [];
    try {
      const rows = await prisma.document_uploads.findMany({
        where: { userId: parsedUserId },
        select: { docpath: true },
      });
      return rows.map((row) => normalizeDocpath(row.docpath)).filter(Boolean);
    } catch (error) {
      console.error("Failed to fetch user document uploads:", error.message);
      return [];
    }
  },

  /**
   * Updates the stored docpath when a document is moved to another folder.
   * No-op when the document has no ownership record.
   * @param {string} fromDocpath
   * @param {string} toDocpath
   * @returns {Promise<boolean>}
   */
  move: async function (fromDocpath = null, toDocpath = null) {
    const from = normalizeDocpath(fromDocpath);
    const to = normalizeDocpath(toDocpath);
    if (!from || !to || from === to) return false;

    try {
      await prisma.document_uploads.updateMany({
        where: { docpath: from },
        data: { docpath: to },
      });
      return true;
    } catch (error) {
      console.error("Failed to move document upload record:", error.message);
      return false;
    }
  },

  /**
   * Deletes ownership records for the given docpaths.
   * @param {string[]} docpaths
   * @returns {Promise<boolean>}
   */
  delete: async function (docpaths = []) {
    const unique = [...new Set(docpaths.map(normalizeDocpath).filter(Boolean))];
    if (unique.length === 0) return true;

    try {
      await prisma.document_uploads.deleteMany({
        where: { docpath: { in: unique } },
      });
      return true;
    } catch (error) {
      console.error("Failed to delete document upload records:", error.message);
      return false;
    }
  },

  /**
   * Deletes ownership records for all documents in a folder.
   * @param {string} folderName
   * @returns {Promise<boolean>}
   */
  deleteByFolder: async function (folderName = null) {
    if (!folderName || typeof folderName !== "string") return false;
    const prefix = `${folderName.replace(/\\/g, "/").replace(/^\/+|\/+$/g, "")}/`;
    try {
      await prisma.document_uploads.deleteMany({
        where: { docpath: { startsWith: prefix } },
      });
      return true;
    } catch (error) {
      console.error(
        "Failed to delete folder document upload records:",
        error.message
      );
      return false;
    }
  },

  /**
   * Returns the Set of docpaths visible to `user`, or `null` when unrestricted
   * (single-user mode or user holds `documents.viewAll`).
   *
   * A scoped user sees:
   *  - documents they uploaded (`document_uploads.userId === user.id`)
   *  - documents embedded in a workspace they belong to
   * @param {{id?: number, role?: string, permissions?: string[]}|null|undefined} user
   * @returns {Promise<Set<string>|null>}
   */
  visibleDocpathsFor: async function (user = null) {
    if (!this.isScoped(user)) return null;
    const parsedUserId = Number(user?.id);
    if (!Number.isInteger(parsedUserId) || parsedUserId <= 0) return new Set();

    try {
      const ownPaths = await this.forUser(parsedUserId);
      const { Workspace } = require("./workspace");
      const workspaces = await Workspace.whereWithUser(user);
      const workspaceIds = workspaces.map((ws) => ws.id);

      let workspacePaths = [];
      if (workspaceIds.length > 0) {
        const docs = await prisma.workspace_documents.findMany({
          where: { workspaceId: { in: workspaceIds } },
          select: { docpath: true },
          distinct: ["docpath"],
        });
        workspacePaths = docs
          .map((doc) => normalizeDocpath(doc.docpath))
          .filter(Boolean);
      }

      return new Set([...ownPaths, ...workspacePaths]);
    } catch (error) {
      console.error("Failed to resolve visible docpaths:", error.message);
      return new Set();
    }
  },

  /**
   * Returns the subset of `docpaths` uploaded by `user`.
   * When unrestricted, callers should skip calling this or check `isScoped`.
   * @param {{id?: number, role?: string, permissions?: string[]}|null|undefined} user
   * @param {string[]} docpaths
   * @returns {Promise<Set<string>>}
   */
  ownedDocpathsFor: async function (user = null, docpaths = []) {
    const parsedUserId = Number(user?.id);
    const normalized = [
      ...new Set(docpaths.map(normalizeDocpath).filter(Boolean)),
    ];
    if (
      !Number.isInteger(parsedUserId) ||
      parsedUserId <= 0 ||
      !normalized.length
    )
      return new Set();

    try {
      const rows = await prisma.document_uploads.findMany({
        where: {
          docpath: { in: normalized },
          userId: parsedUserId,
        },
        select: { docpath: true },
      });
      return new Set(rows.map((row) => normalizeDocpath(row.docpath)));
    } catch (error) {
      console.error("Failed to verify document ownership:", error.message);
      return new Set();
    }
  },

  /**
   * True when `user` may move or delete every docpath in `docpaths`.
   * Always true for single-user mode and users with `documents.viewAll`.
   * For scoped users, every path must be valid and uploaded by `user.id`.
   * @param {{id?: number, role?: string, permissions?: string[]}|null|undefined} user
   * @param {string[]} docpaths
   * @returns {Promise<boolean>}
   */
  canManageAll: async function (user = null, docpaths = []) {
    if (!this.isScoped(user)) return true;
    if (!Array.isArray(docpaths) || docpaths.length === 0) return false;

    const normalized = docpaths.map(normalizeDocpath);
    if (normalized.some((p) => !p)) return false;

    const owned = await this.ownedDocpathsFor(user, normalized);
    return normalized.every((p) => owned.has(p));
  },

  /**
   * True when `user` may delete `folderName` from the library.
   * For scoped users, every file currently in the folder must be uploaded by `user.id`.
   * An empty folder is allowed so a scoped user can finish deleting a folder
   * after removing their own files from it.
   * @param {{id?: number, role?: string, permissions?: string[]}|null|undefined} user
   * @param {string} folderName
   * @returns {Promise<boolean>}
   */
  canDeleteFolder: async function (user = null, folderName = null) {
    if (!this.isScoped(user)) return true;
    if (!folderName || typeof folderName !== "string") return false;

    const {
      documentsPath,
      normalizePath,
      isWithin,
    } = require("../utils/files");
    let subFolder;
    try {
      subFolder = normalizePath(folderName);
    } catch {
      return false;
    }
    if (subFolder === "custom-documents") return false;

    const subFolderPath = path.resolve(documentsPath, subFolder);
    if (
      !isWithin(documentsPath, subFolderPath) ||
      !fs.existsSync(subFolderPath) ||
      !fs.lstatSync(subFolderPath).isDirectory()
    )
      return false;

    const files = fs.readdirSync(subFolderPath);
    if (files.length === 0) return true;

    const docpaths = files.map((file) => `${subFolder}/${file}`);
    return await this.canManageAll(user, docpaths);
  },
};

module.exports = { DocumentUpload, normalizeDocpath };
