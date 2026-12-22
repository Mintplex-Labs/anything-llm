/*
 * This is a custom implementation of the Confluence langchain loader. There was an issue where
 * code blocks were not being extracted. This is a temporary fix until this issue is resolved.*/

const { storageFormatToText } = require("./utils");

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

  async fetchPage(pageId) {
    const url = `${this.baseUrl}${
      this.cloud ? "/wiki" : ""
    }/rest/api/content/${encodeURIComponent(pageId)}?expand=${
      this.expand
    },space`;
    const page = await this.fetchConfluenceData(url);
    if (
      !page ||
      page.type !== "page" ||
      page.status !== "current" ||
      (this.spaceKey && page.space?.key !== this.spaceKey) ||
      !page.body?.storage?.value
    ) {
      return null;
    }
    return this.createDocumentFromPage(page);
  }

  async fetchConfluenceData(url) {
    try {
      const initialHeaders = {
        "Content-Type": "application/json",
        Accept: "application/json",
      };
      const authHeader = this.authorizationHeader;
      if (authHeader) initialHeaders.Authorization = authHeader;

      if (!this.bypassSSL) {
        const response = await fetch(url, { headers: initialHeaders });
        if (!response.ok) {
          throw new Error(
            `Failed to fetch ${url} from Confluence: ${response.status}`
          );
        }
        return await response.json();
      }

      // Scope self-signed/internal TLS bypass to this request only rather than
      // mutating process.env.NODE_TLS_REJECT_UNAUTHORIZED across concurrent jobs.
      const http = require("http");
      const https = require("https");
      const parsed = new URL(url);
      const client = parsed.protocol === "https:" ? https : http;
      const agent =
        parsed.protocol === "https:"
          ? new https.Agent({ rejectUnauthorized: false })
          : undefined;

      try {
        const { statusCode, body } = await new Promise((resolve, reject) => {
          const req = client.request(
            parsed,
            { method: "GET", headers: initialHeaders, agent },
            (res) => {
              let data = "";
              res.setEncoding("utf8");
              res.on("data", (chunk) => (data += chunk));
              res.on("end", () =>
                resolve({ statusCode: res.statusCode || 0, body: data })
              );
            }
          );
          req.on("error", reject);
          req.end();
        });

        if (statusCode < 200 || statusCode >= 300) {
          throw new Error(
            `Failed to fetch ${url} from Confluence: ${statusCode}`
          );
        }
        return JSON.parse(body);
      } finally {
        if (agent) agent.destroy();
      }
    } catch (error) {
      this.log("Error:", error);
      throw new Error(error.message);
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
    const pageContent = storageFormatToText(page.body.storage.value);
    const pageUrl = `${this.baseUrl}${this.cloud ? "/wiki" : ""}/spaces/${
      this.spaceKey
    }/pages/${page.id}`;

    return {
      pageContent,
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
