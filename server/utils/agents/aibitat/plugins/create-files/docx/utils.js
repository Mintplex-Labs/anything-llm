/**
 * Utilities for converting markdown to DOCX format.
 * Uses marked for parsing, jsdom for HTML traversal, and docx for document generation.
 */

const { loadImage } = require("../images.js");

/**
 * Document style presets for professional-looking documents.
 */
const DOCUMENT_STYLES = {
  margins: {
    normal: { top: 1440, bottom: 1440, left: 1800, right: 1800 },
    narrow: { top: 720, bottom: 720, left: 720, right: 720 },
    wide: { top: 1440, bottom: 1440, left: 2880, right: 2880 },
  },
  themes: {
    neutral: {
      heading: "2E4057",
      accent: "048A81",
      tableHeader: "E7E6E6",
      border: "CCCCCC",
      coverBg: "2E4057",
      coverText: "FFFFFF",
      footerText: "666666",
    },
    blue: {
      heading: "1B3A6B",
      accent: "2E86AB",
      tableHeader: "D6E8F5",
      border: "A8C8E8",
      coverBg: "1B3A6B",
      coverText: "FFFFFF",
      footerText: "2E86AB",
    },
    warm: {
      heading: "5C3317",
      accent: "C1440E",
      tableHeader: "F5ECD7",
      border: "D4B896",
      coverBg: "5C3317",
      coverText: "FFFFFF",
      footerText: "8B6914",
    },
  },
  fonts: {
    body: "Calibri",
    heading: "Calibri",
    mono: "Consolas",
  },
  borders: {
    none: {
      top: { style: "none" },
      bottom: { style: "none" },
      left: { style: "none" },
      right: { style: "none" },
    },
  },
};

/**
 * Gets the theme colors, falling back to neutral if not found.
 * @param {string} themeName - The theme name
 * @returns {Object} Theme color configuration
 */
function getTheme(themeName) {
  return DOCUMENT_STYLES.themes[themeName] || DOCUMENT_STYLES.themes.neutral;
}

/**
 * Gets the margin configuration, falling back to normal if not found.
 * @param {string} marginName - The margin preset name
 * @returns {Object} Margin configuration
 */
function getMargins(marginName) {
  return DOCUMENT_STYLES.margins[marginName] || DOCUMENT_STYLES.margins.normal;
}

/**
 * Lazy-loads the required libraries for docx generation.
 * @returns {Promise<Object>} The loaded libraries
 */
async function loadLibraries() {
  const { marked } = await import("marked");
  const { JSDOM } = await import("jsdom");
  const docx = await import("docx");

  return {
    marked,
    JSDOM,
    docx,
  };
}

const IMAGE_FETCH_TIMEOUT_MS = 2000;
// The formats docx ImageRun can embed.
const DOCX_IMAGE_FORMATS = ["png", "jpg", "gif", "bmp"];

/**
 * Loads an image from a base64 data URL or a public URL and sizes it for the page.
 * @param {string} src - Image source (URL or base64)
 * @param {Function} log - Logging function
 * @returns {Promise<{buffer: Buffer, type: string, width: number, height: number} | null>}
 */
async function fetchImage(src, log) {
  let image;
  try {
    image = await loadImage(src, {
      formats: DOCX_IMAGE_FORMATS,
      timeoutMs: IMAGE_FETCH_TIMEOUT_MS,
    });
  } catch (error) {
    log(
      `create-docx-file: Skipped image ${src.slice(0, 100)}: ${error.message}`
    );
    return null;
  }

  let width = 400;
  let height = 300;
  try {
    const { imageSize: getImageSize } = await import("image-size");
    const dimensions = getImageSize(image.buffer);
    if (dimensions.width && dimensions.height) {
      width = dimensions.width;
      height = dimensions.height;

      const maxWidth = 600;
      const maxHeight = 400;

      if (width > maxWidth) {
        const scale = maxWidth / width;
        width = maxWidth;
        height = Math.round(height * scale);
      }

      if (height > maxHeight) {
        const scale = maxHeight / height;
        height = maxHeight;
        width = Math.round(width * scale);
      }
    }
  } catch (sizeError) {
    log(
      `create-docx-file: Could not determine image size: ${sizeError.message}, using defaults`
    );
  }

  return { ...image, width, height };
}

// Text indent added by each list level and blockquote, in twips.
const INDENT_STEP = 720;
// Word lists support nine levels (0-8).
const MAX_LIST_LEVEL = 8;
const LINK_COLOR = "0563C1";

const HEADING_SIZES = { h1: 48, h2: 40, h3: 32, h4: 28, h5: 24, h6: 22 };

// GitHub alert callouts, written as `> [!NOTE]` on the quote's first line.
const ALERTS = {
  NOTE: { title: "Note", color: "0969DA" },
  TIP: { title: "Tip", color: "1A7F37" },
  IMPORTANT: { title: "Important", color: "8250DF" },
  WARNING: { title: "Warning", color: "9A6700" },
  CAUTION: { title: "Caution", color: "CF222E" },
};

// Elements that become their own paragraphs; anything else is inline content.
const BLOCK_TAGS = new Set([
  "p",
  "pre",
  "ul",
  "ol",
  "table",
  "blockquote",
  "hr",
  ...Object.keys(HEADING_SIZES),
]);

/**
 * Creates a text run in the given inline styles.
 * @param {Object} docx - The docx library
 * @param {string} text - The run's text
 * @param {Object} styles - Inline styles (bold, italics, font, size, color...)
 * @returns {Object} A docx TextRun
 */
function textRun(docx, text, styles = {}) {
  return new docx.TextRun({
    text,
    bold: styles.bold || false,
    italics: styles.italics || false,
    strike: styles.strike || false,
    underline: styles.underline ? { type: "single" } : undefined,
    subScript: styles.subScript,
    superScript: styles.superScript,
    highlight: styles.highlight,
    shading: styles.shading,
    font: styles.font || DOCUMENT_STYLES.fonts.body,
    size: styles.size || 24,
    color: styles.color,
  });
}

/**
 * Creates an image run from loaded image data.
 * @param {Object} docx - The docx library
 * @param {Object} imageData - Result of fetchImage
 * @returns {Object} A docx ImageRun
 */
function imageRun(docx, imageData) {
  return new docx.ImageRun({
    data: imageData.buffer,
    transformation: { width: imageData.width, height: imageData.height },
    type: imageData.type,
  });
}

/**
 * Converts HTML to docx paragraph children (TextRun, etc.)
 * @param {Element} element - DOM element to process
 * @param {Object} docx - The docx library
 * @param {Object} styles - Current text styles
 * @param {Function} log - Logging function
 * @returns {Promise<Array>} Array of docx elements
 */
async function processInlineElements(element, docx, styles = {}, log) {
  const children = [];
  const addNested = async (node, extraStyles) =>
    children.push(
      ...(await processInlineElements(
        node,
        docx,
        { ...styles, ...extraStyles },
        log
      ))
    );

  for (const node of element.childNodes) {
    if (node.nodeType === 3) {
      const text = node.textContent;
      if (text && text.trim()) children.push(textRun(docx, text, styles));
      else if (text && text.includes(" "))
        children.push(textRun(docx, " ", styles));
      continue;
    }
    if (node.nodeType !== 1) continue;

    switch (node.tagName.toLowerCase()) {
      case "strong":
      case "b":
        await addNested(node, { bold: true });
        break;
      case "em":
      case "i":
        await addNested(node, { italics: true });
        break;
      case "del":
      case "s":
      case "strike":
        await addNested(node, { strike: true });
        break;
      case "u":
      case "ins":
        await addNested(node, { underline: true });
        break;
      case "sub":
        await addNested(node, { subScript: true });
        break;
      case "sup":
        await addNested(node, { superScript: true });
        break;
      case "mark":
        await addNested(node, { highlight: "yellow" });
        break;
      case "code":
      case "kbd":
        children.push(
          textRun(docx, node.textContent, {
            ...styles,
            font: DOCUMENT_STYLES.fonts.mono,
            size: (styles.size || 24) - 4,
            shading: { fill: "E8E8E8" },
          })
        );
        break;
      case "a": {
        const href = node.getAttribute("href");
        if (!href || !/^(https?|mailto):/i.test(href)) {
          await addNested(node, {});
          break;
        }
        const linkChildren = await processInlineElements(
          node,
          docx,
          { ...styles, color: LINK_COLOR, underline: true },
          log
        );
        if (linkChildren.length > 0)
          children.push(
            new docx.ExternalHyperlink({ children: linkChildren, link: href })
          );
        break;
      }
      case "input":
        // GFM task list checkbox.
        if (node.getAttribute("type") === "checkbox")
          children.push(
            textRun(docx, node.hasAttribute("checked") ? "☑" : "☐", styles)
          );
        break;
      case "img": {
        const src = node.getAttribute("src");
        const imageData = src ? await fetchImage(src, log) : null;
        if (imageData) children.push(imageRun(docx, imageData));
        break;
      }
      case "br":
        children.push(new docx.TextRun({ break: 1 }));
        break;
      default:
        await addNested(node, {});
    }
  }

  return children;
}

/**
 * Converts an HTML table to docx Table.
 * @param {Element} tableElement - The table DOM element
 * @param {Object} docx - The docx library
 * @param {Function} log - Logging function
 * @param {Object} theme - Theme color configuration
 * @param {number} indent - Left indent in twips, for tables inside lists and quotes
 * @returns {Promise<Object>} A docx Table
 */
async function processTable(tableElement, docx, log, theme = null, indent = 0) {
  const {
    Table,
    TableRow,
    TableCell,
    Paragraph,
    WidthType,
    BorderStyle,
    AlignmentType,
    TextRun,
    TableLayoutType,
  } = docx;

  const colors = theme || DOCUMENT_STYLES.themes.neutral;
  const alignments = {
    center: AlignmentType.CENTER,
    right: AlignmentType.RIGHT,
  };
  const rows = [];
  const tableRows = tableElement.querySelectorAll("tr");

  const firstRow = tableRows[0];
  const columnCount = firstRow ? firstRow.querySelectorAll("th, td").length : 1;
  const columnWidthPercent = Math.floor(100 / columnCount);

  let dataRowIndex = 0;
  for (const tr of tableRows) {
    const cells = [];
    const cellElements = tr.querySelectorAll("th, td");
    const isHeader = tr.querySelector("th") !== null;

    let shadingFill;
    if (isHeader) {
      shadingFill = colors.tableHeader;
    } else if (dataRowIndex % 2 === 1) {
      shadingFill = "F9F9F9";
    }

    for (const cell of cellElements) {
      const cellChildren = await processInlineElements(
        cell,
        docx,
        cell.tagName === "TH" ? { bold: true } : {},
        log
      );
      // marked writes a column's alignment as `align` or as a text-align style.
      const align =
        cell.getAttribute("align") || cell.style?.textAlign || "left";
      cells.push(
        new TableCell({
          children: [
            new Paragraph({
              children:
                cellChildren.length > 0
                  ? cellChildren
                  : [new TextRun({ text: "" })],
              alignment: alignments[align] || AlignmentType.LEFT,
            }),
          ],
          width: { size: columnWidthPercent, type: WidthType.PERCENTAGE },
          shading: shadingFill ? { fill: shadingFill } : undefined,
        })
      );
    }

    if (cells.length > 0) {
      rows.push(new TableRow({ children: cells }));
    }

    if (!isHeader) {
      dataRowIndex++;
    }
  }

  return new Table({
    rows,
    ...tablePlacement(docx, indent),
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1, color: colors.border },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: colors.border },
      left: { style: BorderStyle.SINGLE, size: 1, color: colors.border },
      right: { style: BorderStyle.SINGLE, size: 1, color: colors.border },
      insideHorizontal: {
        style: BorderStyle.SINGLE,
        size: 1,
        color: colors.border,
      },
      insideVertical: {
        style: BorderStyle.SINGLE,
        size: 1,
        color: colors.border,
      },
    },
  });
}

/**
 * Width and indent of a table that starts `indent` twips from the margin,
 * narrowed so it still ends at the right margin.
 * @param {Object} docx - The docx library
 * @param {number} indent - Left indent in twips
 * @returns {Object} docx Table `width` and `indent` options
 */
function tablePlacement(docx, indent) {
  const { WidthType } = docx;
  return {
    width: {
      size: indent ? Math.max(50, 100 - Math.ceil(indent / 60)) : 100,
      type: WidthType.PERCENTAGE,
    },
    indent: indent ? { size: indent, type: WidthType.DXA } : undefined,
  };
}

/**
 * Where a run of blocks is laid out: the document body, a list item or a blockquote.
 * @typedef {Object} Frame
 * @property {number} indent - Left indent of the frame's text, in twips
 * @property {number} listLevel - Nesting level of lists that start in this frame
 * @property {Object} textStyles - Inline styles for the frame's text
 * @property {Object} [spacing] - Spacing of the frame's text paragraphs
 * @property {{marker: Object|null}} [item] - The list item being filled: its
 *   bullet or number goes on the item's first paragraph
 * @property {boolean} [isBody] - Whether this is the top level of the document
 */

/**
 * Creates a paragraph placed in a frame: indented to the frame's text, with the
 * list item's bullet or number if no paragraph has taken it yet.
 * @param {Object} docx - The docx library
 * @param {Frame} frame - The frame the paragraph belongs to
 * @param {Object} options - docx Paragraph options
 * @returns {Object} A docx Paragraph
 */
function framedParagraph(docx, frame, options) {
  const marker = frame.item?.marker;
  if (marker) frame.item.marker = null;
  return new docx.Paragraph({
    ...options,
    ...(marker || (frame.indent ? { indent: { left: frame.indent } } : {})),
  });
}

/**
 * Lays out a sequence of DOM nodes in a frame. Each block element becomes its
 * own paragraphs; text and inline elements between blocks are kept together.
 * @param {NodeList|Array} nodes - The nodes to lay out
 * @param {Frame} frame - Where they go
 * @param {Object} ctx - Conversion state shared by the whole document
 * @returns {Promise<Array>} docx Paragraphs and Tables
 */
async function renderBlocks(nodes, frame, ctx) {
  const { docx, log } = ctx;
  const out = [];
  let inline = null;

  const flushInline = async () => {
    const group = inline;
    inline = null;
    // Skip the newlines and indentation that sit between block elements.
    if (
      !group ||
      (!group.textContent.trim() && !group.querySelector("br, img, input"))
    )
      return;
    const children = await processInlineElements(
      group,
      docx,
      frame.textStyles,
      log
    );
    if (children.length > 0)
      out.push(
        framedParagraph(docx, frame, { children, spacing: frame.spacing })
      );
  };

  for (const node of Array.from(nodes)) {
    const tagName = node.nodeType === 1 ? node.tagName.toLowerCase() : "";
    const isBlock =
      BLOCK_TAGS.has(tagName) || (tagName === "img" && frame.isBody);
    if (!isBlock) {
      if (node.nodeType === 1 || node.nodeType === 3) {
        inline ??= node.ownerDocument.createElement("span");
        inline.appendChild(node.cloneNode(true));
      }
      continue;
    }

    await flushInline();
    try {
      out.push(...(await renderBlock(node, tagName, frame, ctx)));
    } catch (err) {
      log(
        `create-docx-file: Error processing element ${tagName}: ${err.message}`
      );
    }
  }
  await flushInline();

  return out;
}

/**
 * Converts one block element to docx elements.
 * @param {Element} node - The block element
 * @param {string} tagName - Its lowercase tag name
 * @param {Frame} frame - Where it goes
 * @param {Object} ctx - Conversion state shared by the whole document
 * @returns {Promise<Array>} docx Paragraphs and Tables
 */
async function renderBlock(node, tagName, frame, ctx) {
  const { docx, log, colors } = ctx;

  if (HEADING_SIZES[tagName]) {
    const styles = {
      size: HEADING_SIZES[tagName],
      bold: true,
      color: colors.heading,
    };
    const children = await processInlineElements(node, docx, styles, log);
    return [
      framedParagraph(docx, frame, {
        children:
          children.length > 0
            ? children
            : [textRun(docx, node.textContent, styles)],
        heading: docx.HeadingLevel[`HEADING_${tagName[1]}`],
        spacing: { before: 240, after: 120 },
      }),
    ];
  }

  switch (tagName) {
    case "p": {
      const children = await processInlineElements(
        node,
        docx,
        frame.textStyles,
        log
      );
      if (children.length === 0) return [];
      return [
        framedParagraph(docx, frame, { children, spacing: frame.spacing }),
      ];
    }
    case "pre": {
      const code = (node.querySelector("code") || node).textContent.replace(
        /\n$/,
        ""
      );
      if (!code) return [];
      const lines = code.split("\n");
      return lines.map((line, i) =>
        framedParagraph(docx, frame, {
          children: [
            textRun(docx, line || " ", {
              font: DOCUMENT_STYLES.fonts.mono,
              size: 20,
            }),
          ],
          shading: { fill: "F5F5F5" },
          spacing: {
            before: 0,
            after: i === lines.length - 1 ? frame.spacing?.after || 0 : 0,
          },
        })
      );
    }
    case "ul":
    case "ol":
      return renderList(node, tagName === "ol", frame, ctx);
    case "table": {
      const out = [];
      // A table can't carry a list item's number, so give it a line of its own.
      if (frame.item?.marker)
        out.push(framedParagraph(docx, frame, { children: [] }));
      out.push(await processTable(node, docx, log, colors, frame.indent));
      out.push(new docx.Paragraph({ children: [] }));
      return out;
    }
    case "blockquote":
      return renderQuote(node, frame, ctx);
    case "hr":
      return [
        framedParagraph(docx, frame, {
          children: [],
          border: {
            bottom: { style: "single", size: 6, color: colors.border },
          },
          spacing: { before: 200, after: 200 },
        }),
      ];
    case "img": {
      const src = node.getAttribute("src");
      const imageData = src ? await fetchImage(src, log) : null;
      if (!imageData) return [];
      return [
        new docx.Paragraph({
          children: [imageRun(docx, imageData)],
          alignment: docx.AlignmentType.CENTER,
          spacing: { before: 200, after: 200 },
        }),
      ];
    }
    default:
      return [];
  }
}

/**
 * Converts a list (ul/ol) to docx paragraphs. Each item's first paragraph
 * carries its bullet or number; the item's other paragraphs, code blocks and
 * nested lists are indented under its text.
 * @param {Element} listElement - The list DOM element
 * @param {boolean} isOrdered - Whether the list is ordered
 * @param {Frame} frame - The frame the list sits in
 * @param {Object} ctx - Conversion state shared by the whole document
 * @returns {Promise<Array>} docx Paragraphs and Tables
 */
async function renderList(listElement, isOrdered, frame, ctx) {
  const level = Math.min(frame.listLevel, MAX_LIST_LEVEL);
  // Direct <li> children only; jsdom's `:scope > li` also matches nested items.
  const items = Array.from(listElement.children).filter(
    (child) => child.tagName.toLowerCase() === "li"
  );

  let reference;
  if (isOrdered) {
    // Preserve an explicit start of 0 (or any valid integer) instead of
    // treating 0 as missing and falling back to 1.
    const startAttr = listElement.getAttribute("start");
    const parsedStart =
      startAttr === null || startAttr.trim() === "" ? NaN : Number(startAttr);
    const start = Number.isInteger(parsedStart) ? parsedStart : 1;
    // A numbered list that a code block or paragraph interrupted comes back from
    // marked as <ol start="N">, so it keeps counting in the previous list.
    const continues = frame.isBody && ctx.lastOrdered?.next === start;
    reference = continues
      ? ctx.lastOrdered.reference
      : addNumbering(ctx, level, start);
    if (frame.isBody)
      ctx.lastOrdered = { reference, next: start + items.length };
  }

  const out = [];
  const indent = frame.indent + INDENT_STEP;
  for (const li of items) {
    // A task item's checkbox stands in for its bullet, as on GitHub.
    const checkbox = li.querySelector("input[type=checkbox]");
    const isTask =
      !!checkbox && [li, li.firstElementChild].includes(checkbox.parentElement);
    const item = {
      marker: {
        ...(isOrdered
          ? { numbering: { reference, level } }
          : !isTask && { bullet: { level } }),
        indent: { left: indent, hanging: 360 },
      },
    };
    const itemFrame = {
      ...frame,
      indent,
      listLevel: level + 1,
      item,
      spacing: undefined,
      isBody: false,
    };
    out.push(...(await renderBlocks(li.childNodes, itemFrame, ctx)));
    // An item with no content keeps its bullet or number, so later items keep theirs.
    if (item.marker)
      out.push(framedParagraph(ctx.docx, itemFrame, { children: [] }));
  }
  return out;
}

/**
 * Converts a blockquote, including GitHub alerts such as `> [!NOTE]`, to a
 * one-cell table whose colored left border runs down the whole quote, past any
 * lists and code blocks in it.
 * @param {Element} quote - The blockquote DOM element
 * @param {Frame} frame - The frame the quote sits in
 * @param {Object} ctx - Conversion state shared by the whole document
 * @returns {Promise<Array>} docx Paragraphs and Tables
 */
async function renderQuote(quote, frame, ctx) {
  const { docx } = ctx;
  const { Table, TableRow, TableCell, Paragraph, BorderStyle, WidthType } =
    docx;
  const alert = takeAlert(quote);
  const color = alert?.color || ctx.colors.accent;
  const quoteFrame = {
    indent: 0,
    listLevel: 0,
    textStyles: alert
      ? frame.textStyles
      : { ...frame.textStyles, italics: true, color: "666666" },
    spacing: { before: 60, after: 60 },
  };

  const children = [];
  if (alert)
    children.push(
      new Paragraph({
        children: [textRun(docx, alert.title, { bold: true, color })],
        spacing: quoteFrame.spacing,
      })
    );
  children.push(...(await renderBlocks(quote.childNodes, quoteFrame, ctx)));
  if (children.length === 0) return [];

  const out = [];
  // A table can't carry a list item's number, so give it a line of its own.
  if (frame.item?.marker)
    out.push(framedParagraph(docx, frame, { children: [] }));
  const none = DOCUMENT_STYLES.borders.none;
  out.push(
    new Table({
      ...tablePlacement(docx, frame.indent + INDENT_STEP),
      borders: {
        ...none,
        insideHorizontal: { style: "none" },
        insideVertical: { style: "none" },
      },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              children,
              width: { size: 100, type: WidthType.PERCENTAGE },
              borders: {
                ...none,
                left: { style: BorderStyle.SINGLE, size: 24, color },
              },
              margins: { left: 180, right: 0, top: 0, bottom: 0 },
            }),
          ],
        }),
      ],
    })
  );
  // Keeps the next table from joining this one, and spaces the quote from what follows.
  out.push(new Paragraph({ children: [] }));
  return out;
}

/**
 * Removes a GitHub alert marker (`[!NOTE]`, `[!WARNING]`...) from the start
 * of a blockquote and returns the alert it names.
 * @param {Element} quote - The blockquote DOM element
 * @returns {{title: string, color: string}|null}
 */
function takeAlert(quote) {
  const first = quote.firstElementChild;
  const text = first?.tagName === "P" ? first.firstChild : null;
  const match =
    text?.nodeType === 3 &&
    text.textContent.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i);
  if (!match) return null;
  text.textContent = text.textContent.slice(match[0].length);
  if (!text.textContent && text.nextSibling?.nodeName === "BR")
    text.nextSibling.remove();
  return ALERTS[match[1].toUpperCase()];
}

/**
 * Adds a numbering definition for one ordered list, so it counts on its own
 * from its own start (a sub-list under each bullet starts again at "a.").
 * @param {Object} ctx - Conversion state shared by the whole document
 * @param {number} level - The list's nesting level
 * @param {number} start - The list's first number
 * @returns {string} The numbering reference
 */
function addNumbering(ctx, level, start) {
  const reference = `ordered-list-${ctx.numbering.length + 1}`;
  const formats = ["decimal", "lowerLetter", "lowerRoman"];
  ctx.numbering.push({
    reference,
    levels: Array.from({ length: MAX_LIST_LEVEL + 1 }, (_, i) => ({
      level: i,
      format: formats[i % formats.length],
      text: `%${i + 1}.`,
      alignment: "start",
      start: i === level ? start : 1,
      style: {
        paragraph: { indent: { left: INDENT_STEP * (i + 1), hanging: 360 } },
      },
    })),
  });
  return reference;
}

/**
 * Converts HTML content to docx elements and the numbering their lists use.
 * @param {string} html - The HTML content
 * @param {Object} libs - The loaded libraries
 * @param {Function} log - Logging function
 * @param {Object} theme - Theme color configuration
 * @returns {Promise<{children: Array, numbering: Object}>} Section children,
 *   and the `numbering` option for the docx Document
 */
async function htmlToDocxElements(html, libs, log, theme = null) {
  const { JSDOM, docx } = libs;
  const dom = new JSDOM(html);
  const ctx = {
    docx,
    log,
    colors: theme || DOCUMENT_STYLES.themes.neutral,
    numbering: [],
    lastOrdered: null,
  };
  const children = await renderBlocks(
    dom.window.document.body.childNodes,
    {
      indent: 0,
      listLevel: 0,
      textStyles: {},
      spacing: { after: 200 },
      isBody: true,
    },
    ctx
  );
  return { children, numbering: { config: ctx.numbering } };
}

/**
 * Creates a cover/title page section with colored background and centered title block.
 * @param {Object} docx - The docx library
 * @param {Object} options - Cover page options
 * @param {string} options.title - Document title
 * @param {string} options.subtitle - Optional subtitle
 * @param {string} options.author - Optional author name
 * @param {string} options.date - Optional date string
 * @param {Object} options.theme - Theme color configuration
 * @param {Object} options.margins - Margin configuration
 * @param {Buffer|null} options.logoBuffer - Logo buffer for footer
 * @returns {Object} Section configuration for cover page
 */
function createCoverPageSection(docx, options) {
  const { Paragraph, TextRun, AlignmentType, Footer, ImageRun, SectionType } =
    docx;

  const { title, subtitle, author, date, theme, margins, logoBuffer } = options;

  const coverChildren = [];

  coverChildren.push(
    new Paragraph({
      children: [],
      spacing: { before: 2400 },
    })
  );

  coverChildren.push(
    new Paragraph({
      children: [
        new TextRun({
          text: title,
          bold: true,
          size: 72,
          color: theme.heading,
          font: DOCUMENT_STYLES.fonts.heading,
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    })
  );

  if (subtitle) {
    coverChildren.push(
      new Paragraph({
        children: [
          new TextRun({
            text: subtitle,
            size: 32,
            color: theme.accent,
            font: DOCUMENT_STYLES.fonts.body,
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 800 },
      })
    );
  }

  coverChildren.push(
    new Paragraph({
      children: [],
      spacing: { before: 4800 },
    })
  );

  if (author) {
    coverChildren.push(
      new Paragraph({
        children: [
          new TextRun({
            text: author,
            size: 24,
            color: "666666",
            font: DOCUMENT_STYLES.fonts.body,
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
      })
    );
  }

  if (date) {
    coverChildren.push(
      new Paragraph({
        children: [
          new TextRun({
            text: date,
            size: 22,
            color: "888888",
            font: DOCUMENT_STYLES.fonts.body,
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
      })
    );
  }

  const coverFooterChildren = [];
  if (logoBuffer) {
    coverFooterChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new ImageRun({
            data: logoBuffer,
            transformation: { width: 100, height: 16 },
            type: "png",
          }),
        ],
      })
    );
  }

  return {
    properties: {
      page: {
        margin: margins,
      },
      type: SectionType.NEXT_PAGE,
    },
    children: coverChildren,
    footers: {
      default: new Footer({ children: coverFooterChildren }),
    },
  };
}

/**
 * Creates a running header for content pages (pages 2+).
 * @param {Object} docx - The docx library
 * @param {string} documentTitle - The document title to display
 * @param {Object} theme - Theme color configuration
 * @returns {Object} Header configuration
 */
function createRunningHeader(docx, documentTitle, theme) {
  const {
    Header,
    Paragraph,
    TextRun,
    AlignmentType,
    Table,
    TableRow,
    TableCell,
    WidthType,
    BorderStyle,
  } = docx;

  const noBorders = DOCUMENT_STYLES.borders.none;

  return new Header({
    children: [
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          ...noBorders,
          insideHorizontal: { style: "none" },
          insideVertical: { style: "none" },
          bottom: { style: BorderStyle.SINGLE, size: 6, color: theme.border },
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 70, type: WidthType.PERCENTAGE },
                borders: noBorders,
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: documentTitle,
                        size: 18,
                        color: theme.footerText,
                        font: DOCUMENT_STYLES.fonts.body,
                      }),
                    ],
                  }),
                ],
              }),
              new TableCell({
                width: { size: 30, type: WidthType.PERCENTAGE },
                borders: noBorders,
                children: [
                  new Paragraph({
                    alignment: AlignmentType.RIGHT,
                    children: [],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new Paragraph({ children: [], spacing: { after: 200 } }),
    ],
  });
}

/**
 * Creates a running footer with Page X of Y and branding.
 * @param {Object} docx - The docx library
 * @param {Buffer|null} logoBuffer - Logo buffer or null
 * @param {Object} theme - Theme color configuration
 * @returns {Object} Footer configuration
 */
function createRunningFooter(docx, logoBuffer, theme) {
  const {
    Footer,
    Paragraph,
    TextRun,
    AlignmentType,
    Table,
    TableRow,
    TableCell,
    WidthType,
    ImageRun,
    PageNumber,
  } = docx;

  const noBorders = DOCUMENT_STYLES.borders.none;

  const pageNumberParagraph = new Paragraph({
    alignment: AlignmentType.LEFT,
    children: [
      new TextRun({
        children: ["Page ", PageNumber.CURRENT, " of ", PageNumber.TOTAL_PAGES],
        size: 18,
        color: theme.footerText,
        font: DOCUMENT_STYLES.fonts.body,
      }),
    ],
  });

  const brandingCell = logoBuffer
    ? new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [
          new ImageRun({
            data: logoBuffer,
            transformation: { width: 80, height: 13 },
            type: "png",
          }),
        ],
      })
    : new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [
          new TextRun({
            text: "Generated by AnythingLLM",
            size: 16,
            color: theme.footerText,
            font: DOCUMENT_STYLES.fonts.body,
          }),
        ],
      });

  return new Footer({
    children: [
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          ...noBorders,
          insideHorizontal: { style: "none" },
          insideVertical: { style: "none" },
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 50, type: WidthType.PERCENTAGE },
                borders: noBorders,
                children: [pageNumberParagraph],
              }),
              new TableCell({
                width: { size: 50, type: WidthType.PERCENTAGE },
                borders: noBorders,
                children: [brandingCell],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

/**
 * Document-wide defaults, so runs without their own font (list numbers and
 * bullets, empty paragraphs) use the body font instead of Word's Times New Roman.
 */
const DEFAULT_DOCUMENT_STYLES = {
  default: {
    document: { run: { font: DOCUMENT_STYLES.fonts.body, size: 24 } },
  },
};

module.exports = {
  DOCUMENT_STYLES,
  getTheme,
  getMargins,
  loadLibraries,
  htmlToDocxElements,
  createCoverPageSection,
  createRunningHeader,
  createRunningFooter,
  DEFAULT_DOCUMENT_STYLES,
};
