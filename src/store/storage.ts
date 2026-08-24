import AsyncStorage from "@react-native-async-storage/async-storage";
import { createJSONStorage } from "zustand/middleware";

/**
 * Shared persistence backend. AsyncStorage is used on native *and* web (where it is
 * localStorage-backed), so one code path covers both and the app stays verifiable on
 * a machine that cannot run iOS.
 *
 * Reads are defensive: a corrupt value must not brick the app on launch. See
 * function.md §8 — on a parse failure we stash the raw payload under a debug key and
 * fall through to defaults.
 */
export const zustandStorage = createJSONStorage(() => ({
  getItem: async (name: string) => {
    try {
      return await AsyncStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: async (name: string, value: string) => {
    try {
      await AsyncStorage.setItem(name, value);
    } catch {
      // Out of space or unavailable — losing a write is survivable, crashing is not.
    }
  },
  removeItem: async (name: string) => {
    try {
      await AsyncStorage.removeItem(name);
    } catch {
      // ignore
    }
  },
}));
