import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import PrimaryButton from "@/components/PrimaryButton";
import { requestNotificationPermission, syncTrialReminder } from "@/capabilities/notifications";
import { BRANDING } from "@/constants/branding";
import { COLORS } from "@/constants/colors";
import { usePurchasesStore } from "@/store/purchasesStore";

/**
 * Shown once, immediately after a trial purchase completes (see the `periodType`
 * check in paywall.tsx) — asks for notification permission so we can remind the
 * user 1 day before the trial ends. Skippable: the trial itself is unaffected
 * either way, "Not Now" just means no reminder gets scheduled.
 */
export default function TrialNotificationsStep() {
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);

  const finish = () => router.replace("/(app)");

  const onAllow = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await requestNotificationPermission();
      // Use the trial info refreshed after purchase.
      await syncTrialReminder(usePurchasesStore.getState().customerInfo);
    } catch (err) {
      console.warn("[notifications] trial reminder setup failed", err);
    } finally {
      setBusy(false);
      finish();
    }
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
      <Text style={{ fontSize: 40 }}>🔔</Text>
      <Text style={{ fontSize: 22, fontWeight: "800", textAlign: "center" }}>
        Never get caught off guard
      </Text>
      <Text style={{ fontSize: 15, color: COLORS.ink500, textAlign: "center" }}>
        We'll send you a reminder 1 day before your {BRANDING.appName} trial ends, so you always
        know before you're charged.
      </Text>
      <PrimaryButton label="Allow Notifications" onPress={onAllow} loading={busy} />
      <Pressable onPress={finish} hitSlop={8} accessibilityRole="button">
        <Text style={{ fontSize: 13, color: COLORS.ink500 }}>Not Now</Text>
      </Pressable>
    </View>
  );
}
