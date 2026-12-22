import { useCallback, useEffect, useRef } from "react";
import debounce from "lodash.debounce";

export const MAX_EDIT_STACK_SIZE = 100;

/**
 * Manages undo/redo history stacks, debounced typing snapshots, and keyboard
 * shortcuts for the prompt textarea.
 *
 * @param {Object} props
 * @param {string} props.promptInput - Current prompt input value
 * @param {Function} props.setPromptInput - State setter function for prompt input
 * @param {React.RefObject<HTMLTextAreaElement|null>} props.textareaRef - Ref to the prompt textarea element
 * @returns {{
 *   saveCurrentState: (adjustment?: number) => void,
 *   debouncedSaveState: (adjustment?: number) => void,
 *   handleHistoryKeyDown: (event: KeyboardEvent) => boolean,
 *   undo: () => void,
 *   redo: () => void,
 * }}
 */
export default function usePromptInputHistory({
  promptInput,
  setPromptInput,
  textareaRef,
}) {
  const undoStack = useRef([]);
  const redoStack = useRef([]);

  /**
   * Save the current state before changes
   * @param {number} adjustment
   */
  function saveCurrentState(adjustment = 0) {
    if (!textareaRef.current) return;
    if (undoStack.current.length >= MAX_EDIT_STACK_SIZE)
      undoStack.current.shift();
    undoStack.current.push({
      value: promptInput,
      cursorPositionStart: textareaRef.current.selectionStart + adjustment,
      cursorPositionEnd: textareaRef.current.selectionEnd + adjustment,
    });
  }

  const saveCurrentStateRef = useRef(saveCurrentState);
  const debouncedRef = useRef(null);

  useEffect(() => {
    saveCurrentStateRef.current = saveCurrentState;
  });

  useEffect(() => {
    const debounced = debounce(
      (adjustment) => saveCurrentStateRef.current(adjustment),
      250,
      {
        leading: true,
        trailing: false,
      }
    );
    debouncedRef.current = debounced;
    return () => {
      debounced.cancel();
      debouncedRef.current = null;
    };
  }, []);

  const debouncedSaveState = useCallback((adjustment) => {
    debouncedRef.current?.(adjustment);
  }, []);

  /**
   * Apply one undo/redo step between history stacks and restore cursor position.
   * @param {React.MutableRefObject<Array>} sourceStack
   * @param {React.MutableRefObject<Array>} targetStack
   */
  function applyHistoryStep(sourceStack, targetStack) {
    if (!textareaRef.current || sourceStack.current.length === 0) return;
    const targetState = sourceStack.current.pop();
    if (!targetState) return;
    // Typing after an undo/redo starts a new burst.
    debouncedRef.current?.cancel();

    targetStack.current.push({
      value: promptInput,
      cursorPositionStart: textareaRef.current.selectionStart,
      cursorPositionEnd: textareaRef.current.selectionEnd,
    });
    setPromptInput(targetState.value);
    setTimeout(() => {
      textareaRef.current?.setSelectionRange(
        targetState.cursorPositionStart,
        targetState.cursorPositionEnd
      );
    }, 0);
  }

  function undo() {
    applyHistoryStep(undoStack, redoStack);
  }

  function redo() {
    applyHistoryStep(redoStack, undoStack);
  }

  /**
   * Handle undo/redo keyboard shortcuts (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl/Cmd+Y).
   * @param {KeyboardEvent} event
   * @returns {boolean} Whether the event was handled as a history shortcut
   */
  function handleHistoryKeyDown(event) {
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
      redo();
      return true;
    }

    // Undo with Ctrl+Z or Cmd+Z
    if (
      isModifierPressed &&
      !event.altKey &&
      normalizedKey === "z" &&
      !event.shiftKey
    ) {
      event.preventDefault();
      undo();
      return true;
    }

    return false;
  }

  return {
    saveCurrentState,
    debouncedSaveState,
    handleHistoryKeyDown,
    undo,
    redo,
  };
}
