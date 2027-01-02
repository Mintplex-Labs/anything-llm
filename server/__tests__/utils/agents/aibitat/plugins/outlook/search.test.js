/* eslint-env jest */
jest.mock("../../../../../../utils/collectorApi", () => ({
  CollectorApi: class {},
}));
jest.mock("../../../../../../models/systemSettings", () => ({
  SystemSettings: {},
}));
jest.mock("../../../../../../utils/helpers", () => ({
  humanFileSize: (size) => String(size),
}));
jest.mock("../../../../../../utils/http", () => ({
  safeJsonParse: (_value, fallback) => fallback,
}));
jest.mock("../../../../../../utils/helpers/runtime", () => ({
  isDocker: () => false,
  isCloud: () => false,
}));

const outlookLib = require("../../../../../../utils/agents/aibitat/plugins/outlook/lib.js");
const {
  OutlookSearch,
} = require("../../../../../../utils/agents/aibitat/plugins/outlook/search/outlook-search.js");

const NEXT_LINK =
  "https://graph.microsoft.com/v1.0/me/messages?$top=1&$search=%22invoice%22&$skiptoken=abc";

function graphMessage(id) {
  return {
    id,
    conversationId: `conversation-${id}`,
    subject: `Subject ${id}`,
    from: { emailAddress: { address: "sender@example.com", name: "Sender" } },
    receivedDateTime: "2027-01-01T00:00:00Z",
    isRead: false,
    hasAttachments: false,
  };
}

function setupTool() {
  let config;
  const aibitat = {
    caller: "test-agent",
    introspect: jest.fn(),
    handlerProps: { log: jest.fn() },
    function: (fn) => (config = fn),
  };
  OutlookSearch.plugin().setup(aibitat);
  return { config, aibitat };
}

beforeEach(() => jest.restoreAllMocks());

describe("OutlookBridge.search pagination", () => {
  test("returns a page token and follows the Graph nextLink on the next page", async () => {
    const request = jest
      .spyOn(outlookLib, "request")
      .mockResolvedValueOnce({
        success: true,
        data: { value: [graphMessage("m1")], "@odata.nextLink": NEXT_LINK },
      })
      .mockResolvedValueOnce({
        success: true,
        data: { value: [graphMessage("m2")] },
      });

    const first = await outlookLib.search("invoice", 1);

    expect(first.success).toBe(true);
    expect(first.data.messages.map((m) => m.id)).toEqual(["m1"]);
    expect(first.data.hasMore).toBe(true);
    expect(first.data.nextPageToken).toEqual(expect.any(String));
    expect(request.mock.calls[0][0]).toContain('$search="invoice"');
    expect(request.mock.calls[0][0]).not.toContain("$skip");

    const second = await outlookLib.search(
      "invoice",
      1,
      first.data.nextPageToken
    );

    expect(request).toHaveBeenNthCalledWith(2, NEXT_LINK);
    expect(second.success).toBe(true);
    expect(second.data.messages.map((m) => m.id)).toEqual(["m2"]);
    expect(second.data.hasMore).toBe(false);
    expect(second.data.nextPageToken).toBeNull();
  });

  test("rejects a page token that does not point to Graph message search", async () => {
    const request = jest.spyOn(outlookLib, "request");

    for (const url of [
      "https://attacker.example/v1.0/me/messages",
      "https://graph.microsoft.com/v1.0/me/messages/../../users",
      "not a url",
    ]) {
      const token = Buffer.from(url, "utf8").toString("base64url");
      const result = await outlookLib.search("invoice", 10, token);
      expect(result.success).toBe(false);
      expect(result.error).toMatch(/Invalid page token/);
    }

    expect(request).not.toHaveBeenCalled();
  });
});

describe("outlook-search tool", () => {
  test("exposes pageToken instead of the ignored skip parameter", () => {
    const { config } = setupTool();

    expect(config.parameters.properties).toHaveProperty("pageToken");
    expect(config.parameters.properties).not.toHaveProperty("skip");
  });

  test("tells the agent how to fetch the next page and follows it", async () => {
    const request = jest
      .spyOn(outlookLib, "request")
      .mockResolvedValueOnce({
        success: true,
        data: { value: [graphMessage("m1")], "@odata.nextLink": NEXT_LINK },
      })
      .mockResolvedValueOnce({
        success: true,
        data: { value: [graphMessage("m2")] },
      });
    const { config } = setupTool();

    const first = await config.handler({ query: "invoice", limit: 1 });
    expect(first).toContain("More results are available");
    const token = first.match(/pageToken "([^"]+)"/)[1];
    expect(token).toEqual(expect.any(String));

    const second = await config.handler({
      query: "invoice",
      limit: 1,
      pageToken: token,
    });
    expect(request).toHaveBeenNthCalledWith(2, NEXT_LINK);
    expect(second).toContain("Subject m2");
    expect(second).not.toContain("More results are available");
  });
});
