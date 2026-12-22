const { SystemPromptVariables } = require("../../models/systemPromptVariables");
const prisma = require("../../utils/prisma");

const mockUser = {
  id: 1,
  username: "john.doe",
  bio: "I am a test user",
};

const mockWorkspace = {
  id: 1,
  name: "Test Workspace",
  slug: 'test-workspace',
};

const mockSystemPromptVariables = [
  {
    id: 1,
    key: "mystaticvariable",
    value: "AnythingLLM testing runtime",
    description: "A test variable",
    type: "static",
    userId: null,
  },
];

describe("SystemPromptVariables.expandSystemPromptVariables", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock just the Prisma actions since that is what is used by default values
    prisma.system_prompt_variables.findMany = jest.fn().mockResolvedValue(mockSystemPromptVariables);
    prisma.workspaces.findUnique = jest.fn().mockResolvedValue(mockWorkspace);
    prisma.users.findUnique = jest.fn().mockResolvedValue(mockUser);
  });

  it("should expand user-defined system prompt variables", async () => {
    const variables = await SystemPromptVariables.expandSystemPromptVariables("Hello {mystaticvariable}");
    expect(variables).toBe(`Hello ${mockSystemPromptVariables[0].value}`);
  });

  it("should expand the datetime system prompt variable", async () => {
    const variables = await SystemPromptVariables.expandSystemPromptVariables("Current datetime: {datetime}");
    expect(variables).toContain("Current datetime: ");
    expect(variables).not.toContain("{datetime}");
  });

  it("should expand workspace-defined system prompt variables", async () => {
    const variables = await SystemPromptVariables.expandSystemPromptVariables("Hello {workspace.name}", null, mockWorkspace.id);
    expect(variables).toBe(`Hello ${mockWorkspace.name}`);
  });

  it("should expand user-defined system prompt variables", async () => {
    const variables = await SystemPromptVariables.expandSystemPromptVariables("Hello {user.name}", mockUser.id);
    expect(variables).toBe(`Hello ${mockUser.username}`);
  });

  it("should work with any combination of variables", async () => {
    const variables = await SystemPromptVariables.expandSystemPromptVariables("Hello {mystaticvariable} {workspace.name} {user.name}", mockUser.id, mockWorkspace.id);
    expect(variables).toBe(`Hello ${mockSystemPromptVariables[0].value} ${mockWorkspace.name} ${mockUser.username}`);
  });

  it('should fail gracefully with invalid variables that are undefined for any reason', async () => {
    // Undefined sub-fields on valid classes are push to a placeholder [Class prop]. This is expected behavior.
    const variables = await SystemPromptVariables.expandSystemPromptVariables("Hello {invalid.variable} {user.password} the current user is {user.name} on workspace id #{workspace.id}", null, null);
    expect(variables).toBe("Hello {invalid.variable} [User password] the current user is [User name] on workspace id #[Workspace ID]");
  });

  it("preserves $$ and $& in static variable values (String.replace specials)", async () => {
    prisma.system_prompt_variables.findMany = jest.fn().mockResolvedValue([
      {
        id: 2,
        key: "dollars",
        value: "cost is $$5 and matched $& here",
        description: "dollar specials",
        type: "static",
        userId: null,
      },
    ]);
    const out = await SystemPromptVariables.expandSystemPromptVariables(
      "Invoice {dollars}"
    );
    expect(out).toBe("Invoice cost is $$5 and matched $& here");
  });

  it("preserves $` and $' in static variable values", async () => {
    prisma.system_prompt_variables.findMany = jest.fn().mockResolvedValue([
      {
        id: 3,
        key: "ticks",
        value: "before $` after $'",
        description: "tick specials",
        type: "static",
        userId: null,
      },
    ]);
    const out = await SystemPromptVariables.expandSystemPromptVariables(
      "X {ticks} Y"
    );
    expect(out).toBe("X before $` after $' Y");
  });

  it("preserves $ specials in default user and workspace variable values", async () => {
    prisma.users.findUnique = jest.fn().mockResolvedValue({
      ...mockUser,
      username: "$&john",
      bio: "I charge $$50/hr, $` and $' included",
    });
    prisma.workspaces.findUnique = jest.fn().mockResolvedValue({
      ...mockWorkspace,
      name: "Team $& Co",
    });
    const out = await SystemPromptVariables.expandSystemPromptVariables(
      "{user.name} | {user.bio} | {workspace.name}",
      mockUser.id,
      mockWorkspace.id
    );
    expect(out).toBe(
      "$&john | I charge $$50/hr, $` and $' included | Team $& Co"
    );
  });

  it("does not expand placeholders inside inserted user values", async () => {
    prisma.users.findUnique = jest.fn().mockResolvedValue({
      ...mockUser,
      bio: "see {workspace.name}",
    });
    const out = await SystemPromptVariables.expandSystemPromptVariables(
      "{user.bio} | in {workspace.name}",
      mockUser.id,
      mockWorkspace.id
    );
    expect(out).toBe(`see {workspace.name} | in ${mockWorkspace.name}`);
  });

  it("does not expand placeholders inside inserted static values", async () => {
    prisma.system_prompt_variables.findMany = jest.fn().mockResolvedValue([
      {
        id: 4,
        key: "greeting",
        value: "Hi {user.name}",
        description: "nested placeholder",
        type: "static",
        userId: null,
      },
    ]);
    const out = await SystemPromptVariables.expandSystemPromptVariables(
      "{greeting} | {user.name}",
      mockUser.id
    );
    expect(out).toBe(`Hi {user.name} | ${mockUser.username}`);
  });

  it("expands the same placeholder used more than once", async () => {
    const out = await SystemPromptVariables.expandSystemPromptVariables(
      "{user.name} and {user.name} in {workspace.name}",
      mockUser.id,
      mockWorkspace.id
    );
    expect(out).toBe(
      `${mockUser.username} and ${mockUser.username} in ${mockWorkspace.name}`
    );
    expect(prisma.users.findUnique).toHaveBeenCalledTimes(1);
  });

  it("does not expand a user value that references its own placeholder", async () => {
    prisma.users.findUnique = jest.fn().mockResolvedValue({
      ...mockUser,
      bio: "x{user.bio}",
    });
    const out = await SystemPromptVariables.expandSystemPromptVariables(
      "{user.bio} {user.bio}",
      mockUser.id
    );
    expect(out).toBe("x{user.bio} x{user.bio}");
  });

  it("leaves unknown placeholders inside inserted static values as-is", async () => {
    prisma.system_prompt_variables.findMany = jest.fn().mockResolvedValue([
      {
        id: 5,
        key: "wrapper",
        value: "{unknownvariable}",
        description: "unknown nested placeholder",
        type: "static",
        userId: null,
      },
    ]);
    const out = await SystemPromptVariables.expandSystemPromptVariables(
      "{wrapper} {unknownvariable}"
    );
    expect(out).toBe("{unknownvariable} {unknownvariable}");
  });

  it("expands placeholders written inside other braces", async () => {
    const out = await SystemPromptVariables.expandSystemPromptVariables(
      'Reply as JSON: {"user": "{user.name}", "workspace": "{workspace.name}"}',
      mockUser.id,
      mockWorkspace.id
    );
    expect(out).toBe(
      `Reply as JSON: {"user": "${mockUser.username}", "workspace": "${mockWorkspace.name}"}`
    );
  });

  it("expands a placeholder that follows an unclosed brace", async () => {
    const out = await SystemPromptVariables.expandSystemPromptVariables(
      "Never output a lone { character. You run in {mystaticvariable}"
    );
    expect(out).toBe(
      `Never output a lone { character. You run in ${mockSystemPromptVariables[0].value}`
    );
  });
});

describe("SystemPromptVariables key validation", () => {
  const RESERVED_ERROR = "Key cannot overwrite a reserved system variable";
  const DUPLICATE_ERROR = "System prompt variable with this key already exists";
  const reservedKeys = SystemPromptVariables.DEFAULT_VARIABLES.filter((v) =>
    /^[a-zA-Z0-9_]+$/.test(v.key)
  ).map((v) => v.key);

  const records = {
    my_var: { id: 1, key: "my_var", value: "original", description: null },
    other_var: { id: 2, key: "other_var", value: "other", description: null },
    date: { id: 3, key: "date", value: "legacy", description: null },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Lookup by id (used by update) returns the record being edited.
    jest
      .spyOn(prisma.system_prompt_variables, "findFirst")
      .mockImplementation(
        async ({ where }) =>
          Object.values(records).find((r) => r.id === where.id) ?? null
      );
    // Lookup by key (used by this.get) returns whichever record holds that key.
    jest
      .spyOn(prisma.system_prompt_variables, "findUnique")
      .mockImplementation(async ({ where }) => records[where.key] ?? null);
    jest
      .spyOn(prisma.system_prompt_variables, "create")
      .mockImplementation(async ({ data }) => ({ id: 99, ...data }));
    jest
      .spyOn(prisma.system_prompt_variables, "update")
      .mockImplementation(async ({ where, data }) => ({
        id: where.id,
        ...data,
      }));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("derives the expected reserved keys from DEFAULT_VARIABLES", () => {
    expect(reservedKeys).toEqual(
      expect.arrayContaining([
        "time",
        "time_24",
        "date",
        "datetime",
        "datetime_24",
      ])
    );
  });

  describe.each(reservedKeys)("reserved built-in key %s", (key) => {
    it("is rejected by create()", async () => {
      await expect(
        SystemPromptVariables.create({ key, value: "custom" })
      ).rejects.toThrow(RESERVED_ERROR);
      expect(prisma.system_prompt_variables.create).not.toHaveBeenCalled();
    });

    it("is rejected by update()", async () => {
      await expect(
        SystemPromptVariables.update(1, { key, value: "custom" })
      ).rejects.toThrow(RESERVED_ERROR);
      expect(prisma.system_prompt_variables.update).not.toHaveBeenCalled();
    });
  });

  it("update() rejects editing a legacy row that still holds a reserved key", async () => {
    await expect(
      SystemPromptVariables.update(3, { key: "date", value: "updated" })
    ).rejects.toThrow(RESERVED_ERROR);
    expect(prisma.system_prompt_variables.update).not.toHaveBeenCalled();
  });

  it("create() allows case variants of reserved keys because expansion is case-sensitive", async () => {
    await expect(
      SystemPromptVariables.create({ key: "TIME", value: "custom" })
    ).resolves.toMatchObject({ key: "TIME", value: "custom" });
    expect(prisma.system_prompt_variables.create).toHaveBeenCalledTimes(1);
  });

  it("create() rejects a key that already exists", async () => {
    await expect(
      SystemPromptVariables.create({ key: "my_var", value: "duplicate" })
    ).rejects.toThrow(DUPLICATE_ERROR);
    expect(prisma.system_prompt_variables.create).not.toHaveBeenCalled();
  });

  it("update() keeping the same key does not collide with itself", async () => {
    await expect(
      SystemPromptVariables.update(1, { key: "my_var", value: "updated" })
    ).resolves.toMatchObject({ key: "my_var", value: "updated" });
    expect(prisma.system_prompt_variables.update).toHaveBeenCalledTimes(1);
  });

  it("update() renaming to a key that already exists is rejected", async () => {
    await expect(
      SystemPromptVariables.update(1, { key: "other_var", value: "updated" })
    ).rejects.toThrow(DUPLICATE_ERROR);
    expect(prisma.system_prompt_variables.update).not.toHaveBeenCalled();
  });

  it("update() renaming to an unused valid key succeeds", async () => {
    await expect(
      SystemPromptVariables.update(1, { key: "brand_new", value: "updated" })
    ).resolves.toMatchObject({ key: "brand_new", value: "updated" });
    expect(prisma.system_prompt_variables.update).toHaveBeenCalledTimes(1);
  });
});
