import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Warning } from "@phosphor-icons/react";
import {
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalSecondaryButton,
  ModalDangerButton,
} from "@/components/lib/Modal";
import Admin from "@/models/admin";

/**
 * Asks the admin to confirm a retention policy that will remove data, and
 * shows how much the next run would remove.
 *
 * @param {Object} props - Component props
 * @param {import("@/models/admin").RetentionPolicy} props.policy - Policy about to be saved
 * @param {boolean} props.saving
 * @param {() => void} props.onClose
 * @param {() => void} props.onConfirm
 */
export default function ConfirmSaveModal({
  policy,
  saving,
  onClose,
  onConfirm,
}) {
  const { t } = useTranslation();
  const expiry = (days) => t("retention.expiry.days", { count: days });

  return (
    <div className="flex flex-col gap-y-5">
      <ModalHeader title={t("retention.confirm.title")} onClose={onClose} />
      <ModalBody>
        <div className="flex flex-col gap-y-1 text-sm text-zinc-300 light:text-slate-700">
          {policy.chats.enabled && (
            <p>
              {t(`retention.confirm.chats-${policy.chats.mode}`, {
                expiry: expiry(policy.chats.days),
              })}
            </p>
          )}
          {policy.eventLogs.enabled && (
            <p>
              {t("retention.confirm.event-logs", {
                expiry: expiry(policy.eventLogs.days),
              })}
            </p>
          )}
        </div>
        <div className="flex items-center gap-x-1.5 text-sm font-medium text-red-400 light:text-red-600">
          <Warning className="h-4 w-4 shrink-0" weight="fill" />
          <p>{t("retention.confirm.irreversible")}</p>
        </div>
        <AffectedCounts policy={policy} />
      </ModalBody>
      <ModalFooter>
        <ModalSecondaryButton onClick={onClose} type="button">
          {t("retention.confirm.cancel")}
        </ModalSecondaryButton>
        <ModalDangerButton onClick={onConfirm} disabled={saving} type="button">
          {saving ? t("common.saving") : t("retention.confirm.confirm")}
        </ModalDangerButton>
      </ModalFooter>
    </div>
  );
}

/**
 * Counting can take a while on a large table, so it never blocks confirming.
 */
function AffectedCounts({ policy }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [affected, setAffected] = useState(null);

  useEffect(() => {
    async function fetchAffected() {
      setAffected(await Admin.previewRetentionPolicy(policy));
      setLoading(false);
    }
    fetchAffected();
  }, []);

  if (loading)
    return (
      <p className="text-xs text-zinc-400 light:text-slate-600">
        {t("retention.confirm.counting")}
      </p>
    );

  if (!affected)
    return (
      <p className="text-xs text-zinc-400 light:text-slate-600">
        {t("retention.confirm.count-failed")}
      </p>
    );

  return (
    <div className="flex flex-col gap-y-1 text-xs text-zinc-400 light:text-slate-600">
      {policy.chats.enabled && (
        <p>
          {t("retention.confirm.affected-chats", {
            count: affected.workspaceChats + affected.embedChats,
          })}
        </p>
      )}
      {policy.eventLogs.enabled && (
        <p>
          {t("retention.confirm.affected-event-logs", {
            count: affected.eventLogs,
          })}
        </p>
      )}
    </div>
  );
}
