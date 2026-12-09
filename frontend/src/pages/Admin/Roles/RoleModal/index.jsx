import { useState } from "react";
import Admin from "@/models/admin";
import {
  DEFAULT_PERMISSIONS,
  PERMISSION_DETAILS,
  PERMISSION_GROUPS,
} from "@/utils/permissions";
import {
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalPrimaryButton,
  ModalSecondaryButton,
  ModalInput,
  ModalLabel,
  ModalHint,
} from "@/components/lib/Modal";

/**
 * Creates a custom role, or edits one when `role` is given.
 * @param {object} props
 * @param {{id: number, label: string, permissions: string[]}|null} [props.role]
 * @param {() => void} props.closeModal
 * @param {() => void} props.onSaved - Called after the role is saved.
 */
export default function RoleModal({ role = null, closeModal, onSaved }) {
  const [error, setError] = useState(null);
  // A new role starts with what a default user can do.
  const [permissions, setPermissions] = useState(
    role?.permissions ?? DEFAULT_PERMISSIONS
  );

  const toggle = (permission) =>
    setPermissions((prev) =>
      prev.includes(permission)
        ? prev.filter((item) => item !== permission)
        : [...prev, permission]
    );

  const handleSave = async (e) => {
    e.preventDefault();
    setError(null);
    const label = new FormData(e.target).get("label");
    const { role: saved, error } = role
      ? await Admin.updateRole(role.id, { label, permissions })
      : await Admin.newRole({ label, permissions });
    if (!saved) return setError(error);
    onSaved();
    closeModal();
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-y-5">
      <ModalHeader
        title={role ? `Edit role ${role.label}` : "Create a role"}
        onClose={closeModal}
      />
      <ModalBody>
        <ModalInput
          label="Role name"
          name="label"
          type="text"
          placeholder="Document uploader"
          defaultValue={role?.label ?? ""}
          minLength={2}
          maxLength={64}
          required={true}
          autoComplete="off"
        />
        <div className="flex flex-col gap-y-1 w-full">
          <ModalLabel>Permissions</ModalLabel>
          <ModalHint>
            Users with this role can always chat in the workspaces they are
            added to. Pick what else they can do.
          </ModalHint>
          {PERMISSION_GROUPS.map((group) => (
            <div key={group.key} className="flex flex-col gap-y-3 mt-4">
              <div className="flex flex-col gap-y-0.5 pb-1 border-b border-white/10 light:border-slate-200">
                <p className="text-xs font-bold uppercase text-theme-text-secondary">
                  {group.title}
                </p>
                <p className="text-xs text-theme-text-secondary">
                  {group.description}
                </p>
              </div>
              {PERMISSION_DETAILS.filter(
                (detail) => detail.group === group.key
              ).map(({ permission, title, description, warning }) => (
                <label
                  key={permission}
                  className="flex items-start gap-x-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    name="permissions"
                    value={permission}
                    checked={permissions.includes(permission)}
                    onChange={() => toggle(permission)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer"
                  />
                  <span className="flex flex-col gap-y-0.5">
                    <span className="text-sm font-medium text-theme-text-primary">
                      {title}
                    </span>
                    <span className="text-xs text-theme-text-secondary">
                      {description}
                    </span>
                    {warning && (
                      <span className="text-xs text-orange-400 light:text-orange-600">
                        {warning}
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          ))}
        </div>
        {error && <p className="text-red-400 text-sm">Error: {error}</p>}
      </ModalBody>
      <ModalFooter>
        <ModalSecondaryButton onClick={closeModal} type="button">
          Cancel
        </ModalSecondaryButton>
        <ModalPrimaryButton type="submit">
          {role ? "Save role" : "Create role"}
        </ModalPrimaryButton>
      </ModalFooter>
    </form>
  );
}
