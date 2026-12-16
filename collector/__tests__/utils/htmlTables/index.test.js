/* eslint-env jest, node */
const { htmlToText } = require("html-to-text");
const {
  TABLE_FORMATTERS,
  TABLE_SELECTORS,
} = require("../../../utils/htmlTables");

const convert = (html) =>
  htmlToText(html, {
    wordwrap: false,
    preserveNewlines: true,
    formatters: TABLE_FORMATTERS,
    selectors: TABLE_SELECTORS,
  });

describe("html table formatting", () => {
  test("writes one line per row with the cells separated", () => {
    expect(
      convert(
        "<p>Invoice</p><table><thead><tr><th>Item</th><th>Price</th></tr></thead><tbody><tr><td>Rent</td><td>900</td></tr></tbody></table><p>Thanks</p>"
      )
    ).toBe("Invoice\n\nItem | Price\nRent | 900\n\nThanks");
  });

  test("ignores whitespace between the cells", () => {
    expect(
      convert("<table><tr>\n  <td>Rent</td>\n  <td>900</td>\n</tr></table>")
    ).toBe("Rent | 900");
  });

  test("keeps the position of an empty cell", () => {
    expect(
      convert("<table><tr><td>Rent</td><td></td><td>900</td></tr></table>")
    ).toBe("Rent | | 900");
  });

  test("does not pad short rows to the width of a long cell", () => {
    const long = "word ".repeat(200).trim();
    expect(
      convert(
        `<table><tr><td>A</td><td>${long}</td><td>1</td></tr><tr><td>B</td><td>short</td><td>2</td></tr></table>`
      )
    ).toBe(`A | ${long} | 1\nB | short | 2`);
  });

  test("keeps the text of side-by-side layout columns in reading order", () => {
    const column = (name) =>
      `<td><table><tr><td><p>${name} one.</p><p>${name} two.</p></td></tr></table></td>`;
    const text = convert(
      `<table><tr>${column("Cats")}${column("Dogs")}</tr></table>`
    );
    expect(text.match(/\w+ (one|two)\./g)).toEqual([
      "Cats one.",
      "Cats two.",
      "Dogs one.",
      "Dogs two.",
    ]);
  });
});
