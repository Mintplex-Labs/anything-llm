/* eslint-env jest, node */

// Regression for the agent WebSocket follow-up path accepting arbitrary
// attachments without the documents.attach permission that the HTTP chat
// routes enforce via allowedAttachments.

jest.mock("../../../../../models/telemetry", () => ({
  Telemetry: { sendTelemetry: jest.fn() },
}));
jest.mock("../../../../../models/systemSettings", () => ({
  SystemSettings: { isMultiUserMode: jest.fn() },
}));
jest.mock("../../../../../models/user", () => ({
  User: { get: jest.fn() },
}));
jest.mock("../../../../../utils/permissions", () => ({
  PERMISSIONS: { documentsAttach: "documents.attach" },
  userCan: jest.fn(),
}));

const { SystemSettings } = require("../../../../../models/systemSettings");
const { User } = require("../../../../../models/user");
const { userCan } = require("../../../../../utils/permissions");
const {
  allowedSocketAttachments,
} = require("../../../../../utils/agents/aibitat/plugins/websocket.js");

const attachments = [
  { name: "bypass.png", mime: "image/png", contentString: "data:image/png;base64,AAAA" },
];

describe("allowedSocketAttachments", () => {
  beforeEach(() => jest.clearAllMocks());

  test("returns an empty array for no attachments", async () => {
    await expect(allowedSocketAttachments(7, [])).resolves.toEqual([]);
    expect(SystemSettings.isMultiUserMode).not.toHaveBeenCalled();
  });

  test("single-user mode leaves attachments untouched", async () => {
    SystemSettings.isMultiUserMode.mockResolvedValue(false);
    const result = await allowedSocketAttachments(7, attachments);
    expect(result).toBe(attachments);
    expect(User.get).not.toHaveBeenCalled();
    expect(userCan).not.toHaveBeenCalled();
  });

  test("multi-user mode without a user id drops attachments", async () => {
    SystemSettings.isMultiUserMode.mockResolvedValue(true);
    await expect(allowedSocketAttachments(null, attachments)).resolves.toEqual([]);
    expect(User.get).not.toHaveBeenCalled();
  });

  test("multi-user caller lacking documents.attach sends no attachments", async () => {
    SystemSettings.isMultiUserMode.mockResolvedValue(true);
    User.get.mockResolvedValue({ id: 9 });
    userCan.mockReturnValue(false);

    const result = await allowedSocketAttachments(9, attachments);

    expect(result).toEqual([]);
    expect(User.get).toHaveBeenCalledWith({ id: 9 });
    expect(userCan).toHaveBeenCalledWith(
      { id: 9 },
      "documents.attach"
    );
  });

  test("multi-user caller with documents.attach keeps attachments", async () => {
    SystemSettings.isMultiUserMode.mockResolvedValue(true);
    User.get.mockResolvedValue({ id: 9 });
    userCan.mockReturnValue(true);

    const result = await allowedSocketAttachments(9, attachments);
    expect(result).toBe(attachments);
  });
});
