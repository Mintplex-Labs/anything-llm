/* eslint-env jest */

jest.mock("../../../models/workspace", () => ({
  Workspace: {
    where: jest.fn(),
    whereWithUser: jest.fn(),
  },
}));

jest.mock("../../../models/workspaceThread", () => ({
  WorkspaceThread: {
    where: jest.fn(),
  },
}));

const { Workspace } = require("../../../models/workspace");
const { WorkspaceThread } = require("../../../models/workspaceThread");
const {
  searchWorkspaceAndThreads,
} = require("../../../utils/helpers/search");

describe("searchWorkspaceAndThreads", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("scopes thread search to accessible workspaces in multi-user mode", async () => {
    const user = { id: 7, role: "default" };
    Workspace.whereWithUser.mockResolvedValue([
      { id: 10, slug: "allowed-ws", name: "Allowed Workspace" },
    ]);
    WorkspaceThread.where.mockImplementation(async (clause) => {
      const allowedIds = clause?.workspace_id?.in || [];
      const allThreads = [
        {
          slug: "t-allowed",
          name: "Quarterly Report",
          workspace_id: 10,
          workspace: { slug: "allowed-ws", name: "Allowed Workspace" },
        },
        {
          slug: "t-revoked",
          name: "Quarterly Secret",
          workspace_id: 20,
          workspace: { slug: "revoked-ws", name: "Revoked Workspace" },
        },
      ];
      return allThreads.filter((t) => allowedIds.includes(t.workspace_id));
    });

    const res = await searchWorkspaceAndThreads("quarterly", user);

    expect(Workspace.whereWithUser).toHaveBeenCalledWith(user);
    expect(WorkspaceThread.where).toHaveBeenCalledWith(
      {
        user_id: 7,
        workspace_id: { in: [10] },
      },
      undefined,
      undefined,
      { workspace: { select: { slug: true, name: true } } }
    );
    expect(res.workspaces).toEqual([]);
    expect(res.threads).toEqual([
      {
        slug: "t-allowed",
        name: "Quarterly Report",
        workspace: { slug: "allowed-ws", name: "Allowed Workspace" },
      },
    ]);
  });

  it("skips querying threads when user has no accessible workspaces", async () => {
    const user = { id: 7, role: "default" };
    Workspace.whereWithUser.mockResolvedValue([]);

    const res = await searchWorkspaceAndThreads("quarterly", user);

    expect(Workspace.whereWithUser).toHaveBeenCalledWith(user);
    expect(WorkspaceThread.where).not.toHaveBeenCalled();
    expect(res).toEqual({ workspaces: [], threads: [] });
  });

  it("searches all workspaces and threads in single-user mode", async () => {
    Workspace.where.mockResolvedValue([
      { id: 1, slug: "alpha-ws", name: "Alpha Workspace" },
    ]);
    WorkspaceThread.where.mockResolvedValue([
      {
        slug: "alpha-thread",
        name: "Alpha Notes",
        workspace: { slug: "alpha-ws", name: "Alpha Workspace" },
      },
    ]);

    const res = await searchWorkspaceAndThreads("alpha", null);

    expect(Workspace.where).toHaveBeenCalledTimes(1);
    expect(WorkspaceThread.where).toHaveBeenCalledWith(
      undefined,
      undefined,
      undefined,
      { workspace: { select: { slug: true, name: true } } }
    );
    expect(res).toEqual({
      workspaces: [{ slug: "alpha-ws", name: "Alpha Workspace" }],
      threads: [
        {
          slug: "alpha-thread",
          name: "Alpha Notes",
          workspace: { slug: "alpha-ws", name: "Alpha Workspace" },
        },
      ],
    });
  });

  it("returns empty results without querying for short or whitespace terms", async () => {
    expect(await searchWorkspaceAndThreads("", { id: 1 })).toEqual({
      workspaces: [],
      threads: [],
    });
    expect(await searchWorkspaceAndThreads("  ab  ", null)).toEqual({
      workspaces: [],
      threads: [],
    });
    expect(Workspace.where).not.toHaveBeenCalled();
    expect(Workspace.whereWithUser).not.toHaveBeenCalled();
    expect(WorkspaceThread.where).not.toHaveBeenCalled();
  });
});
