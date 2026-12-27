/* eslint-env jest */
/**
 * Custom roles: what a role may be called and hold, what happens to its users
 * when it is deleted, and who may give which role to whom.
 */
const mockRoles = [];
const mockUsers = [];
const mockInvites = [];
const matching = (rows, where = {}) =>
  rows.filter((row) =>
    Object.entries(where).every(([key, value]) =>
      value && typeof value === "object" && Array.isArray(value.in)
        ? value.in.includes(row[key])
        : row[key] === value
    )
  );

jest.mock("../../utils/prisma", () => ({
  roles: {
    findUnique: jest.fn(
      async ({ where }) => matching(mockRoles, where)[0] ?? null
    ),
    findFirst: jest.fn(
      async ({ where }) => matching(mockRoles, where)[0] ?? null
    ),
    findMany: jest.fn(async ({ where } = {}) => matching(mockRoles, where)),
    create: jest.fn(async ({ data }) => {
      const record = { id: mockRoles.length + 1, ...data };
      mockRoles.push(record);
      return record;
    }),
    update: jest.fn(async ({ where, data }) =>
      Object.assign(matching(mockRoles, where)[0], data)
    ),
    delete: jest.fn(({ where }) => () => {
      mockRoles.splice(mockRoles.indexOf(matching(mockRoles, where)[0]), 1);
    }),
  },
  users: {
    updateMany: jest.fn(({ where, data }) => () => {
      const hits = matching(mockUsers, where);
      hits.forEach((user) => Object.assign(user, data));
      return { count: hits.length };
    }),
  },
  invites: {
    updateMany: jest.fn(({ where, data }) => () => {
      matching(mockInvites, where).forEach((invite) =>
        Object.assign(invite, data)
      );
      return { count: 0 };
    }),
  },
  // Each operation above returns a function so nothing changes until the
  // transaction runs them together.
  $transaction: jest.fn(async (operations) => operations.map((run) => run())),
}));

const { Role } = require("../../models/role");
const { User } = require("../../models/user");
const {
  PERMISSIONS,
  ALL_PERMISSIONS,
  permissionsFor,
} = require("../../utils/permissions");
const {
  validRoleSelection,
  validCanModify,
} = require("../../utils/helpers/admin");

const admin = { id: 1, role: "admin" };
const manager = { id: 2, role: "manager" };
const basic = { id: 3, role: "default" };
/** A user as the user model returns one with a custom role. */
const custom = (role, permissions) => ({ id: 9, role, permissions });

beforeEach(() => {
  mockRoles.length = 0;
  mockUsers.length = 0;
  mockInvites.length = 0;
  jest.spyOn(console, "error").mockImplementation(() => {});
});

describe("creating a role", () => {
  it("names the role from its label and keeps only known permissions in registry order", async () => {
    const { role, error } = await Role.create({
      label: "  Document Uploader ",
      permissions: [PERMISSIONS.workspacesCreate, PERMISSIONS.documentsManage],
    });
    expect(error).toBeNull();
    expect(role).toMatchObject({
      name: "document-uploader",
      label: "Document Uploader",
      permissions: [PERMISSIONS.workspacesCreate, PERMISSIONS.documentsManage],
    });
  });

  it.each(["admin", "Manager", "default", "All"])(
    "refuses the reserved name %s",
    async (label) => {
      const { role, error } = await Role.create({ label, permissions: [] });
      expect(role).toBeNull();
      expect(error).toMatch(/built-in role/);
    }
  );

  it("refuses a name that is already taken, a name with no letters and an unknown permission", async () => {
    await Role.create({ label: "Uploader", permissions: [] });
    expect((await Role.create({ label: "uploader!" })).error).toMatch(
      /already exists/
    );
    expect((await Role.create({ label: "!!!" })).error).toMatch(/letters/);
    expect(
      (await Role.create({ label: "Other", permissions: ["system.admin"] }))
        .error
    ).toMatch(/Unknown permissions: system.admin/);
  });

  it.each(["Редакторы", "编辑组", "Éditeurs", "संपादक"])(
    "accepts the label %s and can look the role up by its name",
    async (label) => {
      const { role, error } = await Role.create({
        label,
        permissions: [PERMISSIONS.documentsManage],
      });
      expect(error).toBeNull();
      expect(role.label).toBe(label);
      expect(role.name).toMatch(/^role-[0-9a-f]{12}$/);
      expect(await Role.permissionsOf(role.name)).toEqual([
        PERMISSIONS.documentsManage,
      ]);
    }
  );

  it("tells apart labels that differ only in their non-Latin part", async () => {
    expect((await Role.create({ label: "编辑组 10" })).error).toBeNull();
    expect((await Role.create({ label: "翻译组 10" })).error).toBeNull();
  });

  it("refuses a non-Latin label that differs only in case or punctuation", async () => {
    await Role.create({ label: "Редакторы" });
    expect((await Role.create({ label: "редакторы!" })).error).toMatch(
      /already exists/
    );
  });

  it("keeps the name when the label changes", async () => {
    const { role } = await Role.create({ label: "Uploader", permissions: [] });
    const { role: updated } = await Role.update(role.id, {
      label: "Librarian",
      permissions: [PERMISSIONS.documentsManage],
    });
    expect(updated).toMatchObject({
      name: "uploader",
      label: "Librarian",
      permissions: [PERMISSIONS.documentsManage],
    });
  });

  it("frees the old label of a renamed role for a new role", async () => {
    const { role } = await Role.create({ label: "Reviewers" });
    await Role.update(role.id, { label: "Auditors" });
    const { role: created, error } = await Role.create({ label: "Reviewers" });
    expect(error).toBeNull();
    expect(created.label).toBe("Reviewers");
    expect(Role.isValidName(created.name)).toBe(true);
    expect(created.name).toMatch(/^[0-9a-f-]{36}$/);
    expect((await Role.create({ label: "Reviewers" })).error).toBe(
      'A role named "Reviewers" already exists'
    );
  });

  it("refuses to rename a role to the label of another role but lets it keep its own", async () => {
    await Role.create({ label: "Docs Curator" });
    const { role } = await Role.create({ label: "Field Team" });
    expect((await Role.update(role.id, { label: "docs curator!" })).error).toBe(
      'A role named "Docs Curator" already exists'
    );
    expect(
      (await Role.update(role.id, { label: "field team" })).error
    ).toBeNull();
  });

  it.each(["admin", "Manager", "default", "All", "Admin!", "!!!", "a!"])(
    "refuses to rename a role to the reserved or invalid label %s",
    async (badLabel) => {
      const { role } = await Role.create({ label: "Reviewers" });
      const { role: updated, error } = await Role.update(role.id, {
        label: badLabel,
      });
      expect(updated).toBeNull();
      expect(error).toMatch(/built-in role/);
      expect((await Role.get({ id: role.id })).label).toBe("Reviewers");
    }
  );

  it("allows renaming a role to a valid non-Latin label", async () => {
    const { role } = await Role.create({ label: "Reviewers" });
    const { role: updated, error } = await Role.update(role.id, {
      label: "编辑组",
    });
    expect(error).toBeNull();
    expect(updated.label).toBe("编辑组");
    expect(updated.name).toBe("reviewers");
  });
});

describe("deleting a role", () => {
  it("moves its users to default, clears it from invites and leaves other users alone", async () => {
    const { role } = await Role.create({ label: "Uploader", permissions: [] });
    mockUsers.push(
      { id: 1, role: "uploader" },
      { id: 2, role: "uploader" },
      { id: 3, role: "manager" }
    );
    mockInvites.push({ id: 1, role: "uploader" });

    expect(await Role.delete(role.id)).toEqual({
      success: true,
      movedUsers: 2,
      error: null,
    });
    expect(mockUsers.map((user) => user.role)).toEqual([
      "default",
      "default",
      "manager",
    ]);
    expect(mockInvites[0].role).toBeNull();
    expect(await Role.exists("uploader")).toBe(false);
  });
});

describe("the labels of roles", () => {
  it("gives the current label of each custom role and leaves out other names", async () => {
    const { role } = await Role.create({ label: "Редакторы" });
    await Role.create({ label: "Docs Curator" });
    expect(
      await Role.labelsByName([role.name, "docs-curator", "admin", "gone"])
    ).toEqual({ [role.name]: "Редакторы", "docs-curator": "Docs Curator" });
  });
});

describe("the permissions a user holds", () => {
  it("reads a custom role's permissions from the database", async () => {
    await Role.create({
      label: "Uploader",
      permissions: [PERMISSIONS.documentsManage],
    });
    const [user] = await User.withPermissions([{ id: 5, role: "uploader" }]);
    expect(permissionsFor(user)).toEqual([PERMISSIONS.documentsManage]);
  });

  it("gives none to a user whose role no longer exists", async () => {
    const [user] = await User.withPermissions([{ id: 5, role: "gone" }]);
    expect(permissionsFor(user)).toEqual([]);
  });

  it("ignores a permissions list on a built-in role and unknown entries on a custom one", () => {
    expect(
      permissionsFor({ role: "default", permissions: ALL_PERMISSIONS })
    ).toEqual([PERMISSIONS.documentsAttach]);
    expect(
      permissionsFor(custom("uploader", ["system.admin", "documents.manage"]))
    ).toEqual([PERMISSIONS.documentsManage]);
  });

  it("only accepts a role that exists when saving a user", async () => {
    await Role.create({ label: "Uploader", permissions: [] });
    await expect(User.validRole("uploader")).resolves.toBe("uploader");
    await expect(User.validRole("manager")).resolves.toBe("manager");
    await expect(User.validRole("nobody")).rejects.toThrow(/No role named/);
    await expect(User.validRole("Not A Name")).rejects.toThrow(/Invalid role/);
  });
});

describe("who may give which role", () => {
  beforeEach(async () => {
    await Role.create({
      label: "Uploader",
      permissions: [PERMISSIONS.documentsManage],
    });
    await Role.create({
      label: "People",
      permissions: [PERMISSIONS.usersManage, PERMISSIONS.invitesManage],
    });
  });
  const people = custom("people", [
    PERMISSIONS.usersManage,
    PERMISSIONS.invitesManage,
  ]);
  const valid = async (user, role) =>
    (await validRoleSelection(user, { role })).valid;

  it("lets an admin give any role", async () => {
    for (const role of ["admin", "manager", "default", "uploader"])
      expect(await valid(admin, role)).toBe(true);
  });

  it("lets a manager give every role but admin, as before", async () => {
    expect(await valid(manager, "manager")).toBe(true);
    expect(await valid(manager, "default")).toBe(true);
    expect(await valid(manager, "uploader")).toBe(true);
    expect(await valid(manager, "admin")).toBe(false);
    expect(await valid(manager, "no-such-role")).toBe(false);
  });

  it("stops a manager giving a role that holds a system administration permission", async () => {
    await Role.create({
      label: "Providers",
      permissions: [PERMISSIONS.aiProvidersManage],
    });
    expect(await valid(manager, "providers")).toBe(false);
    expect(await valid(admin, "providers")).toBe(true);
    expect(
      validCanModify(
        manager,
        custom("providers", [PERMISSIONS.aiProvidersManage])
      ).valid
    ).toBe(false);
  });

  it("lets a custom role give only roles that hold no more than it does", async () => {
    expect(await valid(people, "default")).toBe(true);
    expect(await valid(people, "people")).toBe(true);
    expect(await valid(people, "uploader")).toBe(false);
    expect(await valid(people, "manager")).toBe(false);
    expect(await valid(people, "admin")).toBe(false);
  });

  it("refuses anyone who does not manage users", async () => {
    const uploader = custom("uploader", [PERMISSIONS.documentsManage]);
    expect(await validRoleSelection(basic, { role: "default" })).toEqual({
      valid: false,
      error: "Invalid condition for caller.",
    });
    expect(await valid(uploader, "default")).toBe(false);
  });

  it("does not count what every default user holds", async () => {
    // `people` cannot attach files itself, yet it can still create and
    // change default users, who can.
    expect(permissionsFor(people)).not.toContain(PERMISSIONS.documentsAttach);
    expect(await valid(people, "default")).toBe(true);
    expect(validCanModify(people, basic).valid).toBe(true);
  });

  it("skips the check when the role is not being changed", async () => {
    expect(await validRoleSelection(basic, { bio: "hi" })).toEqual({
      valid: true,
      error: null,
    });
  });
});

describe("who may change which user", () => {
  const people = custom("people", [PERMISSIONS.usersManage]);
  const uploader = custom("uploader", [PERMISSIONS.documentsManage]);
  const can = (user, target) => validCanModify(user, target).valid;

  it("keeps the built-in rules", () => {
    expect(can(admin, admin)).toBe(true);
    expect(can(admin, manager)).toBe(true);
    expect(can(manager, manager)).toBe(true);
    expect(can(manager, basic)).toBe(true);
    expect(can(manager, admin)).toBe(false);
    expect(can(basic, basic)).toBe(false);
  });

  it("lets a manager change any custom role user", () => {
    expect(can(manager, uploader)).toBe(true);
  });

  it("lets a custom role change only users who hold no more than it does", () => {
    expect(can(people, basic)).toBe(true);
    expect(can(people, people)).toBe(true);
    expect(can(people, uploader)).toBe(false);
    expect(can(people, manager)).toBe(false);
    expect(can(people, admin)).toBe(false);
    expect(can(uploader, basic)).toBe(false);
  });
});
