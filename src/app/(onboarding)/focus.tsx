import { router } from "expo-router";
import { useState } from "react";
import { Alert, Platform, Text, View } from "react-native";

import OnboardingShell from "@/components/OnboardingShell";
import { requestFocusAuthorization } from "@/capabilities/focus";
import { COLORS } from "@/constants/colors";

export default function FocusStep() {
  const [loading, setLoading] = useState(false);

  const onContinue = async () => {
    setLoading(true);
    const result = await requestFocusAuthorization();
    setLoading(false);

    // Denial is a normal outcome, not a failure — advance either way. The dialog
    // below mirrors IMG_9568 ("Couldn't enable Screen Time / Family Controls
    // authorization canceled") for the case that's actually reachable today; a real
    // iOS build would also see plain "denied".
    if (!result.authorized && result.reason === "ios-only" && Platform.OS !== "ios") {
      router.push("/(onboarding)/paywall");
      return;
    }
    if (!result.authorized) {
      Alert.alert("Couldn't enable Screen Time", "Family Controls authorization canceled.", [
        { text: "OK", onPress: () => router.push("/(onboarding)/paywall") },
      ]);
      return;
    }
    router.push("/(onboarding)/paywall");
  };

  return (
    <OnboardingShell
      onBack={() => router.back()}
      title="A Space Just for Sound"
      subtitle="Enable Screen Time to keep other apps out during Focus Mode."
      hero={
        <View
          style={{
            width: 180,
            height: 180,
            borderRadius: 20,
            backgroundColor: "#FFFFFF",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 56 }}>🎵</Text>
        </View>
      }
      ctaLabel="Continue"
      ctaLoading={loading}
      onCta={onContinue}
    />
  );
}
