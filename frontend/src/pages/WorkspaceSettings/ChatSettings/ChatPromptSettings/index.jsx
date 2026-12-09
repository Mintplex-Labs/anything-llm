import { useEffect, useState, useRef, Fragment } from "react";
import { useTranslation } from "react-i18next";
import SystemPromptVariable from "@/models/systemPromptVariable";
import Highlighter from "react-highlight-words";
import { Link, useSearchParams } from "react-router-dom";
import paths from "@/utils/paths";
import ChatPromptHistory from "./ChatPromptHistory";
import PublishEntityModal from "@/components/CommunityHub/PublishEntityModal";
import { useModal } from "@/hooks/useModal";
import System from "@/models/system";
import { useAutosaveForm, SavedIndicator } from "@/components/AutosaveForm";

export default function ChatPromptSettings({ workspace }) {
  const { t } = useTranslation();
  const { markDirty, save, hasChanges } = useAutosaveForm();
  const [searchParams] = useSearchParams();

  // Prompt state
  const [prompt, setPrompt] = useState(workspace?.openAiPrompt ?? "");
  const [savedPrompt, setSavedPrompt] = useState(workspace?.openAiPrompt ?? "");
  const [defaultSystemPrompt, setDefaultSystemPrompt] = useState("");
  const [saneDefaultSystemPrompt, setSaneDefaultSystemPrompt] = useState("");

  // UI state
  const [isEditing, setIsEditing] = useState(false);
  const [showPromptHistory, setShowPromptHistory] = useState(false);
  const [availableVariables, setAvailableVariables] = useState([]);

  // Refs
  const promptRef = useRef(null);
  const promptHistoryRef = useRef(null);
  const historyButtonRef = useRef(null);

  // Modals
  const {
    isOpen: showPublishModal,
    closeModal: closePublishModal,
    openModal: openPublishModal,
  } = useModal();

  // Derived state
  const displayPrompt = prompt || saneDefaultSystemPrompt;
  const isDirty = prompt !== savedPrompt;
  const hasBeenModified =
    defaultSystemPrompt && savedPrompt?.trim() !== defaultSystemPrompt?.trim();
  const showPublishButton =
    !isEditing && prompt?.trim().length >= 10 && (isDirty || hasBeenModified);

  // Load variables and handle focus on mount
  useEffect(() => {
    async function setupVariableHighlighting() {
      const { variables } = await SystemPromptVariable.getAll();
      setAvailableVariables(variables);
    }
    setupVariableHighlighting();
    if (searchParams.get("action") === "focus-system-prompt")
      setIsEditing(true);
  }, [searchParams]);

  // Update saved prompt when parent clears hasChanges
  useEffect(() => {
    if (!hasChanges) setSavedPrompt(prompt);
  }, [hasChanges, prompt]);

  // Auto-focus textarea when editing
  useEffect(() => {
    if (isEditing && promptRef.current) {
      promptRef.current.focus();
    }
  }, [isEditing]);

  useEffect(() => {
    System.fetchDefaultSystemPrompt().then(
      ({ defaultSystemPrompt, saneDefaultSystemPrompt }) => {
        setDefaultSystemPrompt(defaultSystemPrompt);
        setSaneDefaultSystemPrompt(saneDefaultSystemPrompt ?? "");
      }
    );
  }, []);

  // Handle click outside for history panel
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        promptHistoryRef.current &&
        !promptHistoryRef.current.contains(event.target) &&
        historyButtonRef.current &&
        !historyButtonRef.current.contains(event.target)
      ) {
        setShowPromptHistory(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleRestoreFromHistory = (historicalPrompt) => {
    setPrompt(historicalPrompt);
    setShowPromptHistory(false);
    markDirty("openAiPrompt");
    save();
  };

  const handlePublishFromHistory = (historicalPrompt) => {
    openPublishModal();
    setShowPromptHistory(false);
    setTimeout(() => setPrompt(historicalPrompt), 0);
  };

  // Restore to default system prompt, if no default system prompt is set
  const handleRestoreToDefaultSystemPrompt = () => {
    System.fetchDefaultSystemPrompt().then(({ defaultSystemPrompt }) => {
      setPrompt(defaultSystemPrompt);
      markDirty("openAiPrompt");
      save();
    });
  };

  return (
    <>
      <ChatPromptHistory
        ref={promptHistoryRef}
        workspaceSlug={workspace.slug}
        show={showPromptHistory}
        onRestore={handleRestoreFromHistory}
        onPublishClick={handlePublishFromHistory}
        onClose={() => setShowPromptHistory(false)}
      />
      <div className="flex flex-col gap-y-[8px]">
        <div className="flex flex-col gap-y-[8px]">
          <div className="flex items-center justify-between">
            <label htmlFor="name" className="block input-label">
              {t("chat.prompt.title")}
              <SavedIndicator name="openAiPrompt" />
            </label>
          </div>
          <p className="text-white text-opacity-60 text-xs font-medium">
            {t("chat.prompt.description")}
          </p>

          <div className="flex items-center justify-between">
            <p className="text-white text-opacity-60 text-xs font-medium">
              You can insert{" "}
              <Link
                to={paths.settings.systemPromptVariables()}
                className="text-primary-button"
              >
                prompt variables
              </Link>{" "}
              like:{" "}
              {availableVariables.slice(0, 3).map((v, i) => (
                <Fragment key={v.key}>
                  <span className="bg-theme-settings-input-bg px-1 py-0.5 rounded">
                    {`{${v.key}}`}
                  </span>
                  {i < availableVariables.length - 1 && ", "}
                </Fragment>
              ))}
              {availableVariables.length > 3 && (
                <Link
                  to={paths.settings.systemPromptVariables()}
                  className="text-primary-button"
                >
                  +{availableVariables.length - 3} more...
                </Link>
              )}
            </p>
            <button
              ref={historyButtonRef}
              type="button"
              className="text-theme-text-secondary hover:text-white light:hover:text-black text-xs font-medium"
              onClick={(e) => {
                e.preventDefault();
                setShowPromptHistory(!showPromptHistory);
              }}
            >
              {showPromptHistory ? "Hide History" : "View History"}
            </button>
          </div>
        </div>

        <input type="hidden" name="openAiPrompt" value={prompt} />
        <div className="relative w-full flex flex-col items-end">
          <div className="relative w-full">
            {isEditing ? (
              <textarea
                ref={promptRef}
                autoFocus={true}
                rows={5}
                onFocus={(e) => {
                  const length = e.target.value.length;
                  e.target.setSelectionRange(length, length);
                }}
                onBlur={() => setIsEditing(false)}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  markDirty("openAiPrompt");
                }}
                onPaste={(e) => {
                  setPrompt(e.target.value);
                  markDirty("openAiPrompt");
                }}
                style={{
                  resize: "vertical",
                  overflowY: "scroll",
                  minHeight: "150px",
                }}
                defaultValue={displayPrompt}
                className="border-none bg-theme-settings-input-bg text-white text-sm rounded-lg focus:outline-primary-button active:outline-primary-button outline-none block w-full p-2.5 mt-2"
              />
            ) : (
              <div
                onClick={() => setIsEditing(true)}
                style={{
                  resize: "vertical",
                  overflowY: "scroll",
                  minHeight: "150px",
                }}
                className="border-none bg-theme-settings-input-bg text-white text-sm rounded-lg focus:outline-primary-button active:outline-primary-button outline-none block w-full p-2.5 mt-2"
              >
                <Highlighter
                  className="whitespace-pre-wrap"
                  highlightClassName="bg-cta-button p-0.5 rounded-md"
                  searchWords={availableVariables.map((v) => `{${v.key}}`)}
                  autoEscape={true}
                  caseSensitive={true}
                  textToHighlight={displayPrompt}
                />
              </div>
            )}
          </div>
          <div className="w-full flex flex-row items-center justify-between pt-2">
            {displayPrompt !== defaultSystemPrompt && (
              <button
                type="button"
                onClick={handleRestoreToDefaultSystemPrompt}
                className="text-theme-text-primary hover:text-white light:hover:text-black text-xs font-medium"
              >
                Restore to Default
              </button>
            )}
            <PublishPromptCTA
              hidden={!showPublishButton}
              onClick={openPublishModal}
            />
          </div>
        </div>
      </div>
      <PublishEntityModal
        show={showPublishModal}
        onClose={closePublishModal}
        entityType="system-prompt"
        entity={prompt}
      />
    </>
  );
}

function PublishPromptCTA({ hidden = false, onClick }) {
  if (hidden) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="border-none text-primary-button hover:text-white light:hover:text-black text-xs font-medium"
    >
      Publish to Community Hub
    </button>
  );
}
