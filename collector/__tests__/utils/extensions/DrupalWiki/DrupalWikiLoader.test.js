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

  test("ignores blank entries left by a stray comma", () => {
    expect(parseSpaceIds("21,,56")).toEqual({
      spaceIdsArr: [21, 56],
      invalidSpaceIds: [],
    });
    expect(parseSpaceIds("21,")).toEqual({
      spaceIdsArr: [21],
      invalidSpaceIds: [],
    });
    expect(parseSpaceIds(" , ")).toEqual({
      spaceIdsArr: [],
      invalidSpaceIds: [],
    });
  });

  test("reports entries that are not positive integers", () => {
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
  const response = {
    locals: { encryptionWorker: { encrypt: () => "enc" } },
  };

  let fetchSpy;

  beforeEach(() => {
    fetchSpy = jest
      .spyOn(global, "fetch")
      .mockRejectedValue(new Error("no request should be made"));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("refuses a spaceIds list with an entry that is not an id", async () => {
    const result = await loadAndStoreSpaces(
      {
        baseUrl: "https://mywiki.drupal-wiki.net",
        spaceIds: "21,Handbook",
        accessToken: "token",
      },
      response
    );

    expect(result.success).toBe(false);
    expect(result.reason).toMatch(/not valid numeric ids/i);
    expect(result.reason).toContain("Handbook");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test("refuses a spaceIds list that holds no id at all", async () => {
    const result = await loadAndStoreSpaces(
      {
        baseUrl: "https://mywiki.drupal-wiki.net",
        spaceIds: ",",
        accessToken: "token",
      },
      response
    );

    expect(result.success).toBe(false);
    expect(result.reason).toMatch(/please provide a list of spaceIds/i);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
