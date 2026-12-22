import { useState } from "react";
import { useTranslation } from "react-i18next";
import { SavedIndicator } from "@/components/AutosaveForm";

/**
 * What the workspace does with a chat that no longer fits the model's context
 * window. A workspace that never picked one compacts.
 */
export default function MessageHistoryOverflow({ workspace }) {
  const { t } = useTranslation();
  const [selection, setSelection] = useState(
    workspace?.messageHistoryOverflow ?? "compact"
  );
  const descriptions = {
    compact: t("chat.history_overflow.compact.description"),
    prune: t("chat.history_overflow.prune.description"),
  };

  return (
    <div className="flex flex-col gap-y-[8px]">
      <div className="flex flex-col gap-y-[8px]">
        <label htmlFor="messageHistoryOverflow" className="block input-label">
          {t("chat.history_overflow.title")}
          <SavedIndicator name="messageHistoryOverflow" />
        </label>
        <p className="text-white text-opacity-60 text-xs font-medium">
          {t("chat.history_overflow.description")} {descriptions[selection]}
        </p>
      </div>
      <select
        id="messageHistoryOverflow"
        name="messageHistoryOverflow"
        value={selection}
        className="border-none bg-theme-settings-input-bg text-white text-sm rounded-lg focus:outline-primary-button active:outline-primary-button outline-none block w-full p-2.5"
        onChange={(e) => setSelection(e.target.value)}
        required={true}
      >
        <option value="compact">
          {t("chat.history_overflow.compact.title")}
        </option>
        <option value="prune">{t("chat.history_overflow.prune.title")}</option>
      </select>
    </div>
  );
}
