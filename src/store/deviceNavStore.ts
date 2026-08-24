import { create } from "zustand";

import { moveSelection } from "@/lib/wheel";
import type { ScreenName, ScreenRoute } from "@/types";

/**
 * Navigation *inside* the pod's display.
 *
 * Deliberately not expo-router: the click wheel's MENU button pops this stack, and
 * wheel rotation moves a selection index that belongs to whichever screen is on top.
 * Neither maps onto a real navigator. See plan.md §2.2.
 */
type DeviceNavState = {
  stack: ScreenRoute[];
  /** Selection index per screen name, so going back restores where you were. */
  selection: Record<string, number>;

  push: (route: ScreenRoute) => void;
  pop: () => void;
  replaceTop: (route: ScreenRoute) => void;
  resetToRoot: () => void;

  // Keyed by a plain string, not ScreenName: playlistDetail needs one selection slot
  // per playlist ("playlistDetail:<id>"), which ScreenName cannot express.
  setSelection: (key: string, index: number) => void;
  getSelection: (key: string) => number;
  /**
   * Read-modify-write in one atomic step, entirely inside the store.
   *
   * This exists because a wheel scrub dispatches many rotation ticks synchronously,
   * faster than React re-renders. A component-level `onRotate(ticks)` that reads
   * `selection` from a render closure and calls `setSelection(base + ticks)` sees the
   * SAME stale `base` on every tick fired within one JS turn — each tick overwrites
   * the last instead of accumulating, and a whole scrub collapses to a single step.
   * Moving the read and the write into one store action closes that window.
   */
  moveSelectionBy: (key: string, delta: number, length: number) => void;
};

const ROOT: ScreenRoute = { name: "menu" };

export const useDeviceNavStore = create<DeviceNavState>()((set, get) => ({
  stack: [ROOT],
  selection: {},

  push: (route) => set((s) => ({ stack: [...s.stack, route] })),

  // Never pop the root — an empty display would render nothing and look like a crash.
  pop: () =>
    set((s) => (s.stack.length > 1 ? { stack: s.stack.slice(0, -1) } : {})),

  replaceTop: (route) =>
    set((s) => ({ stack: [...s.stack.slice(0, -1), route] })),

  resetToRoot: () => set({ stack: [ROOT] }),

  setSelection: (screen, index) =>
    set((s) => ({ selection: { ...s.selection, [screen]: index } })),

  getSelection: (screen) => get().selection[screen] ?? 0,

  moveSelectionBy: (key, delta, length) =>
    set((s) => {
      const current = s.selection[key] ?? 0;
      const next = moveSelection(current, delta, length);
      if (next === current) return s;
      return { selection: { ...s.selection, [key]: next } };
    }),
}));

export const selectTopRoute = (s: DeviceNavState): ScreenRoute =>
  s.stack[s.stack.length - 1] ?? ROOT;
