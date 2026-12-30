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
const {
  validDeviceToken,
  validRegistrationToken,
} = require("../../../../endpoints/mobile/middleware");

function mockRequest(headers = {}) {
  const lower = Object.fromEntries(
    Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value])
  );
  return { header: (name) => lower[name.toLowerCase()] };
}

function mockResponse() {
  return {
    locals: {},
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
}

const approvedDevice = { id: 1, token: "dev-token", approved: true, userId: 3 };
const admin = { id: 3, role: "admin", suspended: 0 };

describe("validDeviceToken", () => {
  const withToken = () =>
    mockRequest({ "x-anythingllm-mobile-device-token": "dev-token" });

  beforeEach(() => {
    jest.clearAllMocks();
    SystemSettings.isMultiUserMode.mockResolvedValue(true);
    MobileDevice.get.mockResolvedValue(approvedDevice);
    User.get.mockResolvedValue(admin);
  });

  it("rejects a request without a device token", async () => {
    const response = mockResponse();
    const next = jest.fn();
    await validDeviceToken(mockRequest(), response, next);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects an unknown device", async () => {
    MobileDevice.get.mockResolvedValue(null);
    const response = mockResponse();
    const next = jest.fn();
    await validDeviceToken(withToken(), response, next);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({ error: "Device not found" });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects a device that is not approved", async () => {
    MobileDevice.get.mockResolvedValue({ ...approvedDevice, approved: false });
    const response = mockResponse();
    const next = jest.fn();
    await validDeviceToken(withToken(), response, next);

    expect(response.json).toHaveBeenCalledWith({
      error: "Device not approved",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("passes an approved device with no user in single-user mode", async () => {
    SystemSettings.isMultiUserMode.mockResolvedValue(false);
    MobileDevice.get.mockResolvedValue({ ...approvedDevice, userId: null });
    const response = mockResponse();
    const next = jest.fn();
    await validDeviceToken(withToken(), response, next);

    expect(next).toHaveBeenCalled();
    expect(User.get).not.toHaveBeenCalled();
    expect(response.locals.user).toBeUndefined();
    expect(response.locals.device).toEqual({ ...approvedDevice, userId: null });
  });

  it("acts as the paired user in multi-user mode", async () => {
    const response = mockResponse();
    const next = jest.fn();
    await validDeviceToken(withToken(), response, next);

    expect(User.get).toHaveBeenCalledWith({ id: 3 });
    expect(next).toHaveBeenCalled();
    expect(response.locals.user).toBe(admin);
    expect(response.locals.device).toBe(approvedDevice);
  });

  it("rejects a device with no user in multi-user mode", async () => {
    MobileDevice.get.mockResolvedValue({ ...approvedDevice, userId: null });
    const response = mockResponse();
    const next = jest.fn();
    await validDeviceToken(withToken(), response, next);

    expect(User.get).not.toHaveBeenCalled();
    expect(response.json).toHaveBeenCalledWith({ error: "User not found." });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects a device whose user no longer exists", async () => {
    User.get.mockResolvedValue(null);
    const response = mockResponse();
    const next = jest.fn();
    await validDeviceToken(withToken(), response, next);

    expect(response.json).toHaveBeenCalledWith({ error: "User not found." });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects a device whose user is suspended", async () => {
    User.get.mockResolvedValue({ ...admin, suspended: 1 });
    const response = mockResponse();
    const next = jest.fn();
    await validDeviceToken(withToken(), response, next);

    expect(response.json).toHaveBeenCalledWith({ error: "User is suspended." });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects a device whose user lost the mobile permission", async () => {
    User.get.mockResolvedValue({ ...admin, role: "default" });
    const response = mockResponse();
    const next = jest.fn();
    await validDeviceToken(withToken(), response, next);

    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("accepts a custom role that grants the mobile permission", async () => {
    User.get.mockResolvedValue({
      ...admin,
      role: "phone-users",
      permissions: ["mobile.manage"],
    });
    const response = mockResponse();
    const next = jest.fn();
    await validDeviceToken(withToken(), response, next);

    expect(next).toHaveBeenCalled();
  });

  it("answers 500 when the device lookup throws", async () => {
    MobileDevice.get.mockRejectedValue(new Error("db down"));
    jest.spyOn(console, "error").mockImplementation(() => {});
    const response = mockResponse();
    const next = jest.fn();
    await validDeviceToken(withToken(), response, next);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(next).not.toHaveBeenCalled();
    console.error.mockRestore();
  });
});

describe("validRegistrationToken", () => {
  const withToken = () => mockRequest({ Authorization: "Bearer temp-token" });

  beforeEach(() => {
    jest.clearAllMocks();
    SystemSettings.isMultiUserMode.mockResolvedValue(true);
    MobileDevice.tempToken.mockReturnValue({ userId: 3 });
    User.get.mockResolvedValue(admin);
  });

  it("rejects a request without a registration token", async () => {
    const response = mockResponse();
    const next = jest.fn();
    await validRegistrationToken(mockRequest(), response, next);

    expect(response.json).toHaveBeenCalledWith({
      error: "Registration token is required",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects an invalid or expired token", async () => {
    MobileDevice.tempToken.mockReturnValue(null);
    const response = mockResponse();
    const next = jest.fn();
    await validRegistrationToken(withToken(), response, next);

    expect(MobileDevice.tempToken).toHaveBeenCalledWith("temp-token");
    expect(response.json).toHaveBeenCalledWith({
      error: "Invalid or expired registration token",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("accepts any valid token in single-user mode", async () => {
    SystemSettings.isMultiUserMode.mockResolvedValue(false);
    MobileDevice.tempToken.mockReturnValue({ userId: null });
    const response = mockResponse();
    const next = jest.fn();
    await validRegistrationToken(withToken(), response, next);

    expect(next).toHaveBeenCalled();
    expect(response.locals.user).toBeUndefined();
  });

  it("attaches the token's user in multi-user mode", async () => {
    const response = mockResponse();
    const next = jest.fn();
    await validRegistrationToken(withToken(), response, next);

    expect(User.get).toHaveBeenCalledWith({ id: 3 });
    expect(next).toHaveBeenCalled();
    expect(response.locals.user).toBe(admin);
  });

  it("rejects a token with no user in multi-user mode", async () => {
    MobileDevice.tempToken.mockReturnValue({ userId: null });
    const response = mockResponse();
    const next = jest.fn();
    await validRegistrationToken(withToken(), response, next);

    expect(response.json).toHaveBeenCalledWith({
      error: "User id not found in registration token",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects a token whose user no longer exists", async () => {
    User.get.mockResolvedValue(null);
    const response = mockResponse();
    const next = jest.fn();
    await validRegistrationToken(withToken(), response, next);

    expect(response.json).toHaveBeenCalledWith({ error: "User not found" });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects a token whose user is suspended", async () => {
    User.get.mockResolvedValue({ ...admin, suspended: 1 });
    const response = mockResponse();
    const next = jest.fn();
    await validRegistrationToken(withToken(), response, next);

    expect(response.json).toHaveBeenCalledWith({
      error: "User is suspended - cannot register device",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("answers 500 when the token check throws", async () => {
    MobileDevice.tempToken.mockImplementation(() => {
      throw new Error("bad token");
    });
    jest.spyOn(console, "error").mockImplementation(() => {});
    const response = mockResponse();
    const next = jest.fn();
    await validRegistrationToken(withToken(), response, next);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(next).not.toHaveBeenCalled();
    console.error.mockRestore();
  });
});
