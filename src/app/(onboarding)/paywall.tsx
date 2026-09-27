import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import RevenueCatUI, { PAYWALL_RESULT } from "react-native-purchases-ui";

import PrimaryButton from "@/components/PrimaryButton";
import { ENTITLEMENT_ID } from "@/capabilities/purchases";
import { COLORS } from "@/constants/colors";
import { refreshPurchases, usePurchasesStore } from "@/store/purchasesStore";
import { useSettingsStore } from "@/store/settingsStore";

/**
 * The hard paywall — no free tier, no dismiss-and-continue. The paywall itself is
 * built and hosted in the RevenueCat dashboard (Paywalls), not here; this screen's
 * only job is to present it and react to the result. Reached from the onboarding
 * wizard on first run, or directly from the root gate on every later launch until a
 * purchase (or a restore) grants `ENTITLEMENT_ID` — see src/app/index.tsx.
 */
export default function PaywallStep() {
  const insets = useSafeAreaInsets();
  const completeOnboarding = useSettingsStore((s) => s.completeOnboarding);
  const onboardingCompletedAt = useSettingsStore((s) => s.onboardingCompletedAt);
  const isPro = usePurchasesStore((s) => s.isPro);
  const [presenting, setPresenting] = useState(true);
  const presentationInFlight = useRef(false);
  const navigated = useRef(false);
  const [error, setError] = useState<string | null>(null);

  // The cosmetic setup wizard is "done" the moment it reaches this screen, whether
  // or not the purchase itself succeeds — that's what lets the root gate send a
  // returning, still-unentitled user straight back here instead of re-running the
  // wizard.
  useEffect(() => {
    if (!onboardingCompletedAt) completeOnboarding();
  }, [onboardingCompletedAt, completeOnboarding]);

  // The listener can grant access before the native paywall finishes dismissing.
  // Wait for presentation and the explicit refresh to finish before navigating.
  const customerInfo = usePurchasesStore((s) => s.customerInfo);
  useEffect(() => {
    if (!isPro || presenting || navigated.current) return;
    navigated.current = true;
    const entitlement = customerInfo?.entitlements.active[ENTITLEMENT_ID];
    if (entitlement?.periodType === "TRIAL") {
      router.replace("/(onboarding)/trial-notifications");
    } else {
      router.replace("/(app)");
    }
  }, [isPro, customerInfo, presenting]);

  const present = useCallback(async () => {
    if (presentationInFlight.current || navigated.current) return;
    presentationInFlight.current = true;
    setPresenting(true);
    setError(null);
    try {
      const result = await RevenueCatUI.presentPaywallIfNeeded({
        requiredEntitlementIdentifier: ENTITLEMENT_ID,
        // Pocketpod has no free tier. RevenueCat is the only purchase UI and must
        // not dismiss into a second, hand-built "View Plans" screen.
        displayCloseButton: false,
      });
      await refreshPurchases();
      if (usePurchasesStore.getState().isPro) return;
      if (result === PAYWALL_RESULT.ERROR) {
        setError("Couldn't load the paywall. Check your connection and try again.");
      } else if (result === PAYWALL_RESULT.CANCELLED) {
        // A dashboard paywall without a close button should not normally produce
        // CANCELLED. If iOS interrupts presentation, keep the hard gate and offer
        // a retry instead of exposing the old duplicate paywall.
        setError("The paywall closed before access was unlocked. Please try again.");
      } else {
        console.warn(`[purchases] paywall returned ${result} without active ${ENTITLEMENT_ID} entitlement`);
        setError("Your subscription access couldn't be confirmed. Please try again. If this continues, contact support.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load the paywall.");
    } finally {
      presentationInFlight.current = false;
      setPresenting(false);
    }
  }, []);

  // Auto-present on arrival — the reviewer/user shouldn't have to tap through an
  // extra screen to see the paywall the first time.
  useEffect(() => {
    present();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: COLORS.bgPaywall,
        paddingTop: insets.top,
        paddingBottom: insets.bottom + 24,
        paddingHorizontal: 24,
        justifyContent: "center",
        alignItems: "center",
        gap: 16,
      }}
    >
      {error ? (
        <>
          <Text style={{ fontSize: 13, textAlign: "center", color: "#D40B30" }}>
            {error}
          </Text>
          <PrimaryButton label="Try Again" onPress={present} loading={presenting} />
        </>
      ) : (
        <ActivityIndicator size="large" color={COLORS.purple500} />
      )}
    </View>
  );
}
