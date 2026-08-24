import type { RepeatMode } from "@/types";

export type Rng = () => number;

/**
 * Fisher–Yates. The RNG is injected so shuffling is deterministic under test —
 * a shuffle you cannot reproduce is a shuffle you cannot debug.
 */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Build the play queue for a context.
 *
 * When shuffling, `startId` is forced to the front. Tapping a song and hearing a
 * *different* song start is the single most confusing thing a shuffled player can do.
 */
export function buildQueue(
  songIds: readonly string[],
  startId: string | null,
  isShuffled: boolean,
  rng: Rng = Math.random
): { queue: string[]; index: number } {
  if (songIds.length === 0) return { queue: [], index: 0 };

  if (!isShuffled) {
    const index = startId ? songIds.indexOf(startId) : 0;
    return { queue: songIds.slice(), index: index < 0 ? 0 : index };
  }

  if (startId && songIds.includes(startId)) {
    const rest = songIds.filter((id) => id !== startId);
    return { queue: [startId, ...shuffle(rest, rng)], index: 0 };
  }

  return { queue: shuffle(songIds, rng), index: 0 };
}

/**
 * Index to play after the current track ends naturally.
 * `null` means "stop" — the end of a non-repeating queue.
 */
export function nextIndexOnEnd(
  index: number,
  length: number,
  repeat: RepeatMode
): number | null {
  if (length === 0) return null;
  if (repeat === "one") return index;

  const next = index + 1;
  if (next < length) return next;
  return repeat === "all" ? 0 : null;
}

/**
 * Index for an explicit "next track" press.
 * Unlike track-end, this always advances — wrapping under repeat "all", clamping
 * otherwise. Repeat-one does NOT trap the user on one track when they ask to skip.
 */
export function nextIndexOnSkip(
  index: number,
  length: number,
  repeat: RepeatMode
): number {
  if (length === 0) return 0;
  const next = index + 1;
  if (next < length) return next;
  return repeat === "all" ? 0 : length - 1;
}

export function prevIndexOnSkip(
  index: number,
  length: number,
  repeat: RepeatMode
): number {
  if (length === 0) return 0;
  const prev = index - 1;
  if (prev >= 0) return prev;
  return repeat === "all" ? length - 1 : 0;
}

/** Past this point, ⏮ restarts the current track instead of going back one. */
export const RESTART_THRESHOLD_MS = 3000;

export function shouldRestartInsteadOfPrev(positionMs: number): boolean {
  return positionMs > RESTART_THRESHOLD_MS;
}

/**
 * Re-derive the queue when shuffle is toggled mid-playback, keeping the currently
 * playing song in place so audio never restarts.
 */
export function retargetForShuffleToggle(
  originalQueue: readonly string[],
  currentId: string | null,
  turningOn: boolean,
  rng: Rng = Math.random
): { queue: string[]; index: number } {
  if (originalQueue.length === 0) return { queue: [], index: 0 };

  if (!turningOn) {
    const queue = originalQueue.slice();
    const index = currentId ? queue.indexOf(currentId) : 0;
    return { queue, index: index < 0 ? 0 : index };
  }

  return buildQueue(originalQueue, currentId, true, rng);
}

/** Drop ids that are gone or unplayable, keeping the current track if possible. */
export function pruneQueue(
  queue: readonly string[],
  index: number,
  isPlayable: (id: string) => boolean
): { queue: string[]; index: number } {
  const currentId = queue[index];
  const next = queue.filter(isPlayable);
  if (next.length === 0) return { queue: [], index: 0 };

  const keptIndex = currentId ? next.indexOf(currentId) : -1;
  if (keptIndex >= 0) return { queue: next, index: keptIndex };

  // The current track vanished: stay at the same ordinal position if it still exists.
  return { queue: next, index: Math.min(index, next.length - 1) };
}
