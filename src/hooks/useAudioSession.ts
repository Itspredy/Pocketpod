import { setAudioModeAsync } from "expo-audio";
import { useEffect } from "react";

/**
 * Configures app-wide audio behaviour once at launch: play through the silent
 * switch, keep playing when backgrounded, and take exclusive focus from other apps
 * (required for lock-screen controls to bind — function.md §2.3).
 *
 * UNVERIFIED beyond web: this machine has no iOS/Android device to confirm
 * background playback or lock-screen behaviour against. Written to the documented
 * SDK 57 API; see work.md's verification-limits table.
 */
export function useAudioSession() {
  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: "doNotMix",
    }).catch((err) => {
      console.warn("[audio] failed to set audio mode", err);
    });
  }, []);
}
