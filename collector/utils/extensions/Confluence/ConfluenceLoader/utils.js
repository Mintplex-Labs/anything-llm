const { htmlToText } = require("html-to-text");

// Skips self-closing macros and stops at the macro's own closing tag, so an
// empty macro cannot capture the body of the next one.
const CODE_BLOCK_REGEX =
  /<ac:structured-macro[^>]*\sac:name="(?:code|noformat)"[^>]*(?<!\/)>(?:(?!<\/ac:structured-macro>)[\s\S])*?<ac:plain-text-body><!\[CDATA\[([\s\S]*?)\]\]><\/ac:plain-text-body>[\s\S]*?<\/ac:structured-macro>/g;
const CODE_BODY_REGEX =
  /<ac:plain-text-body><!\[CDATA\[([\s\S]*?)\]\]><\/ac:plain-text-body>/;
const LANGUAGE_REGEX = /<ac:parameter ac:name="language">(.*?)<\/ac:parameter>/;
const SPLIT_CDATA_END = "]]]]><![CDATA[>";
const CODE_BLOCK_MARKER = "ANYTHINGLLMCODEBLOCK";

/**
 * Swaps each code/noformat macro for a placeholder paragraph so htmlToText
 * cannot reflow the code, and returns the fenced blocks to put back after.
 * @param {string} content - Confluence storage format
 * @returns {{content: string, codeBlocks: string[]}}
 */
function extractCodeBlocks(content) {
  const codeBlocks = [];
  const replaced = content.replace(CODE_BLOCK_REGEX, (match) => {
    const language = match.match(LANGUAGE_REGEX)?.[1] || "";
    const code = (match.match(CODE_BODY_REGEX)?.[1] || "").replaceAll(
      SPLIT_CDATA_END,
      "]]>"
    );
    codeBlocks.push(`\`\`\`${language}\n${code.trim()}\n\`\`\``);
    return `<p>${CODE_BLOCK_MARKER}${codeBlocks.length - 1}</p>`;
  });
  return { content: replaced, codeBlocks };
}

function findElementByName(elem, name) {
  if (!elem) return null;
  if (elem.name === name) return elem;
  for (const child of elem.children || []) {
    const found = findElementByName(child, name);
    if (found) return found;
  }
  return null;
}

function extractCdataOrText(elem) {
  let text = "";
  for (const child of elem.children || []) {
    if ((child.type === "text" || child.type === "cdata") && child.data) {
      text += child.data;
    } else if (child.type === "comment" && typeof child.data === "string") {
      // htmlparser2 may surface CDATA as a comment node "[CDATA[...]]".
      const cdata = child.data.match(/^\[CDATA\[([\s\S]*)\]\]$/);
      if (cdata) text += cdata[1];
    } else if (child.children) {
      // A self-closing <ri:page/> may be treated as an open element, so the
      // link body can end up nested under it.
      text += extractCdataOrText(child);
    }
  }
  return text;
}

/**
 * html-to-text formatter for <ac:link>: prints the link's visible text, which
 * Confluence keeps in the link body or in the target's title/filename.
 */
function formatConfluenceLink(elem, walk, builder) {
  const richBody = findElementByName(elem, "ac:link-body");
  if (richBody) {
    walk(richBody.children || [], builder);
    return;
  }

  const plainBody = findElementByName(elem, "ac:plain-text-link-body");
  const plainText = plainBody ? extractCdataOrText(plainBody) : "";
  if (plainText) {
    builder.addInline(plainText);
    return;
  }

  const attachment = findElementByName(elem, "ri:attachment");
  const filename = attachment?.attribs?.["ri:filename"];
  if (filename) {
    builder.addInline(filename);
    return;
  }

  const resource =
    findElementByName(elem, "ri:page") ||
    findElementByName(elem, "ri:blog-post");
  const title = resource?.attribs?.["ri:content-title"];
  if (title && title !== "@self") {
    builder.addInline(title);
    return;
  }

  const space = findElementByName(elem, "ri:space");
  const spaceKey = space?.attribs?.["ri:space-key"];
  if (spaceKey) builder.addInline(spaceKey);
}

/**
 * html-to-text formatter for <ac:parameter>. Macro parameters are settings
 * (colours, ids, flags, source pages), so only the ones a reader sees on the
 * page are printed: a macro's title and a Jira macro's issue key.
 */
function formatConfluenceParameter(elem, _walk, builder) {
  const name = elem.attribs?.["ac:name"];
  const macro = elem.parent?.attribs?.["ac:name"];
  const isVisible = name === "title" || (name === "key" && macro === "jira");
  if (isVisible) builder.addInline(extractCdataOrText(elem));
}

/**
 * html-to-text formatter for <ac:task>: one line per task with a checkbox,
 * without the task's id and raw status.
 */
function formatConfluenceTask(elem, walk, builder) {
  const status = findElementByName(elem, "ac:task-status");
  const body = findElementByName(elem, "ac:task-body");
  const done = !!status && extractCdataOrText(status).trim() === "complete";
  builder.openBlock({ leadingLineBreaks: 1 });
  builder.addInline(done ? "[x] " : "[ ] ");
  walk(body?.children || [], builder);
  builder.closeBlock({ trailingLineBreaks: 1 });
}

/**
 * html-to-text formatter for <time>: prints the date, which only exists in
 * the datetime attribute. A self-closing <time/> is parsed as an open
 * element, so the text after it is walked as its children.
 */
function formatConfluenceDate(elem, walk, builder) {
  const date = elem.attribs?.datetime;
  if (date) builder.addInline(date);
  walk(elem.children || [], builder);
}

/**
 * html-to-text formatter for <ac:image>: prints the alt text, then any
 * caption inside the image.
 */
function formatConfluenceImage(elem, walk, builder) {
  const alt = elem.attribs?.["ac:alt"];
  if (alt) builder.addInline(alt);
  walk(elem.children || [], builder);
}

const FORMATTERS = {
  confluenceLink: formatConfluenceLink,
  confluenceParameter: formatConfluenceParameter,
  confluenceTask: formatConfluenceTask,
  confluenceImage: formatConfluenceImage,
  confluenceDate: formatConfluenceDate,
};

const SELECTORS = [
  { selector: "ac\\:link", format: "confluenceLink" },
  { selector: "ac\\:parameter", format: "confluenceParameter" },
  { selector: "ac\\:task", format: "confluenceTask" },
  { selector: "ac\\:image", format: "confluenceImage" },
  { selector: "time", format: "confluenceDate" },
  // Editor hint text of a template, never shown on the published page.
  { selector: "ac\\:placeholder", format: "skip" },
  // Confluence Cloud stores a node's settings and a second, legacy copy of
  // its content next to the content itself.
  { selector: "ac\\:adf-attribute", format: "skip" },
  { selector: "ac\\:adf-fallback", format: "skip" },
  { selector: "ac\\:adf-content", format: "block" },
  {
    selector: "table",
    format: "dataTable",
    options: { uppercaseHeaderCells: false, maxColumnWidth: 1000 },
  },
  ...["h1", "h2", "h3", "h4", "h5", "h6"].map((selector) => ({
    selector,
    options: { uppercase: false },
  })),
];

/**
 * Converts a page body in Confluence storage format to plain text, keeping
 * what a reader sees on the page and leaving out macro settings.
 * @param {string} storage - page.body.storage.value
 * @returns {string}
 */
function storageFormatToText(storage) {
  const { content, codeBlocks } = extractCodeBlocks(storage);
  const plainText = htmlToText(content, {
    wordwrap: false,
    preserveNewlines: true,
    formatters: FORMATTERS,
    selectors: SELECTORS,
  });
  return plainText
    .replace(/\n{3,}/g, "\n\n")
    .replace(
      new RegExp(`${CODE_BLOCK_MARKER}(\\d+)`, "g"),
      (marker, index) => codeBlocks[index] ?? marker
    );
}

module.exports = { storageFormatToText };
