const fs = require("fs");
const path = require("path");
const { default: slugify } = require("slugify");
const { v4 } = require("uuid");
const { writeToServerDocuments, sanitizeFileName } = require("../../files");
const { tokenizeString } = require("../../tokenizer");
const { ConfluencePagesLoader } = require("./ConfluenceLoader");

/**
 * Load Confluence documents from a spaceID and Confluence credentials
 * @param {object} args - forwarded request body params
 * @param {import("../../../middleware/setDataSigner").ResponseWithSigner} response - Express response object with encryptionWorker
 * @returns
 */
async function loadConfluence(
  {
    baseUrl = null,
    spaceKey = null,
    username = null,
    accessToken = null,
    cloud = true,
    personalAccessToken = null,
    bypassSSL = false,
  },
  response
) {
  if (!personalAccessToken && (!username || !accessToken)) {
    return {
      success: false,
      reason:
        "You need either a personal access token (PAT), or a username and access token to use the Confluence connector.",
    };
  }

  if (!baseUrl || !validBaseUrl(baseUrl)) {
    return {
      success: false,
      reason: "Provided base URL is not a valid URL.",
    };
  }

  if (!spaceKey) {
    return {
      success: false,
      reason: "You need to provide a Confluence space key.",
    };
  }

  const normalizedBaseUrl = resolveConfluenceBaseUrl(baseUrl, cloud);
  const { hostname } = new URL(normalizedBaseUrl);
  console.log(`-- Working Confluence ${normalizedBaseUrl} --`);
  const loader = new ConfluencePagesLoader({
    baseUrl: normalizedBaseUrl,
    spaceKey,
    username,
    accessToken,
    cloud,
    personalAccessToken,
    bypassSSL,
  });

  const { docs, error } = await loader
    .load()
    .then((docs) => {
      return { docs, error: null };
    })
    .catch((e) => {
      return {
        docs: [],
        error: e.message?.split("Error:")?.[1] || e.message,
      };
    });

  if (!docs.length || !!error) {
    return {
      success: false,
      reason: error ?? "No pages found for that Confluence space.",
    };
  }
  const outFolder = slugify(
    `confluence-${hostname}-${v4().slice(0, 4)}`
  ).toLowerCase();

  const outFolderPath =
    process.env.NODE_ENV === "development"
      ? path.resolve(
          __dirname,
          `../../../../server/storage/documents/${outFolder}`
        )
      : path.resolve(process.env.STORAGE_DIR, `documents/${outFolder}`);

  if (!fs.existsSync(outFolderPath))
    fs.mkdirSync(outFolderPath, { recursive: true });

  let storedPages = 0;
  for (const doc of docs) {
    // A page whose body is only an image, a layout macro or whitespace has
    // nothing to embed - it converts to an empty string or to whitespace such
    // as the &nbsp; an empty paragraph leaves behind.
    if (!doc.pageContent?.trim()) continue;

    const data = {
      id: v4(),
      url: doc.metadata.url + ".page",
      title: doc.metadata.title || doc.metadata.source,
      docAuthor: normalizedBaseUrl,
      description: doc.metadata.title,
      docSource: `${normalizedBaseUrl} Confluence`,
      chunkSource: generateChunkSource(
        {
          doc,
          baseUrl: normalizedBaseUrl,
          spaceKey,
          accessToken,
          username,
          personalAccessToken,
          cloud,
          bypassSSL,
        },
        response.locals.encryptionWorker
      ),
      published: new Date().toLocaleString(),
      wordCount: doc.pageContent.split(" ").length,
      pageContent: doc.pageContent,
      token_count_estimate: tokenizeString(doc.pageContent),
    };

    console.log(
      `[Confluence Loader]: Saving ${doc.metadata.title} to ${outFolder}`
    );

    const fileName = sanitizeFileName(
      `${slugify(doc.metadata.title)}-${data.id}`
    );
    writeToServerDocuments({
      data,
      filename: fileName,
      destinationOverride: outFolderPath,
    });
    storedPages++;
  }

  const skippedPages = docs.length - storedPages;
  if (skippedPages)
    console.warn(
      `[Confluence Loader]: Skipped ${skippedPages} of ${docs.length} pages in ${spaceKey} because they hold no text.`
    );

  // Nothing was written, so reporting success would point the user at a folder
  // the document picker lists with no documents in it.
  if (!storedPages) {
    if (fs.readdirSync(outFolderPath).length === 0) fs.rmdirSync(outFolderPath);
    return {
      success: false,
      reason: `No pages with readable text were found in the Confluence space ${spaceKey}.`,
    };
  }

  return {
    success: true,
    reason: null,
    data: {
      spaceKey,
      destination: outFolder,
    },
  };
}

/**
 * Gets the page content from a specific Confluence page, not all pages in a workspace.
 * @returns
 */
async function fetchConfluencePage({
  pageUrl,
  baseUrl,
  spaceKey,
  username,
  accessToken,
  personalAccessToken = null,
  cloud = true,
  bypassSSL = false,
}) {
  if (
    !pageUrl ||
    !baseUrl ||
    !spaceKey ||
    (!personalAccessToken && (!username || !accessToken))
  ) {
    return {
      success: false,
      content: null,
      reason:
        "You need either a username and access token, or a personal access token (PAT), to use the Confluence connector.",
    };
  }

  if (!validBaseUrl(baseUrl)) {
    return {
      success: false,
      content: null,
      reason: "Provided base URL is not a valid URL.",
    };
  }

  if (!spaceKey) {
    return {
      success: false,
      content: null,
      reason: "You need to provide a Confluence space key.",
    };
  }

  console.log(`-- Working Confluence Page ${pageUrl} --`);
  const normalizedBaseUrl = resolveConfluenceBaseUrl(baseUrl, cloud);
  const loader = new ConfluencePagesLoader({
    baseUrl: normalizedBaseUrl,
    spaceKey,
    username,
    accessToken,
    cloud,
    personalAccessToken,
    bypassSSL,
  });

  const pageId = extractConfluencePageId(pageUrl);
  if (pageId) {
    const { doc, error } = await loader
      .fetchPage(pageId)
      .then((doc) => ({ doc, error: null }))
      .catch((e) => ({
        doc: null,
        error: e.message?.split("Error:")?.[1] || e.message,
      }));

    if (error) {
      return {
        success: false,
        reason: error,
        content: null,
      };
    }

    if (!doc?.pageContent?.trim()) {
      return {
        success: false,
        reason: "Target page could not be found in Confluence space.",
        content: null,
      };
    }

    return {
      success: true,
      reason: null,
      content: doc.pageContent,
    };
  }

  const { docs, error } = await loader
    .load()
    .then((docs) => {
      return { docs, error: null };
    })
    .catch((e) => {
      return {
        docs: [],
        error: e.message?.split("Error:")?.[1] || e.message,
      };
    });

  if (!docs.length || !!error) {
    return {
      success: false,
      reason: error ?? "No pages found for that Confluence space.",
      content: null,
    };
  }

  const targetDocument = docs.find(
    (doc) => doc.pageContent && doc.metadata.url === pageUrl
  );
  if (!targetDocument) {
    return {
      success: false,
      reason: "Target page could not be found in Confluence space.",
      content: null,
    };
  }

  return {
    success: true,
    reason: null,
    content: targetDocument.pageContent,
  };
}

/**
 * Pulls the numeric page ID from a page URL in the loader's format
 * (`<base>[/wiki]/spaces/<KEY>/pages/<ID>`).
 * @param {string} pageUrl
 * @returns {string|null}
 */
function extractConfluencePageId(pageUrl) {
  try {
    return /\/pages\/(\d+)\/?$/.exec(new URL(pageUrl).pathname)?.[1] ?? null;
  } catch {
    return null;
  }
}

/**
 * Validates if the provided baseUrl is a valid URL at all.
 * @param {string} baseUrl
 * @returns {boolean}
 */
function validBaseUrl(baseUrl) {
  try {
    new URL(baseUrl);
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolves the Confluence base URL, preserving context paths for self-hosted deployments.
 * @param {string} baseUrl
 * @param {boolean} cloud
 * @returns {string}
 */
function resolveConfluenceBaseUrl(baseUrl, cloud = true) {
  const url = new URL(baseUrl);
  // Cloud URLs use just the origin; self-hosted may have a context path like /confluence
  if (cloud) return url.origin;

  const contextPath = url.pathname.replace(/\/+$/, "");
  return `${url.origin}${contextPath}`;
}

/**
 * Generate the full chunkSource for a specific Confluence page so that we can resync it later.
 * This data is encrypted into a single `payload` query param so we can replay credentials later
 * since this was encrypted with the systems persistent password and salt.
 * @param {object} chunkSourceInformation
 * @param {import("../../EncryptionWorker").EncryptionWorker} encryptionWorker
 * @returns {string}
 */
function generateChunkSource(
  {
    doc,
    baseUrl,
    spaceKey,
    accessToken,
    username,
    personalAccessToken,
    cloud,
    bypassSSL,
  },
  encryptionWorker
) {
  // Store only the credential in use. An unset key would expand to the string
  // "null" and be replayed as a real credential.
  const payload = {
    baseUrl,
    spaceKey,
    cloud,
    bypassSSL,
    ...(personalAccessToken
      ? { personalAccessToken }
      : { token: accessToken, username }),
  };
  return `confluence://${doc.metadata.url}?payload=${encryptionWorker.encrypt(
    JSON.stringify(payload)
  )}`;
}

module.exports = {
  loadConfluence,
  fetchConfluencePage,
  resolveConfluenceBaseUrl,
};
