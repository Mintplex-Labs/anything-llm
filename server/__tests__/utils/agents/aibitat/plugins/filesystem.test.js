/* eslint-env jest */
const { isPathWithinDirectory } = require("../../../../../../utils/agents/aibitat/plugins/filesystem/path-utils.js");

describe("FilesystemManager path boundary checks", () => {
  test("allows descendants of a Windows drive root", () => {
    expect(isPathWithinDirectory("c:\\llm.txt", "c:\\", "\\")).toBe(true);
  });

  test("allows descendants of a regular directory", () => {
    expect(
      isPathWithinDirectory("c:\\bar\\file.txt", "c:\\bar", "\\")
    ).toBe(true);
  });

  test("does not allow a sibling with a matching directory prefix", () => {
    expect(
      isPathWithinDirectory("c:\\barbaz\\file.txt", "c:\\bar", "\\")
    ).toBe(false);
  });

  test("allows the directory itself", () => {
    expect(isPathWithinDirectory("c:\\bar", "c:\\bar", "\\")).toBe(true);
  });
});
