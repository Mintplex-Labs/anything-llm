import { useId } from "react";
import { useTranslation } from "react-i18next";
import { nFormatter } from "@/utils/numbers";
import { useCompactionSidebar } from "../../ChatSidebar";

/**
 * The break in the chat history where the chat was compacted with /compact.
 * The messages above it stay visible, but the model is given their summary
 * instead. Clicking it shows that summary in the sidebar.
 * @param {Object} props
 * @param {Object} props.compaction - the `chatCompaction` chat history item
 */
export default function ChatCompaction({ compaction }) {
  const { t } = useTranslation();
  const { openSidebar } = useCompactionSidebar();
  const { pending = false, step, steps, originalTokens = 0 } = compaction;

  if (pending) {
    return (
      <div
        role="status"
        className="flex w-full items-center gap-x-3 my-6 text-zinc-500 light:text-slate-400"
      >
        <Squiggle />
        <span className="text-xs whitespace-nowrap animate-pulse text-zinc-400 light:text-slate-500">
          {steps > 1
            ? t("chat_window.compaction.summarizing_step", { step, steps })
            : t("chat_window.compaction.summarizing")}
        </span>
        <Squiggle />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => openSidebar(compaction)}
      className="group border-none bg-transparent p-0 flex w-full items-center gap-x-3 my-6 cursor-pointer text-zinc-600 light:text-slate-300 hover:text-zinc-400 light:hover:text-slate-500 transition-colors"
    >
      <Squiggle />
      <span className="text-xs whitespace-nowrap text-zinc-400 light:text-slate-500 group-hover:text-white light:group-hover:text-slate-900 transition-colors">
        {t("chat_window.compaction.summarized")}
        {originalTokens > 0 &&
          ` · ${t("chat_window.compaction.tokens", { tokens: nFormatter(originalTokens) })}`}
      </span>
      <Squiggle />
    </button>
  );
}

/** A wavy line that fills the space it is given, in the current text color. */
function Squiggle() {
  const patternId = `squiggle-${useId().replace(/:/g, "")}`;
  return (
    <svg aria-hidden="true" className="flex-1 min-w-0 h-2">
      <defs>
        <pattern
          id={patternId}
          width="16"
          height="8"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 4 Q4 0 8 4 T16 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
          />
        </pattern>
      </defs>
      <rect width="100%" height="8" fill={`url(#${patternId})`} />
    </svg>
  );
}
