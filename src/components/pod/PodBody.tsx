import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { DimensionValue, StyleSheet, View } from "react-native";

import { POD_METRICS } from "@/constants/colors";
import { resolveBodyColor } from "@/constants/bodyColors";
import type { BodyColor } from "@/types";

type Props = {
  bodyColor: BodyColor;
  width?: DimensionValue;
  height?: DimensionValue;
  fullScreen?: boolean;
  children?: ReactNode;
};

/**
 * The metal shell. Three layers make it read as an object rather than a coloured box:
 *   1. a vertical 3-stop gradient (the base colour)
 *   2. a horizontal specular sweep (the brushed-metal highlight)
 *   3. a 1px top edge highlight (the bevel)
 */
export default function PodBody({ bodyColor, width, height, fullScreen = false, children }: Props) {
  const spec = resolveBodyColor(bodyColor);
  const computedWidth: DimensionValue = fullScreen ? "100%" : (width ?? 300);
  const computedHeight: DimensionValue = fullScreen ? "100%" : (height ?? (typeof width === "number" ? width / POD_METRICS.bodyAspect : "100%"));
  const radius = fullScreen ? 0 : POD_METRICS.bodyRadius;

  return (
    <View
      style={{
        width: computedWidth,
        height: computedHeight,
        flex: fullScreen ? 1 : undefined,
        borderRadius: radius,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: fullScreen ? 0 : 0.18,
        shadowRadius: 30,
        elevation: fullScreen ? 0 : 12,
      }}
    >
      <LinearGradient
        colors={spec.stops}
        locations={[0, 0.55, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
      />

      <LinearGradient
        colors={[
          "rgba(255,255,255,0.9)",
          "rgba(255,255,255,0.35)",
          "rgba(0,0,0,0.06)",
          "rgba(0,0,0,0)",
        ]}
        locations={[0, 0.18, 0.55, 1]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={[
          StyleSheet.absoluteFill,
          { borderRadius: radius, opacity: spec.isDark ? 0.35 : 0.8 },
        ]}
        pointerEvents="none"
      />

      {!fullScreen && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: radius,
            right: radius,
            height: 1,
            backgroundColor: "rgba(255,255,255,0.7)",
          }}
        />
      )}

      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}
