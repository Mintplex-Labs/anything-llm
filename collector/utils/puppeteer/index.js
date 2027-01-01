const { PuppeteerWebBaseLoader } = require("./PuppeteerWebBaseLoader");
const RuntimeSettings = require("../runtimeSettings");

/**
 * Puppeteer page loader for the collector. Always closes the browser, whether the
 * scrape succeeds or throws (navigation timeout, destroyed execution context,
 * net::ERR_*), so a long-running collector never accumulates orphaned Chromium
 * processes. Overrides scrape() because the base scrape() calls the static
 * _scrape by class name, which a subclass cannot intercept.
 * Also accepts `headers`, sent with every request of the page.
 * Throws when the page answers with an HTTP error (404, 503...), so an error page
 * is never stored, or synced over a good document, as if it were the content.
 */
class PuppeteerLoader extends PuppeteerWebBaseLoader {
  async scrape() {
    const { launch } = await PuppeteerWebBaseLoader.imports();
    const pageLoadTimeout = new RuntimeSettings().get("pageLoadTimeout");
    const browser = await launch({
      headless: true,
      defaultViewport: null,
      ignoreDefaultArgs: ["--disable-extensions"],
      protocolTimeout: pageLoadTimeout,
      ...this.options?.launchOptions,
    });
    try {
      const page = await browser.newPage();
      if (this.options?.headers)
        await page.setExtraHTTPHeaders(this.options.headers);
      // The last navigation counts: a challenge page can answer 403 or 503 and
      // then load the real page.
      let status = null;
      page.on("response", (response) => {
        if (
          response.request().isNavigationRequest() &&
          response.frame() === page.mainFrame()
        )
          status = response.status();
      });
      await page.goto(this.webPath, {
        timeout: pageLoadTimeout,
        waitUntil: "domcontentloaded",
        ...this.options?.gotoOptions,
      });
      if (status >= 400)
        throw new Error(`${this.webPath} responded with HTTP ${status}`);
      return this.options?.evaluate
        ? await this.options.evaluate(page, browser)
        : await page.evaluate(() => document.body.innerHTML);
    } finally {
      // A wedged browser can make close() reject; never leave its process behind.
      await browser.close().catch(() => browser.process()?.kill("SIGKILL"));
    }
  }
}

module.exports = { PuppeteerLoader };
