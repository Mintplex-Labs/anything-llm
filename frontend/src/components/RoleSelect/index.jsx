import { useEffect, useState } from "react";
import Admin from "@/models/admin";
import {
  BUILT_IN_ROLES,
  PERMISSIONS,
  PERMISSION_DETAILS,
  holdsAll,
  isAdmin,
  permissionsFor,
} from "@/utils/permissions";

/**
 * The roles the signed in user may give to someone else: built-in and custom.
 * An admin may give any role. Anyone else may give a role that is not admin
 * and holds no permission they do not hold themselves. The server enforces
 * the same rule.
 * @param {object} currentUser - The signed in user.
 * @param {{builtIn?: string[]}} options - Which built-in roles to offer.
 * @returns {{roles: {name: string, label: string, permissions: string[]}[], loading: boolean}}
 */
export function useAssignableRoles(
  currentUser,
  { builtIn = ["default", "manager", "admin"] } = {}
) {
  const [customRoles, setCustomRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Admin.roles().then((roles) => {
      setCustomRoles(roles);
      setLoading(false);
    });
  }, []);

  const held = permissionsFor(currentUser);
  const allowed = (role) => {
    if (isAdmin(currentUser)) return true;
    return role.name !== "admin" && holdsAll(held, role.permissions);
  };
  const [defaultRole, ...elevated] = BUILT_IN_ROLES.filter((role) =>
    builtIn.includes(role.name)
  );
  const roles = [defaultRole, ...customRoles, ...elevated].filter(
    (role) => role && allowed(role)
  );
  return { roles, loading };
}

/**
 * A select of the roles the signed in user may give out.
 * @param {object} props
 * @param {{name: string, label: string}[]} props.roles - From `useAssignableRoles`.
 * @param {string} props.value - The selected role's name.
 * @param {(name: string) => void} props.onChange
 * @param {string} [props.name] - The form field name.
 */
export default function RoleSelect({ roles, value, onChange, name = "role" }) {
  // A role the user holds but that is not in the list (it loads late, or the
  // signed in user may not give it out) still has to show as selected.
  const options = roles.some((role) => role.name === value)
    ? roles
    : [{ name: value, label: value }, ...roles];

  return (
    <select
      name={name}
      required={true}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full h-[34px] px-3.5 text-sm rounded-lg outline-none bg-zinc-800 border border-zinc-800 text-zinc-100 light:bg-white light:border-slate-300 light:text-slate-900 focus:border-sky-500 light:focus:border-sky-500"
    >
      {options.map((role) => (
        <option key={role.name} value={role.name}>
          {role.label}
        </option>
      ))}
    </select>
  );
}

/**
 * What a custom role lets a user do, as a list of its permissions.
 * @param {{permissions: string[]}} props.role
 */
export function CustomRoleHint({ role }) {
  const granted = PERMISSION_DETAILS.filter(({ permission }) =>
    role.permissions.includes(permission)
  );
  return (
    <div className="flex flex-col gap-y-1 py-1 pb-4">
      <p className="text-sm font-medium text-theme-text-primary">Permissions</p>
      <ul className="flex flex-col gap-y-1 list-disc px-4">
        <li className="text-xs text-theme-text-secondary">
          Can send chats with workspaces they are added to.
        </li>
        {granted.map(({ permission, title }) => (
          <li key={permission} className="text-xs text-theme-text-secondary">
            {title}
          </li>
        ))}
        {!role.permissions.includes(PERMISSIONS.aiProvidersManage) && (
          <li className="text-xs text-theme-text-secondary">
            Cannot modify LLM, vectorDB, embedding, or other connections.
          </li>
        )}
      </ul>
    </div>
  );
}
