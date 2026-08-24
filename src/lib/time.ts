export function clamp(n: number, min: number, max: number): number {
  if (Number.isNaN(n)) return min;
  return Math.min(Math.max(n, min), max);
}

/**
 * Milliseconds → "m:ss", or "h:mm:ss" past an hour.
 * Negative, NaN and Infinity all collapse to "0:00" — a progress label must never
 * render "NaN:aN", which is what a raw template string does while audio is loading.
 */
export function formatMs(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "0:00";

  const totalSeconds = Math.floor(ms / 1000);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);

  const ss = String(seconds).padStart(2, "0");
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, "0")}:${ss}`;
  return `${minutes}:${ss}`;
}

/** Fraction 0..1 of `position` through `duration`; 0 when duration is unusable. */
export function progressFraction(positionMs: number, durationMs: number): number {
  if (!Number.isFinite(durationMs) || durationMs <= 0) return 0;
  return clamp(positionMs / durationMs, 0, 1);
}
