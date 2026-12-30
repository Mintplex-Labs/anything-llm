const { MobileDevice } = require("../../../models/mobileDevice");
const { SystemSettings } = require("../../../models/systemSettings");
const { User } = require("../../../models/user");
const { PERMISSIONS, userCan } = require("../../../utils/permissions");

async function resolveMobileUser(
  userId,
  response,
  {
    missingIdError = "User not found.",
    notFoundError = "User not found.",
    suspendedError = "User is suspended.",
    forbiddenError = "User does not have permission to use this device.",
  } = {}
) {
  let numericUserId = null;
  if (typeof userId === "number") {
    numericUserId = userId;
  } else if (typeof userId === "string" && /^[1-9]\d*$/.test(userId)) {
    numericUserId = Number(userId);
  }
  if (
    numericUserId === null ||
    !Number.isSafeInteger(numericUserId) ||
    numericUserId <= 0
  ) {
    response.status(400).json({ error: missingIdError });
    return null;
  }
  const user = await User.get({ id: numericUserId });
  if (!user) {
    response.status(400).json({ error: notFoundError });
    return null;
  }
  if (user.suspended) {
    response.status(400).json({ error: suspendedError });
    return null;
  }
  if (!userCan(user, PERMISSIONS.mobileManage)) {
    response.status(403).json({ error: forbiddenError });
    return null;
  }
  return user;
}

/**
 * Validates the device token from the request headers by checking if the
 * device exists and is approved, and sets `response.locals.multiUserMode`.
 * In multi-user mode, hydrates the associated user via `User.get`, fails
 * closed if the user is missing or suspended, and enforces
 * `PERMISSIONS.mobileManage`.
 * @param {import("express").Request} request
 * @param {import("express").Response} response
 * @param {import("express").NextFunction} next
 */
async function validDeviceToken(request, response, next) {
  try {
    const token = request.header("x-anythingllm-mobile-device-token");
    if (!token)
      return response.status(400).json({ error: "Device token is required" });

    const device = await MobileDevice.get({ token: String(token) });
    if (!device)
      return response.status(400).json({ error: "Device not found" });
    if (!device.approved)
      return response.status(400).json({ error: "Device not approved" });

    const multiUserMode = await SystemSettings.isMultiUserMode();
    response.locals.multiUserMode = multiUserMode;

    // In multi-user mode every device acts as the user who paired it, and that
    // user must still exist, be active and be allowed to use mobile devices.
    if (multiUserMode) {
      const user = await resolveMobileUser(device.userId, response);
      if (!user) return;
      response.locals.user = user;
    }

    response.locals.device = device;
    next();
  } catch (error) {
    console.error("validDeviceToken", error);
    response.status(500).json({ error: "Invalid middleware response" });
  }
}

/**
 * Validates a temporary registration token that is passed in the request,
 * sets `response.locals.multiUserMode`, and (in multi-user mode) resolves the
 * associated user via `User.get`, checks suspension, and enforces
 * `PERMISSIONS.mobileManage`. Temporary token is consumed and cannot be used
 * again after this middleware is called.
 * @param {*} request
 * @param {*} response
 * @param {*} next
 */
async function validRegistrationToken(request, response, next) {
  try {
    const authHeader = request.header("Authorization");
    const tempToken = authHeader ? authHeader.split(" ")[1] : null;
    if (!tempToken)
      return response
        .status(400)
        .json({ error: "Registration token is required" });

    const tempTokenData = MobileDevice.tempToken(tempToken);
    if (!tempTokenData)
      return response
        .status(400)
        .json({ error: "Invalid or expired registration token" });

    // If in multi-user mode, we need to validate the user id
    // associated exists, is not banned and then associate with locals so we can reuse it later.
    // If not in multi-user mode then simply having a valid token is enough.
    const multiUserMode = await SystemSettings.isMultiUserMode();
    response.locals.multiUserMode = multiUserMode;
    if (multiUserMode) {
      const user = await resolveMobileUser(tempTokenData.userId, response, {
        missingIdError: "User id not found in registration token",
        notFoundError: "User not found",
        suspendedError: "User is suspended - cannot register device",
        forbiddenError:
          "User does not have permission to register a mobile device.",
      });
      if (!user) return;
      response.locals.user = user;
    }

    next();
  } catch (error) {
    console.error("validRegistrationToken:error", error);
    response.status(500).json({
      error: "Invalid middleware response from validRegistrationToken",
    });
  }
}

module.exports = {
  validDeviceToken,
  validRegistrationToken,
};
