/* eslint-env jest, node */
const {
  grepCommand,
  grepAllSlashCommands,
  grepUserSlashCommands,
  isReservedCommand,
  chatPrompt,
  sourceIdentifier,
} = require("../../../utils/chats");
const { SlashCommandPresets } = require("../../../models/slashCommandsPresets");
const {
  SystemPromptVariables,
} = require("../../../models/systemPromptVariables");
const { promptWithMemories } = require("../../../utils/memories");

jest.mock("../../../models/slashCommandsPresets");
jest.mock("../../../utils/memories", () => ({
  promptWithMemories: jest.fn(async ({ systemPrompt }) => systemPrompt),
}));
jest.mock("../../../models/systemPromptVariables", () => ({
  SystemPromptVariables: {
    expandSystemPromptVariables: jest.fn(async (prompt) => prompt),
  },
}));

// Helper to shape preset rows the way the model returns them.
const preset = (command, prompt) => ({ command, prompt });

describe("sourceIdentifier", () => {
  it("keeps a same-name PDF searchable when a different upload is pinned", () => {
    const pinned = {
      id: "document-2025",
      title: "handbook.pdf",
      published: "12/8/2026, 11:51:12 AM",
      url: "file:///app/collector/hotdir/ace1e548-handbook.pdf",
    };
    const pinnedChunk = { ...pinned, id: "chunk-2025" };
    const otherChunk = {
      ...pinnedChunk,
      id: "chunk-2026",
      url: "file:///app/collector/hotdir/8a15fda2-handbook.pdf",
    };
    const pinnedIdentifiers = [sourceIdentifier(pinned)];

    expect(pinnedIdentifiers).toContain(sourceIdentifier(pinnedChunk));
    expect(pinnedIdentifiers).not.toContain(sourceIdentifier(otherChunk));
  });

  it.each([undefined, "", null])(
    "matches a legacy chunk with URL %p",
    (url) => {
      const pinned = { title: "福利手册.pdf", published: "2024-12-08" };
      expect(sourceIdentifier({ ...pinned, url })).toBe(
        sourceIdentifier(pinned)
      );
    }
  );
});

describe("grepCommand", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns the built-in command when the message starts with it", async () => {
    SlashCommandPresets.getUserPresets.mockResolvedValue([]);
    expect(await grepCommand("/reset")).toBe("/reset");
    expect(await grepCommand("/RESET now")).toBe("/reset"); // case-insensitive
    expect(await grepCommand("/reset?")).toBe("/reset"); // punctuation still dispatches
  });

  it("returns the built-in command when followed by more text", async () => {
    SlashCommandPresets.getUserPresets.mockResolvedValue([]);
    expect(await grepCommand("/img a cat")).toBe("/img");
  });

  it("returns the message unchanged when no command matches", async () => {
    SlashCommandPresets.getUserPresets.mockResolvedValue([]);
    expect(await grepCommand("hello there")).toBe("hello there");
  });

  it("does not match a built-in command that is part of a longer command", async () => {
    SlashCommandPresets.getUserPresets.mockResolvedValue([]);
    expect(await grepCommand("/resetall")).toBe("/resetall");
    expect(await grepCommand("/reset-all")).toBe("/reset-all");
    expect(await grepCommand("/resetting my password, how?")).toBe(
      "/resetting my password, how?"
    );
    expect(await grepCommand("/imgs hello")).toBe("/imgs hello");
  });

  it("expands a preset whose command extends a built-in command name", async () => {
    SlashCommandPresets.getUserPresets.mockResolvedValue([
      preset("/reset-all", "clear every workspace"),
    ]);
    expect(await grepCommand("/reset-all")).toBe("clear every workspace");
  });

  describe("preset expansion", () => {
    beforeEach(() => {
      SlashCommandPresets.getUserPresets.mockResolvedValue([
        preset("/weather", "what is the weather?"),
      ]);
    });

    it("expands a command at the start of the message", async () => {
      expect(await grepCommand("/weather")).toBe("what is the weather?");
    });

    it("expands a command that follows other text and a space", async () => {
      expect(await grepCommand("ok, /weather")).toBe(
        "ok, what is the weather?"
      );
    });

    it("expands a command with trailing punctuation", async () => {
      expect(await grepCommand("/weather?")).toBe("what is the weather??");
    });

    it("does not expand a command that is part of a longer word", async () => {
      expect(await grepCommand("/weatherman")).toBe("/weatherman");
    });

    it("does not expand a command glued to the end of a word", async () => {
      expect(await grepCommand("foo/weather")).toBe("foo/weather");
    });
  });

  it("expands multiple presets in a single message", async () => {
    SlashCommandPresets.getUserPresets.mockResolvedValue([
      preset("/weather", "the weather"),
      preset("/time", "the time"),
    ]);
    expect(await grepCommand("/weather and /time")).toBe(
      "the weather and the time"
    );
  });

  it("scopes preset lookup to the passed user", async () => {
    SlashCommandPresets.getUserPresets.mockResolvedValue([]);
    await grepCommand("hi", { id: 42 });
    expect(SlashCommandPresets.getUserPresets).toHaveBeenCalledWith(42);
  });
});

describe("isReservedCommand", () => {
  it("reserves exact matches of the built-in commands", () => {
    expect(isReservedCommand("/reset")).toBe(true);
    expect(isReservedCommand("/img")).toBe(true);
  });

  it("is case-insensitive", () => {
    expect(isReservedCommand("/RESET")).toBe(true);
    expect(isReservedCommand("/Img")).toBe(true);
  });

  it("allows commands that extend a built-in command name", () => {
    expect(isReservedCommand("/reset-all")).toBe(false);
    expect(isReservedCommand("/resetall")).toBe(false);
    expect(isReservedCommand("/img-gen")).toBe(false);
    expect(isReservedCommand("/imgs")).toBe(false);
  });

  it("allows unrelated commands", () => {
    expect(isReservedCommand("/weather")).toBe(false);
    expect(isReservedCommand("")).toBe(false);
  });
});

describe("grepAllSlashCommands", () => {
  beforeEach(() => jest.clearAllMocks());

  it("expands presets regardless of user (not scoped)", async () => {
    SlashCommandPresets.where.mockResolvedValue([
      preset("/weather", "what is the weather?"),
    ]);
    expect(await grepAllSlashCommands("ok, /weather?")).toBe(
      "ok, what is the weather??"
    );
    expect(SlashCommandPresets.where).toHaveBeenCalledWith({});
  });

  it("does not expand a command that is part of a longer word", async () => {
    SlashCommandPresets.where.mockResolvedValue([
      preset("/weather", "what is the weather?"),
    ]);
    expect(await grepAllSlashCommands("/weatherman")).toBe("/weatherman");
  });

  it("expands multiple presets in a single message", async () => {
    SlashCommandPresets.where.mockResolvedValue([
      preset("/weather", "the weather"),
      preset("/time", "the time"),
    ]);
    expect(await grepAllSlashCommands("/weather and /time")).toBe(
      "the weather and the time"
    );
  });
});

describe("grepUserSlashCommands", () => {
  beforeEach(() => jest.clearAllMocks());

  it("expands only the given user's presets", async () => {
    SlashCommandPresets.getUserPresets.mockResolvedValue([
      preset("/weather", "what is the weather?"),
    ]);
    expect(await grepUserSlashCommands("ok, /weather?", { id: 3 })).toBe(
      "ok, what is the weather??"
    );
    expect(SlashCommandPresets.getUserPresets).toHaveBeenCalledWith(3);
    expect(SlashCommandPresets.where).not.toHaveBeenCalled();
  });

  it("reads the unowned presets in single-user mode", async () => {
    SlashCommandPresets.getUserPresets.mockResolvedValue([]);
    await grepUserSlashCommands("/weather");
    expect(SlashCommandPresets.getUserPresets).toHaveBeenCalledWith(undefined);
  });

  it("leaves built-in commands and unknown commands as typed", async () => {
    SlashCommandPresets.getUserPresets.mockResolvedValue([
      preset("/weather", "the weather"),
    ]);
    expect(await grepUserSlashCommands("/reset /img a cat /other")).toBe(
      "/reset /img a cat /other"
    );
  });

  it("does not expand a command that is part of a longer word", async () => {
    SlashCommandPresets.getUserPresets.mockResolvedValue([
      preset("/weather", "the weather"),
    ]);
    expect(await grepUserSlashCommands("/weatherman", { id: 1 })).toBe(
      "/weatherman"
    );
  });
});

describe("chatPrompt", () => {
  const { SystemSettings } = require("../../../models/systemSettings");
  const workspace = { id: 7, openAiPrompt: "Workspace prompt." };

  beforeEach(() => promptWithMemories.mockClear());
  afterEach(() => jest.restoreAllMocks());

  it("uses the current instance default for a cleared workspace prompt", async () => {
    const get = jest
      .spyOn(SystemSettings, "get")
      .mockResolvedValueOnce({ value: "Answer in French for {workspace.id}." })
      .mockResolvedValueOnce({ value: "Answer in Spanish." });
    SystemPromptVariables.expandSystemPromptVariables.mockImplementationOnce(
      async (prompt, _userId, workspaceId) =>
        prompt.replace("{workspace.id}", String(workspaceId))
    );
    const cleared = { ...workspace, openAiPrompt: null };

    expect(await chatPrompt(cleared)).toBe("Answer in French for 7.");
    expect(await chatPrompt(cleared)).toBe("Answer in Spanish.");
    expect(get.mock.calls).toEqual([
      [{ label: "default_system_prompt" }],
      [{ label: "default_system_prompt" }],
    ]);
  });

  it.each([null, { value: null }, { value: "" }])(
    "uses the built-in prompt when the instance default is %p",
    async (setting) => {
      jest.spyOn(SystemSettings, "get").mockResolvedValue(setting);

      expect(await chatPrompt({ ...workspace, openAiPrompt: null })).toBe(
        SystemSettings.saneDefaultSystemPrompt
      );
    }
  );

  it("injects memories scoped to the provided user", async () => {
    await chatPrompt(workspace, { id: 3 });

    expect(promptWithMemories).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 3, workspaceId: 7 })
    );
  });

  it("falls back to the null memory scope when no user is given", async () => {
    await chatPrompt(workspace);

    expect(promptWithMemories).toHaveBeenCalledWith(
      expect.objectContaining({ userId: null, workspaceId: 7 })
    );
  });

  it("never looks up memories when skipMemories is set", async () => {
    const result = await chatPrompt(workspace, null, { skipMemories: true });

    expect(result).toBe("Workspace prompt.");
    expect(promptWithMemories).not.toHaveBeenCalled();
  });

  it("does not treat a non-object user (eg: a username string) as an identity", async () => {
    await chatPrompt(workspace, "visitor-name", { skipMemories: true });

    expect(promptWithMemories).not.toHaveBeenCalled();
  });
});
