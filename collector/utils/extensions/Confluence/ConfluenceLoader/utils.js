const { htmlToText } = require("html-to-text");

// Skips self-closing macros and stops at the macro's own closing tag, so an
// empty macro cannot capture the body of the next one.
const CODE_BLOCK_REGEX =
  /<ac:structured-macro[^>]*\sac:name="(?:code|noformat)"[^>]*(?<!\/)>(?:(?!<\/ac:structured-macro>)[\s\S])*?<ac:plain-text-body><!\[CDATA\[([\s\S]*?)\]\]><\/ac:plain-text-body>[\s\S]*?<\/ac:structured-macro>/g;
const CODE_BODY_REGEX =
  /<ac:plain-text-body><!\[CDATA\[([\s\S]*?)\]\]><\/ac:plain-text-body>/;
const LANGUAGE_REGEX = /<ac:parameter ac:name="language">(.*?)<\/ac:parameter>/;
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
    const code = match.match(CODE_BODY_REGEX)?.[1] || "";
    codeBlocks.push(`\`\`\`${language}\n${code.trim()}\n\`\`\``);
    return `<p>${CODE_BLOCK_MARKER}${codeBlocks.length - 1}</p>`;
  });
  return { content: replaced, codeBlocks };
}

function isInsideAcParameter(elem) {
  for (let parent = elem.parent; parent; parent = parent.parent) {
    if (parent.name === "ac:parameter") return true;
  }
  return false;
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
  // Attachments-macro source-page links are settings, not page text.
  if (isInsideAcParameter(elem)) return;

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
  if (title && title !== "@self") builder.addInline(title);
}

/**
 * Converts a page body in Confluence storage format to plain text, keeping
 * code blocks as fenced markdown and the visible text of page links.
 * @param {string} storage - page.body.storage.value
 * @returns {string}
 */
function storageFormatToText(storage) {
  const { content, codeBlocks } = extractCodeBlocks(storage);
  const plainText = htmlToText(content, {
    wordwrap: false,
    preserveNewlines: true,
    formatters: { confluenceLink: formatConfluenceLink },
    selectors: [{ selector: "ac\\:link", format: "confluenceLink" }],
  });
  return plainText
    .replace(/\n{3,}/g, "\n\n")
    .replace(
      new RegExp(`${CODE_BLOCK_MARKER}(\\d+)`, "g"),
      (marker, index) => codeBlocks[index] ?? marker
    );
}

module.exports = { storageFormatToText };
