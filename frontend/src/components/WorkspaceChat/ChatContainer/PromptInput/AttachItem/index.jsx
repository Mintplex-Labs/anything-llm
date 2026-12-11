import { Plus } from "@phosphor-icons/react";
import { Tooltip } from "react-tooltip";
import { useTranslation } from "react-i18next";
import { useRef, useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Workspace from "@/models/workspace";
import {
  ATTACHMENTS_PROCESSED_EVENT,
  PARSED_FILES_UPDATED_EVENT,
  REMOVE_ATTACHMENT_EVENT,
} from "../../DnDWrapper";
import { useTheme } from "@/hooks/useTheme";
import useUser from "@/hooks/useUser";
import { PERMISSIONS, userCan } from "@/utils/permissions";
import ParsedFilesMenu from "./ParsedFilesMenu";
import ContextUsageRing, {
  contextUsageRatio,
  CONTEXT_USAGE_VISIBLE_AT,
} from "./ContextUsageRing";

/**
 * This is a simple proxy component that clicks on the DnD file uploader for the user.
 * @returns
 */
export default function AttachItem({
  workspaceSlug = null,
  workspaceThreadSlug = null,
  isStreaming = false,
  sendCommand = null,
}) {
  const { t } = useTranslation();
  const { user } = useUser();
  const { theme } = useTheme();
  const params = useParams();
  const slug = workspaceSlug || params.slug;
  const threadSlug = workspaceThreadSlug ?? params.threadSlug ?? null;
  const tooltipRef = useRef(null);
  const [isEmbedding, setIsEmbedding] = useState(false);
  const [files, setFiles] = useState([]);
  const [currentTokens, setCurrentTokens] = useState(0);
  const [contextWindow, setContextWindow] = useState(Infinity);
  const [contextUsage, setContextUsage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFiles = () => {
    if (!slug) return;
    if (isEmbedding) return;
    setIsLoading(true);
    Workspace.getParsedFiles(slug, threadSlug)
      .then(
        ({
          files,
          contextWindow,
          currentContextTokenCount,
          contextUsage = null,
        }) => {
          setFiles(files);
          setContextWindow(contextWindow);
          setCurrentTokens(currentContextTokenCount);
          setContextUsage(contextUsage);
        }
      )
      .finally(() => {
        setIsLoading(false);
      });
  };

  /**
   * Handles the removal of an attachment from the parsed files
   * and triggers a re-fetch of the parsed files.
   * This function handles when the user clicks the X on an Attachment via the AttachmentManager
   * so we need to sync the state in the ParsedFilesMenu picker here.
   */
  async function handleRemoveAttachment(e) {
    const { document } = e.detail;
    if (!document?.id) return;
    await Workspace.deleteParsedFiles(slug, [document.id]);
    fetchFiles();
  }

  /**
   * Handles the click event for the attach item button.
   * @param {MouseEvent} e - The click event.
   * @returns {void}
   */
  function handleClick(e) {
    e?.target?.blur();
    document?.getElementById("dnd-chat-file-uploader")?.click();
    return;
  }

  // Also runs when a response finishes, since the chat history just grew.
  useEffect(() => {
    if (!isStreaming) fetchFiles();
    window.addEventListener(ATTACHMENTS_PROCESSED_EVENT, fetchFiles);
    window.addEventListener(PARSED_FILES_UPDATED_EVENT, fetchFiles);
    window.addEventListener(REMOVE_ATTACHMENT_EVENT, handleRemoveAttachment);
    return () => {
      window.removeEventListener(ATTACHMENTS_PROCESSED_EVENT, fetchFiles);
      window.removeEventListener(PARSED_FILES_UPDATED_EVENT, fetchFiles);
      window.removeEventListener(
        REMOVE_ATTACHMENT_EVENT,
        handleRemoveAttachment
      );
    };
  }, [slug, threadSlug, isStreaming]);

  const usageRatio = contextUsageRatio(contextUsage?.total, contextWindow);

  /** Does what sending /compact does. */
  function compactChat() {
    tooltipRef.current?.close();
    sendCommand({ text: "/compact", autoSubmit: true });
  }

  if (!userCan(user, PERMISSIONS.documentsAttach)) return null;

  return (
    <>
      <button
        id="attach-item-btn"
        data-tooltip-id="tooltip-attach-item-btn"
        aria-label={t("chat_window.attach_file")}
        type="button"
        onClick={handleClick}
        onPointerEnter={fetchFiles}
        className="group border-none relative flex justify-center items-center cursor-pointer w-6 h-6 rounded-full hover:bg-zinc-700 light:hover:bg-slate-200"
      >
        {usageRatio >= CONTEXT_USAGE_VISIBLE_AT && (
          <ContextUsageRing ratio={usageRatio} />
        )}
        <div className="relative">
          <Plus
            size={18}
            className="pointer-events-none text-zinc-300 light:text-slate-600 group-hover:text-white light:group-hover:text-slate-600 shrink-0"
            weight="bold"
          />
          {files.length > 0 && (
            <div className="absolute -top-2.5 -right-2 bg-white text-black light:invert text-[8px] rounded-full px-1 flex items-center justify-center">
              {files.length}
            </div>
          )}
        </div>
      </button>
      <Tooltip
        ref={tooltipRef}
        id="tooltip-attach-item-btn"
        place="top"
        opacity={1}
        clickable={!isEmbedding}
        delayShow={300}
        delayHide={isEmbedding ? 999999 : 800} // Prevent tooltip from hiding during embedding
        arrowColor={
          theme === "light"
            ? "var(--theme-modal-border)"
            : "var(--theme-bg-primary)"
        }
        className="z-99 !w-[400px] !bg-theme-bg-primary !px-[5px] !rounded-lg !pointer-events-auto light:border-2 light:border-theme-modal-border"
      >
        <ParsedFilesMenu
          onEmbeddingChange={setIsEmbedding}
          tooltipRef={tooltipRef}
          isLoading={isLoading}
          files={files}
          setFiles={setFiles}
          currentTokens={currentTokens}
          setCurrentTokens={setCurrentTokens}
          contextWindow={contextWindow}
          contextUsage={contextUsage}
          setContextUsage={setContextUsage}
          onCompact={sendCommand && !isStreaming ? compactChat : null}
          workspaceSlug={slug}
          threadSlug={threadSlug}
        />
      </Tooltip>
    </>
  );
}
