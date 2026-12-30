jest.mock("../../utils/prisma", () => ({
  slash_command_presets: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

const { SlashCommandPresets } = require("../../models/slashCommandsPresets");

describe("SlashCommandPresets.formatCommand", () => {
  it("preserves non-ASCII letters", () => {
    expect(SlashCommandPresets.formatCommand("/总结")).toBe("/总结");
    expect(SlashCommandPresets.formatCommand("/résumé")).toBe("/résumé");
  });

  it("keeps distinct non-ASCII commands distinct", () => {
    expect(SlashCommandPresets.formatCommand("/总结")).not.toBe(
      SlashCommandPresets.formatCommand("/翻译")
    );
  });

  it("still normalizes spaces and punctuation to hyphens", () => {
    expect(SlashCommandPresets.formatCommand("/my cmd!")).toBe("/my-cmd-");
    expect(SlashCommandPresets.formatCommand("plain")).toBe("/plain");
  });
});
