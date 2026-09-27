import { router } from "expo-router";
import { Dimensions, Text, View } from "react-native";

import OnboardingShell from "@/components/OnboardingShell";
import HsvColorPicker from "@/components/pickers/HsvColorPicker";
import WheelColorPresetRow from "@/components/pickers/WheelColorPresetRow";
import PodPreview from "@/components/pod/PodPreview";
import { COLORS } from "@/constants/colors";
import { useSettingsStore } from "@/store/settingsStore";

const PICKER_WIDTH = Dimensions.get("window").width - 48; // 24px gutter each side

export default function WheelColorStep() {
  const bodyColor = useSettingsStore((s) => s.bodyColor);
  const wheelColor = useSettingsStore((s) => s.wheelColor);
  const setWheelColor = useSettingsStore((s) => s.setWheelColor);

  return (
    <OnboardingShell
      onBack={() => router.back()}
      title="Make It Yours"
      subtitle="Choose a color for your click wheel"
      // IMG_9563 crops to the lower body so the wheel dominates the hero; rendering
      // the full pod at a moderate size is the pragmatic v1 approximation — a wide
      // enough pod to make the wheel colour change legible without the hero
      // ballooning past the scrollable area (a full 340-wide pod is 581 tall).
      hero={
        <PodPreview
          bodyColor={bodyColor}
          wheelColor={wheelColor}
          width={200}
        />
      }
      control={
        <View>
          <WheelColorPresetRow value={wheelColor} onChange={setWheelColor} />
          <Text style={{ fontSize: 13, color: COLORS.ink500, marginTop: 20, marginBottom: 8 }}>
            Or pick a custom color
          </Text>
          <HsvColorPicker
            value={wheelColor}
            onChange={setWheelColor}
            width={PICKER_WIDTH}
          />
        </View>
      }
      hint="You can change your wheel color in settings anytime."
      ctaLabel="Continue"
      onCta={() => router.push("/(onboarding)/wallpaper")}
    />
  );
}
