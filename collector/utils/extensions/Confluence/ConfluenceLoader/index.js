/*
 * This is a custom implementation of the Confluence langchain loader. There was an issue where
 * code blocks were not being extracted. This is a temporary fix until this issue is resolved.*/

const { htmlToText } = require("html-to-text");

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

class ConfluencePagesLoader {
  constructor({
    baseUrl,
    spaceKey,
    username,
    accessToken,
    limit = 25,
    expand = "body.storage,version",
    personalAccessToken,
    cloud = true,
    bypassSSL = false,
  }) {
    this.baseUrl = baseUrl;
    this.spaceKey = spaceKey;
    this.username = username;
    this.accessToken = accessToken;
    this.limit = limit;
    this.expand = expand;
    this.personalAccessToken = personalAccessToken;
    this.cloud = cloud;
    this.bypassSSL = bypassSSL;
    this.log("Initialized Confluence Loader");
    if (this.bypassSSL)
      this.log("!!SSL bypass is enabled!! Use at your own risk!!");
  }

  log(message, ...args) {
    console.log(`\x1b[36m[Confluence Loader]\x1b[0m ${message}`, ...args);
  }

  get authorizationHeader() {
    if (this.personalAccessToken) {
      return `Bearer ${this.personalAccessToken}`;
    } else if (this.username && this.accessToken) {
      const authToken = Buffer.from(
        `${this.username}:${this.accessToken}`
      ).toString("base64");
      return `Basic ${authToken}`;
    }
    return undefined;
  }

  async load(options) {
    const pages = await this.fetchAllPagesInSpace(
      options?.start,
      options?.limit
    );
    return pages.map((page) => this.createDocumentFromPage(page));
  }

  async fetchConfluenceData(url) {
    try {
      const initialHeaders = {
        "Content-Type": "application/json",
        Accept: "application/json",
      };
      const authHeader = this.authorizationHeader;
      if (authHeader) initialHeaders.Authorization = authHeader;

      // If SSL bypass is enabled, set the NODE_TLS_REJECT_UNAUTHORIZED environment variable
      if (this.bypassSSL) process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
      const response = await fetch(url, { headers: initialHeaders });
      if (!response.ok) {
        throw new Error(
          `Failed to fetch ${url} from Confluence: ${response.status}`
        );
      }
      return await response.json();
    } catch (error) {
      this.log("Error:", error);
      throw new Error(error.message);
    } finally {
      if (this.bypassSSL) process.env.NODE_TLS_REJECT_UNAUTHORIZED = "1";
    }
  }

  // https://developer.atlassian.com/cloud/confluence/rest/v2/intro/#auth
  async fetchAllPagesInSpace(start = 0, limit = this.limit) {
    const url = `${this.baseUrl}${
      this.cloud ? "/wiki" : ""
    }/rest/api/content?spaceKey=${
      this.spaceKey
    }&limit=${limit}&start=${start}&expand=${this.expand}`;
    const data = await this.fetchConfluenceData(url);
    if (data.size === 0) {
      return [];
    }
    const nextPageStart = start + data.size;
    const nextPageResults = await this.fetchAllPagesInSpace(
      nextPageStart,
      limit
    );
    return data.results.concat(nextPageResults);
  }

  createDocumentFromPage(page) {
    const codeBlocks = [];
    const extractCodeBlocks = (content) => {
      // Skips self-closing macros and stops at the macro's own closing tag, so an
      // empty macro cannot capture the body of the next one.
      const codeBlockRegex =
        /<ac:structured-macro[^>]*\sac:name="(?:code|noformat)"[^>]*(?<!\/)>(?:(?!<\/ac:structured-macro>)[\s\S])*?<ac:plain-text-body><!\[CDATA\[([\s\S]*?)\]\]><\/ac:plain-text-body>[\s\S]*?<\/ac:structured-macro>/g;
      const languageRegex =
        /<ac:parameter ac:name="language">(.*?)<\/ac:parameter>/;

      return content.replace(codeBlockRegex, (match) => {
        const language = match.match(languageRegex)?.[1] || "";
        const code =
          match.match(
            /<ac:plain-text-body><!\[CDATA\[([\s\S]*?)\]\]><\/ac:plain-text-body>/
          )?.[1] || "";
        codeBlocks.push(`\`\`\`${language}\n${code.trim()}\n\`\`\``);
        return `<p>ANYTHINGLLMCODEBLOCK${codeBlocks.length - 1}</p>`;
      });
    };

    const contentWithCodeBlocks = extractCodeBlocks(page.body.storage.value);
    const plainTextContent = htmlToText(contentWithCodeBlocks, {
      wordwrap: false,
      preserveNewlines: true,
      formatters: {
        confluenceLink: formatConfluenceLink,
      },
      selectors: [{ selector: "ac\\:link", format: "confluenceLink" }],
    });
    const textWithPreservedStructure = plainTextContent
      .replace(/\n{3,}/g, "\n\n")
      .replace(
        /ANYTHINGLLMCODEBLOCK(\d+)/g,
        (marker, index) => codeBlocks[index] ?? marker
      );
    const pageUrl = `${this.baseUrl}${this.cloud ? "/wiki" : ""}/spaces/${
      this.spaceKey
    }/pages/${page.id}`;

    return {
      pageContent: textWithPreservedStructure,
      metadata: {
        id: page.id,
        status: page.status,
        title: page.title,
        type: page.type,
        url: pageUrl,
        version: page.version?.number,
        updated_by: page.version?.by?.displayName,
        updated_at: page.version?.when,
      },
    };
  }
}

module.exports = { ConfluencePagesLoader };
