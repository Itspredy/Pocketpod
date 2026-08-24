import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { BodyColor, Settings, Wallpaper } from "@/types";
import { zustandStorage } from "./storage";

type SettingsState = Settings & {
  /** False until AsyncStorage has been read. The splash is held until it is true. */
  hydrated: boolean;
  setHydrated: () => void;
  setBodyColor: (color: BodyColor) => void;
  setWheelColor: (hex: string) => void;
  setWallpaper: (w: Wallpaper) => void;
  setUserName: (name: string) => void;
  setHapticsEnabled: (on: boolean) => void;
  completeOnboarding: () => void;
  resetAll: () => void;
};

export const DEFAULT_SETTINGS: Settings = {
  userName: "",
  bodyColor: { kind: "preset", id: "white" },
  wheelColor: "#ffffff",
  wallpaper: { kind: "preset", id: "purple" },
  hapticsEnabled: true,
  onboardingCompletedAt: null,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      hydrated: false,

      setHydrated: () => set({ hydrated: true }),
      setBodyColor: (bodyColor) => set({ bodyColor }),
      setWheelColor: (wheelColor) => set({ wheelColor }),
      setWallpaper: (wallpaper) => set({ wallpaper }),
      setUserName: (userName) => set({ userName: userName.trim().slice(0, 24) }),
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
      completeOnboarding: () => set({ onboardingCompletedAt: Date.now() }),
      resetAll: () => set({ ...DEFAULT_SETTINGS }),
    }),
    {
      name: "shufl.settings.v1",
      storage: zustandStorage,
      // v1: `bodyColor` changed from a bare BodyColorId string to a
      // {kind:"preset"|"custom", ...} union so a custom hex from the color picker
      // can be stored too. A pre-v1 payload still has the old string shape.
      version: 1,
      migrate: (persisted, version) => {
        const state = persisted as Partial<Settings> | undefined;
        if (state && version < 1 && typeof state.bodyColor === "string") {
          return { ...state, bodyColor: { kind: "preset", id: state.bodyColor } };
        }
        return state;
      },
      // `hydrated` and the actions are runtime-only. Persisting `hydrated` would make
      // a cold start believe it had already rehydrated and skip the splash gate.
      partialize: (s) => ({
        userName: s.userName,
        bodyColor: s.bodyColor,
        wheelColor: s.wheelColor,
        wallpaper: s.wallpaper,
        hapticsEnabled: s.hapticsEnabled,
        onboardingCompletedAt: s.onboardingCompletedAt,
      }),
      // Fires with `state` on success and with an error on failure. Either way the
      // gate must open, or a storage fault becomes an infinite splash screen.
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.warn("[settings] rehydrate failed, using defaults", error);
        }
        (state ?? useSettingsStore.getState()).setHydrated();
      },
    }
  )
);
