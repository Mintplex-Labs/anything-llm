import { useTranslation } from "react-i18next";
import { nFormatter, toPercentString } from "@/utils/numbers";
import { contextNearlyFull, contextUsageRatio } from "../ContextUsageRing";

/**
 * The parts of the context window, in the order they are drawn. Each is
 * labelled by `chat_window.context_window.parts.<key>`.
 */
const PARTS = [
  { key: "system", color: "bg-slate-400" },
  { key: "tools", color: "bg-violet-400" },
  { key: "chat", color: "bg-sky-400" },
  { key: "files", color: "bg-emerald-400" },
  { key: "other", color: "bg-amber-400" },
];

/** Compacting the chat is offered once this much of the context window is in use. */
const COMPACT_OFFERED_AT = 0.85;

/**
 * Shows how full the context window is and what is taking up the space.
 * @param {Object} props
 * @param {{total: number, breakdown: Object<string, number>}|null} props.contextUsage - null when the usage is unknown
 * @param {number|null} props.contextWindow - context window of the model, when known
 * @param {(() => void)|null} [props.onCompact] - compacts the chat. null when that is not possible right now
 */
export default function ContextBreakdown({
  contextUsage,
  contextWindow,
  onCompact = null,
}) {
  const { t } = useTranslation();
  if (!contextUsage) return null;
  const total = contextUsage.total ?? 0;
  const windowTokens = Number(contextWindow);
  const windowKnown = Number.isFinite(windowTokens) && windowTokens > 0;
  const usageRatio = contextUsageRatio(total, contextWindow);
  const nearlyFull = contextNearlyFull(usageRatio);
  // Usage can be estimated above the window, and the bar must not overflow.
  const barTokens = Math.max(windowKnown ? windowTokens : 0, total);
  // Only chat messages are summarized, so there must be some to offer it.
  const canCompact =
    !!onCompact &&
    usageRatio >= COMPACT_OFFERED_AT &&
    (contextUsage.breakdown?.chat ?? 0) > 0;
  const parts = PARTS.map((part) => ({
    ...part,
    tokens: contextUsage.breakdown?.[part.key] ?? 0,
  })).filter((part) => part.tokens > 0);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-theme-text-primary">
          {t("chat_window.context_window.title")}
        </div>
        <div
          className={`text-xs ${nearlyFull ? "text-orange-600" : "text-theme-text-secondary"}`}
        >
          {t("chat_window.context_window.usage", {
            used: nFormatter(total),
            window: windowKnown ? nFormatter(windowTokens) : "--",
          })}
          {windowKnown && ` (${toPercentString(usageRatio)})`}
        </div>
      </div>
      {windowKnown && (
        <div className="flex h-1.5 w-full rounded-full bg-theme-bg-secondary overflow-hidden">
          {parts.map((part) => (
            <div
              key={part.key}
              style={{ width: `${(part.tokens / barTokens) * 100}%` }}
              className={`h-full ${part.color}`}
            />
          ))}
        </div>
      )}
      <div className="flex flex-col gap-1">
        {parts.map((part) => (
          <div
            key={part.key}
            className="flex items-center justify-between gap-2 text-xs"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <div className={`w-2 h-2 rounded-full shrink-0 ${part.color}`} />
              <div className="truncate text-theme-text-primary">
                {t(`chat_window.context_window.parts.${part.key}`)}
              </div>
            </div>
            <div className="shrink-0 text-theme-text-secondary">
              {nFormatter(part.tokens)}
              {windowKnown &&
                ` · ${toPercentString(part.tokens / windowTokens, 1)}`}
            </div>
          </div>
        ))}
      </div>
      <div className="text-[10px] text-theme-text-secondary">
        {t("chat_window.context_window.estimates")}
      </div>
      {canCompact && (
        <button
          type="button"
          onClick={onCompact}
          className="w-full rounded-md px-2 py-1.5 text-xs font-medium cursor-pointer bg-transparent border border-solid border-theme-modal-border text-theme-text-primary hover:bg-theme-bg-secondary transition-colors"
        >
          {t("chat_window.compaction.compact_chat")}
        </button>
      )}
    </div>
  );
}
