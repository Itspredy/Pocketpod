import { Pressable, View } from "react-native";

import { COLORS, WHEEL_COLOR_PRESETS } from "@/constants/colors";

type Props = {
  value: string;
  onChange: (hex: string) => void;
};

/** Quick-pick swatches shown alongside the HSV picker — same idea as the body-color
 * presets, just circular chips instead of pod-shaped cards (there's no "pod" to
 * preview a wheel color inside its own swatch). */
export default function WheelColorPresetRow({ value, onChange }: Props) {
  return (
    <View style={{ flexDirection: "row", gap: 14 }}>
      {WHEEL_COLOR_PRESETS.map((hex) => {
        const selected = hex.toLowerCase() === value.trim().toLowerCase();
        return (
          <Pressable
            key={hex}
            onPress={() => onChange(hex)}
            accessibilityRole="button"
            accessibilityLabel={`Wheel color ${hex}`}
            accessibilityState={{ selected }}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: hex,
              borderWidth: selected ? 3 : 1,
              borderColor: selected ? COLORS.purple500 : COLORS.hairline,
            }}
          />
        );
      })}
    </View>
  );
}
