import { Platform } from "react-native";

export type FocusAuthResult =
  | { authorized: true }
  | { authorized: false; reason: "ios-only" | "denied" | "cancelled" };

/**
 * iOS Screen Time / FamilyControls adapter.
 *
 * There is no dev-build/device available on this machine to integrate the real
 * `react-native-device-activity` wrapper, and Screen Time authorization is not
 * obtainable in Expo Go regardless of platform. This stub returns the "not
 * available here" outcome uniformly so every call site (onboarding step 6, the
 * Focus sheet) already has the correct shape to swap a real implementation into —
 * see function.md §6 and plan.md §1.7's verification-limits table. The control that
 * calls this must stay visible and explain the platform limit rather than disappear
 * (function.md §6.2) — that is the caller's job, not this module's.
 */
export async function requestFocusAuthorization(): Promise<FocusAuthResult> {
  if (Platform.OS !== "ios") {
    return { authorized: false, reason: "ios-only" };
  }
  // UNVERIFIED: no iOS device/dev-build available. A real implementation would call
  // AuthorizationCenter.requestAuthorization(.individual) here.
  return { authorized: false, reason: "ios-only" };
}

export function isFocusModeAvailable(): boolean {
  return false; // flips to `Platform.OS === "ios"` once the native module is wired.
}
