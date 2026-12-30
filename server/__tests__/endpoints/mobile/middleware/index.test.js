jest.mock("../../../../models/mobileDevice", () => ({
  MobileDevice: { get: jest.fn(), tempToken: jest.fn() },
}));
jest.mock("../../../../models/systemSettings", () => ({
  SystemSettings: { isMultiUserMode: jest.fn() },
}));
jest.mock("../../../../models/user", () => ({
  User: { get: jest.fn() },
}));

const { MobileDevice } = require("../../../../models/mobileDevice");
const { SystemSettings } = require("../../../../models/systemSettings");
const { User } = require("../../../../models/user");
const { PERMISSIONS } = require("../../../../utils/permissions");
const {
  validDeviceToken,
  validRegistrationToken,
} = require("../../../../endpoints/mobile/middleware/index");

function mockRequest(headers = {}) {
  return {
    header: jest.fn((name) => headers[name] ?? headers[name.toLowerCase()]),
  };
}

function mockResponse() {
  return {
    locals: {},
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
}

describe("validDeviceToken", () => {
  const approvedDevice = {
    id: 1,
    token: "dev-tok",
    approved: true,
    userId: 7,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    SystemSettings.isMultiUserMode.mockResolvedValue(true);
    MobileDevice.get.mockResolvedValue({ ...approvedDevice });
  });

  it("rejects requests without a device token header", async () => {
    const response = mockResponse();
    const next = jest.fn();

    await validDeviceToken(mockRequest({}), response, next);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      error: "Device token is required",
    });
    expect(MobileDevice.get).not.toHaveBeenCalled();
    expect(SystemSettings.isMultiUserMode).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects unknown or unapproved devices", async () => {
    const next = jest.fn();

    MobileDevice.get.mockResolvedValueOnce(null);
    let response = mockResponse();
    await validDeviceToken(
      mockRequest({ "x-anythingllm-mobile-device-token": "missing" }),
      response,
      next
    );
    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({ error: "Device not found" });

    MobileDevice.get.mockResolvedValueOnce({
      ...approvedDevice,
      approved: false,
    });
    response = mockResponse();
    await validDeviceToken(
      mockRequest({ "x-anythingllm-mobile-device-token": "dev-tok" }),
      response,
      next
    );
    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      error: "Device not approved",
    });
    expect(SystemSettings.isMultiUserMode).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it("skips user lookup and sets multiUserMode=false in single-user mode", async () => {
    SystemSettings.isMultiUserMode.mockResolvedValue(false);
    const response = mockResponse();
    const next = jest.fn();

    await validDeviceToken(
      mockRequest({ "x-anythingllm-mobile-device-token": "dev-tok" }),
      response,
      next
    );

    expect(MobileDevice.get).toHaveBeenCalledWith({ token: "dev-tok" });
    expect(User.get).not.toHaveBeenCalled();
    expect(response.locals.multiUserMode).toBe(false);
    expect(response.locals.user).toBeUndefined();
    expect(response.locals.device).toEqual(approvedDevice);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it.each([
    null,
    undefined,
    0,
    -1,
    1.5,
    1e20,
    true,
    Infinity,
    7n,
    Symbol("7"),
    Object.create(null),
    "0",
    "007",
    " 7 ",
    "+7",
    "7.0",
    "0x10",
    "1e2",
    "9007199254740993",
    "bad",
  ])(
    "fails closed with 400 when device.userId is %p in multi-user mode",
    async (userId) => {
      MobileDevice.get.mockResolvedValue({ ...approvedDevice, userId });
      const response = mockResponse();
      const next = jest.fn();

      await validDeviceToken(
        mockRequest({ "x-anythingllm-mobile-device-token": "dev-tok" }),
        response,
        next
      );

      expect(User.get).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(400);
      expect(response.json).toHaveBeenCalledWith({
        error: "User not found.",
      });
      expect(next).not.toHaveBeenCalled();
    }
  );

  it("rejects with 400 when the device user no longer exists", async () => {
    User.get.mockResolvedValue(null);
    const response = mockResponse();
    const next = jest.fn();

    await validDeviceToken(
      mockRequest({ "x-anythingllm-mobile-device-token": "dev-tok" }),
      response,
      next
    );

    expect(User.get).toHaveBeenCalledWith({ id: 7 });
    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({ error: "User not found." });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects suspended users with 400", async () => {
    User.get.mockResolvedValue({ id: 7, role: "admin", suspended: 1 });
    const response = mockResponse();
    const next = jest.fn();

    await validDeviceToken(
      mockRequest({ "x-anythingllm-mobile-device-token": "dev-tok" }),
      response,
      next
    );

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      error: "User is suspended.",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it.each([
    { id: 7, role: "default", suspended: 0 },
    { id: 7, role: "manager", suspended: 0 },
    { id: 7, role: "custom_no_mobile", suspended: 0, permissions: [] },
  ])("rejects users without mobile.manage permission (%j)", async (user) => {
    User.get.mockResolvedValue(user);
    const response = mockResponse();
    const next = jest.fn();

    await validDeviceToken(
      mockRequest({ "x-anythingllm-mobile-device-token": "dev-tok" }),
      response,
      next
    );

    expect(response.status).toHaveBeenCalledWith(403);
    expect(response.json).toHaveBeenCalledWith({
      error: "User does not have permission to use this device.",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it.each([
    { id: 7, role: "admin", suspended: 0 },
    {
      id: 7,
      role: "custom_mobile",
      suspended: 0,
      permissions: [PERMISSIONS.mobileManage],
    },
  ])(
    "hydrates user via User.get and authorizes %j in multi-user mode",
    async (user) => {
      User.get.mockResolvedValue(user);
      const response = mockResponse();
      const next = jest.fn();

      await validDeviceToken(
        mockRequest({ "x-anythingllm-mobile-device-token": "dev-tok" }),
        response,
        next
      );

      expect(MobileDevice.get).toHaveBeenCalledWith({ token: "dev-tok" });
      expect(User.get).toHaveBeenCalledWith({ id: 7 });
      expect(response.locals.multiUserMode).toBe(true);
      expect(response.locals.user).toEqual(user);
      expect(response.locals.device).toEqual(approvedDevice);
      expect(next).toHaveBeenCalledTimes(1);
    }
  );
});

describe("validRegistrationToken", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    SystemSettings.isMultiUserMode.mockResolvedValue(true);
    MobileDevice.tempToken.mockReturnValue({ userId: 7 });
  });

  it("rejects missing or invalid registration tokens with 400", async () => {
    const next = jest.fn();

    let response = mockResponse();
    await validRegistrationToken(mockRequest({}), response, next);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      error: "Registration token is required",
    });

    MobileDevice.tempToken.mockReturnValueOnce(null);
    response = mockResponse();
    await validRegistrationToken(
      mockRequest({ Authorization: "Bearer expired-tok" }),
      response,
      next
    );
    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      error: "Invalid or expired registration token",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("preserves legacy 400 errors for missing userId, missing user, and suspended user", async () => {
    const next = jest.fn();

    MobileDevice.tempToken.mockReturnValueOnce({ userId: null });
    let response = mockResponse();
    await validRegistrationToken(
      mockRequest({ Authorization: "Bearer reg-tok" }),
      response,
      next
    );
    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      error: "User id not found in registration token",
    });

    User.get.mockResolvedValueOnce(null);
    response = mockResponse();
    await validRegistrationToken(
      mockRequest({ Authorization: "Bearer reg-tok" }),
      response,
      next
    );
    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({ error: "User not found" });

    User.get.mockResolvedValueOnce({ id: 7, role: "admin", suspended: 1 });
    response = mockResponse();
    await validRegistrationToken(
      mockRequest({ Authorization: "Bearer reg-tok" }),
      response,
      next
    );
    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      error: "User is suspended - cannot register device",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("sets multiUserMode=false and skips user lookup in single-user mode", async () => {
    SystemSettings.isMultiUserMode.mockResolvedValue(false);
    const response = mockResponse();
    const next = jest.fn();

    await validRegistrationToken(
      mockRequest({ Authorization: "Bearer reg-tok" }),
      response,
      next
    );

    expect(User.get).not.toHaveBeenCalled();
    expect(response.locals.multiUserMode).toBe(false);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it.each([
    { id: 7, role: "default", suspended: 0 },
    { id: 7, role: "manager", suspended: 0 },
    { id: 7, role: "custom_no_mobile", suspended: 0, permissions: [] },
  ])(
    "rejects registration when user lacks mobile.manage (%j)",
    async (user) => {
      User.get.mockResolvedValue(user);
      const response = mockResponse();
      const next = jest.fn();

      await validRegistrationToken(
        mockRequest({ Authorization: "Bearer reg-tok" }),
        response,
        next
      );

      expect(response.status).toHaveBeenCalledWith(403);
      expect(response.json).toHaveBeenCalledWith({
        error: "User does not have permission to register a mobile device.",
      });
      expect(next).not.toHaveBeenCalled();
    }
  );

  it.each([
    { id: 7, role: "admin", suspended: 0 },
    {
      id: 7,
      role: "custom_mobile",
      suspended: 0,
      permissions: [PERMISSIONS.mobileManage],
    },
  ])("allows registration for authorized user %j", async (user) => {
    User.get.mockResolvedValue(user);
    const response = mockResponse();
    const next = jest.fn();

    await validRegistrationToken(
      mockRequest({ Authorization: "Bearer reg-tok" }),
      response,
      next
    );

    expect(response.locals.multiUserMode).toBe(true);
    expect(response.locals.user).toEqual(user);
    expect(next).toHaveBeenCalledTimes(1);
  });
});
