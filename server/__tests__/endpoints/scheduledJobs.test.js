/* eslint-env jest, node */
jest.mock("../../models/scheduledJob", () => ({
  ScheduledJob: { availableTools: jest.fn() },
}));
jest.mock("../../models/scheduledJobRun", () => ({}));
jest.mock("../../models/telemetry", () => ({}));
jest.mock("../../utils/BackgroundWorkers", () => ({
  BackgroundService: jest.fn(),
}));
jest.mock("../../utils/middleware/validatedRequest", () => ({}));
jest.mock("../../utils/middleware/multiUserProtected", () => ({}));
jest.mock("../../utils/http", () => ({}));

const { ScheduledJob } = require("../../models/scheduledJob");
const { scheduledJobEndpoints } = require("../../endpoints/scheduledJobs");

describe("GET /scheduled-jobs/available-tools", () => {
  afterEach(() => jest.restoreAllMocks());

  it("sends a single JSON response when the catalog fails and serves later requests", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const app = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    };
    scheduledJobEndpoints(app);
    const [, , handler] = app.get.mock.calls.find(
      ([path]) => path === "/scheduled-jobs/available-tools"
    );
    const tools = [{ name: "search" }];
    ScheduledJob.availableTools
      .mockRejectedValueOnce(new Error("Catalog unavailable"))
      .mockResolvedValueOnce(tools);

    for (const [status, expected] of [
      [500, []],
      [200, tools],
    ]) {
      const response = { status: jest.fn().mockReturnThis(), json: jest.fn() };
      await handler({}, response);

      expect(response.status).toHaveBeenCalledWith(status);
      expect(response.json).toHaveBeenCalledTimes(1);
      expect(response.json).toHaveBeenCalledWith({ tools: expected });
    }
  });
});
