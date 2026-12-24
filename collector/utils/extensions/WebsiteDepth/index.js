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
  let baseUrl = new URL(startUrl);
  // Matches extractLinks, so in-page anchors resolve to the start page itself.
  baseUrl.hash = "";
  const startHref = baseUrl.href;
  const discoveredLinks = [startHref];
  // Every URL found or landed on, so a page reached by two URLs (before and
  // after a redirect) is listed once and takes one maxLinks slot.
  const seenUrls = new Set([startHref]);
  let queue = [[startHref, 0]]; // [url, currentDepth]

  for (let currentDepth = 0; currentDepth < maxDepth; currentDepth++) {
    const levelSize = queue.length;
    const nextQueue = [];

    for (let i = 0; i < levelSize && discoveredLinks.length < maxLinks; i++) {
      const [currentUrl, urlDepth] = queue[i];
      const page = await loadPage(currentUrl);
      if (!page) continue;

      // Relative links resolve against the URL the browser landed on. The
      // start page's landing URL also sets the crawl's origin (http to https,
      // example.com to www.example.com).
      if (currentUrl === startHref) baseUrl = crawlBase(baseUrl, page.url);
      if (page.url.href !== currentUrl && isInScope(page.url, baseUrl)) {
        const index = discoveredLinks.indexOf(currentUrl);
        if (seenUrls.has(page.url.href)) discoveredLinks.splice(index, 1);
        else discoveredLinks[index] = page.url.href;
        seenUrls.add(page.url.href);
      }

      for (const link of extractLinks(page.html, baseUrl, page.url)) {
        if (!seenUrls.has(link) && discoveredLinks.length < maxLinks) {
          seenUrls.add(link);
          discoveredLinks.push(link);
          if (urlDepth + 1 < maxDepth) {
            nextQueue.push([link, urlDepth + 1]);
          }
        }
      }
    }

    queue = nextQueue;
    if (queue.length === 0 || discoveredLinks.length >= maxLinks) break;
  }

  return discoveredLinks;
}

/**
 * The scope to crawl: the folder of the URL the user typed, on the origin the
 * start page landed on. If the redirect left that folder (the docs moved),
 * the scope follows the page to its new folder.
 */
function crawlBase(requestedUrl, landedUrl) {
  const base = new URL(
    requestedUrl.pathname + requestedUrl.search,
    landedUrl.origin
  );
  return isInScope(landedUrl, base) ? base : landedUrl;
}

/**
 * Loads a web page in the browser.
 * @returns {Promise<{html: string, url: URL} | null>} the page's HTML and the
 * URL it landed on after redirects (without #fragment), or null for a file
 * or a page that failed to load.
 */
async function loadPage(url) {
  try {
    // Files have no links to follow, skip opening them in the browser
    const { processVia } = await determineContentType(url);
    if (processVia !== "web") return null;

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

    let landedUrl = url;
    const loader = new PuppeteerLoader(url, {
      launchOptions: {
        headless: launchConfig.headless,
        ignoreHTTPSErrors: true,
        args: runtimeSettings.get("browserLaunchArgs"),
      },
      gotoOptions: { waitUntil: "networkidle2" },
      async evaluate(page) {
        landedUrl = page.url();
        return await page.evaluate(() => document.body.innerHTML);
      },
    });
    const docs = await loader.load();
    const pageUrl = new URL(landedUrl);
    pageUrl.hash = "";
    return { html: docs[0].pageContent, url: pageUrl };
  } catch (error) {
    console.error(`Failed to get page links from ${url}.`, error);
    return null;
  }
}

function extractLinks(html, baseUrl, pageUrl = baseUrl) {
  const root = parse(html);
  const links = root.querySelectorAll("a");
  const extractedLinks = new Set();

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

    if (isInScope(absoluteUrl, baseUrl)) {
      absoluteUrl.hash = "";
      extractedLinks.add(absoluteUrl.href);
    }
  }

  return Array.from(extractedLinks);
}

function isInScope(url, baseUrl) {
  // The start URL's parent path, or "" for a bare origin, which stays
  // site-wide. Comparing the parsed origin and whole path segments rather
  // than a string prefix: "https://example.com" also prefixed
  // "https://example.com.evil.net", and "/docs" also prefixed
  // "/docs-private".
  const parentPath = baseUrl.pathname.split("/").slice(0, -1).join("/");
  const scopePath = parentPath === "/" ? "" : parentPath;
  return (
    url.origin === baseUrl.origin &&
    (!scopePath ||
      url.pathname === scopePath ||
      url.pathname.startsWith(`${scopePath}/`))
  );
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
  // Pages already stored, by the URL they landed on: two links that redirect
  // to the same page (/docs and /docs/) store it once.
  const storedPages = new Set();

  for (let i = 0; i < links.length; i++) {
    const link = links[i];
    console.log(`Scraping ${i + 1}/${links.length}: ${link}`);

    try {
      let content;
      const { processVia } = await determineContentType(link);
      if (processVia === "web") {
        let landedUrl = link;
        const loader = new PuppeteerLoader(link, {
          launchOptions: {
            headless: launchConfig.headless,
            ignoreHTTPSErrors: true,
            args: runtimeSettings.get("browserLaunchArgs"),
          },
          gotoOptions: { waitUntil: "networkidle2" },
          async evaluate(page) {
            landedUrl = page.url().split("#")[0];
            return await page.evaluate(() => document.body.innerText);
          },
        });
        const docs = await loader.load();
        if (storedPages.has(landedUrl)) {
          console.log(`Skipping ${link}: already stored as ${landedUrl}.`);
          continue;
        }
        storedPages.add(landedUrl);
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

      const doc = writeToServerDocuments({
        data,
        filename: `${slugify(filename)}-${data.id}`,
        destinationOverride: outFolderPath,
      });
      scrapedData.push({
        ...data,
        ...(doc?.location ? { location: doc.location } : {}),
      });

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
