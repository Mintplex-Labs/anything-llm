/* eslint-env jest */
const express = require("express");
const bodyParser = require("body-parser");
const os = require("os");

process.env.STORAGE_DIR = os.tmpdir();

jest.mock("../../../models/systemSettings", () => ({
  SystemSettings: { isMultiUserMode: jest.fn().mockResolvedValue(false) },
}));
jest.mock("../../../models/apiKeys", () => ({
  ApiKey: {
    ...jest.requireActual("../../../models/apiKeys").ApiKey,
    getBySecret: jest.fn(async (secret) =>
      secret === "valid-key" ? { id: 1, secret } : null
    ),
  },
}));
jest.mock("../../../models/documents", () => ({
  Document: { where: jest.fn(async () => []) },
}));

const fs = require("fs");
const { Document } = require("../../../models/documents");
const { apiDocumentEndpoints } = require("../../../endpoints/api/document");

describe("POST /v1/document/move-files", () => {
  let apiServer;
  let baseUrl;

  async function moveFiles(body) {
    const res = await fetch(`${baseUrl}/v1/document/move-files`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer valid-key",
      },
      body: JSON.stringify(body),
    });
    return { status: res.status, json: await res.json() };
  }

  beforeEach(async () => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
    const app = express();
    app.use(bodyParser.text());
    app.use(bodyParser.json());
    const router = express.Router();
    apiDocumentEndpoints(router);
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

  it("moves the given files", async () => {
    const rename = jest
      .spyOn(fs, "rename")
      .mockImplementation((_from, _to, cb) => cb(null));
    const { status, json } = await moveFiles({
      files: [
        {
          from: "custom-documents/a.json",
          to: "folder/a.json",
        },
      ],
    });
    expect(status).toBe(200);
    expect(json).toEqual({ success: true, message: null });
    expect(rename).toHaveBeenCalledTimes(1);
  });

  it("answers 400 when files is missing", async () => {
    const { status, json } = await moveFiles({});
    expect(status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.message).toMatch(/files/);
    expect(Document.where).not.toHaveBeenCalled();
  });

  it("answers 400 when files is not an array", async () => {
    const { status } = await moveFiles({
      files: { from: "custom-documents/a.json", to: "folder/a.json" },
    });
    expect(status).toBe(400);
    expect(Document.where).not.toHaveBeenCalled();
  });

  it("answers 400 when an entry is not an object", async () => {
    const { status } = await moveFiles({ files: [null] });
    expect(status).toBe(400);
    expect(Document.where).not.toHaveBeenCalled();
  });
});
