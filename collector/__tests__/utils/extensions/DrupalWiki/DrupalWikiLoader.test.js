/* eslint-env jest, node */
process.env.STORAGE_DIR = "test-storage";

const {
  loadAndStoreSpaces,
  parseSpaceIds,
} = require("../../../../utils/extensions/DrupalWiki");

describe("parseSpaceIds", () => {
  test("parses a comma separated list of ids", () => {
    expect(parseSpaceIds("21,56, 67")).toEqual({
      spaceIdsArr: [21, 56, 67],
      invalidSpaceIds: [],
    });
  });

  test("reports entries that are not positive integers", () => {
    expect(parseSpaceIds("21,,56")).toEqual({
      spaceIdsArr: [21, 56],
      invalidSpaceIds: [""],
    });
    expect(parseSpaceIds("21,Handbook")).toEqual({
      spaceIdsArr: [21],
      invalidSpaceIds: ["Handbook"],
    });
    expect(parseSpaceIds("0,-4,1.5")).toEqual({
      spaceIdsArr: [],
      invalidSpaceIds: ["0", "-4", "1.5"],
    });
  });
});

describe("loadAndStoreSpaces", () => {
  const response = { locals: { encryptionWorker: { encrypt: () => "enc" } } };

  test("refuses a spaceIds list with an unparsable entry", async () => {
    const result = await loadAndStoreSpaces(
      {
        baseUrl: "https://mywiki.drupal-wiki.net",
        spaceIds: "21,",
        accessToken: "token",
      },
      response
    );

    expect(result.success).toBe(false);
    expect(result.reason).toMatch(/not valid numeric ids/i);
  });
});
