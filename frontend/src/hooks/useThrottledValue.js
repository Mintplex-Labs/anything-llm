import { useEffect, useRef, useState } from "react";

/**
 * Follows a fast changing value, but updates at most once per interval.
 * The latest value always arrives in the end. Use it when every update causes
 * slow work, like rendering a reply while it is still streaming.
 * @template T
 * @param {T} value
 * @param {number} [intervalMs=100]
 * @returns {T}
 */
export default function useThrottledValue(value, intervalMs = 100) {
  const [throttled, setThrottled] = useState(value);
  const latestRef = useRef(value);
  const timerRef = useRef(null);

  useEffect(() => {
    latestRef.current = value;
    if (timerRef.current) return;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setThrottled(latestRef.current);
    }, intervalMs);
  }, [value, intervalMs]);

  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    },
    []
  );

  return throttled;
}
