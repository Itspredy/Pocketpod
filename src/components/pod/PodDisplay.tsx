import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { POD_METRICS } from "@/constants/colors";
import { getWallpaperPreset } from "@/constants/wallpapers";
import type { Wallpaper } from "@/types";

type Props = {
  bodyWidth: number;
  wallpaper: Wallpaper;
  style?: any;
  children?: ReactNode;
};

export function displayMetrics(bodyWidth: number) {
  const width = bodyWidth * (1 - POD_METRICS.displayInsetX * 2);
  return {
    width,
    height: width / POD_METRICS.displayAspect,
    top: bodyWidth * POD_METRICS.displayInsetTop,
    left: bodyWidth * POD_METRICS.displayInsetX,
  };
}

/**
 * The screen. `overflow: hidden` is load-bearing — the Cover Flow carousel renders
 * items well outside these bounds and would otherwise spill across the metal.
 */
export default function PodDisplay({ bodyWidth, wallpaper, style, children }: Props) {
  const m = displayMetrics(bodyWidth);

  return (
    <View
      style={[
        {
          position: "absolute",
          top: m.top,
          left: m.left,
          width: m.width,
          height: m.height,
          borderRadius: POD_METRICS.displayRadius,
          borderWidth: 1,
          borderColor: "rgba(0,0,0,0.18)",
          overflow: "hidden",
          backgroundColor: "#FFFFFF",
        },
        style,
      ]}
    >
      {wallpaper.kind === "preset" ? (
        <LinearGradient
          colors={getWallpaperPreset(wallpaper.id).colors}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      ) : (
        <Image
          source={{ uri: wallpaper.uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
        />
      )}

      <View style={{ flex: 1 }}>{children}</View>

      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          backgroundColor: "rgba(0,0,0,0.12)",
        }}
      />
    </View>
  );
}
