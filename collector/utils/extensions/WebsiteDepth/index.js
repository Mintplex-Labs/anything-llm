const { v4 } = require("uuid");
const { PuppeteerLoader } = require("../../puppeteer");
const { default: slugify } = require("slugify");
const { parse } = require("node-html-parser");
const { writeToServerDocuments, documentsFolder } = require("../../files");
const { tokenizeString } = require("../../tokenizer");
const path = require("path");
const fs = require("fs");
const RuntimeSettings = require("../../runtimeSettings");
const { decodePathname } = require("../../url");
const { scrapeGenericUrl } = require("../../../processLink/convert/generic");
const { determineContentType } = require("../../../processLink/helpers");

async function discoverLinks(startUrl, maxDepth = 1, maxLinks = 20) {
  const baseUrl = new URL(startUrl);
  // Matches extractLinks, so in-page anchors resolve to the start page itself.
  baseUrl.hash = "";
  const startHref = baseUrl.href;
  const discoveredLinks = new Set([startHref]);
  let queue = [[startHref, 0]]; // [url, currentDepth]
  const scrapedUrls = new Set();

  for (let currentDepth = 0; currentDepth < maxDepth; currentDepth++) {
    const levelSize = queue.length;
    const nextQueue = [];

    for (let i = 0; i < levelSize && discoveredLinks.size < maxLinks; i++) {
      const [currentUrl, urlDepth] = queue[i];

      if (!scrapedUrls.has(currentUrl)) {
        scrapedUrls.add(currentUrl);
        const newLinks = await getPageLinks(currentUrl, baseUrl);

        for (const link of newLinks) {
          if (!discoveredLinks.has(link) && discoveredLinks.size < maxLinks) {
            discoveredLinks.add(link);
            if (urlDepth + 1 < maxDepth) {
              nextQueue.push([link, urlDepth + 1]);
            }
          }
        }
      }
    }

    queue = nextQueue;
    if (queue.length === 0 || discoveredLinks.size >= maxLinks) break;
  }

  return Array.from(discoveredLinks);
}

async function getPageLinks(url, baseUrl) {
  try {
    // Files have no links to follow, skip opening them in the browser
    const { processVia } = await determineContentType(url);
    if (processVia !== "web") return [];

    const runtimeSettings = new RuntimeSettings();
    /** @type {import('puppeteer').PuppeteerLaunchOptions} */
    let launchConfig = { headless: "new" };

    /* On MacOS 15.1, the headless=new option causes the browser to crash immediately.
     * It is not clear why this is the case, but it is reproducible. Since AnythinglLM
     * in production runs in a container, we can disable headless mode to workaround the issue for development purposes.
     *
     * This may show a popup window when scraping a page in development mode.
     * This is expected behavior if seen in development mode on MacOS 15+
     */
    if (
      process.platform === "darwin" &&
      process.env.NODE_ENV === "development"
    ) {
      console.log(
        "Darwin Development Mode: Disabling headless mode to prevent Chromium from crashing."
      );
      launchConfig.headless = "false";
    }

    // The URL the browser landed on: relative hrefs resolve against it, so a
    // page that redirects (e.g. /docs to /docs/) does not shift its links.
    let pageUrl = url;
    const loader = new PuppeteerLoader(url, {
      launchOptions: {
        headless: launchConfig.headless,
        ignoreHTTPSErrors: true,
        args: runtimeSettings.get("browserLaunchArgs"),
      },
      gotoOptions: { waitUntil: "networkidle2" },
      async evaluate(page) {
        pageUrl = page.url();
        return await page.evaluate(() => document.body.innerHTML);
      },
    });
    const docs = await loader.load();
    const html = docs[0].pageContent;
    const links = extractLinks(html, baseUrl, new URL(pageUrl));
    return links;
  } catch (error) {
    console.error(`Failed to get page links from ${url}.`, error);
    return [];
  }
}

function extractLinks(html, baseUrl, pageUrl = baseUrl) {
  const root = parse(html);
  const links = root.querySelectorAll("a");
  const extractedLinks = new Set();

  // The start URL's parent path, or "" for a bare origin, which stays
  // site-wide. Comparing the parsed origin and whole path segments rather
  // than a string prefix: "https://example.com" also prefixed
  // "https://example.com.evil.net", and "/docs" also prefixed
  // "/docs-private".
  const parentPath = baseUrl.pathname.split("/").slice(0, -1).join("/");
  const scopePath = parentPath === "/" ? "" : parentPath;

  for (const link of links) {
    const href = link.getAttribute("href");
    if (!href) continue;

    // A single malformed href (e.g. href="http://") must not abort
    // extraction of the page's remaining links.
    let absoluteUrl;
    try {
      absoluteUrl = new URL(href, pageUrl.href);
    } catch {
      continue;
    }

    const inScope =
      absoluteUrl.origin === baseUrl.origin &&
      (!scopePath ||
        absoluteUrl.pathname === scopePath ||
        absoluteUrl.pathname.startsWith(`${scopePath}/`));
    if (inScope) {
      absoluteUrl.hash = "";
      extractedLinks.add(absoluteUrl.href);
    }
  }

  return Array.from(extractedLinks);
}

async function bulkScrapePages(links, outFolderPath) {
  const runtimeSettings = new RuntimeSettings();
  /** @type {import('puppeteer').PuppeteerLaunchOptions} */
  let launchConfig = { headless: "new" };

  /* On MacOS 15.1, the headless=new option causes the browser to crash immediately.
   * It is not clear why this is the case, but it is reproducible. Since AnythinglLM
   * in production runs in a container, we can disable headless mode to workaround the issue for development purposes.
   *
   * This may show a popup window when scraping a page in development mode.
   * This is expected behavior if seen in development mode on MacOS 15+
   */
  if (process.platform === "darwin" && process.env.NODE_ENV === "development") {
    console.log(
      "Darwin Development Mode: Disabling headless mode to prevent Chromium from crashing."
    );
    launchConfig.headless = "false";
  }

  const scrapedData = [];

  for (let i = 0; i < links.length; i++) {
    const link = links[i];
    console.log(`Scraping ${i + 1}/${links.length}: ${link}`);

    try {
      let content;
      const { processVia } = await determineContentType(link);
      if (processVia === "web") {
        const loader = new PuppeteerLoader(link, {
          launchOptions: {
            headless: launchConfig.headless,
            ignoreHTTPSErrors: true,
            args: runtimeSettings.get("browserLaunchArgs"),
          },
          gotoOptions: { waitUntil: "networkidle2" },
          async evaluate(page) {
            return await page.evaluate(() => document.body.innerText);
          },
        });
        const docs = await loader.load();
        content = docs[0].pageContent;
      } else {
        // Puppeteer can't read files, parse them with the file converters
        ({ content } = await scrapeGenericUrl({ link, saveAsDocument: false }));
      }

      if (!content?.length) {
        console.warn(`Empty content for ${link}. Skipping.`);
        continue;
      }

      const url = new URL(link);
      const decodedPathname = decodePathname(url.pathname);
      const filename = `${url.hostname}${decodedPathname.replace(/\//g, "_")}`;

      const data = {
        id: v4(),
        url: "file://" + slugify(filename) + ".html",
        // Unslugified so pages that differ only by query string or by
        // non-Latin path segments stay distinguishable in the document picker.
        title: `${filename}${url.search}.html`,
        docAuthor: "no author found",
        description: "No description found.",
        docSource: "URL link uploaded by the user.",
        chunkSource: `link://${link}`,
        published: new Date().toLocaleString(),
        wordCount: content.split(" ").length,
        pageContent: content,
        token_count_estimate: tokenizeString(content),
      };

      writeToServerDocuments({
        data,
        filename: `${slugify(filename)}-${data.id}`,
        destinationOverride: outFolderPath,
      });
      scrapedData.push(data);

      console.log(`Successfully scraped ${link}.`);
    } catch (error) {
      console.error(`Failed to scrape ${link}.`, error);
    }
  }

  return scrapedData;
}

async function websiteScraper(startUrl, depth = 1, maxLinks = 20) {
  const websiteName = new URL(startUrl).hostname;
  const outFolder = slugify(
    `${slugify(websiteName)}-${v4().slice(0, 4)}`
  ).toLowerCase();
  const outFolderPath = path.resolve(documentsFolder, outFolder);
  console.log("Discovering links...");
  const linksToScrape = await discoverLinks(startUrl, depth, maxLinks);
  console.log(`Found ${linksToScrape.length} links to scrape.`);

  if (!fs.existsSync(outFolderPath))
    fs.mkdirSync(outFolderPath, { recursive: true });
  console.log("Starting bulk scraping...");
  const scrapedData = await bulkScrapePages(linksToScrape, outFolderPath);
  console.log(`Scraped ${scrapedData.length} pages.`);

  return scrapedData;
}

module.exports = websiteScraper;
// Exposed for tests; the scraper itself is the module's callable export.
module.exports.extractLinks = extractLinks;
