import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import RevenueCatUI, { PAYWALL_RESULT } from "react-native-purchases-ui";

import PrimaryButton from "@/components/PrimaryButton";
import { ENTITLEMENT_ID, restorePurchases } from "@/capabilities/purchases";
import { BRANDING } from "@/constants/branding";
import { COLORS } from "@/constants/colors";
import { usePurchasesStore } from "@/store/purchasesStore";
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
  const [presenting, setPresenting] = useState(false);
  const [status, setStatus] = useState<"idle" | "dismissed" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  // The cosmetic setup wizard is "done" the moment it reaches this screen, whether
  // or not the purchase itself succeeds — that's what lets the root gate send a
  // returning, still-unentitled user straight back here instead of re-running the
  // wizard.
  useEffect(() => {
    if (!onboardingCompletedAt) completeOnboarding();
  }, [onboardingCompletedAt, completeOnboarding]);

  // The customer-info listener (purchasesStore) is the single source of truth for
  // entitlement — a purchase, a restore, or any other change all flow through it.
  // Once it flips true, leave immediately: straight to the notification-permission
  // ask if this was a trial (nothing to remind about otherwise), or straight into
  // the app for a full purchase/restore.
  const customerInfo = usePurchasesStore((s) => s.customerInfo);
  useEffect(() => {
    if (!isPro) return;
    const entitlement = customerInfo?.entitlements.active[ENTITLEMENT_ID];
    if (entitlement?.periodType === "TRIAL") {
      router.replace("/(onboarding)/trial-notifications");
    } else {
      router.replace("/");
    }
  }, [isPro, customerInfo]);

  const present = useCallback(async () => {
    setPresenting(true);
    setStatus("idle");
    setError(null);
    try {
      const result = await RevenueCatUI.presentPaywallIfNeeded({
        requiredEntitlementIdentifier: ENTITLEMENT_ID,
      });
      if (result === PAYWALL_RESULT.CANCELLED) setStatus("dismissed");
      else if (result === PAYWALL_RESULT.ERROR) {
        setStatus("error");
        setError("Couldn't load the paywall. Check your connection and try again.");
      }
      // PURCHASED / RESTORED / NOT_PRESENTED: handled by the isPro effect above.
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Couldn't load the paywall.");
    } finally {
      setPresenting(false);
    }
  }, []);

  // Auto-present on arrival — the reviewer/user shouldn't have to tap through an
  // extra screen to see the paywall the first time.
  useEffect(() => {
    present();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onRestore = async () => {
    setPresenting(true);
    setError(null);
    const result = await restorePurchases();
    setPresenting(false);
    if (!result.success) {
      setStatus("error");
      setError(result.reason);
    }
    // success routes via the isPro effect above once the listener fires.
  };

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
      <Text style={{ fontSize: 22, fontWeight: "800", textAlign: "center" }}>
        {BRANDING.appName} needs an{"\n"}active purchase to continue
      </Text>
      {status === "error" && error ? (
        <Text style={{ fontSize: 13, textAlign: "center", color: "#D40B30" }}>{error}</Text>
      ) : status === "dismissed" ? (
        <Text style={{ fontSize: 13, textAlign: "center", color: COLORS.ink500 }}>
          Unlock {BRANDING.appName} to keep going.
        </Text>
      ) : null}
      <PrimaryButton label="View Plans" onPress={present} loading={presenting} />
      <Pressable onPress={onRestore} hitSlop={8} accessibilityRole="button">
        <Text style={{ fontSize: 13, color: COLORS.ink500 }}>Restore Purchases</Text>
      </Pressable>
    </View>
  );
}
