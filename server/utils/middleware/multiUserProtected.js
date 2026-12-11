const { SystemSettings } = require("../../models/systemSettings");
const { userFromSession } = require("../http");
const { PERMISSIONS, isPermission, userCan } = require("../permissions");
const ROLES = {
  all: "<all>",
  admin: "admin",
  manager: "manager",
  default: "default",
};
const DEFAULT_ROLES = [ROLES.admin];

/**
 * Explicitly check that single user mode is enabled as well as that the
 * requesting user has the appropriate role to modify or call the URL.
 * @returns {function}
 */
async function isSingleUserMode(_request, response, next) {
  const multiUserMode = await SystemSettings.isMultiUserMode();
  if (multiUserMode) return response.sendStatus(401).end();
  next();
  return;
}

/**
 * Builds a role or permission check for a route.
 * @param {Object} options
 * @param {boolean} options.strict - When true the route only exists in multi-user mode.
 * When false the check is skipped in single-user mode.
 * @param {(user: Object|null) => boolean} options.allows - Whether the user may call the route.
 * @param {{roles?: string[], permissions?: string[]}} options.requires - What the route asks for,
 * kept on the middleware as `accessGuard` so the tests can read it.
 * @returns {function}
 */
function accessGuard({ strict, allows, requires }) {
  const guard = async (request, response, next) => {
    const multiUserMode =
      response.locals?.multiUserMode ??
      (await SystemSettings.isMultiUserMode());
    if (!multiUserMode) {
      if (strict) return response.sendStatus(401).end();
      next();
      return;
    }

    const user =
      response.locals?.user ?? (await userFromSession(request, response));
    if (allows(user)) {
      next();
      return;
    }
    return response.sendStatus(401).end();
  };
  guard.accessGuard = { strict, ...requires };
  return guard;
}

/** A check that lets every request through, for routes open to all roles. */
function openToAll(strict, requires) {
  const guard = (_request, _response, next) => next();
  guard.accessGuard = { strict, ...requires };
  return guard;
}

/**
 * Explicitly check that multi user mode is enabled as well as that the
 * requesting user has the appropriate role to modify or call the URL.
 * Use this for admin only routes and routes open to all roles. A route for
 * some non-admin users takes a permission: see `strictPermissionValid`.
 * @param {string[]} allowedRoles - The roles that are allowed to access the route
 * @returns {function}
 */
function strictMultiUserRoleValid(allowedRoles = DEFAULT_ROLES) {
  // If the access-control is allowable for all - skip validations and continue;
  if (allowedRoles.includes(ROLES.all))
    return openToAll(true, { roles: [ROLES.all] });
  return accessGuard({
    strict: true,
    allows: (user) => allowedRoles.includes(user?.role),
    requires: { roles: [...allowedRoles] },
  });
}

/**
 * Apply role permission checks IF the current system is in multi-user mode.
 * This is relevant for routes that are shared between MUM and single-user mode.
 * Use this for admin only routes and routes open to all roles. A route for
 * some non-admin users takes a permission: see `flexPermissionValid`.
 * @param {string[]} allowedRoles - The roles that are allowed to access the route
 * @returns {function}
 */
function flexUserRoleValid(allowedRoles = DEFAULT_ROLES) {
  // If the access-control is allowable for all - skip validations and continue;
  // It does not matter if multi-user or not.
  if (allowedRoles.includes(ROLES.all))
    return openToAll(false, { roles: [ROLES.all] });
  return accessGuard({
    strict: false,
    allows: (user) => allowedRoles.includes(user?.role),
    requires: { roles: [...allowedRoles] },
  });
}

/**
 * Turns one permission or a list of them into a checked list.
 * @param {string|string[]} permissions
 * @returns {string[]}
 */
function permissionList(permissions) {
  const list = [permissions].flat();
  const unknown = list.filter((permission) => !isPermission(permission));
  if (list.length === 0 || unknown.length)
    throw new Error(`Unknown permission "${unknown.join(", ")}"`);
  return list;
}

/**
 * Explicitly check that multi user mode is enabled and that the requesting
 * user holds the permission (see utils/permissions).
 * @param {string|string[]} permissions - One of `PERMISSIONS`, or a list when holding any one is enough.
 * @returns {function}
 */
function strictPermissionValid(permissions) {
  const list = permissionList(permissions);
  return accessGuard({
    strict: true,
    allows: (user) => list.some((permission) => userCan(user, permission)),
    requires: { permissions: list },
  });
}

/**
 * Check that the requesting user holds the permission (see utils/permissions)
 * IF the current system is in multi-user mode. In single-user mode the request
 * goes through.
 * @param {string|string[]} permissions - One of `PERMISSIONS`, or a list when holding any one is enough.
 * @returns {function}
 */
function flexPermissionValid(permissions) {
  const list = permissionList(permissions);
  return accessGuard({
    strict: false,
    allows: (user) => list.some((permission) => userCan(user, permission)),
    requires: { permissions: list },
  });
}

// Middleware check on a public route if the instance is in a valid
// multi-user set up.
async function isMultiUserSetup(_request, response, next) {
  const multiUserMode = await SystemSettings.isMultiUserMode();
  if (!multiUserMode) {
    response.status(403).json({
      error: "Invalid request",
    });
    return;
  }

  next();
  return;
}

module.exports = {
  ROLES,
  PERMISSIONS,
  isSingleUserMode,
  strictMultiUserRoleValid,
  flexUserRoleValid,
  strictPermissionValid,
  flexPermissionValid,
  isMultiUserSetup,
};
