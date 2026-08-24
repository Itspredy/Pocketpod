import { router } from "expo-router";
import { useState } from "react";
import { Dimensions, Text } from "react-native";

import BodyColorPicker from "@/components/pickers/BodyColorPicker";
import HsvColorPicker from "@/components/pickers/HsvColorPicker";
import PodPreview from "@/components/pod/PodPreview";
import SheetShell from "@/components/SheetShell";
import { COLORS } from "@/constants/colors";
import { useSettingsStore } from "@/store/settingsStore";
import type { BodyColor } from "@/types";

const PICKER_WIDTH = Dimensions.get("window").width - 32; // SheetShell's 16px padding each side

export default function ChooseBodyColorSheet() {
  const bodyColor = useSettingsStore((s) => s.bodyColor);
  const wheelColor = useSettingsStore((s) => s.wheelColor);
  const setBodyColor = useSettingsStore((s) => s.setBodyColor);
  const [staged, setStaged] = useState<BodyColor>(bodyColor);

  return (
    <SheetShell
      title="Choose Color"
      onClose={() => router.back()}
      onSave={() => {
        setBodyColor(staged);
        router.back();
      }}
    >
      <PodPreview
        bodyColor={staged}
        wheelColor={wheelColor}
        width={220}
      />
      <BodyColorPicker
        value={staged.kind === "preset" ? staged.id : undefined}
        onChange={(id) => setStaged({ kind: "preset", id })}
      />
      <Text style={{ fontSize: 13, color: COLORS.ink500, marginTop: 20, marginBottom: 8 }}>
        Or pick a custom color
      </Text>
      <HsvColorPicker
        value={staged.kind === "custom" ? staged.hex : "#FFFFFF"}
        onChange={(hex) => setStaged({ kind: "custom", hex })}
        width={PICKER_WIDTH}
      />
    </SheetShell>
  );
}
