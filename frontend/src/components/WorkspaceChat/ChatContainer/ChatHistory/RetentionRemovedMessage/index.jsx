import { ClockCounterClockwise } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";

/**
 * Stands in for a message whose content was removed by the retention policy.
 *
 * @param {Object} props - Component props
 * @param {"user"|"assistant"} props.role - Whose message was removed
 */
export default function RetentionRemovedMessage({ role }) {
  const { t } = useTranslation();
  const isUser = role === "user";
  return (
    <div className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`py-4 px-4 ${isUser ? "" : "md:pl-0"} flex items-center gap-x-1.5 text-xs italic text-zinc-400 light:text-slate-500`}
      >
        <ClockCounterClockwise className="h-4 w-4 shrink-0" />
        <p className="!m-0">
          {isUser
            ? t("chat.retention_prompt_removed")
            : t("chat.retention_response_removed")}
        </p>
      </div>
    </div>
  );
}
