jest.mock("../../utils/prisma", () => ({
  workspace_threads: {
    create: jest.fn(async ({ data }) => ({ id: 1, ...data })),
  },
}));

const { WorkspaceThread } = require("../../models/workspaceThread");

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("WorkspaceThread.new slug", () => {
  const workspace = { id: 1 };

  it("keeps a custom slug with its casing", async () => {
    const { thread } = await WorkspaceThread.new(workspace, null, {
      slug: "My Thread",
    });
    expect(thread.slug).toBe("My-Thread");
  });

  it("uses a uuid when no slug is given", async () => {
    const { thread } = await WorkspaceThread.new(workspace);
    expect(thread.slug).toMatch(UUID_V4);
  });

  it("uses a uuid when the custom slug has no characters slugify keeps", async () => {
    for (const slug of ["你好", "???", " "]) {
      const { thread } = await WorkspaceThread.new(workspace, null, { slug });
      expect(thread.slug).toMatch(UUID_V4);
    }
  });
});
