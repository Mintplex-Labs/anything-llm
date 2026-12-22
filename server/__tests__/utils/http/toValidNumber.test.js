/* eslint-env jest */
const { toValidNumber } = require("../../../utils/http");

describe("toValidNumber", () => {
  it("parses numeric strings and finite numbers", () => {
    expect(toValidNumber("4096", 1024)).toBe(4096);
    expect(toValidNumber(4096, 1024)).toBe(4096);
    expect(toValidNumber("  42  ", 1024)).toBe(42);
    expect(toValidNumber("0", 1024)).toBe(0);
    expect(toValidNumber(0, 1024)).toBe(0);
    expect(toValidNumber("-5", 1024)).toBe(-5);
    expect(toValidNumber("3.14", 1024)).toBe(3.14);
  });

  it.each([
    undefined,
    null,
    "",
    "   ",
    "abc",
    "NaN",
    "Infinity",
    "-Infinity",
    NaN,
    Infinity,
    -Infinity,
    true,
    false,
    {},
    [],
  ])("returns the fallback for invalid or empty input %p", (value) => {
    expect(toValidNumber(value, 1024)).toBe(1024);
  });

  it("defaults the fallback to null when omitted", () => {
    expect(toValidNumber(undefined)).toBeNull();
    expect(toValidNumber(null)).toBeNull();
    expect(toValidNumber("")).toBeNull();
    expect(toValidNumber("not-a-number")).toBeNull();
  });
});
