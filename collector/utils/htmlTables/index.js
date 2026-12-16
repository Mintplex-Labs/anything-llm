/**
 * html-to-text formatter for <tr>: one line per row with the cells joined by
 * ` | `. Columns are not padded to line up, since one long cell would fill
 * every other row with spaces. Cells are written in reading order, so emails
 * that use tables for layout keep each column's text together.
 */
function tableRow(elem, walk, builder) {
  const cells = elem.children.filter(({ name }) => ["td", "th"].includes(name));
  builder.openBlock({ leadingLineBreaks: 1 });
  cells.forEach((cell, i) => {
    if (i > 0) builder.addInline(" | ");
    walk(cell.children, builder);
  });
  builder.closeBlock({ trailingLineBreaks: 1 });
}

// Spread into the `formatters` and `selectors` of the html-to-text options.
const TABLE_FORMATTERS = { tableRow };
const TABLE_SELECTORS = [{ selector: "tr", format: "tableRow" }];

module.exports = { TABLE_FORMATTERS, TABLE_SELECTORS };
