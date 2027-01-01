jest.mock("../../utils/prisma", () => ({
  slash_command_presets: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    delete: jest.fn(),
  },
}));

const prisma = require("../../utils/prisma");
const { SlashCommandPresets } = require("../../models/slashCommandsPresets");

const db = prisma.slash_command_presets;

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => jest.restoreAllMocks());

describe("SlashCommandPresets.formatCommand", () => {
  it("returns a random command for empty or single character input", () => {
    expect(SlashCommandPresets.formatCommand()).toMatch(/^\/[0-9a-f]{8}$/);
    expect(SlashCommandPresets.formatCommand("")).toMatch(/^\/[0-9a-f]{8}$/);
    expect(SlashCommandPresets.formatCommand("/")).toMatch(/^\/[0-9a-f]{8}$/);
  });

  it("adds a leading slash and lowercases", () => {
    expect(SlashCommandPresets.formatCommand("plain")).toBe("/plain");
    expect(SlashCommandPresets.formatCommand("/Reset-All")).toBe("/reset-all");
  });

  it("preserves non-ASCII letters, combining marks and digits", () => {
    expect(SlashCommandPresets.formatCommand("/总结")).toBe("/总结");
    expect(SlashCommandPresets.formatCommand("/Résumé2")).toBe("/résumé2");
    expect(SlashCommandPresets.formatCommand("/सारांश")).toBe("/सारांश");
    expect(SlashCommandPresets.formatCommand("/สรุป")).toBe("/สรุป");
  });

  it("keeps distinct non-ASCII commands distinct", () => {
    expect(SlashCommandPresets.formatCommand("/总结")).not.toBe(
      SlashCommandPresets.formatCommand("/翻译")
    );
  });

  it("normalizes spaces and punctuation to hyphens", () => {
    expect(SlashCommandPresets.formatCommand("/my cmd!")).toBe("/my-cmd-");
    expect(SlashCommandPresets.formatCommand("/a_b-c")).toBe("/a_b-c");
  });
});

describe("SlashCommandPresets.get", () => {
  it("returns the matching preset", async () => {
    db.findFirst.mockResolvedValue({ id: 1 });
    expect(await SlashCommandPresets.get({ id: 1 })).toEqual({ id: 1 });
    expect(db.findFirst).toHaveBeenCalledWith({ where: { id: 1 } });
  });

  it("returns null when nothing matches", async () => {
    db.findFirst.mockResolvedValue(undefined);
    expect(await SlashCommandPresets.get()).toBeNull();
    expect(db.findFirst).toHaveBeenCalledWith({ where: {} });
  });

  it("returns null when the query fails", async () => {
    db.findFirst.mockRejectedValue(new Error("db down"));
    expect(await SlashCommandPresets.get({ id: 1 })).toBeNull();
  });
});

describe("SlashCommandPresets.where", () => {
  it("passes the clause and limit", async () => {
    db.findMany.mockResolvedValue([{ id: 1 }]);
    expect(await SlashCommandPresets.where({ userId: 2 }, 5)).toEqual([
      { id: 1 },
    ]);
    expect(db.findMany).toHaveBeenCalledWith({
      where: { userId: 2 },
      take: 5,
    });
  });

  it("does not limit results when no limit is given", async () => {
    db.findMany.mockResolvedValue([]);
    await SlashCommandPresets.where();
    expect(db.findMany).toHaveBeenCalledWith({ where: {}, take: undefined });
  });

  it("returns an empty list when the query fails", async () => {
    db.findMany.mockRejectedValue(new Error("db down"));
    expect(await SlashCommandPresets.where({})).toEqual([]);
  });
});

describe("SlashCommandPresets.create", () => {
  const data = { command: "/总结", prompt: "summarize", description: "d" };

  it("returns the existing preset instead of creating a duplicate", async () => {
    db.findFirst.mockResolvedValue({ id: 9, command: "/总结" });
    expect(await SlashCommandPresets.create("3", data)).toEqual({
      id: 9,
      command: "/总结",
    });
    expect(db.findFirst).toHaveBeenCalledWith({
      where: { userId: 3, command: "/总结" },
    });
    expect(db.create).not.toHaveBeenCalled();
  });

  it("creates a single-user preset with uid 0 and a null userId", async () => {
    db.findFirst.mockResolvedValue(null);
    db.create.mockResolvedValue({ id: 1 });
    expect(await SlashCommandPresets.create(null, data)).toEqual({ id: 1 });
    expect(db.findFirst).toHaveBeenCalledWith({
      where: { userId: null, command: "/总结" },
    });
    expect(db.create).toHaveBeenCalledWith({
      data: { ...data, uid: 0, userId: null },
    });
  });

  it("creates a multi-user preset keyed to the numeric user id", async () => {
    db.findFirst.mockResolvedValue(null);
    db.create.mockResolvedValue({ id: 2 });
    await SlashCommandPresets.create("7", data);
    expect(db.create).toHaveBeenCalledWith({
      data: { ...data, uid: 7, userId: 7 },
    });
  });

  it("returns null when creation fails", async () => {
    db.findFirst.mockResolvedValue(null);
    db.create.mockRejectedValue(new Error("unique constraint"));
    expect(await SlashCommandPresets.create(null, data)).toBeNull();
  });

  it("creates a single-user preset when called without arguments", async () => {
    db.findFirst.mockResolvedValue(null);
    db.create.mockResolvedValue({ id: 3 });
    await SlashCommandPresets.create();
    expect(db.create).toHaveBeenCalledWith({ data: { uid: 0, userId: null } });
  });
});

describe("SlashCommandPresets.getUserPresets", () => {
  const row = {
    id: 1,
    uid: 4,
    userId: 4,
    command: "/a",
    prompt: "p",
    description: "d",
    createdAt: new Date(),
  };

  it("returns only the public fields of the user's presets", async () => {
    db.findMany.mockResolvedValue([row]);
    expect(await SlashCommandPresets.getUserPresets("4")).toEqual([
      { id: 1, command: "/a", prompt: "p", description: "d" },
    ]);
    expect(db.findMany).toHaveBeenCalledWith({
      where: { userId: 4 },
      orderBy: { createdAt: "asc" },
    });
  });

  it("looks up single-user presets when no user is given", async () => {
    db.findMany.mockResolvedValue([]);
    expect(await SlashCommandPresets.getUserPresets()).toEqual([]);
    expect(db.findMany).toHaveBeenCalledWith({
      where: { userId: null },
      orderBy: { createdAt: "asc" },
    });
  });

  it("returns an empty list when the query fails", async () => {
    db.findMany.mockRejectedValue(new Error("db down"));
    expect(await SlashCommandPresets.getUserPresets(4)).toEqual([]);
  });
});

describe("SlashCommandPresets.update", () => {
  it("updates the preset by numeric id", async () => {
    db.update.mockResolvedValue({ id: 5, prompt: "new" });
    expect(await SlashCommandPresets.update("5", { prompt: "new" })).toEqual({
      id: 5,
      prompt: "new",
    });
    expect(db.update).toHaveBeenCalledWith({
      where: { id: 5 },
      data: { prompt: "new" },
    });
  });

  it("returns null when the update fails", async () => {
    db.update.mockRejectedValue(new Error("not found"));
    expect(await SlashCommandPresets.update(5, {})).toBeNull();
  });

  it("sends an empty update when called without arguments", async () => {
    db.update.mockResolvedValue(null);
    await SlashCommandPresets.update();
    expect(db.update).toHaveBeenCalledWith({ where: { id: 0 }, data: {} });
  });
});

describe("SlashCommandPresets.delete", () => {
  it("deletes the preset by numeric id", async () => {
    db.delete.mockResolvedValue({});
    expect(await SlashCommandPresets.delete("5")).toBe(true);
    expect(db.delete).toHaveBeenCalledWith({ where: { id: 5 } });
  });

  it("returns false when the delete fails", async () => {
    db.delete.mockRejectedValue(new Error("not found"));
    expect(await SlashCommandPresets.delete(5)).toBe(false);
  });

  it("targets id 0 when called without an id", async () => {
    db.delete.mockResolvedValue({});
    await SlashCommandPresets.delete();
    expect(db.delete).toHaveBeenCalledWith({ where: { id: 0 } });
  });
});

describe("SlashCommandPresets.migrateToMultiUser", () => {
  it("assigns every single-user preset to the admin", async () => {
    db.updateMany.mockResolvedValue({ count: 2 });
    await SlashCommandPresets.migrateToMultiUser(1);
    expect(db.updateMany).toHaveBeenCalledWith({
      where: { userId: null },
      data: { userId: 1, uid: 1 },
    });
  });

  it("does not throw when the migration fails", async () => {
    db.updateMany.mockRejectedValue(new Error("db down"));
    await expect(
      SlashCommandPresets.migrateToMultiUser(1)
    ).resolves.toBeUndefined();
  });
});
