const { User } = require("../../../models/user");
const { Role } = require("../../../models/role");
const { Workspace } = require("../../../models/workspace");
const { safeJsonParse } = require("../../http");
const { ROLES } = require("../../middleware/multiUserProtected");
const { PERMISSIONS, permissionsFor, canGrant } = require("../../permissions");

// When a user is updating or creating a user in multi-user, we need to check if they
// are allowed to do this and that the new or existing user will be at or below their permission level.
// Admins can give any role. Anyone else who manages users can give any role but admin,
// as long as they hold every permission that role holds.
async function validRoleSelection(currentUser = {}, newUserParams = {}) {
  if (!newUserParams.hasOwnProperty("role"))
    return { valid: true, error: null }; // not updating role, so skip.
  if (currentUser.role === ROLES.admin) return { valid: true, error: null };

  const held = permissionsFor(currentUser);
  if (!held.includes(PERMISSIONS.usersManage))
    return { valid: false, error: "Invalid condition for caller." };

  const wanted =
    newUserParams.role === ROLES.admin
      ? null
      : await Role.permissionsOf(newUserParams.role);
  if (wanted === null || !canGrant(held, wanted))
    return { valid: false, error: "Invalid role selection for user." };
  return { valid: true, error: null };
}

/**
 * Whether a user could have created an invite: they can give its role and
 * reach every workspace it adds its user to.
 * @param {{id: number, role: string, permissions?: string[]}} currentUser
 * @param {{role: string|null, workspaceIds: string|null}} invite - An invite record. `workspaceIds` is a JSON array.
 * @returns {Promise<boolean>}
 */
async function canIssueInvite(currentUser, invite) {
  if (currentUser.role === ROLES.admin) return true;
  if (invite.role) {
    const { valid } = await validRoleSelection(currentUser, {
      role: invite.role,
    });
    if (!valid) return false;
  }
  for (const id of safeJsonParse(invite.workspaceIds, []))
    if (!(await Workspace.userCanReach(currentUser, id))) return false;
  return true;
}

// Check to make sure with this update that includes a role change to an existing admin to a non-admin
// that we still have at least one admin left or else they will lock themselves out.
async function canModifyAdmin(userToModify, updates) {
  // if updates don't include role property
  // or the user being modified isn't an admin currently
  // or the updates role is equal to the users current role.
  // skip validation.
  if (!updates.hasOwnProperty("role")) return { valid: true, error: null };
  if (userToModify.role !== ROLES.admin) return { valid: true, error: null };
  if (updates.role === userToModify.role) return { valid: true, error: null };

  const adminCount = await User.count({ role: ROLES.admin });
  if (adminCount - 1 <= 0)
    return {
      valid: false,
      error: "No system admins will remain if you do this. Update failed.",
    };
  return { valid: true, error: null };
}

// Admins can change any user. Anyone else who manages users can change a user who is
// not an admin and holds no permission they do not hold themselves.
function validCanModify(currentUser, existingUser) {
  if (currentUser.role === ROLES.admin) return { valid: true, error: null };

  const held = permissionsFor(currentUser);
  if (!held.includes(PERMISSIONS.usersManage))
    return { valid: false, error: "Invalid condition for caller." };
  if (
    existingUser.role === ROLES.admin ||
    !canGrant(held, permissionsFor(existingUser))
  )
    return { valid: false, error: "Cannot perform that action on user." };
  return { valid: true, error: null };
}

module.exports = {
  validCanModify,
  validRoleSelection,
  canModifyAdmin,
  canIssueInvite,
};
