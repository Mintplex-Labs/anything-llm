const { EventEmitter } = require("events");
const { stripThinkingFromText } = require("../../helpers");
const { appendClarifyingQuestions } = require("../../helpers/chat/responses");
const { TokenManager } = require("../../helpers/tiktoken");
const { safeJsonParse } = require("../../http");
const { isAbortError } = require("../../helpers/abortSignals");

/** The share of the model's context window one piece of the conversation may fill. */
const TRANSCRIPT_WINDOW_SHARE = 0.6;

/**
 * How large a summary may be: a share of the model's context window, within
 * fixed bounds. A summary is extended every time the chat is compacted again,
 * so without a limit it would grow until it fills the window it was meant to free.
 */
const SUMMARY_WINDOW_SHARE = 0.1;
const MIN_SUMMARY_TOKENS = 200;
const MAX_SUMMARY_TOKENS = 2_000;
/** Words to ask the model for per token of budget, leaving a margin. */
const WORDS_PER_TOKEN = 0.6;

/**
 * @param {number} maxWords
 * @returns {string}
 */
function summarySystemPrompt(maxWords) {
  return `You summarize a conversation between a user and an AI assistant, so that the conversation can go on without its full history.

Write a concise summary that keeps:
- what the user wants and why
- the key facts, decisions and conclusions that were reached
- names, numbers, files, links and other specifics that later messages may refer to
- anything that is unfinished or that the user asked to be done next

The summary must be under ${maxWords} words. When there is more than fits, keep what matters most for continuing the conversation and drop the oldest and least important details.

Write only the summary, as plain text or short markdown. Do not answer or continue the conversation, do not add commentary and do not invent details.`;
}

/**
 * @param {import("../../helpers").BaseLLMProvider} LLMConnector
 * @returns {number} the most tokens a summary may have
 */
function summaryTokenBudget(LLMConnector) {
  const share = Math.floor(
    LLMConnector.promptWindowLimit() * SUMMARY_WINDOW_SHARE
  );
  return Math.min(Math.max(share, MIN_SUMMARY_TOKENS), MAX_SUMMARY_TOKENS);
}

class CompactionCancelled extends Error {
  constructor() {
    super("Compaction was cancelled.");
  }
}

/**
 * Stands in for the HTTP response when a connector streams a completion that
 * must not be shown to the client. The connector's stream handler collects the
 * text itself, so the chunks written here are dropped. Only an error is kept,
 * because the stream handlers report a failed stream by writing it, either in
 * an `abort` chunk or in a closing chunk, so any chunk with an error counts. The
 * close of the real response is passed on so the handlers stop when the client leaves.
 * @param {import("express").Response} response
 * @returns {EventEmitter & {error: string|null, write: function, release: function}}
 */
function silentStreamResponse(response) {
  const sink = new EventEmitter();
  const onClose = () => sink.emit("close");
  sink.error = null;
  sink.write = (data) => {
    const chunk = safeJsonParse(String(data).replace(/^data: /, ""), null);
    if (chunk?.error) sink.error = chunk.error;
  };
  sink.release = () => response.removeListener("close", onClose);
  response.on("close", onClose);
  return sink;
}

/**
 * The chats as text, one entry per chat. Attachments and reasoning are left out.
 * @param {{prompt: string, response: {text: string}}[]} chats
 * @returns {string[]}
 */
function transcriptEntries(chats) {
  return chats.map(({ prompt, response }) => {
    const reply = stripThinkingFromText(String(response.text));
    return `User: ${prompt}\n\nAssistant: ${appendClarifyingQuestions(reply, response.clarifyingQuestions)}`;
  });
}

/**
 * Groups the transcript into pieces that each fit the token budget. An entry
 * that is over the budget by itself is cut to fit.
 * @param {string[]} entries
 * @param {TokenManager} tokenManager
 * @param {number} tokenBudget
 * @returns {string[]}
 */
function transcriptPieces(entries, tokenManager, tokenBudget) {
  const pieces = [];
  let current = [];
  let currentTokens = 0;
  for (const entry of entries) {
    let text = entry;
    let tokens = tokenManager.tokensFromString(text);
    if (tokens.length > tokenBudget) {
      tokens = tokens.slice(0, tokenBudget);
      text = `${tokenManager.bytesFromTokens(tokens)}\n[...cut short]`;
    }
    if (current.length > 0 && currentTokens + tokens.length > tokenBudget) {
      pieces.push(current.join("\n\n"));
      current = [];
      currentTokens = 0;
    }
    current.push(text);
    currentTokens += tokens.length;
  }
  if (current.length > 0) pieces.push(current.join("\n\n"));
  return pieces;
}

/**
 * @param {string} transcript
 * @param {string|null} previousSummary
 * @returns {string}
 */
function summaryRequest(transcript, previousSummary = null) {
  if (!previousSummary)
    return `<conversation>\n${transcript}\n</conversation>\n\nSummarize the conversation above.`;
  return `The conversation up to this point was already summarized:\n<previous_summary>\n${previousSummary}\n</previous_summary>\n\nIt then went on:\n<conversation>\n${transcript}\n</conversation>\n\nWrite one summary that covers both the previous summary and the conversation above. It replaces the previous summary, so it must stay within the word limit.`;
}

/**
 * One completion, always streamed when the connector can: some providers
 * refuse or time out long non-streamed requests.
 * @returns {Promise<string>}
 */
async function complete({ LLMConnector, messages, user, response }) {
  if (LLMConnector.streamingEnabled() !== true) {
    const { textResponse } = await LLMConnector.getChatCompletion(messages, {
      user,
    });
    return textResponse ?? "";
  }

  const sink = silentStreamResponse(response);
  try {
    const stream = await LLMConnector.streamGetChatCompletion(messages, {
      user,
    });
    const text = await LLMConnector.handleStream(sink, stream, {});
    if (sink.error) throw new Error(sink.error);
    return text ?? "";
  } finally {
    sink.release();
  }
}

/**
 * Summarizes chats with the given connector. A conversation that does not fit
 * the model's context window is summarized piece by piece, each completion
 * extending the summary of the one before it. The summary never grows past
 * `summaryTokenBudget`, however many times a chat is compacted.
 *
 * Stopping the request ends the whole run, not only the completion that is
 * streaming: the stream handlers return the text they have so far when the
 * client leaves, and a summary made from that must never be saved.
 * @param {Object} params
 * @param {import("../../helpers").BaseLLMProvider} params.LLMConnector
 * @param {{prompt: string, response: {text: string}}[]} params.chats - oldest first
 * @param {string|null} [params.previousSummary] - the summary these chats follow
 * @param {object|null} [params.user]
 * @param {import("express").Response} params.response
 * @param {(step: number, steps: number) => void} [params.onStep] - called before each completion
 * @returns {Promise<string>} the summary, without any reasoning of the model
 * @throws {CompactionCancelled} when the client stopped the request
 */
async function summarizeChats({
  LLMConnector,
  chats,
  previousSummary = null,
  user = null,
  response,
  onStep = () => {},
}) {
  let cancelled = false;
  const onClose = () => (cancelled = true);
  response.on("close", onClose);

  try {
    const tokenManager = new TokenManager(LLMConnector.model);
    const tokenBudget = summaryTokenBudget(LLMConnector);
    const systemPrompt = summarySystemPrompt(
      Math.floor(tokenBudget * WORDS_PER_TOKEN)
    );
    const pieces = transcriptPieces(
      transcriptEntries(chats),
      tokenManager,
      Math.floor(LLMConnector.promptWindowLimit() * TRANSCRIPT_WINDOW_SHARE)
    );

    /** One completion of the run, checked for a stop before its text is used. */
    const ask = async (userPrompt) => {
      const messages = await LLMConnector.constructPrompt({
        systemPrompt,
        userPrompt,
      });
      const text = await complete({ LLMConnector, messages, user, response });
      if (cancelled) throw new CompactionCancelled();

      const summary = stripThinkingFromText(text);
      if (!summary) throw new Error("The model did not return a summary.");
      return summary;
    };

    /**
     * Holds a summary to the token budget. The word limit in the prompt is a
     * request the model can ignore, so a summary that is over it is sent back
     * once to be shortened, and cut if that did not work either.
     */
    const withinBudget = async (summary) => {
      if (tokenManager.countFromString(summary) <= tokenBudget) return summary;

      const shortened = await ask(
        `<summary>\n${summary}\n</summary>\n\nThis summary is over the word limit. Rewrite it within the limit.`
      );
      const tokens = tokenManager.tokensFromString(shortened);
      if (tokens.length <= tokenBudget) return shortened;
      return `${tokenManager.bytesFromTokens(tokens.slice(0, tokenBudget))}\n[...cut short]`;
    };

    let summary = previousSummary;
    for (const [index, piece] of pieces.entries()) {
      onStep(index + 1, pieces.length);
      summary = await withinBudget(await ask(summaryRequest(piece, summary)));
    }
    return summary;
  } catch (error) {
    if (cancelled || isAbortError(error)) throw new CompactionCancelled();
    throw error;
  } finally {
    response.removeListener("close", onClose);
  }
}

module.exports = {
  summarizeChats,
  CompactionCancelled,
  summaryTokenBudget,
};
