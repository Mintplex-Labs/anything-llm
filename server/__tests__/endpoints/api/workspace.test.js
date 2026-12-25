/* eslint-env jest */
const express = require("express");
const bodyParser = require("body-parser");

process.env.STORAGE_DIR = process.env.STORAGE_DIR || require("os").tmpdir();

jest.mock("../../../utils/middleware/validApiKey", () => ({
  validApiKey: (_request, response, next) => {
    response.locals.workspace = { id: 7, slug: "team" };
    next();
  },
}));
jest.mock("../../../utils/chats/apiChatHandler", () => ({
  ApiChatHandler: {},
}));
jest.mock("../../../models/documents", () => ({
  Document: {
    // Mirrors Prisma's findFirst: a key set to undefined is not a filter.
    get: jest.fn(async (clause) => {
      const docs = [
        { id: 1, workspaceId: 7, docpath: "custom-documents/a.json" },
        { id: 2, workspaceId: 7, docpath: "custom-documents/b.json" },
      ];
      return (
        docs.find((doc) =>
          Object.entries(clause).every(
            ([key, value]) => value === undefined || doc[key] === value
          )
        ) || null
      );
    }),
    update: jest.fn(async (id) => ({ document: { id }, message: null })),
  },
}));

const { Document } = require("../../../models/documents");
const { apiWorkspaceEndpoints } = require("../../../endpoints/api/workspace");

describe("POST /v1/workspace/:slug/update-pin", () => {
  let apiServer;
  let baseUrl;

  async function updatePin(body) {
    const res = await fetch(`${baseUrl}/v1/workspace/team/update-pin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return res.status;
  }

  beforeEach(async () => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
    const app = express();
    app.use(bodyParser.text());
    app.use(bodyParser.json());
    const router = express.Router();
    apiWorkspaceEndpoints(router);
    app.use("/api", router);
    apiServer = await new Promise((resolve) => {
      const s = app.listen(0, () => resolve(s));
    });
    baseUrl = `http://127.0.0.1:${apiServer.address().port}/api`;
  });

  afterEach(async () => {
    await new Promise((resolve) => apiServer.close(resolve));
    jest.restoreAllMocks();
  });

  it("pins the requested document", async () => {
    const status = await updatePin({
      docPath: "custom-documents/b.json",
      pinStatus: true,
    });
    expect(status).toBe(200);
    expect(Document.update).toHaveBeenCalledWith(2, { pinned: true });
  });

  it("answers 404 for a document that is not in the workspace", async () => {
    const status = await updatePin({
      docPath: "custom-documents/missing.json",
      pinStatus: true,
    });
    expect(status).toBe(404);
    expect(Document.update).not.toHaveBeenCalled();
  });

  it("answers 400 and pins nothing when docPath is missing", async () => {
    const status = await updatePin({
      docpath: "custom-documents/b.json",
      pinStatus: true,
    });
    expect(status).toBe(400);
    expect(Document.update).not.toHaveBeenCalled();
  });

  it("answers 400 when pinStatus is not a boolean", async () => {
    const status = await updatePin({
      docPath: "custom-documents/b.json",
      pinStatus: "false",
    });
    expect(status).toBe(400);
    expect(Document.update).not.toHaveBeenCalled();
  });
});
