import { LinearGradient } from "expo-linear-gradient";
import { Pressable, ScrollView, Text, View } from "react-native";

import { BODY_COLORS } from "@/constants/bodyColors";
import { COLORS } from "@/constants/colors";
import type { BodyColorId } from "@/types";

type Props = {
  /** Undefined when a custom (non-preset) color is active — no swatch highlights. */
  value: BodyColorId | undefined;
  onChange: (id: BodyColorId) => void;
};

/** The 9 body-colour swatch chips — onboarding.md step 1, design.md §2.4/§5. */
export default function BodyColorPicker({ value, onChange }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 12, paddingVertical: 4 }}
    >
      {BODY_COLORS.map((c) => {
        const selected = c.id === value;
        return (
          <Pressable
            key={c.id}
            onPress={() => onChange(c.id)}
            accessibilityRole="button"
            accessibilityLabel={c.label}
            accessibilityState={{ selected }}
            style={{
              width: 64,
              height: 88,
              borderRadius: 12,
              borderWidth: 2,
              borderColor: selected ? COLORS.purple500 : COLORS.hairline,
              overflow: "hidden",
            }}
          >
            <LinearGradient
              colors={c.stops}
              locations={[0, 0.55, 1]}
              style={{ flex: 1 }}
            />
            <View
              style={{
                height: 34,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#FFFFFF",
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: COLORS.ink700 }}>
                {c.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
