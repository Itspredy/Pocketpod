import { router } from "expo-router";
import { Dimensions, Text, View } from "react-native";

import OnboardingShell from "@/components/OnboardingShell";
import BodyColorPicker from "@/components/pickers/BodyColorPicker";
import HsvColorPicker from "@/components/pickers/HsvColorPicker";
import PodPreview from "@/components/pod/PodPreview";
import { COLORS } from "@/constants/colors";
import { useSettingsStore } from "@/store/settingsStore";

const PICKER_WIDTH = Dimensions.get("window").width - 48; // 24px gutter each side

export default function BodyColorStep() {
  const bodyColor = useSettingsStore((s) => s.bodyColor);
  const wheelColor = useSettingsStore((s) => s.wheelColor);
  const setBodyColor = useSettingsStore((s) => s.setBodyColor);

  return (
    <OnboardingShell
      title="Make It Yours"
      subtitle="Choose a color that brings back your memories"
      hero={<PodPreview bodyColor={bodyColor} wheelColor={wheelColor} width={220} />}
      control={
        <View>
          <BodyColorPicker
            value={bodyColor.kind === "preset" ? bodyColor.id : undefined}
            onChange={(id) => setBodyColor({ kind: "preset", id })}
          />
          <Text style={{ fontSize: 13, color: COLORS.ink500, marginTop: 20, marginBottom: 8 }}>
            Or pick a custom color
          </Text>
          <HsvColorPicker
            value={bodyColor.kind === "custom" ? bodyColor.hex : "#FFFFFF"}
            onChange={(hex) => setBodyColor({ kind: "custom", hex })}
            width={PICKER_WIDTH}
          />
        </View>
      }
      hint="You can change your color in settings anytime."
      ctaLabel="Continue"
      onCta={() => router.push("/(onboarding)/wheel-color")}
    />
  );
}
