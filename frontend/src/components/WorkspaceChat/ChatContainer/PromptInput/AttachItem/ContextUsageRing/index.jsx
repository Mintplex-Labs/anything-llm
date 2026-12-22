import Workspace from "@/models/workspace";

/** The ring stays hidden until this much of the context window is in use. */
export const CONTEXT_USAGE_VISIBLE_AT = 0.25;

const RADIUS = 11;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * How full the context window is, from 0 to 1. Returns 0 when the usage or the
 * window of the model is unknown, so nothing is shown from a guess.
 * @param {number|null} used - estimated tokens in use
 * @param {number|null} contextWindow - context window of the model
 * @returns {number}
 */
export function contextUsageRatio(used, contextWindow) {
  // Some providers report the window as a string when it comes from the ENV.
  const usedTokens = Number(used);
  const windowTokens = Number(contextWindow);
  if (!Number.isFinite(usedTokens) || !Number.isFinite(windowTokens)) return 0;
  if (usedTokens <= 0 || windowTokens <= 0) return 0;
  return Math.min(usedTokens / windowTokens, 1);
}

/**
 * Whether the context window is close enough to full to warn about it.
 * @param {number} ratio - how full the context window is, 0 to 1
 * @returns {boolean}
 */
export function contextNearlyFull(ratio) {
  return ratio >= Workspace.maxContextWindowLimit;
}

/**
 * Progress ring drawn around the attach button. It fills clockwise from the
 * top and turns orange once the context window is nearly full.
 * @param {{ratio: number}} props - how full the context window is, 0 to 1
 */
export default function ContextUsageRing({ ratio = 0 }) {
  const nearlyFull = contextNearlyFull(ratio);
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
    >
      <circle
        cx="12"
        cy="12"
        r={RADIUS}
        fill="none"
        strokeWidth="2"
        className="stroke-zinc-600 light:stroke-slate-300"
      />
      <circle
        cx="12"
        cy="12"
        r={RADIUS}
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={CIRCUMFERENCE * (1 - ratio)}
        className={`transition-[stroke-dashoffset] duration-500 ${
          nearlyFull
            ? "stroke-orange-500"
            : "stroke-sky-400 light:stroke-sky-600"
        }`}
      />
    </svg>
  );
}
