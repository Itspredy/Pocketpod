import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { requestFocusAuthorization } from "@/capabilities/focus";
import PrimaryButton from "@/components/PrimaryButton";
import { COLORS } from "@/constants/colors";

/**
 * Focus Mode sheet — function.md §6. `Focus` stays visible and explains the
 * platform limit rather than disappearing when the capability is unavailable
 * (§6.2) — a missing control reads as a bug, a disabled one with a reason reads as
 * a platform limit.
 */
export default function FocusModeSheet() {
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<"idle" | "checking" | "unavailable" | "denied">(
    "idle"
  );

  const onEnable = async () => {
    setStatus("checking");
    const result = await requestFocusAuthorization();
    if (result.authorized) return; // never reachable today — no real adapter exists
    setStatus(result.reason === "ios-only" ? "unavailable" : "denied");
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: COLORS.bgBase,
        paddingTop: insets.top,
        paddingHorizontal: 24,
      }}
    >
      <View style={{ flexDirection: "row", justifyContent: "flex-end", paddingVertical: 12 }}>
        <Pressable onPress={() => router.back()} accessibilityLabel="Close" hitSlop={12}>
          <Text style={{ fontSize: 20, color: COLORS.ink500 }}>✕</Text>
        </Pressable>
      </View>

      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 16 }}>
        <Text style={{ fontSize: 48 }}>🔒</Text>
        <Text style={{ fontSize: 22, fontWeight: "800", textAlign: "center" }}>
          Focus Mode
        </Text>
        <Text
          style={{
            fontSize: 15,
            color: COLORS.ink500,
            textAlign: "center",
            lineHeight: 21,
          }}
        >
          Block other apps while you listen. Uses Apple's Screen Time controls on
          iOS.
        </Text>

        {status === "unavailable" ? (
          <Text style={{ fontSize: 13, color: COLORS.ink400, textAlign: "center" }}>
            Focus Mode requires Screen Time, which is only available on iOS.
          </Text>
        ) : null}
        {status === "denied" ? (
          <Text style={{ fontSize: 13, color: COLORS.ink400, textAlign: "center" }}>
            Couldn't enable Screen Time — Family Controls authorization canceled.
          </Text>
        ) : null}
      </View>

      <View style={{ paddingBottom: insets.bottom + 16 }}>
        <PrimaryButton
          label="Enable Focus Mode"
          onPress={onEnable}
          loading={status === "checking"}
        />
      </View>
    </View>
  );
}
