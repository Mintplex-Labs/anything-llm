/**
 * Loads a web page with Puppeteer and returns its content as documents.
 * A replica of LangChain's PuppeteerWebBaseLoader (langchain@0.1.36,
 * document_loaders/web/puppeteer). Extended by PuppeteerLoader in ../index.js.
 */
class PuppeteerWebBaseLoader {
  /**
   * @param {string} webPath - URL of the page to load
   * @param {Object} [options] - launchOptions, gotoOptions and evaluate(page, browser)
   */
  constructor(webPath, options) {
    this.webPath = webPath;
    this.options = options ?? undefined;
  }

  static async _scrape(url, options) {
    const { launch } = await PuppeteerWebBaseLoader.imports();
    const browser = await launch({
      headless: true,
      defaultViewport: null,
      ignoreDefaultArgs: ["--disable-extensions"],
      ...options?.launchOptions,
    });
    const page = await browser.newPage();
    await page.goto(url, {
      timeout: 180000,
      waitUntil: "domcontentloaded",
      ...options?.gotoOptions,
    });
    const bodyHTML = options?.evaluate
      ? await options?.evaluate(page, browser)
      : await page.evaluate(() => document.body.innerHTML);
    await browser.close();
    return bodyHTML;
  }

  /**
   * Scrapes the page at webPath.
   * @returns {Promise<string>} The page's body HTML, or the result of options.evaluate
   */
  async scrape() {
    return PuppeteerWebBaseLoader._scrape(this.webPath, this.options);
  }

  /**
   * Scrapes the page at webPath as a single document.
   * @returns {Promise<{pageContent: string, metadata: {source: string}}[]>}
   */
  async load() {
    const text = await this.scrape();
    return [toDocument(text, this.webPath)];
  }

  static async _screenshot(url, options) {
    const { launch } = await PuppeteerWebBaseLoader.imports();
    const browser = await launch({
      headless: true,
      defaultViewport: null,
      ignoreDefaultArgs: ["--disable-extensions"],
      ...options?.launchOptions,
    });
    const page = await browser.newPage();
    await page.goto(url, {
      timeout: 180000,
      waitUntil: "domcontentloaded",
      ...options?.gotoOptions,
    });
    const screenshot = await page.screenshot();
    const base64 = screenshot.toString("base64");
    return toDocument(base64, url);
  }

  /**
   * Screenshots the page at webPath.
   * @returns {Promise<{pageContent: string, metadata: {source: string}}>} The screenshot encoded in base64
   */
  async screenshot() {
    return PuppeteerWebBaseLoader._screenshot(this.webPath, this.options);
  }

  static async imports() {
    try {
      const { launch } = await import("puppeteer");
      return { launch };
    } catch (e) {
      console.error(e);
      throw new Error(
        "Please install puppeteer as a dependency with, e.g. `yarn add puppeteer`"
      );
    }
  }
}

/**
 * Same shape as LangChain's Document: pageContent is stringified, and left
 * undefined when empty.
 */
function toDocument(pageContent, source) {
  return {
    pageContent: pageContent ? pageContent.toString() : undefined,
    metadata: { source },
  };
}

module.exports = { PuppeteerWebBaseLoader };
