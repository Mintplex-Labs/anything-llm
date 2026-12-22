process.env.STORAGE_DIR = __dirname;
process.env.NODE_ENV = "test";

const { SystemSettings } = require("../../../models/systemSettings");
jest.mock("../../../models/systemSettings");

const migrateScheduledJobsSkill = require("../../../utils/boot/migrateScheduledJobsSkill");

// Skill lists are written as csv and stored as a JSON array, like the real validator.
function mockSettings(initial = {}) {
  const store = { ...initial };
  SystemSettings.getValueOrFallback = jest.fn(
    async ({ label }, fallback) => store[label] ?? fallback
  );
  SystemSettings._updateSettings = jest.fn(async (updates) => {
    for (const [key, value] of Object.entries(updates))
      store[key] = JSON.stringify(value.split(",").filter(Boolean));
    return { success: true, error: null };
  });
  return store;
}

describe("migrateScheduledJobsSkill", () => {
  let logSpy;
  beforeEach(() => {
    jest.clearAllMocks();
    logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });
  afterEach(() => jest.restoreAllMocks());

  it("swaps the old skill name for the grouped skill and keeps the other skills", async () => {
    const store = mockSettings({
      default_agent_skills: JSON.stringify([
        "create-chart",
        "create-scheduled-job",
        "sql-agent",
      ]),
    });

    expect(await migrateScheduledJobsSkill()).toBe(true);
    expect(JSON.parse(store.default_agent_skills)).toEqual([
      "create-chart",
      "scheduled-jobs-agent",
      "sql-agent",
    ]);
    expect(logSpy).toHaveBeenCalledTimes(1);
  });

  it("does not list the grouped skill twice when both names are enabled", async () => {
    const store = mockSettings({
      default_agent_skills: JSON.stringify([
        "scheduled-jobs-agent",
        "create-scheduled-job",
      ]),
    });

    expect(await migrateScheduledJobsSkill()).toBe(true);
    expect(JSON.parse(store.default_agent_skills)).toEqual([
      "scheduled-jobs-agent",
    ]);
  });

  it("leaves the setting alone when the old skill was not enabled", async () => {
    mockSettings({ default_agent_skills: JSON.stringify(["create-chart"]) });

    expect(await migrateScheduledJobsSkill()).toBe(false);
    expect(SystemSettings._updateSettings).not.toHaveBeenCalled();
  });

  it("does nothing on the boots after the swap", async () => {
    mockSettings({
      default_agent_skills: JSON.stringify(["create-scheduled-job"]),
    });

    expect(await migrateScheduledJobsSkill()).toBe(true);
    expect(await migrateScheduledJobsSkill()).toBe(false);
    expect(SystemSettings._updateSettings).toHaveBeenCalledTimes(1);
  });
});
