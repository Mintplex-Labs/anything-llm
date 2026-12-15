import { isMobile } from "react-device-detect";
import { useTranslation } from "react-i18next";
import { X } from "@phosphor-icons/react";
import renderMarkdown from "@/utils/chat/markdown";
import DOMPurify from "@/utils/chat/purify";
import { nFormatter, toPercentString } from "@/utils/numbers";
import Modal, { ModalHeader, ModalBody } from "@/components/lib/Modal";
import ChatSidebar, { useCompactionSidebar } from "../ChatSidebar";

/**
 * Shows the summary that the model is given in place of the messages above a
 * compaction break, and what was saved by it.
 */
export default function CompactionSidebar() {
  const { t } = useTranslation();
  const { compaction, sidebarOpen, closeSidebar } = useCompactionSidebar();
  const title = t("chat_window.compaction.title");

  if (isMobile) {
    return (
      <Modal isOpen={sidebarOpen} onClose={closeSidebar}>
        <ModalHeader title={title} onClose={closeSidebar} />
        <ModalBody>
          <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto">
            <CompactionDetails compaction={compaction} />
          </div>
        </ModalBody>
      </Modal>
    );
  }

  return (
    <ChatSidebar isOpen={sidebarOpen}>
      <div
        className="ml-4 w-[350px] bg-zinc-900 light:bg-white light:border-2 light:border-slate-300 md:rounded-[16px] p-4 flex flex-col gap-4 overflow-hidden mt-[72px]"
        style={{ maxHeight: "calc(100% - 88px)" }}
      >
        <div className="flex items-start justify-between">
          <p className="font-medium text-base leading-6 text-white light:text-slate-900">
            {title}
          </p>
          <button
            onClick={closeSidebar}
            type="button"
            aria-label="Close"
            className="text-white/60 light:text-slate-400 hover:text-white light:hover:text-slate-900 transition-colors border-none bg-transparent cursor-pointer"
          >
            <X size={16} weight="bold" />
          </button>
        </div>
        <div className="flex flex-col gap-4 overflow-y-auto no-scroll">
          <CompactionDetails compaction={compaction} />
        </div>
      </div>
    </ChatSidebar>
  );
}

function CompactionDetails({ compaction }) {
  const { t } = useTranslation();
  if (!compaction) return null;
  const tokens = (count) =>
    t("chat_window.compaction.tokens", { tokens: nFormatter(count) });
  const {
    content,
    chatCount = 0,
    originalTokens = 0,
    summaryTokens = 0,
    keptRecent = false,
  } = compaction;
  const savedTokens = Math.max(originalTokens - summaryTokens, 0);

  return (
    <>
      <p className="text-xs text-zinc-400 light:text-slate-500">
        {keptRecent
          ? t("chat_window.compaction.description_kept_recent")
          : t("chat_window.compaction.description")}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Stat
          label={t("chat_window.compaction.chats_summarized")}
          value={nFormatter(chatCount)}
        />
        <Stat
          label={t("chat_window.compaction.tokens_saved")}
          value={`~${nFormatter(savedTokens)}`}
          detail={
            originalTokens > 0
              ? toPercentString(savedTokens / originalTokens)
              : null
          }
        />
        <Stat
          label={t("chat_window.compaction.before")}
          value={tokens(originalTokens)}
        />
        <Stat
          label={t("chat_window.compaction.after")}
          value={tokens(summaryTokens)}
        />
      </div>
      <div
        className="markdown text-sm text-white/80 light:text-slate-700 break-words"
        dangerouslySetInnerHTML={{
          __html: DOMPurify.sanitize(renderMarkdown(content)),
        }}
      />
    </>
  );
}

function Stat({ label, value, detail = null }) {
  return (
    <div className="rounded-lg bg-zinc-800 light:bg-slate-100 px-3 py-2 flex flex-col">
      <span className="text-[11px] text-zinc-400 light:text-slate-500">
        {label}
      </span>
      <span className="text-sm font-medium text-white light:text-slate-900">
        {value}
        {detail && (
          <span className="ml-1 text-xs font-normal text-zinc-400 light:text-slate-500">
            ({detail})
          </span>
        )}
      </span>
    </div>
  );
}
