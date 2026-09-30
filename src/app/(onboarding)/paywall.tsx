import { router } from "expo-router";
import { useCallback, useEffect, useRef } from "react";
import { ActivityIndicator, Platform, View } from "react-native";
import RevenueCatUI from "react-native-purchases-ui";

import { ENTITLEMENT_ID } from "@/capabilities/purchases";
import { COLORS } from "@/constants/colors";
import { refreshPurchases, usePurchasesStore } from "@/store/purchasesStore";
import { useSettingsStore } from "@/store/settingsStore";

/**
 * The hard paywall — no free tier, no dismiss-and-continue. The paywall itself is
 * built and hosted in the RevenueCat dashboard (Paywalls), rendered directly as a
 * full-screen native view here. Reached from the onboarding wizard on first run, or
 * directly from the root gate on every later launch until a purchase (or a restore)
 * grants `ENTITLEMENT_ID` — see src/app/index.tsx.
 */
export default function PaywallStep() {
  const completeOnboarding = useSettingsStore((s) => s.completeOnboarding);
  const onboardingCompletedAt = useSettingsStore((s) => s.onboardingCompletedAt);
  const isPro = usePurchasesStore((s) => s.isPro);
  const customerInfo = usePurchasesStore((s) => s.customerInfo);
  const navigated = useRef(false);

  // Mark setup wizard as completed when reaching paywall so returning unentitled users
  // land straight on the paywall instead of re-running setup.
  useEffect(() => {
    if (!onboardingCompletedAt) completeOnboarding();
  }, [onboardingCompletedAt, completeOnboarding]);

  const handlePurchaseOrRestore = useCallback(async () => {
    await refreshPurchases();
  }, []);

  // Navigate directly into app (or trial setup) when entitlement is active.
  useEffect(() => {
    if (!isPro || navigated.current) return;
    navigated.current = true;
    const entitlement = customerInfo?.entitlements.active[ENTITLEMENT_ID];
    if (entitlement?.periodType === "TRIAL") {
      router.replace("/(onboarding)/trial-notifications");
    } else {
      router.replace("/(app)");
    }
  }, [isPro, customerInfo]);

  if (Platform.OS === "web") {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.bgPaywall,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color={COLORS.purple500} />
      </View>
    );
  }

  return (
    <RevenueCatUI.Paywall
      options={{
        displayCloseButton: false,
      }}
      onPurchaseCompleted={handlePurchaseOrRestore}
      onRestoreCompleted={handlePurchaseOrRestore}
      style={{ flex: 1 }}
    />
  );
}

