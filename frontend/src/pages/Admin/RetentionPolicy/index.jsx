import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Navigate } from "react-router-dom";
import { isMobile } from "react-device-detect";
import Sidebar from "@/components/SettingsSidebar";
import PreLoader from "@/components/Preloader";
import CTAButton from "@/components/lib/CTAButton";
import Toggle from "@/components/lib/Toggle";
import Modal from "@/components/lib/Modal";
import { useModal } from "@/hooks/useModal";
import useMultiUserMode from "@/hooks/useMultiUserMode";
import Admin from "@/models/admin";
import paths from "@/utils/paths";
import showToast from "@/utils/toast";
import {
  RETENTION_UNIT_DAYS,
  MIN_RETENTION_DAYS,
  daysToExpiry,
  expiryToDays,
  isValidRetentionDays,
} from "@/utils/retention";
import ConfirmSaveModal from "./ConfirmSaveModal";

const FIELD_CLASSES =
  "h-[34px] px-3 text-sm rounded-lg outline-none bg-zinc-800 border border-zinc-800 text-zinc-100 light:bg-white light:border-slate-300 light:text-slate-900 focus:border-sky-500 light:focus:border-sky-500 disabled:opacity-50 disabled:cursor-not-allowed";

function policyToForm(policy) {
  return {
    chats: {
      enabled: policy.chats.enabled,
      mode: policy.chats.mode,
      ...daysToExpiry(policy.chats.days),
    },
    eventLogs: {
      enabled: policy.eventLogs.enabled,
      ...daysToExpiry(policy.eventLogs.days),
    },
  };
}

function formToPolicy(form) {
  return {
    chats: {
      enabled: form.chats.enabled,
      days: expiryToDays(form.chats.value, form.chats.unit),
      mode: form.chats.mode,
    },
    eventLogs: {
      enabled: form.eventLogs.enabled,
      days: expiryToDays(form.eventLogs.value, form.eventLogs.unit),
    },
  };
}

export default function AdminRetentionPolicy() {
  const multiUserMode = useMultiUserMode();
  // Retention only applies to instances that hold other people's data.
  if (!multiUserMode) return <Navigate to={paths.home()} />;

  return (
    <div className="w-screen h-screen overflow-hidden bg-zinc-950 light:bg-slate-50 flex">
      <Sidebar />
      <div
        style={{ height: isMobile ? "100%" : "calc(100% - 32px)" }}
        className="relative md:ml-[2px] md:mr-[16px] md:my-[16px] md:rounded-[16px] bg-zinc-900 light:bg-white w-full h-full overflow-y-scroll p-4 md:p-0"
      >
        <RetentionPolicyForm />
      </div>
    </div>
  );
}

function RetentionPolicyForm() {
  const { t } = useTranslation();
  const { isOpen, openModal, closeModal } = useModal();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedForm, setSavedForm] = useState(null);
  const [form, setForm] = useState(null);

  useEffect(() => {
    async function fetchPolicy() {
      const policy = await Admin.retentionPolicy();
      if (policy) {
        setSavedForm(policyToForm(policy));
        setForm(policyToForm(policy));
      }
      setLoading(false);
    }
    fetchPolicy();
  }, []);

  if (loading) {
    return (
      <div className="w-full h-full flex justify-center items-center">
        <PreLoader />
      </div>
    );
  }

  if (!form) {
    return (
      <div className="w-full h-full flex justify-center items-center">
        <p className="text-sm text-zinc-400 light:text-slate-600">
          {t("retention.load-failed")}
        </p>
      </div>
    );
  }

  const policy = formToPolicy(form);
  const isValid =
    isValidRetentionDays(policy.chats.days) &&
    isValidRetentionDays(policy.eventLogs.days);
  const hasChanges = JSON.stringify(form) !== JSON.stringify(savedForm);
  const updateSection = (section, changes) =>
    setForm((prev) => ({
      ...prev,
      [section]: { ...prev[section], ...changes },
    }));

  const save = async () => {
    setSaving(true);
    const { success, error } = await Admin.updateRetentionPolicy(policy);
    setSaving(false);
    if (!success) {
      showToast(t("retention.save-failed", { error }), "error");
      return;
    }
    setSavedForm(form);
    closeModal();
    showToast(t("retention.saved"), "success");
  };

  // Turning the policy off removes nothing, so only a policy that will
  // remove data asks for confirmation.
  const handleSave = () => {
    if (policy.chats.enabled || policy.eventLogs.enabled) return openModal();
    save();
  };

  return (
    <div className="flex flex-col w-full px-1 md:pl-6 md:pr-[50px] md:py-6 py-16">
      <div className="w-full flex flex-col gap-y-1 pb-6 border-white/10 light:border-slate-300 border-b-2">
        <p className="text-lg leading-6 font-bold text-white light:text-slate-900">
          {t("retention.title")}
        </p>
        <p className="text-xs leading-[18px] text-zinc-400 light:text-slate-600 max-w-[700px]">
          {t("retention.description")}
        </p>
      </div>
      {hasChanges && (
        <div className="w-full justify-end flex">
          <CTAButton
            onClick={handleSave}
            disabled={!isValid || saving}
            className="mt-3 mr-0 -mb-6 z-10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? t("common.saving") : t("common.save")}
          </CTAButton>
        </div>
      )}
      <PolicySection
        title={t("retention.chats.title")}
        description={t("retention.chats.description")}
      >
        <Toggle
          size="md"
          label={t("retention.chats.enable")}
          enabled={form.chats.enabled}
          onChange={(enabled) => updateSection("chats", { enabled })}
        />
        <ExpiryField
          id="chats-expiry"
          hint={t("retention.chats.expiry-hint")}
          disabled={!form.chats.enabled}
          value={form.chats.value}
          unit={form.chats.unit}
          isValid={isValidRetentionDays(policy.chats.days)}
          onChange={(changes) => updateSection("chats", changes)}
        />
        <div className="flex flex-col gap-y-1.5">
          <label
            htmlFor="chats-mode"
            className="text-sm font-medium text-zinc-50 light:text-slate-700"
          >
            {t("retention.chats.mode.label")}
          </label>
          <select
            id="chats-mode"
            disabled={!form.chats.enabled}
            value={form.chats.mode}
            onChange={(e) => updateSection("chats", { mode: e.target.value })}
            className={`${FIELD_CLASSES} w-fit`}
          >
            <option value="truncate">
              {t("retention.chats.mode.truncate")}
            </option>
            <option value="delete">{t("retention.chats.mode.delete")}</option>
          </select>
          <p className="text-xs text-zinc-400 light:text-slate-600 max-w-[700px]">
            {t(`retention.chats.mode.${form.chats.mode}-hint`)}
          </p>
        </div>
        <p className="text-xs text-zinc-400 light:text-slate-600 max-w-[700px]">
          {t("retention.chats.memories-note")}
        </p>
      </PolicySection>
      <PolicySection
        title={t("retention.event-logs.title")}
        description={t("retention.event-logs.description")}
      >
        <Toggle
          size="md"
          label={t("retention.event-logs.enable")}
          enabled={form.eventLogs.enabled}
          onChange={(enabled) => updateSection("eventLogs", { enabled })}
        />
        <ExpiryField
          id="event-logs-expiry"
          hint={t("retention.event-logs.expiry-hint")}
          disabled={!form.eventLogs.enabled}
          value={form.eventLogs.value}
          unit={form.eventLogs.unit}
          isValid={isValidRetentionDays(policy.eventLogs.days)}
          onChange={(changes) => updateSection("eventLogs", changes)}
        />
      </PolicySection>
      <Modal isOpen={isOpen} onClose={closeModal}>
        <ConfirmSaveModal
          policy={policy}
          saving={saving}
          onClose={closeModal}
          onConfirm={save}
        />
      </Modal>
    </div>
  );
}

function PolicySection({ title, description, children }) {
  return (
    <div className="flex flex-col gap-y-5 py-6 border-white/10 light:border-slate-300 border-b-2">
      <div className="flex flex-col gap-y-1">
        <p className="text-base font-bold text-white light:text-slate-900">
          {title}
        </p>
        <p className="text-xs leading-[18px] text-zinc-400 light:text-slate-600 max-w-[700px]">
          {description}
        </p>
      </div>
      {children}
    </div>
  );
}

/**
 * @param {Object} props - Component props
 * @param {string} props.id - Id of the number input
 * @param {string} props.hint - Helper line under the field
 * @param {boolean} props.disabled
 * @param {number|string} props.value - Amount of `unit`
 * @param {"days"|"weeks"|"months"|"years"} props.unit
 * @param {boolean} props.isValid - Whether value and unit make a valid expiry
 * @param {(changes: {value?: string, unit?: string}) => void} props.onChange
 */
function ExpiryField({ id, hint, disabled, value, unit, isValid, onChange }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-y-1.5">
      <label
        htmlFor={id}
        className="text-sm font-medium text-zinc-50 light:text-slate-700"
      >
        {t("retention.expiry.label")}
      </label>
      <div className="flex items-center gap-x-2">
        <input
          id={id}
          type="number"
          min={MIN_RETENTION_DAYS}
          step={1}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange({ value: e.target.value })}
          className={`${FIELD_CLASSES} w-[100px]`}
        />
        <select
          aria-label={t("retention.expiry.label")}
          disabled={disabled}
          value={unit}
          onChange={(e) => onChange({ unit: e.target.value })}
          className={FIELD_CLASSES}
        >
          {Object.keys(RETENTION_UNIT_DAYS).map((option) => (
            <option key={option} value={option}>
              {t(`retention.expiry.units.${option}`)}
            </option>
          ))}
        </select>
      </div>
      <ExpiryHint isValid={isValid} hint={hint} />
    </div>
  );
}

function ExpiryHint({ isValid, hint }) {
  const { t } = useTranslation();
  if (!isValid)
    return (
      <p className="text-xs text-red-400 light:text-red-600">
        {t("retention.expiry.invalid")}
      </p>
    );
  return <p className="text-xs text-zinc-400 light:text-slate-600">{hint}</p>;
}
