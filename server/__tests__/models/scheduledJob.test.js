/* eslint-env jest */
process.env.STORAGE_DIR = __dirname;
process.env.NODE_ENV = "test";

jest.mock("../../utils/prisma", () => ({}));
jest.mock("../../utils/agents/imported", () => ({
  listImportedPlugins: jest.fn().mockReturnValue([]),
}));
jest.mock("../../utils/agentFlows", () => ({
  AgentFlows: { listFlows: jest.fn().mockReturnValue([]) },
}));
jest.mock("../../utils/MCP", () =>
  jest.fn().mockImplementation(() => ({
    servers: jest.fn().mockResolvedValue([]),
  }))
);
jest.mock("../../utils/agents/aibitat/plugins/sql-agent/SQLConnectors", () => ({
  listSQLConnections: jest.fn().mockResolvedValue([]),
}));

const { ScheduledJob } = require("../../models/scheduledJob");
const AgentPlugins = require("../../utils/agents/aibitat/plugins");
const {
  GmailBridge,
} = require("../../utils/agents/aibitat/plugins/gmail/lib");
const {
  GoogleCalendarBridge,
} = require("../../utils/agents/aibitat/plugins/google-calendar/lib");
const {
  OutlookBridge,
} = require("../../utils/agents/aibitat/plugins/outlook/lib");

describe("ScheduledJob.availableTools", () => {
  beforeEach(() => {
    jest.spyOn(GmailBridge, "getConfig").mockResolvedValue({});
    jest.spyOn(GoogleCalendarBridge, "getConfig").mockResolvedValue({});
    jest.spyOn(OutlookBridge, "getConfig").mockResolvedValue({});
  });
  afterEach(() => jest.restoreAllMocks());

  it("offers none of the scheduled job tools, so a job cannot create or run jobs", async () => {
    const { name, plugin } = AgentPlugins.scheduledJobsAgent;
    const blocked = [
      name,
      ...plugin.flatMap((tool) => [tool.name, `${name}#${tool.name}`]),
    ];

    const catalog = await ScheduledJob.availableTools();
    const ids = catalog.flatMap((category) => [
      category.category,
      ...category.items.map((item) => item.id),
    ]);

    expect(ids.length).toBeGreaterThan(0);
    expect(ids.filter((id) => blocked.includes(id))).toEqual([]);
  });
});
