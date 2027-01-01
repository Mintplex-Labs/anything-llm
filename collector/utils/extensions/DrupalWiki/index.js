/**
 * Copyright 2024
 *
 * Authors:
 *  - Eugen Mayer (KontextWork)
 */

const { DrupalWiki } = require("./DrupalWiki");
const { validBaseUrl } = require("../../../utils/http");

async function loadAndStoreSpaces(
  { baseUrl = null, spaceIds = null, accessToken = null },
  response
) {
  if (!baseUrl) {
    return {
      success: false,
      reason:
        "Please provide your baseUrl like https://mywiki.drupal-wiki.net.",
    };
  } else if (!validBaseUrl(baseUrl)) {
    return {
      success: false,
      reason: "Provided base URL is not a valid URL.",
    };
  }

  if (!spaceIds) {
    return {
      success: false,
      reason:
        "Please provide a list of spaceIds like 21,56,67 you want to extract",
    };
  }

  if (!accessToken) {
    return {
      success: false,
      reason: "Please provide a REST API-Token.",
    };
  }

  // Validate before any request is made. An entry that is not a space id - a
  // space name or a typo - would otherwise be sent as ?space=NaN and surface as
  // a connector error after part of the import already ran.
  const { spaceIdsArr, invalidSpaceIds } = parseSpaceIds(spaceIds);
  if (invalidSpaceIds.length) {
    return {
      success: false,
      reason: `These spaceIds are not valid numeric ids: ${invalidSpaceIds
        .map((id) => `"${id}"`)
        .join(", ")}. Please provide a list of spaceIds like 21,56,67.`,
    };
  }

  if (!spaceIdsArr.length) {
    return {
      success: false,
      reason:
        "Please provide a list of spaceIds like 21,56,67 you want to extract",
    };
  }

  console.log(`-- Working Drupal Wiki ${baseUrl} for spaceIds: ${spaceIds} --`);
  const drupalWiki = new DrupalWiki({ baseUrl, accessToken });

  const encryptionWorker = response.locals.encryptionWorker;

  let storedPages = 0;
  for (const spaceId of spaceIdsArr) {
    try {
      storedPages += await drupalWiki.loadAndStoreAllPagesForSpace(
        spaceId,
        encryptionWorker
      );
      console.log(`--- Finished space ${spaceId} ---`);
    } catch (e) {
      console.error(e);
      return {
        success: false,
        reason: e.message,
        data: {},
      };
    }
  }
  console.log(`-- Finished all spaces--`);

  if (storedPages === 0)
    return {
      success: false,
      reason: `No pages with content were imported from Drupal Wiki spaces ${spaceIds}.`,
      data: {},
    };

  return {
    success: true,
    reason: null,
    data: {
      spaceIds,
      destination: drupalWiki.storagePath,
    },
  };
}

/**
 * Splits the comma separated spaceIds input into positive integers. Blank entries - a
 * trailing comma, a double comma - are ignored, and every entry that is not a positive
 * integer is collected so the caller can name it back to the user.
 * @param {string} spaceIds - comma separated list of spaceIds
 * @returns {{spaceIdsArr: number[], invalidSpaceIds: string[]}}
 */
function parseSpaceIds(spaceIds) {
  const spaceIdsArr = [];
  const invalidSpaceIds = [];

  for (const entry of spaceIds.split(",")) {
    const trimmed = entry.trim();
    if (!trimmed) continue;

    const spaceId = Number(trimmed);
    if (!Number.isInteger(spaceId) || spaceId <= 0) {
      invalidSpaceIds.push(trimmed);
      continue;
    }
    spaceIdsArr.push(spaceId);
  }

  return { spaceIdsArr, invalidSpaceIds };
}

/**
 * Gets the page content from a specific Confluence page, not all pages in a workspace.
 * @returns
 */
async function loadPage({ baseUrl, pageId, accessToken }) {
  console.log(`-- Working Drupal Wiki Page ${pageId} of ${baseUrl} --`);
  const drupalWiki = new DrupalWiki({ baseUrl, accessToken });
  try {
    const page = await drupalWiki.loadPage(pageId);
    return {
      success: true,
      reason: null,
      content: page.processedBody,
    };
  } catch {
    return {
      success: false,
      reason: `Failed (re)-fetching DrupalWiki page ${pageId} form ${baseUrl}}`,
      content: null,
    };
  }
}

module.exports = {
  loadAndStoreSpaces,
  loadPage,
  parseSpaceIds,
};
