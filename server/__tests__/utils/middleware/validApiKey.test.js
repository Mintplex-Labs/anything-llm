/* eslint-env jest */
jest.mock("../../../models/systemSettings", () => ({
  SystemSettings: { isMultiUserMode: jest.fn().mockResolvedValue(false) },
}));
jest.mock("../../../models/apiKeys", () => ({
  ApiKey: { getBySecret: jest.fn() },
}));

const { ApiKey } = require("../../../models/apiKeys");
const { validApiKey } = require("../../../utils/middleware/validApiKey");

function run(authorization) {
  const request = {
    header: jest.fn((name) =>
      name === "Authorization" ? authorization : undefined
    ),
  };
  const response = {
    locals: {},
    set: jest.fn().mockReturnThis(),
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  const next = jest.fn();
  return validApiKey(request, response, next).then(() => ({ response, next }));
}

describe("validApiKey", () => {
  beforeEach(() => {
    ApiKey.getBySecret.mockReset();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => jest.restoreAllMocks());

  it("rejects a request without a bearer key with 403", async () => {
    const { response, next } = await run(undefined);
    expect(response.status).toHaveBeenCalledWith(403);
    expect(ApiKey.getBySecret).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects an unknown key with 403", async () => {
    ApiKey.getBySecret.mockResolvedValue(null);
    const { response, next } = await run("Bearer nope");
    expect(ApiKey.getBySecret).toHaveBeenCalledWith("nope");
    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("answers 503, not 403, when the key cannot be checked", async () => {
    ApiKey.getBySecret.mockRejectedValue(
      new Error("Timed out fetching a new connection from the connection pool")
    );
    const { response, next } = await run("Bearer maybe-valid");
    expect(response.status).toHaveBeenCalledWith(503);
    expect(response.set).toHaveBeenCalledWith("Retry-After", "5");
    expect(response.json).toHaveBeenCalledWith({
      error: expect.stringContaining("try again"),
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("lets a valid key through", async () => {
    ApiKey.getBySecret.mockResolvedValue({ id: 1, secret: "valid" });
    const { response, next } = await run("Bearer valid");
    expect(next).toHaveBeenCalled();
    expect(response.status).not.toHaveBeenCalled();
    expect(response.locals.multiUserMode).toBe(false);
  });
});
