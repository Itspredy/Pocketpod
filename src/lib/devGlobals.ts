import { importPickedAssets } from "@/lib/importAudio";
import { useLibraryStore } from "@/store/libraryStore";
import { usePlayerStore } from "@/store/playerStore";
import { useSettingsStore } from "@/store/settingsStore";
import { useDeviceNavStore } from "@/store/deviceNavStore";

/**
 * Exposes the stores on `window` in dev builds only, so the Phase 7 browser-driven
 * test loop can seed data and inspect state without a UI path for every scenario
 * (there is no import picker to drive on web). Never included in a release bundle —
 * gated on `__DEV__`, which Metro strips along with this whole module in production.
 */
export function installDevGlobals() {
  if (!__DEV__) return;
  if (typeof window === "undefined") return;

  (window as any).__shufl = {
    library: useLibraryStore,
    player: usePlayerStore,
    settings: useSettingsStore,
    nav: useDeviceNavStore,
    importPickedAssets,
  };
}
