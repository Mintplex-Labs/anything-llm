import { useState } from "react";
import { useTranslation } from "react-i18next";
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
  const { t } = useTranslation();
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
        title={
          role
            ? t("roles.modal.edit-title", { role: role.label })
            : t("roles.modal.create-title")
        }
        onClose={closeModal}
      />
      <ModalBody>
        <ModalInput
          label={t("roles.modal.name")}
          name="label"
          type="text"
          placeholder={t("roles.modal.name-placeholder")}
          defaultValue={role?.label ?? ""}
          minLength={2}
          maxLength={64}
          required={true}
          autoComplete="off"
        />
        <div className="flex flex-col gap-y-1 w-full">
          <ModalLabel>{t("roles.modal.permissions")}</ModalLabel>
          <ModalHint>{t("roles.modal.permissions-hint")}</ModalHint>
          {PERMISSION_GROUPS.map((group) => (
            <div key={group} className="flex flex-col gap-y-3 mt-4">
              <div className="flex flex-col gap-y-0.5 pb-1 border-b border-white/10 light:border-slate-200">
                <p className="text-xs font-bold uppercase text-theme-text-secondary">
                  {t(`roles.groups.${group}.title`)}
                </p>
                <p className="text-xs text-theme-text-secondary">
                  {t(`roles.groups.${group}.description`)}
                </p>
              </div>
              {PERMISSION_DETAILS.filter(
                (detail) => detail.group === group
              ).map(({ permission, key, warning }) => (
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
                      {t(`roles.permission.${key}.title`)}
                    </span>
                    <span className="text-xs text-theme-text-secondary">
                      {t(`roles.permission.${key}.description`)}
                    </span>
                    {warning && (
                      <span className="text-xs text-orange-400 light:text-orange-600">
                        {t(`roles.permission.${key}.warning`)}
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          ))}
        </div>
        {error && (
          <p className="text-red-400 text-sm">
            {t("roles.modal.error", { error })}
          </p>
        )}
      </ModalBody>
      <ModalFooter>
        <ModalSecondaryButton onClick={closeModal} type="button">
          {t("roles.modal.cancel")}
        </ModalSecondaryButton>
        <ModalPrimaryButton type="submit">
          {role ? t("roles.modal.save") : t("roles.modal.create")}
        </ModalPrimaryButton>
      </ModalFooter>
    </form>
  );
}
