const { Document } = require("../models/documents");
const { DocumentUpload } = require("../models/documentUploads");
const {
  normalizePath,
  normalizeFolderName,
  isFolderFilePath,
  documentsPath,
  isWithin,
} = require("../utils/files");
const { reqBody, multiUserMode, userFromSession } = require("../utils/http");
const {
  flexPermissionValid,
  PERMISSIONS,
} = require("../utils/middleware/multiUserProtected");
const { validatedRequest } = require("../utils/middleware/validatedRequest");
const fs = require("fs");
const path = require("path");

function documentEndpoints(app) {
  if (!app) return;
  app.post(
    "/document/create-folder",
    [validatedRequest, flexPermissionValid(PERMISSIONS.documentsManage)],
    async (request, response) => {
      try {
        const { name } = reqBody(request);
        let folder;
        try {
          folder = normalizeFolderName(name);
        } catch (e) {
          response.status(400).json({ success: false, message: e.message });
          return;
        }

        const storagePath = path.join(documentsPath, folder);
        if (!isWithin(path.resolve(documentsPath), path.resolve(storagePath)))
          throw new Error("Invalid folder name.");

        if (fs.existsSync(storagePath)) {
          response.status(500).json({
            success: false,
            message: "Folder by that name already exists",
          });
          return;
        }

        fs.mkdirSync(storagePath, { recursive: true });
        response.status(200).json({ success: true, message: null });
      } catch (e) {
        console.error(e);
        response.status(500).json({
          success: false,
          message: `Failed to create folder: ${e.message} `,
        });
      }
    }
  );

  app.post(
    "/document/move-files",
    [validatedRequest, flexPermissionValid(PERMISSIONS.documentsManage)],
    async (request, response) => {
      try {
        const { files } = reqBody(request);
        if (!Array.isArray(files)) {
          response.status(400).json({
            success: false,
            message: "Invalid files payload.",
          });
          return;
        }
        const invalidMove = files.find(({ to }) => !isFolderFilePath(to));
        if (invalidMove) {
          response.status(400).json({
            success: false,
            message: `Invalid destination "${invalidMove.to}". Files can only be moved into a top-level folder (folder/file.json).`,
          });
          return;
        }

        const docpaths = files.map(({ from }) => from);
        const user = multiUserMode(response)
          ? await userFromSession(request, response)
          : null;
        if (
          DocumentUpload.isScoped(user) &&
          !(await DocumentUpload.canManageAll(user, docpaths))
        ) {
          response.status(403).json({
            success: false,
            message: "You can only move documents you uploaded.",
          });
          return;
        }

        const documents = await Document.where({ docpath: { in: docpaths } });

        const embeddedFiles = documents.map((doc) => doc.docpath);
        const moveableFiles = files.filter(
          ({ from }) => !embeddedFiles.includes(from)
        );

        const movePromises = moveableFiles.map(({ from, to }) => {
          const sourcePath = path.join(documentsPath, normalizePath(from));
          const destinationPath = path.join(documentsPath, normalizePath(to));

          return new Promise((resolve, reject) => {
            if (
              !isWithin(documentsPath, sourcePath) ||
              !isWithin(documentsPath, destinationPath)
            )
              return reject("Invalid file location");
            // fs.rename replaces an existing file, which would let a move
            // destroy a document the caller is not allowed to delete.
            if (fs.existsSync(destinationPath))
              return reject(`Destination ${to} already exists`);

            fs.rename(sourcePath, destinationPath, async (err) => {
              if (err) {
                console.error(`Error moving file ${from} to ${to}:`, err);
                reject(err);
              } else {
                await DocumentUpload.move(from, to);
                resolve();
              }
            });
          });
        });

        Promise.all(movePromises)
          .then(() => {
            const unmovableCount = files.length - moveableFiles.length;
            if (unmovableCount > 0) {
              response.status(200).json({
                success: true,
                message: `${unmovableCount}/${files.length} files not moved. Unembed them from all workspaces.`,
              });
            } else {
              response.status(200).json({
                success: true,
                message: null,
              });
            }
          })
          .catch((err) => {
            console.error("Error moving files:", err);
            response
              .status(500)
              .json({ success: false, message: "Failed to move some files." });
          });
      } catch (e) {
        console.error(e);
        response
          .status(500)
          .json({ success: false, message: "Failed to move files." });
      }
    }
  );
}

module.exports = { documentEndpoints };
