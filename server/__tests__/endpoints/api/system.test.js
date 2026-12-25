/* eslint-env jest */
const express = require("express");
const bodyParser = require("body-parser");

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
jest.mock("../../../utils/files/purgeDocument", () => ({
  purgeDocument: jest.fn(async () => {}),
}));

const { purgeDocument } = require("../../../utils/files/purgeDocument");
const { apiSystemEndpoints } = require("../../../endpoints/api/system");

const AUTH = { Authorization: "Bearer valid-key" };

describe("DELETE /v1/system/remove-documents", () => {
  let apiServer;
  let baseUrl;

  async function del(body) {
    const res = await fetch(`${baseUrl}/v1/system/remove-documents`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json", ...AUTH },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {}
    return { status: res.status, json };
  }

  beforeEach(async () => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
    const app = express();
    app.use(bodyParser.text());
    app.use(bodyParser.json());
    const router = express.Router();
    apiSystemEndpoints(router);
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

  it("purges each document path in names", async () => {
    const { status, json } = await del({
      names: ["custom-documents/a.json", "custom-documents/b.json"],
    });
    expect(status).toBe(200);
    expect(json).toEqual({
      success: true,
      message: "Documents removed successfully",
    });
    expect(purgeDocument).toHaveBeenCalledTimes(2);
    expect(purgeDocument).toHaveBeenCalledWith("custom-documents/a.json");
    expect(purgeDocument).toHaveBeenCalledWith("custom-documents/b.json");
  });

  it("returns 400 when names is missing", async () => {
    const { status, json } = await del({});
    expect(status).toBe(400);
    expect(json.success).toBe(false);
    expect(purgeDocument).not.toHaveBeenCalled();
  });

  it("returns 400 when names is a single string instead of an array", async () => {
    const { status, json } = await del({ names: "custom-documents/a.json" });
    expect(status).toBe(400);
    expect(json.success).toBe(false);
    expect(purgeDocument).not.toHaveBeenCalled();
  });
});
