import { Redirect } from "expo-router";
import { View } from "react-native";

import { useSettingsStore } from "@/store/settingsStore";
import { usePurchasesStore } from "@/store/purchasesStore";

/**
 * The splash-to-first-screen gate — function.md §2.1.
 *
 * Rendering the pod (or onboarding) before the settings store has rehydrated from
 * storage, or before RevenueCat's customer info has loaded, would show a flash of
 * the wrong screen. Holding here until both are ready avoids that entirely.
 *
 * Hard paywall: the cosmetic setup wizard (`onboardingCompletedAt`) and the
 * purchase are separate gates. A returning user who finished the wizard but never
 * bought/renewed access lands on the paywall again, every time — not the main app.
 */
export default function RootGate() {
  const hydrated = useSettingsStore((s) => s.hydrated);
  const onboardingCompletedAt = useSettingsStore((s) => s.onboardingCompletedAt);
  const purchasesLoaded = usePurchasesStore((s) => s.loaded);
  const isPro = usePurchasesStore((s) => s.isPro);

  if (!hydrated || !purchasesLoaded) {
    return <View style={{ flex: 1, backgroundColor: "#EAEAEA" }} />;
  }

  if (!onboardingCompletedAt) {
    return <Redirect href="/(onboarding)/body-color" />;
  }

  if (!isPro) {
    return <Redirect href="/(onboarding)/paywall" />;
  }

  return <Redirect href="/(app)" />;
}
