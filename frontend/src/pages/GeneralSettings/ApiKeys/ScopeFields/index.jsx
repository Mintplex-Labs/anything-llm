import { useTranslation } from "react-i18next";
import { ModalLabel, ModalHint } from "@/components/lib/Modal";
import WorkspaceMultiSelect from "./WorkspaceMultiSelect";
import { FULL_ACCESS, scopeHint, scopeLabel } from "../scopes";

/**
 * Scope checkboxes and the workspace limit for an API key.
 * @param {Object} props
 * @param {{id: string, instanceWide: boolean}[]} props.available - Scopes the server offers
 * @param {string[]} props.scopes - Selected scopes, `["full"]` for a full access key
 * @param {(scopes: string[]) => void} props.onScopesChange
 * @param {boolean} props.limited - If the key is limited to specific workspaces
 * @param {(limited: boolean) => void} props.onLimitedChange
 * @param {{id: number, name: string}[]} props.workspaces
 * @param {number[]} props.workspaceIds - Selected workspace ids
 * @param {(ids: number[]) => void} props.onWorkspaceIdsChange
 */
export default function ScopeFields({
  available,
  scopes,
  onScopesChange,
  limited,
  onLimitedChange,
  workspaces,
  workspaceIds,
  onWorkspaceIdsChange,
}) {
  const { t } = useTranslation();
  const fullAccess = scopes.includes(FULL_ACCESS);
  const notLimited = available
    .filter(({ id, instanceWide }) => instanceWide && scopes.includes(id))
    .map(({ id }) => scopeLabel(t, id));

  const toggle = (scope) => {
    if (scope === FULL_ACCESS) return onScopesChange(fullAccess ? [] : [scope]);
    if (scopes.includes(scope))
      return onScopesChange(scopes.filter((s) => s !== scope));
    onScopesChange([...scopes, scope]);
  };

  return (
    <div className="flex flex-col gap-y-3 w-full">
      <ModalLabel>{t("api.modal.scope.label")}</ModalLabel>
      <div className="flex flex-col gap-y-2">
        {available.map(({ id }) => (
          <ScopeCheckbox
            key={id}
            label={scopeLabel(t, id)}
            hint={scopeHint(t, id)}
            checked={scopes.includes(id)}
            disabled={fullAccess && id !== FULL_ACCESS}
            onChange={() => toggle(id)}
          />
        ))}
      </div>
      {!fullAccess && (
        <div className="flex flex-col gap-y-1.5">
          <label className="flex items-center gap-x-2 text-sm text-zinc-50 light:text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={limited}
              onChange={(e) => onLimitedChange(e.target.checked)}
            />
            {t("api.modal.workspaces.label")}
          </label>
          <WorkspaceMultiSelect
            visible={limited}
            workspaces={workspaces}
            selected={workspaceIds}
            onChange={onWorkspaceIdsChange}
          />
          <ModalHint>{t("api.modal.workspaces.helper")}</ModalHint>
          {limited && notLimited.length > 0 && (
            <p className="text-xs text-yellow-300 light:text-orange-700">
              {t("api.modal.workspaces.instanceWide", {
                scopes: notLimited.join(", "),
              })}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function ScopeCheckbox({ label, hint, checked, disabled, onChange }) {
  return (
    <label
      className={`flex items-start gap-x-2 ${
        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
      }`}
    >
      <input
        type="checkbox"
        className="mt-0.5"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
      />
      <span className="flex flex-col">
        <span className="text-sm text-zinc-50 light:text-slate-900">
          {label}
        </span>
        <ModalHint>{hint}</ModalHint>
      </span>
    </label>
  );
}
