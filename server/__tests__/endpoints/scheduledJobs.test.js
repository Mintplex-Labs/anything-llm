/* eslint-env jest */
const express = require("express");
const bodyParser = require("body-parser");

jest.mock("../../models/user", () => ({ User: {} }));
jest.mock("../../models/scheduledJob", () => ({
  ScheduledJob: {
    availableTools: jest.fn(),
    canActivate: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    get: jest.fn(),
    where: jest.fn(),
    delete: jest.fn(),
    isValidCron: jest.fn(),
  },
}));
jest.mock("../../models/scheduledJobRun", () => ({
  ScheduledJobRun: {
    get: jest.fn(),
    where: jest.fn(),
    markRead: jest.fn(),
    continueInThread: jest.fn(),
    kill: jest.fn(),
  },
}));
jest.mock("../../models/telemetry", () => ({
  Telemetry: { sendTelemetry: jest.fn().mockResolvedValue() },
}));
jest.mock("../../utils/middleware/validatedRequest", () => ({
  validatedRequest: (_request, _response, next) => next(),
}));
jest.mock("../../utils/middleware/multiUserProtected", () => ({
  isSingleUserMode: (_request, _response, next) => next(),
}));
jest.mock("../../utils/BackgroundWorkers", () => ({
  BackgroundService: class {
    addScheduledJob() {}
    syncScheduledJob() {}
    removeScheduledJob() {}
    enqueueScheduledJob() {}
    killRun() {}
  },
}));

const { ScheduledJob } = require("../../models/scheduledJob");
const { scheduledJobEndpoints } = require("../../endpoints/scheduledJobs");

const JOB = {
  id: 1,
  name: "Morning report",
  prompt: "Summarize the news",
  schedule: "0 9 * * *",
  tools: null,
};

describe("scheduled job endpoints", () => {
  let server;
  let baseUrl;

  async function call(method, route, body) {
    const response = await fetch(`${baseUrl}${route}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await response.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {}
    return { status: response.status, json };
  }

  beforeAll(async () => {
    const app = express();
    app.use(bodyParser.json());
    scheduledJobEndpoints(app);
    server = await new Promise((resolve) => {
      const listener = app.listen(0, () => resolve(listener));
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  afterAll(async () => {
    if (typeof server.closeAllConnections === "function")
      server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
    ScheduledJob.isValidCron.mockReturnValue(true);
    ScheduledJob.canActivate.mockResolvedValue({
      allowed: true,
      limit: null,
      current: 0,
    });
    ScheduledJob.create.mockResolvedValue({ job: JOB, error: null });
    ScheduledJob.update.mockResolvedValue({ job: JOB, error: null });
  });

  afterEach(() => jest.restoreAllMocks());

  describe("POST /scheduled-jobs/new", () => {
    const validJob = {
      name: JOB.name,
      prompt: JOB.prompt,
      schedule: JOB.schedule,
    };

    it.each([
      ["an object", {}],
      ["a number", 5],
      ["a boolean", true],
      ["a string", "web-scraping"],
      ["an array with a non-string entry", ["web-scraping", 5]],
    ])("rejects tools that are %s", async (_label, tools) => {
      const res = await call("POST", "/scheduled-jobs/new", {
        ...validJob,
        tools,
      });

      expect(res.status).toBe(400);
      expect(res.json).toEqual({
        job: null,
        error: "Tools must be an array of strings",
      });
      expect(ScheduledJob.create).not.toHaveBeenCalled();
    });

    it("accepts an array of tool IDs", async () => {
      const res = await call("POST", "/scheduled-jobs/new", {
        ...validJob,
        tools: ["web-scraping", "create-chart"],
      });

      expect(res.status).toBe(201);
      expect(ScheduledJob.create).toHaveBeenCalledWith(
        expect.objectContaining({ tools: ["web-scraping", "create-chart"] })
      );
    });

    it("accepts a job with no tools", async () => {
      const res = await call("POST", "/scheduled-jobs/new", validJob);

      expect(res.status).toBe(201);
      expect(ScheduledJob.create).toHaveBeenCalledWith(
        expect.objectContaining({ tools: null })
      );
    });
  });

  describe("PUT /scheduled-jobs/:id", () => {
    it.each([
      ["an object", {}],
      ["a number", 5],
      ["a boolean", true],
      ["a string", "web-scraping"],
      ["an array with a non-string entry", ["web-scraping", 5]],
    ])("rejects tools that are %s", async (_label, tools) => {
      const res = await call("PUT", "/scheduled-jobs/1", { tools });

      expect(res.status).toBe(400);
      expect(res.json).toEqual({
        job: null,
        error: "Tools must be an array of strings",
      });
      expect(ScheduledJob.update).not.toHaveBeenCalled();
    });

    it("accepts an array of tool IDs", async () => {
      const res = await call("PUT", "/scheduled-jobs/1", {
        tools: ["web-scraping"],
      });

      expect(res.status).toBe(200);
      expect(ScheduledJob.update).toHaveBeenCalledWith(1, {
        tools: ["web-scraping"],
      });
    });

    it("accepts clearing the tools with null", async () => {
      const res = await call("PUT", "/scheduled-jobs/1", { tools: null });

      expect(res.status).toBe(200);
      expect(ScheduledJob.update).toHaveBeenCalledWith(1, { tools: null });
    });
  });
});
