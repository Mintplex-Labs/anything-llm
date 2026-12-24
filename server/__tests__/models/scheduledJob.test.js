const mockPrisma = {
  scheduled_jobs: { create: jest.fn(), update: jest.fn(), findFirst: jest.fn() },
};
jest.mock("../../utils/prisma", () => mockPrisma);

const { ScheduledJob } = require("../../models/scheduledJob");

describe("ScheduledJob tools validation", () => {
  beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    mockPrisma.scheduled_jobs.create.mockImplementation(async ({ data }) => ({
      id: 1,
      ...data,
    }));
    mockPrisma.scheduled_jobs.update.mockImplementation(
      async ({ where, data }) => ({ id: where.id, ...data })
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  it.each([[null], [undefined], [[]], [["web-scraping"]]])(
    "accepts %p",
    (tools) => {
      expect(ScheduledJob.isValidTools(tools)).toBe(true);
    }
  );

  it.each([[{}], [5], [true], ["web-scraping"], [[5]], [["ok", null]]])(
    "rejects %p",
    (tools) => {
      expect(ScheduledJob.isValidTools(tools)).toBe(false);
    }
  );

  it("create rejects non-array tools without writing", async () => {
    const { job, error } = await ScheduledJob.create({
      name: "test",
      prompt: "test",
      schedule: "0 9 * * *",
      tools: {},
    });
    expect(job).toBeNull();
    expect(error).toBe("Tools must be an array of strings");
    expect(mockPrisma.scheduled_jobs.create).not.toHaveBeenCalled();
  });

  it("update rejects non-string tool entries without writing", async () => {
    const { job, error } = await ScheduledJob.update(1, { tools: [5] });
    expect(job).toBeNull();
    expect(error).toBe("Tools must be an array of strings");
    expect(mockPrisma.scheduled_jobs.update).not.toHaveBeenCalled();
  });

  it("create stores a valid tools array as JSON", async () => {
    const { job, error } = await ScheduledJob.create({
      name: "test",
      prompt: "test",
      schedule: "0 9 * * *",
      tools: ["web-scraping"],
    });
    expect(error).toBeNull();
    expect(job.tools).toBe(JSON.stringify(["web-scraping"]));
  });
});
