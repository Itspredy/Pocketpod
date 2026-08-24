import { Platform } from "react-native";
import * as Haptics from "expo-haptics";

/**
 * Haptics are a no-op on web. Calling into expo-haptics there logs an unsupported
 * warning on every wheel tick, which drowns the console during Phase 7 testing.
 */
const supported = Platform.OS === "ios" || Platform.OS === "android";

export function tick(enabled: boolean): void {
  if (!enabled || !supported) return;
  Haptics.selectionAsync().catch(() => {});
}

export function impact(enabled: boolean): void {
  if (!enabled || !supported) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function notifySuccess(enabled: boolean): void {
  if (!enabled || !supported) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}
