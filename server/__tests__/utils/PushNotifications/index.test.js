/* eslint-env jest */
const fs = require("fs");
const os = require("os");
const path = require("path");

const mockSendNotification = jest.fn();
jest.mock("web-push", () => ({
  setVapidDetails: jest.fn(),
  generateVAPIDKeys: jest.fn(() => ({
    publicKey: "test-public-key",
    privateKey: "test-private-key",
  })),
  sendNotification: (...args) => mockSendNotification(...args),
}));

const mockIsMultiUserMode = jest.fn();
jest.mock("../../../models/systemSettings", () => ({
  SystemSettings: {
    isMultiUserMode: (...args) => mockIsMultiUserMode(...args),
  },
}));

const mockUserWhere = jest.fn();
const mockUserUpdate = jest.fn();
jest.mock("../../../models/user", () => ({
  User: {
    _where: (...args) => mockUserWhere(...args),
    _update: (...args) => mockUserUpdate(...args),
  },
}));

const { PushNotifications } = require("../../../utils/PushNotifications");

const SUBSCRIPTION = {
  endpoint: "https://push.example.com/subscription",
  keys: { auth: "auth-key", p256dh: "p256dh-key" },
};

const pushError = (statusCode, message = "Received unexpected response code") =>
  Object.assign(new Error(message), { statusCode });

describe("PushNotifications expired subscription cleanup", () => {
  let storageDir;
  let service;
  let primarySubscriptionPath;
  let logSpy;

  beforeEach(() => {
    jest.clearAllMocks();
    mockSendNotification.mockResolvedValue({ statusCode: 201 });
    storageDir = fs.mkdtempSync(path.join(os.tmpdir(), "push-notifications-"));
    process.env.STORAGE_DIR = storageDir;
    process.env.NODE_ENV = "test";
    PushNotifications.instance = null;
    service = new PushNotifications();
    primarySubscriptionPath = path.resolve(
      storageDir,
      "push-notifications",
      "primary-subscription.json"
    );
    jest
      .spyOn(PushNotifications.prototype, "pushService", "get")
      .mockReturnValue({ sendNotification: mockSendNotification });
    logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockRestore();
    jest.restoreAllMocks();
    fs.rmSync(storageDir, { recursive: true, force: true });
    delete process.env.STORAGE_DIR;
  });

  describe("single user mode", () => {
    beforeEach(async () => {
      mockIsMultiUserMode.mockResolvedValue(false);
      await service.registerSubscription(null, SUBSCRIPTION);
      expect(fs.existsSync(primarySubscriptionPath)).toBe(true);
    });

    it.each([404, 410])(
      "removes the primary subscription on a %i response",
      async (statusCode) => {
        mockSendNotification.mockRejectedValueOnce(pushError(statusCode));

        await expect(
          service.sendNotification({ to: "primary", payload: {} })
        ).resolves.toBeUndefined();

        expect(fs.existsSync(primarySubscriptionPath)).toBe(false);

        // A deleted subscription is not retried on the next send.
        await service.sendNotification({ to: "primary", payload: {} });
        expect(mockSendNotification).toHaveBeenCalledTimes(1);
      }
    );

    it("does not reload an expired primary subscription on the next job", async () => {
      mockSendNotification.mockRejectedValueOnce(pushError(410));
      await service.sendNotification({ to: "primary", payload: {} });

      await service.loadSubscriptions();
      await service.sendNotification({ to: "primary", payload: {} });

      expect(mockSendNotification).toHaveBeenCalledTimes(1);
    });

    it("does not throw when the subscription file is already gone", async () => {
      fs.rmSync(primarySubscriptionPath);
      mockSendNotification.mockRejectedValueOnce(pushError(410));

      await expect(
        service.sendNotification({ to: "primary", payload: {} })
      ).resolves.toBeUndefined();

      expect(fs.existsSync(primarySubscriptionPath)).toBe(false);
    });

    it("keeps the subscription for other push errors", async () => {
      mockSendNotification.mockRejectedValueOnce(
        pushError(500, "Server error")
      );

      await service.sendNotification({ to: "primary", payload: {} });

      expect(fs.existsSync(primarySubscriptionPath)).toBe(true);

      await service.sendNotification({ to: "primary", payload: {} });
      expect(mockSendNotification).toHaveBeenCalledTimes(2);
    });

    it("keeps the subscription for errors without a status code", async () => {
      mockSendNotification.mockRejectedValueOnce(new Error("socket hang up"));

      await service.sendNotification({ to: "primary", payload: {} });

      expect(fs.existsSync(primarySubscriptionPath)).toBe(true);
    });
  });

  describe("multi user mode", () => {
    const userId = 7;

    beforeEach(async () => {
      mockIsMultiUserMode.mockResolvedValue(true);
      mockUserWhere.mockResolvedValue([
        {
          id: userId,
          web_push_subscription_config: JSON.stringify(SUBSCRIPTION),
        },
      ]);
      mockUserUpdate.mockResolvedValue({ user: { id: userId }, message: null });
      await service.loadSubscriptions();
    });

    it.each([404, 410])(
      "clears the user's stored subscription on a %i response",
      async (statusCode) => {
        mockSendNotification.mockRejectedValueOnce(pushError(statusCode));

        await expect(
          service.sendNotification({ to: userId, payload: {} })
        ).resolves.toBeUndefined();

        expect(mockUserUpdate).toHaveBeenCalledWith(userId, {
          web_push_subscription_config: null,
        });

        // A cleared subscription is not retried on the next send.
        await service.sendNotification({ to: userId, payload: {} });
        expect(mockSendNotification).toHaveBeenCalledTimes(1);
      }
    );

    it("keeps the stored subscription for other push errors", async () => {
      mockSendNotification.mockRejectedValueOnce(
        pushError(500, "Server error")
      );

      await service.sendNotification({ to: userId, payload: {} });

      expect(mockUserUpdate).not.toHaveBeenCalled();

      await service.sendNotification({ to: userId, payload: {} });
      expect(mockSendNotification).toHaveBeenCalledTimes(2);
    });
  });
});
