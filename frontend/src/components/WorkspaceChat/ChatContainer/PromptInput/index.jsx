import { useState, useRef, useEffect, useMemo } from "react";
import debounce from "lodash.debounce";
import { ArrowUp, At } from "@phosphor-icons/react";
import StopGenerationButton from "./StopGenerationButton";
import SpeechToText from "./SpeechToText";
import { Tooltip } from "react-tooltip";
import AttachmentManager from "./Attachments";
import AttachItem from "./AttachItem";
import ReasoningEffortButton from "./ReasoningEffortButton";
import {
  ATTACHMENTS_PROCESSED_EVENT,
  ATTACHMENTS_PROCESSING_EVENT,
  PASTE_ATTACHMENT_EVENT,
} from "../DnDWrapper";
import useTextSize from "@/hooks/useTextSize";
import { useTranslation } from "react-i18next";
import Appearance from "@/models/appearance";
import usePromptInputStorage from "@/hooks/usePromptInputStorage";
import ToolsMenu, { TOOLS_MENU_KEYBOARD_EVENT } from "./ToolsMenu";
import { useParams, useSearchParams } from "react-router-dom";
import { useIsAgentSessionActive } from "@/utils/chat/agent";
import { isMobile } from "react-device-detect";

export const PROMPT_INPUT_ID = "primary-prompt-input";
export const PROMPT_INPUT_EVENT = "set_prompt_input";
const MAX_EDIT_STACK_SIZE = 100;

/**
 * @param {Workspace} props.workspace - workspace object
 * @param {function} props.submit - form submit handler
 * @param {boolean} props.isStreaming - disables input while streaming response
 * @param {function} props.sendCommand - handler for slash commands and agent mentions
 * @param {Array} [props.attachments] - file attachments array
 * @param {boolean} [props.centered] - renders in centered layout mode (for home page)
 * @param {string} [props.workspaceSlug] - workspace slug for home page context
 * @param {string} [props.threadSlug] - thread slug for home page context
 * @param {string} [props.reasoningSessionSlug] - session the reasoning effort picker reads and writes, when it differs from threadSlug
 */
export default function PromptInput({
  workspace = {},
  submit,
  isStreaming,
  sendCommand,
  attachments = [],
  centered = false,
  workspaceSlug = null,
  threadSlug = null,
  reasoningSessionSlug = null,
}) {
  const { t } = useTranslation();
  const { showAgentCommand = true } = workspace ?? {};
  const { isDisabled } = useIsDisabled();
  const agentSessionActive = useIsAgentSessionActive();
  const [promptInput, setPromptInput] = useState("");
  const [showTools, setShowTools] = useState(false);
  const autoOpenedToolsRef = useRef(false);
  const toolsHighlightRef = useRef(-1);
  const formRef = useRef(null);
  const textareaRef = useRef(null);
  const [_, setFocused] = useState(false);
  const undoStack = useRef([]);
  const redoStack = useRef([]);
  const selectionRef = useRef({ start: 0, end: 0 });
  const restoreTimerRef = useRef(null);
  const { textSize, textSizeClass } = useTextSize();
  // iOS Safari zooms into inputs under 16px on focus, so mobile devices get at least 16px.
  const inputTextSizeClass =
    isMobile && textSize !== "large" ? "text-[16px]" : textSizeClass;
  const [searchParams] = useSearchParams();
  const { slug: routeSlug, threadSlug: routeThreadSlug } = useParams();
  const historyScopeKey =
    threadSlug ??
    routeThreadSlug ??
    workspaceSlug ??
    workspace?.slug ??
    routeSlug ??
    null;

  // Synchronizes prompt input value with localStorage, scoped to the current thread.
  usePromptInputStorage({
    promptInput,
    setPromptInput,
    workspaceSlug: workspaceSlug ?? workspace?.slug,
    threadSlug,
  });

  /*
   * @checklist-item
   * If the URL has the agent param, open the agent menu for the user
   * automatically when the component mounts.
   */
  useEffect(() => {
    if (searchParams.get("action") === "set-agent-chat") {
      sendCommand({ text: "@agent " });
      textareaRef.current?.focus();
    }
  }, [textareaRef.current]);

  /**
   * To prevent too many re-renders we remotely listen for updates from the parent
   * via an event cycle. Otherwise, using message as a prop leads to a re-render every
   * change on the input.
   * @param {{detail: {messageContent: string, writeMode: 'replace' | 'append'}}} e
   */
  function handlePromptUpdate(e) {
    const { messageContent, writeMode = "replace" } = e?.detail ?? {};
    if (writeMode === "replace" && (messageContent ?? "") === "") {
      resetHistory();
      resetTextAreaHeight();
      setPromptInput("");
      return;
    }

    debouncedSaveState.cancel();
    redoStack.current = [];
    if (writeMode === "append") setPromptInput((prev) => prev + messageContent);
    else if (writeMode === "prepend")
      setPromptInput((prev) => messageContent + " " + prev);
    else setPromptInput(messageContent);
  }

  useEffect(() => {
    if (!!window)
      window.addEventListener(PROMPT_INPUT_EVENT, handlePromptUpdate);
    return () =>
      window?.removeEventListener(PROMPT_INPUT_EVENT, handlePromptUpdate);
  }, []);

  useEffect(() => {
    if (!isStreaming && textareaRef.current) textareaRef.current.focus();
    resetTextAreaHeight();
  }, [isStreaming]);

  function clearRestoreTimer() {
    if (restoreTimerRef.current) {
      clearTimeout(restoreTimerRef.current);
      restoreTimerRef.current = null;
    }
  }

  function scheduleSelectionRestore(start, end) {
    clearRestoreTimer();
    restoreTimerRef.current = setTimeout(() => {
      restoreTimerRef.current = null;
      if (!textareaRef.current) return;
      textareaRef.current.setSelectionRange(start, end);
      adjustTextArea({ target: textareaRef.current });
      syncSelectionFromTextarea();
    }, 0);
  }

  function syncSelectionFromTextarea() {
    if (!textareaRef.current) return;
    selectionRef.current = {
      start: textareaRef.current.selectionStart,
      end: textareaRef.current.selectionEnd,
    };
  }

  function pushHistoryState(stackRef, state) {
    if (stackRef.current.length >= MAX_EDIT_STACK_SIZE)
      stackRef.current.shift();
    stackRef.current.push(state);
  }

  /**
   * Save the current state before changes.
   * When triggered from handleChange, use the pre-change selection stored in
   * selectionRef instead of the post-mutation DOM selection.
   * @param {boolean} useTrackedSelection
   */
  function saveCurrentState(useTrackedSelection = false) {
    if (!textareaRef.current) return;
    if (!useTrackedSelection) debouncedSaveState.cancel();
    const selection = useTrackedSelection
      ? selectionRef.current
      : {
          start: textareaRef.current.selectionStart,
          end: textareaRef.current.selectionEnd,
        };
    pushHistoryState(undoStack, {
      value: promptInput,
      cursorPositionStart: selection.start,
      cursorPositionEnd: selection.end,
    });
  }
  const saveCurrentStateRef = useRef(saveCurrentState);
  saveCurrentStateRef.current = saveCurrentState;
  const debouncedSaveState = useMemo(
    () =>
      debounce(
        (useTrackedSelection) =>
          saveCurrentStateRef.current(useTrackedSelection),
        250,
        {
          leading: true,
          trailing: false,
        }
      ),
    []
  );

  function resetHistory() {
    debouncedSaveState.cancel();
    clearRestoreTimer();
    undoStack.current = [];
    redoStack.current = [];
    selectionRef.current = { start: 0, end: 0 };
  }

  useEffect(() => {
    resetHistory();
  }, [historyScopeKey]);

  useEffect(() => {
    return () => {
      debouncedSaveState.cancel();
      clearRestoreTimer();
    };
  }, [debouncedSaveState]);

  function handleSubmit(e) {
    // Ignore submits from portaled modals (slash command preset forms)
    if (e.target !== e.currentTarget) return;
    setFocused(false);
    setShowTools(false);
    submit(e);
  }

  function resetTextAreaHeight() {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = "auto";
  }

  /**
   * Apply one undo/redo step between history stacks and restore cursor position and height.
   * @param {React.MutableRefObject<Array>} sourceStack
   * @param {React.MutableRefObject<Array>} targetStack
   */
  function applyHistoryStep(sourceStack, targetStack) {
    if (!textareaRef.current || sourceStack.current.length === 0) return;
    const targetState = sourceStack.current.pop();
    if (!targetState) return;
    // Typing after an undo/redo starts a new burst.
    debouncedSaveState.cancel();

    pushHistoryState(targetStack, {
      value: promptInput,
      cursorPositionStart: textareaRef.current.selectionStart,
      cursorPositionEnd: textareaRef.current.selectionEnd,
    });
    setPromptInput(targetState.value);
    scheduleSelectionRestore(
      targetState.cursorPositionStart,
      targetState.cursorPositionEnd
    );
  }

  /**
   * Intercept browser/Electron menu or context-menu undo/redo actions
   * (historyUndo / historyRedo) so native history never mutates the controlled textarea.
   * @param {InputEvent} e
   */
  function handleBeforeInput(e) {
    const inputType = e.nativeEvent?.inputType;
    if (inputType === "historyUndo") {
      e.preventDefault();
      applyHistoryStep(undoStack, redoStack);
    } else if (inputType === "historyRedo") {
      e.preventDefault();
      applyHistoryStep(redoStack, undoStack);
    }
  }

  /**
   * Capture enter key press to handle submission, redo, or undo
   * via keyboard shortcuts
   * @param {KeyboardEvent} event
   */
  function captureEnterOrUndo(event) {
    // Forward keyboard events to the ToolsMenu when open
    if (showTools) {
      if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)
      ) {
        event.preventDefault();
        window.dispatchEvent(
          new CustomEvent(TOOLS_MENU_KEYBOARD_EVENT, {
            detail: { key: event.key },
          })
        );
        return;
      }
      // When an item is highlighted via arrow keys, Enter selects it.
      // Otherwise, Enter falls through to submit the form normally.
      if (event.key === "Enter" && toolsHighlightRef.current >= 0) {
        event.preventDefault();
        window.dispatchEvent(
          new CustomEvent(TOOLS_MENU_KEYBOARD_EVENT, {
            detail: { key: "Enter" },
          })
        );
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setShowTools(false);
        textareaRef.current?.focus();
        return;
      }
    }

    // "/" toggles the Tools menu only when the input is empty
    if (
      event.key === "/" &&
      !event.ctrlKey &&
      !event.metaKey &&
      promptInput.trim() === ""
    ) {
      setShowTools((prev) => {
        autoOpenedToolsRef.current = !prev;
        return !prev;
      });
      return;
    }

    if (event.nativeEvent?.isComposing) return;

    // Is simple enter key press w/o shift key
    if (event.keyCode === 13 && !event.shiftKey) {
      event.preventDefault();
      if (isStreaming || isDisabled) return; // Prevent submission if streaming or disabled
      setShowTools(false);
      return submit(event);
    }

    const isModifierPressed = event.ctrlKey || event.metaKey;
    const normalizedKey = event.key?.toLowerCase();

    // Redo with Ctrl+Shift+Z, Cmd+Shift+Z, Ctrl+Y, or Cmd+Y
    if (
      isModifierPressed &&
      !event.altKey &&
      ((normalizedKey === "z" && event.shiftKey) ||
        (normalizedKey === "y" && !event.shiftKey))
    ) {
      event.preventDefault();
      applyHistoryStep(redoStack, undoStack);
      return;
    }

    // Undo with Ctrl+Z or Cmd+Z
    if (
      isModifierPressed &&
      !event.altKey &&
      normalizedKey === "z" &&
      !event.shiftKey
    ) {
      event.preventDefault();
      applyHistoryStep(undoStack, redoStack);
      return;
    }

    syncSelectionFromTextarea();
  }

  function adjustTextArea(event) {
    const element = event.target;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }

  function handlePasteEvent(e) {
    e.preventDefault();
    if (e.clipboardData.items.length === 0) return false;

    // paste any clipboard items that are images.
    for (const item of e.clipboardData.items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        window.dispatchEvent(
          new CustomEvent(PASTE_ATTACHMENT_EVENT, {
            detail: { files: [file] },
          })
        );
        continue;
      }

      // handle files specifically that are not images as uploads
      if (item.kind === "file") {
        const file = item.getAsFile();
        window.dispatchEvent(
          new CustomEvent(PASTE_ATTACHMENT_EVENT, {
            detail: { files: [file] },
          })
        );
        continue;
      }
    }

    const pasteText = e.clipboardData.getData("text/plain");
    if (pasteText) {
      const textarea = textareaRef.current;
      if (!textarea) return;
      saveCurrentState(false);
      redoStack.current = [];
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newPromptInput =
        promptInput.substring(0, start) +
        pasteText +
        promptInput.substring(end);
      setPromptInput(newPromptInput);

      // Set the cursor position after the pasted text
      // we need to use setTimeout to prevent the cursor from being set to the end of the text
      const cursorPos = start + pasteText.length;
      scheduleSelectionRestore(cursorPos, cursorPos);
    }
    return;
  }

  function handleChange(e) {
    redoStack.current = [];
    debouncedSaveState(true);
    selectionRef.current = {
      start: e.target.selectionStart,
      end: e.target.selectionEnd,
    };
    adjustTextArea(e);
    const value = e.target.value;
    setPromptInput(value);

    // Auto-dismiss the tools menu when the "/" that opened it is modified
    if (autoOpenedToolsRef.current && showTools && value !== "/") {
      setShowTools(false);
      autoOpenedToolsRef.current = false;
    }
  }

  return (
    <div
      id="prompt-input-wrapper"
      className={
        centered
          ? "w-full relative flex justify-center items-center"
          : "w-full fixed md:absolute bottom-0 left-0 z-10 flex justify-center items-center pwa:pb-5"
      }
    >
      <form
        onSubmit={handleSubmit}
        className={
          centered
            ? "flex flex-col gap-y-1 rounded-t-lg w-full items-center"
            : "flex flex-col gap-y-1 rounded-t-lg md:w-full w-full mx-auto max-w-[750px] items-center"
        }
      >
        <div
          className={`flex items-center rounded-lg md:w-full ${centered ? "mb-0" : "mb-4"}`}
        >
          <div className="relative w-[95vw] md:w-[750px]">
            <ToolsMenu
              workspace={workspace}
              showing={showTools}
              setShowing={setShowTools}
              sendCommand={sendCommand}
              promptRef={textareaRef}
              centered={centered}
              highlightedIndexRef={toolsHighlightRef}
            />
            <div className="bg-zinc-800 light:bg-white light:border light:border-slate-300 rounded-[20px] pwa:rounded-3xl flex flex-col px-5 overflow-hidden">
              <AttachmentManager attachments={attachments} />
              <div className="flex items-center">
                <textarea
                  id={PROMPT_INPUT_ID}
                  ref={textareaRef}
                  onBeforeInput={handleBeforeInput}
                  onChange={handleChange}
                  onKeyDown={captureEnterOrUndo}
                  onKeyUp={syncSelectionFromTextarea}
                  onMouseUp={syncSelectionFromTextarea}
                  onContextMenu={syncSelectionFromTextarea}
                  onPaste={handlePasteEvent}
                  required={true}
                  onFocus={() => {
                    setFocused(true);
                    syncSelectionFromTextarea();
                  }}
                  onBlur={(e) => {
                    setFocused(false);
                    adjustTextArea(e);
                  }}
                  value={promptInput}
                  spellCheck={Appearance.get("enableSpellCheck")}
                  className={`border-none cursor-text max-h-[50vh] md:max-h-[350px] md:min-h-[40px] pt-[20px] w-full leading-5 text-white light:text-slate-600 bg-transparent placeholder:text-white/60 light:placeholder:text-slate-400 resize-none active:outline-none focus:outline-none flex-grow pwa:!text-[16px] ${inputTextSizeClass}`}
                  placeholder={t("chat_window.send_message")}
                />
              </div>
              <div className="flex justify-between items-center pt-3.5 pb-3">
                <div className="flex items-center gap-x-0.25">
                  <div className="flex items-center gap-x-1">
                    <AttachItem
                      workspaceSlug={workspaceSlug}
                      workspaceThreadSlug={threadSlug}
                      isStreaming={isStreaming}
                      sendCommand={sendCommand}
                    />
                    <AgentSessionButton
                      sendCommand={sendCommand}
                      promptInput={promptInput}
                      textareaRef={textareaRef}
                      visible={!agentSessionActive & showAgentCommand}
                    />
                    <ReasoningEffortButton
                      workspaceSlug={workspaceSlug ?? workspace?.slug}
                      threadSlug={reasoningSessionSlug ?? threadSlug}
                      centered={centered}
                    />
                  </div>
                  <ToolsButton
                    showTools={showTools}
                    setShowTools={setShowTools}
                    textareaRef={textareaRef}
                    autoOpenedToolsRef={autoOpenedToolsRef}
                  />
                </div>
                <div className="flex gap-x-2 items-center">
                  <SpeechToText sendCommand={sendCommand} />
                  {isStreaming ? (
                    <StopGenerationButton />
                  ) : (
                    <SendPromptButton
                      formRef={formRef}
                      promptInput={promptInput}
                      isDisabled={isDisabled}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

function AgentSessionButton({
  sendCommand,
  promptInput,
  textareaRef,
  visible = true,
}) {
  const { t } = useTranslation();
  if (!visible) return null;

  function handleClick() {
    try {
      if (promptInput?.trim()?.startsWith("@agent")) return;
      sendCommand({ text: "@agent", writeMode: "prepend" });
    } finally {
      textareaRef?.current?.focus();
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        data-tooltip-id="agent-session"
        data-tooltip-content={t("chat_window.start_agent_session")}
        aria-label={t("chat_window.start_agent_session")}
        className="group border-none relative flex justify-center items-center cursor-pointer w-6 h-6 rounded-full hover:bg-zinc-700 light:hover:bg-slate-200"
      >
        <At
          size={18}
          className="pointer-events-none text-zinc-300 light:text-slate-600 group-hover:text-white light:group-hover:text-slate-600 shrink-0"
        />
      </button>
      <Tooltip
        id="agent-session"
        place="bottom"
        delayShow={300}
        className="tooltip !text-xs z-99"
      />
    </>
  );
}

function ToolsButton({
  showTools,
  setShowTools,
  textareaRef,
  autoOpenedToolsRef,
}) {
  const { t } = useTranslation();

  return (
    <button
      id="tools-btn"
      type="button"
      onClick={() => {
        autoOpenedToolsRef.current = false;
        setShowTools(!showTools);
        textareaRef.current?.focus();
      }}
      className={`group border-none cursor-pointer flex items-center justify-center h-6 px-2 rounded-full ${
        showTools
          ? "bg-zinc-700 light:bg-slate-200"
          : "hover:bg-zinc-700 light:hover:bg-slate-200"
      }`}
    >
      <span
        className={`text-sm font-medium ${
          showTools
            ? "text-white light:text-slate-800"
            : "text-zinc-300 light:text-slate-600 group-hover:text-white light:group-hover:text-slate-800"
        }`}
      >
        {t("chat_window.tools")}
      </span>
    </button>
  );
}

function SendPromptButton({ formRef, promptInput, isDisabled }) {
  const { t } = useTranslation();

  return (
    <>
      <button
        ref={formRef}
        type="submit"
        disabled={isDisabled || !promptInput.trim().length}
        className={`border-none flex justify-center items-center rounded-full w-8 h-8 transition-all ${
          promptInput.trim().length && !isDisabled
            ? "cursor-pointer bg-white hover:bg-zinc-200 light:bg-slate-800 light:hover:bg-slate-600"
            : "cursor-not-allowed bg-zinc-600 light:bg-slate-400"
        }`}
        data-tooltip-id="send-prompt"
        data-tooltip-content={
          isDisabled
            ? t("chat_window.attachments_processing")
            : t("chat_window.send")
        }
        aria-label={t("chat_window.send")}
      >
        <ArrowUp
          className="w-[18px] h-[18px] pointer-events-none text-zinc-800 light:text-white"
          weight="bold"
        />
        <span className="sr-only">{t("chat_window.send")}</span>
      </button>
      <Tooltip
        id="send-prompt"
        place="bottom"
        delayShow={300}
        className="tooltip !text-xs z-99"
      />
    </>
  );
}

/**
 * Handle event listeners to prevent the send button from being used
 * for whatever reason that may we may want to prevent the user from sending a message.
 */
function useIsDisabled() {
  const [isDisabled, setIsDisabled] = useState(false);

  /**
   * Handle attachments processing and processed events
   * to prevent the send button from being clicked when attachments are processing
   * or else the query may not have relevant context since RAG is not yet ready.
   */
  useEffect(() => {
    if (!window) return;
    const onProcessing = () => setIsDisabled(true);
    const onProcessed = () => setIsDisabled(false);

    window.addEventListener(ATTACHMENTS_PROCESSING_EVENT, onProcessing);
    window.addEventListener(ATTACHMENTS_PROCESSED_EVENT, onProcessed);

    return () => {
      window.removeEventListener(ATTACHMENTS_PROCESSING_EVENT, onProcessing);
      window.removeEventListener(ATTACHMENTS_PROCESSED_EVENT, onProcessed);
    };
  }, []);

  return { isDisabled };
}
