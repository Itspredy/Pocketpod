import { router } from "expo-router";
import { useState } from "react";
import { Dimensions, Text } from "react-native";

import HsvColorPicker from "@/components/pickers/HsvColorPicker";
import WheelColorPresetRow from "@/components/pickers/WheelColorPresetRow";
import PodPreview from "@/components/pod/PodPreview";
import SheetShell from "@/components/SheetShell";
import { COLORS } from "@/constants/colors";
import { useSettingsStore } from "@/store/settingsStore";

const PICKER_WIDTH = Dimensions.get("window").width - 32; // SheetShell's 16px padding each side

export default function ChooseWheelColorSheet() {
  const bodyColor = useSettingsStore((s) => s.bodyColor);
  const wheelColor = useSettingsStore((s) => s.wheelColor);
  const setWheelColor = useSettingsStore((s) => s.setWheelColor);
  const [staged, setStaged] = useState(wheelColor);

  return (
    <SheetShell
      title="Choose Wheel Color"
      onClose={() => router.back()}
      onSave={() => {
        setWheelColor(staged);
        router.back();
      }}
    >
      <PodPreview bodyColor={bodyColor} wheelColor={staged} width={220} />
      <WheelColorPresetRow value={staged} onChange={setStaged} />
      <Text style={{ fontSize: 13, color: COLORS.ink500, marginTop: 20, marginBottom: 8 }}>
        Or pick a custom color
      </Text>
      <HsvColorPicker value={staged} onChange={setStaged} width={PICKER_WIDTH} />
    </SheetShell>
  );
}
