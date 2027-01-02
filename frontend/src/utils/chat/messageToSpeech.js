/**
 * Convert a chat message string to plain text suitable for text-to-speech.
 *
 * The chat history we render is Markdown — when we hand that text directly to
 * a TTS engine (Piper, the browser's `SpeechSynthesis`,
 * etc.) the engine reads every special character literally:
 *   - `**bold**` becomes "asterisk asterisk bold asterisk asterisk"
 *   - `_italic_` becomes "underscore italic underscore"
 *   - inline code/code fences are read verbatim with backticks
 *   - bullet lists become "hyphen item" / "asterisk item"
 *   - links become "open bracket label close bracket open paren url close paren"
 *
 * This helper strips the most common Markdown syntax while preserving the
 * underlying spoken content. It is intentionally regex-based (no extra
 * dependency) so it can be safely used both on the client and inside the
 * native browser TTS path which has no access to the server's markdown-it
 * tokenizer. AsyncTTS does not use this helper as the cloud based TTS engines
 * do not need this cleanup and seem to handle the Markdown syntax just fine.
 *
 * @param {string} message - The raw markdown message body.
 * @returns {string} A plain-text string suitable for TTS.
 */
export default function messageToSpeech(message = "") {
  if (typeof message !== "string" || message.length === 0) return "";

  let text = message;

  /*
   * Reasoning blocks (<think>...</think>) are internal model output and never
   * part of the final answer — drop them (and any unterminated trailing
   * <think> block) entirely so they are not spoken.
   */
  text = text.replace(/<think>[\s\S]*?<\/think>/gi, " ");
  text = text.replace(/<think>[\s\S]*$/gi, " ");

  /*
   * Remove fenced code blocks entirely — reading code aloud is rarely
   * useful and produces a long stream of unintelligible characters.
   */
  text = text.replace(/```[\s\S]*?```/g, " ");
  text = text.replace(/~~~[\s\S]*?~~~/g, " ");

  // Strip inline code wrappers but keep the text inside.
  text = text.replace(/`([^`]*)`/g, "$1");

  // Images: drop entirely — there's nothing useful to speak.
  text = text.replace(
    /!\[[^\]]*\]\((?:[^()\r\n\u2028\u2029]|\([^()\r\n\u2028\u2029]*\))*\)/g,
    " "
  );

  /*
   * Links: keep the visible label, drop the URL.
   * `[label](url)` -> `label`
   */
  text = text.replace(
    /\[([^\]]+)\]\((?:[^()\r\n\u2028\u2029]|\([^()\r\n\u2028\u2029]*\))*\)/g,
    "$1"
  );

  // Catch-all for destinations the balanced pass skips (deeper nesting, unbalanced parens): strip up to the first ")".
  text = text.replace(/!\[[^\]]*\]\([^)]*\)/g, " ");
  text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");

  // Reference-style link definitions: drop the URL line entirely.
  text = text.replace(/^\s*\[[^\]]+\]:\s*\S+.*$/gm, "");

  // Heading markers (`#`, `##`, ...): keep the heading text only.
  text = text.replace(/^\s{0,3}#{1,6}\s+/gm, "");

  // Blockquote markers (`>`): drop the leading marker.
  text = text.replace(/^\s{0,3}>\s?/gm, "");

  /*
   * Unordered list markers (`-`, `*`, `+`) and ordered list markers
   * (`1.`, `12)`): drop the marker, keep the item text.
   */
  text = text.replace(/^\s*[-*+]\s+/gm, "");
  text = text.replace(/^\s*\d+[.)]\s+/gm, "");

  /*
   * Task list checkboxes left at the start of a line once the list
   * marker is gone, e.g. "- [ ] todo" and "1. [x] done": drop the
   * checkbox so "[ ]" is not read aloud.
   */
  text = text.replace(/^\s*\[[ xX]\](?:\s+|$)/gm, "");

  // Horizontal rules: drop entirely.
  text = text.replace(/^\s{0,3}(?:[-*_]\s*){3,}\s*$/gm, " ");

  /*
   * Bold / italic / strikethrough emphasis. Order matters — handle the
   * longer markers (`***`, `___`, `**`, `__`, `~~`) before the singletons
   * so "asterisk" is never read aloud. Underscores only mark emphasis at
   * the edges of a word, so `config_file_name` is read whole. An asterisk
   * with a space on its inner side is not a marker, so `5 * 4 * 3` is read
   * whole.
   */
  text = text.replace(/\*\*\*(?!\s)([^*]+?)(?<!\s)\*\*\*/g, "$1");
  text = text.replace(
    /(?<![\p{L}\p{N}])___([^*_]+)___(?![\p{L}\p{N}])/gu,
    "$1"
  );
  text = text.replace(
    /\*\*(?!\s)((?:[^*]|(?<=\s)\*(?=\s))+?)(?<!\s)\*\*/g,
    "$1"
  );
  text = text.replace(/(?<![\p{L}\p{N}])__([^*_]+)__(?![\p{L}\p{N}])/gu, "$1");
  text = text.replace(/\*(?!\s)([^*\n]+?)(?<!\s)\*/g, "$1");
  text = text.replace(/(?<![\p{L}\p{N}])_([^*_\n]+)_(?![\p{L}\p{N}])/gu, "$1");
  text = text.replace(/~~([^~]+)~~/g, "$1");

  /*
   * Tables: convert pipe separators to commas so rows read naturally,
   * and drop the alignment row (`---|---|---`).
   */
  text = text.replace(/^\s*\|?\s*[:\-\s|]+\|[:\-\s|]+\s*$/gm, "");
  text = text.replace(/\|/g, ", ");

  /*
   * HTML tags and comments: strip but keep their text content. A tag starts
   * with a letter, so "x < 5 and y > 3" is read whole.
   */
  text = text.replace(/<(?:\/?[a-z]|!)[^>]*>/gi, " ");

  /*
   * Emoji: TTS engines read these out by name ("smiling face with smiling
   * eyes") or try to vocalize them, so drop them from the spoken text. This
   * also removes the pieces that only exist to build an emoji: skin tone
   * modifiers, flag letters, zero width joiners, variation selectors and the
   * keycap mark (so a keycap 1 emoji is still read as "1"). The (c), (R)
   * and TM signs are pictographic too but are kept, as they are ordinary
   * text symbols.
   */
  text = text.replace(
    /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|\u200D|\uFE0E|\uFE0F|\u20E3/gu,
    " "
  );

  // Collapse repeated whitespace (newlines and spaces) to single spaces.
  text = text.replace(/\s+/g, " ").trim();

  return text;
}
