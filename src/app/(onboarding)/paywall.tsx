import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import PrimaryButton from "@/components/PrimaryButton";
import { LIFETIME_PRICE_FALLBACK, purchaseLifetime, restorePurchases } from "@/capabilities/purchases";
import { BRANDING } from "@/constants/branding";
import { COLORS } from "@/constants/colors";
import { useSettingsStore } from "@/store/settingsStore";

const BENEFITS = [
  {
    icon: "∞",
    title: "Pay Once, Keep Forever",
    body: "No subscriptions, get unlimited access forever",
  },
  {
    icon: "🔒",
    title: "Take Back Control",
    body: "Turn your phone into a music player and block other apps",
  },
  {
    icon: "🖌",
    title: "Unlimited Songs and More!",
    body: "Listen to unlimited songs, and access new designs and themes",
  },
];

/** The one-time-purchase paywall — onboarding.md step 7. Its own layout, no shell. */
export default function PaywallStep() {
  const insets = useSafeAreaInsets();
  const completeOnboarding = useSettingsStore((s) => s.completeOnboarding);
  const [showDismiss, setShowDismiss] = useState(false);
  const [busy, setBusy] = useState(false);

  // App Store guideline 3.1.1 requires an escape from a paywall; the reference shows
  // none up front, so it appears after a short delay rather than immediately.
  useEffect(() => {
    const t = setTimeout(() => setShowDismiss(true), 3000);
    return () => clearTimeout(t);
  }, []);

  const finish = () => {
    completeOnboarding();
    router.replace("/");
  };

  const onContinue = async () => {
    setBusy(true);
    await purchaseLifetime();
    setBusy(false);
    finish();
  };

  const onRestore = async () => {
    setBusy(true);
    await restorePurchases();
    setBusy(false);
    finish();
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bgPaywall, paddingTop: insets.top }}>
      {showDismiss ? (
        <Pressable
          onPress={finish}
          accessibilityLabel="Close"
          style={{ position: "absolute", top: insets.top + 8, left: 16, zIndex: 1, padding: 8 }}
        >
          <Text style={{ fontSize: 20, color: COLORS.ink500 }}>✕</Text>
        </Pressable>
      ) : null}

      <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 24 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ fontSize: 30, fontWeight: "800" }}>{BRANDING.appName}</Text>
          <View
            style={{
              borderWidth: 1,
              borderColor: COLORS.hairline,
              borderRadius: 999,
              paddingHorizontal: 12,
              paddingVertical: 6,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "600", color: COLORS.purple500 }}>
              ◇ PREMIUM
            </Text>
          </View>
        </View>

        <Text style={{ fontSize: 30, fontWeight: "800", lineHeight: 36, marginTop: 40 }}>
          Your Music.{"\n"}Unlimited Songs.{"\n"}No Subscriptions.
        </Text>

        <View style={{ marginTop: 48, gap: 24 }}>
          {BENEFITS.map((b) => (
            <View key={b.title} style={{ flexDirection: "row" }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: COLORS.hairline,
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 12,
                }}
              >
                <Text style={{ fontSize: 18, color: COLORS.purple500 }}>{b.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 17, fontWeight: "700" }}>{b.title}</Text>
                <Text style={{ fontSize: 15, color: COLORS.ink500, marginTop: 2 }}>
                  {b.body}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 16 }}>
        <Text style={{ fontSize: 15, textAlign: "center", color: COLORS.ink700, marginBottom: 12 }}>
          Only a one-time purchase for full access — {LIFETIME_PRICE_FALLBACK}!
        </Text>
        <PrimaryButton label="Continue" onPress={onContinue} loading={busy} />
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            gap: 16,
            marginTop: 16,
          }}
        >
          <Pressable onPress={onRestore}>
            <Text style={{ fontSize: 13, color: COLORS.ink500 }}>Restore Purchases</Text>
          </Pressable>
          <Pressable onPress={() => Linking.openURL(BRANDING.termsUrl)}>
            <Text style={{ fontSize: 13, color: COLORS.purple500 }}>Terms</Text>
          </Pressable>
          <Pressable onPress={() => Linking.openURL(BRANDING.privacyUrl)}>
            <Text style={{ fontSize: 13, color: COLORS.purple500 }}>Privacy</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
