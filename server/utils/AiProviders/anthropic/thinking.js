/**
 * Request params that ask Claude for a readable summary of its thinking, so
 * the summary can be streamed into the "Thinking..." block.
 *
 * Off unless ANTHROPIC_SHOW_THINKING is "true". Only sent to Claude 5 and
 * later models, which use adaptive thinking by default: for them this only
 * makes the thinking visible, it does not turn thinking on. Older models are
 * left alone, since sending `thinking` there would change whether they think.
 * @param {string} model - Anthropic model id, eg: claude-opus-5-6
 * @returns {{thinking?: {type: "adaptive", display: "summarized"}}}
 */
function anthropicThinkingParams(model = "") {
  if (String(process.env.ANTHROPIC_SHOW_THINKING).toLowerCase() !== "true")
    return {};
  const match = String(model).match(
    /claude-(?:opus|sonnet|haiku|fable|mythos)-(\d+)/
  );
  if (!match || Number(match[1]) < 5) return {};
  return { thinking: { type: "adaptive", display: "summarized" } };
}

module.exports = { anthropicThinkingParams };
