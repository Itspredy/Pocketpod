import { Redirect } from "expo-router";
import { View } from "react-native";

import { useSettingsStore } from "@/store/settingsStore";

/**
 * The splash-to-first-screen gate — function.md §2.1.
 *
 * Rendering the pod (or onboarding) before the settings store has rehydrated from
 * storage would show a flash of default-white body/wheel before the user's saved
 * choices apply. Holding here until `hydrated` is true avoids that flash entirely.
 */
export default function RootGate() {
  const hydrated = useSettingsStore((s) => s.hydrated);
  const onboardingCompletedAt = useSettingsStore((s) => s.onboardingCompletedAt);

  if (!hydrated) {
    return <View style={{ flex: 1, backgroundColor: "#EAEAEA" }} />;
  }

  return (
    <Redirect
      href={onboardingCompletedAt ? "/(app)" : "/(onboarding)/body-color"}
    />
  );
}
