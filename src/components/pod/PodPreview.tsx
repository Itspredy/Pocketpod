import { LinearGradient } from "expo-linear-gradient";
import { View } from "react-native";

import { POD_METRICS } from "@/constants/colors";
import { getWallpaperPreset } from "@/constants/wallpapers";
import { darken, isNearWhite } from "@/lib/color";
import type { BodyColor, Wallpaper } from "@/types";
import PodBody from "./PodBody";
import { displayMetrics } from "./PodDisplay";
import { wheelMetrics } from "./ClickWheel";

type Props = {
  bodyColor: BodyColor;
  wheelColor: string;
  wallpaper?: Wallpaper;
  width: number;
  /** Blank display, or mock playlist rows (used on the wallpaper + summary steps). */
  showRows?: boolean;
};

/**
 * A non-interactive pod for onboarding. Deliberately separate from the real device:
 * it never mounts the gesture handler or the screen router, so onboarding cannot
 * accidentally drive playback.
 */
export default function PodPreview({
  bodyColor,
  wheelColor,
  wallpaper,
  width,
  showRows = false,
}: Props) {
  const d = displayMetrics(width);
  const w = wheelMetrics(width);
  const centerColor = isNearWhite(wheelColor) ? "#C9C9CE" : darken(wheelColor, 0.12);

  return (
    <PodBody bodyColor={bodyColor} width={width}>
      <View
        style={{
          position: "absolute",
          top: d.top,
          left: d.left,
          width: d.width,
          height: d.height,
          borderRadius: POD_METRICS.displayRadius,
          borderWidth: 1,
          borderColor: "rgba(0,0,0,0.18)",
          overflow: "hidden",
          backgroundColor: "#FFFFFF",
        }}
      >
        {wallpaper ? (
          wallpaper.kind === "preset" ? (
            <LinearGradient
              colors={getWallpaperPreset(wallpaper.id).colors}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={{ flex: 1 }}
            />
          ) : (
            <View style={{ flex: 1, backgroundColor: "#C77DFF" }} />
          )
        ) : null}

        {showRows ? (
          <View style={{ position: "absolute", top: 8, left: 8, right: 8 }}>
            <View
              style={{
                height: d.height * 0.11,
                borderRadius: 999,
                backgroundColor: "#FFFFFF",
                marginBottom: 6,
              }}
            />
            <View
              style={{
                height: d.height * 0.11,
                borderRadius: 999,
                backgroundColor: "rgba(255,255,255,0.35)",
                marginBottom: 6,
              }}
            />
            <View
              style={{
                height: d.height * 0.11,
                borderRadius: 999,
                backgroundColor: "rgba(255,255,255,0.35)",
              }}
            />
          </View>
        ) : null}
      </View>

      <View
        style={{
          position: "absolute",
          top: d.top + d.height,
          left: 0,
          right: 0,
          bottom: 0,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            width: w.diameter,
            height: w.diameter,
            borderRadius: w.radius,
            backgroundColor: wheelColor,
            borderWidth: 1,
            borderColor: "rgba(0,0,0,0.12)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <LinearGradient
            colors={["rgba(255,255,255,0.35)", "rgba(255,255,255,0)"]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 0.7 }}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: w.radius,
            }}
          />
          <View
            style={{
              width: w.centerDiameter,
              height: w.centerDiameter,
              borderRadius: w.centerRadius,
              backgroundColor: centerColor,
              borderWidth: 1,
              borderColor: "rgba(0,0,0,0.10)",
            }}
          />
        </View>
      </View>
    </PodBody>
  );
}
