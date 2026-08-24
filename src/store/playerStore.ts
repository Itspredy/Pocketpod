import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  buildQueue,
  nextIndexOnEnd,
  nextIndexOnSkip,
  prevIndexOnSkip,
  retargetForShuffleToggle,
  shouldRestartInsteadOfPrev,
} from "@/lib/queue";
import type { PlayContext, RepeatMode } from "@/types";
import { zustandStorage } from "./storage";

type PlayerState = {
  /** Ids in play order — already shuffled when `shuffle` is on. */
  queue: string[];
  /** Pre-shuffle order, kept so un-shuffling restores the original sequence. */
  originalQueue: string[];
  index: number;
  isPlaying: boolean;
  repeat: RepeatMode;
  shuffle: boolean;
  positionMs: number;
  durationMs: number;
  context: PlayContext;
  /**
   * Set when a seek is requested. The audio engine consumes it and clears it —
   * a store cannot call into the player directly without coupling the two.
   */
  pendingSeekMs: number | null;

  playFrom: (songIds: string[], startId: string | null, context: PlayContext) => void;
  togglePlayPause: () => void;
  play: () => void;
  pause: () => void;
  next: () => void;
  prev: () => void;
  /** Called by the audio engine when a track finishes on its own. */
  handleTrackEnd: () => void;
  seekTo: (ms: number) => void;
  consumeSeek: () => void;
  setPosition: (ms: number) => void;
  setDuration: (ms: number) => void;
  cycleRepeat: () => void;
  toggleShuffle: () => void;
  /** Remove ids that no longer exist without disturbing the current track. */
  syncQueue: (validIds: Set<string>) => void;
  stop: () => void;
};

const REPEAT_CYCLE: RepeatMode[] = ["off", "all", "one"];

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      queue: [],
      originalQueue: [],
      index: 0,
      isPlaying: false,
      repeat: "off",
      shuffle: false,
      positionMs: 0,
      durationMs: 0,
      context: { kind: "all" },
      pendingSeekMs: null,

      playFrom: (songIds, startId, context) => {
        const { shuffle } = get();
        const { queue, index } = buildQueue(songIds, startId, shuffle);
        set({
          queue,
          originalQueue: songIds.slice(),
          index,
          context,
          isPlaying: queue.length > 0,
          positionMs: 0,
          pendingSeekMs: null,
        });
      },

      play: () => {
        if (get().queue.length > 0) set({ isPlaying: true });
      },

      pause: () => set({ isPlaying: false }),

      togglePlayPause: () => {
        const { isPlaying, queue } = get();
        if (queue.length === 0) return;
        set({ isPlaying: !isPlaying });
      },

      next: () => {
        const { index, queue, repeat } = get();
        if (queue.length === 0) return;
        set({
          index: nextIndexOnSkip(index, queue.length, repeat),
          positionMs: 0,
          pendingSeekMs: null,
        });
      },

      prev: () => {
        const { index, queue, repeat, positionMs } = get();
        if (queue.length === 0) return;

        // Standard transport behaviour: past 3s, ⏮ restarts the track.
        if (shouldRestartInsteadOfPrev(positionMs)) {
          set({ positionMs: 0, pendingSeekMs: 0 });
          return;
        }
        set({
          index: prevIndexOnSkip(index, queue.length, repeat),
          positionMs: 0,
          pendingSeekMs: null,
        });
      },

      handleTrackEnd: () => {
        const { index, queue, repeat } = get();
        const next = nextIndexOnEnd(index, queue.length, repeat);

        if (next === null) {
          // End of a non-repeating queue: stop but keep the track loaded at 0:00.
          set({ isPlaying: false, positionMs: 0, pendingSeekMs: 0 });
          return;
        }
        if (repeat === "one") {
          set({ positionMs: 0, pendingSeekMs: 0, isPlaying: true });
          return;
        }
        set({ index: next, positionMs: 0, pendingSeekMs: null, isPlaying: true });
      },

      seekTo: (ms) => set({ pendingSeekMs: Math.max(0, ms), positionMs: Math.max(0, ms) }),
      consumeSeek: () => set({ pendingSeekMs: null }),
      setPosition: (positionMs) => set({ positionMs }),
      setDuration: (durationMs) => set({ durationMs }),

      cycleRepeat: () => {
        const i = REPEAT_CYCLE.indexOf(get().repeat);
        set({ repeat: REPEAT_CYCLE[(i + 1) % REPEAT_CYCLE.length] });
      },

      // Must preserve the currently playing track so audio never restarts.
      toggleShuffle: () => {
        const { shuffle, originalQueue, queue, index } = get();
        const currentId = queue[index] ?? null;
        const turningOn = !shuffle;
        const base = originalQueue.length ? originalQueue : queue;
        const next = retargetForShuffleToggle(base, currentId, turningOn);
        set({
          shuffle: turningOn,
          queue: next.queue,
          index: next.index,
          originalQueue: base.slice(),
        });
      },

      syncQueue: (validIds) => {
        const { queue, originalQueue, index } = get();
        const currentId = queue[index];
        const nextQueue = queue.filter((id) => validIds.has(id));

        if (nextQueue.length === 0) {
          set({
            queue: [],
            originalQueue: [],
            index: 0,
            isPlaying: false,
            positionMs: 0,
            pendingSeekMs: null,
          });
          return;
        }
        const keep = currentId ? nextQueue.indexOf(currentId) : -1;
        // The currently playing track was one of the removed ids: whatever now sits
        // at its old ordinal is a DIFFERENT song about to load fresh, so the old
        // position must not carry over — same reset `next()`/`prev()` do on a real
        // track change. If the current track survived (`keep >= 0`), leave position
        // alone; it is still the same track playing uninterrupted.
        const currentRemoved = keep < 0;
        set({
          queue: nextQueue,
          originalQueue: originalQueue.filter((id) => validIds.has(id)),
          index: currentRemoved ? Math.min(index, nextQueue.length - 1) : keep,
          ...(currentRemoved ? { positionMs: 0, pendingSeekMs: null } : {}),
        });
      },

      stop: () =>
        set({ isPlaying: false, positionMs: 0, pendingSeekMs: 0 }),
    }),
    {
      name: "shufl.player.v1",
      storage: zustandStorage,
      // Only the user's *preferences* survive a restart. Restoring `isPlaying` would
      // make the app start blaring on launch; restoring a position without the audio
      // loaded produces a progress bar that lies.
      partialize: (s) => ({ repeat: s.repeat, shuffle: s.shuffle }),
    }
  )
);

export const selectCurrentSongId = (s: PlayerState): string | null =>
  s.queue[s.index] ?? null;
