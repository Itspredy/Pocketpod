import { LinearGradient } from "expo-linear-gradient";
import { useCallback, useRef } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

import { POD_METRICS } from "@/constants/colors";
import { darken, isNearWhite, luminance } from "@/lib/color";
import {
  accumulateTicks,
  angleFromCenter,
  createAccumulator,
  zoneForTouch,
  type TickAccumulator,
  type WheelGeometry,
} from "@/lib/wheel";
import type { WheelZone } from "@/types";
import {
  MenuGlyph,
  NextGlyph,
  PlayPauseGlyph,
  PrevGlyph,
} from "./WheelGlyphs";

type Props = {
  bodyWidth: number;
  wheelColor: string;
  onZonePress: (zone: WheelZone) => void;
  onRotate: (ticks: number) => void;
};

export function wheelMetrics(bodyWidth: number) {
  const diameter = bodyWidth * POD_METRICS.wheelDiameter;
  return {
    diameter,
    radius: diameter / 2,
    centerDiameter: diameter * POD_METRICS.wheelCenterRatio,
    centerRadius: (diameter * POD_METRICS.wheelCenterRatio) / 2,
  };
}

export default function ClickWheel({
  bodyWidth,
  wheelColor,
  onZonePress,
  onRotate,
}: Props) {
  const m = wheelMetrics(bodyWidth);
  const geometry: WheelGeometry = {
    cx: m.radius,
    cy: m.radius,
    outerRadius: m.radius,
    centerRadius: m.centerRadius,
  };

  // Gesture bookkeeping lives in refs, not state: these change on every pointer
  // sample and re-rendering the wheel 60 times a second would tank the frame rate.
  const accRef = useRef<TickAccumulator | null>(null);
  const zoneRef = useRef<WheelZone | null>(null);

  const begin = useCallback(
    (x: number, y: number) => {
      zoneRef.current = zoneForTouch(x, y, geometry);
      accRef.current = createAccumulator(
        angleFromCenter(x, y, geometry.cx, geometry.cy)
      );
    },
    [geometry.cx, geometry.cy, geometry.centerRadius, geometry.outerRadius]
  );

  const update = useCallback(
    (x: number, y: number) => {
      // The centre button is a button, not a scroll surface.
      if (!accRef.current || zoneRef.current === "center") return;

      const angle = angleFromCenter(x, y, geometry.cx, geometry.cy);
      const { ticks, next } = accumulateTicks(accRef.current, angle);
      accRef.current = next;
      if (ticks !== 0) onRotate(ticks);
    },
    [geometry.cx, geometry.cy, onRotate]
  );

  const press = useCallback(
    (x: number, y: number) => {
      const zone = zoneForTouch(x, y, geometry);
      if (zone) onZonePress(zone);
    },
    [geometry.cx, geometry.cy, geometry.centerRadius, geometry.outerRadius, onZonePress]
  );

  // Two gestures rather than one. A Pan alone does not reliably report a press: its
  // onEnd only fires once the gesture has *activated*, so a tap that never moves is
  // swallowed. Tap handles presses, Pan handles scrubbing, and their distance
  // thresholds make them mutually exclusive — a drag fails the Tap, a press never
  // activates the Pan.
  //
  // runOnJS(true): every callback touches refs and calls setState, so there is
  // nothing to gain from the UI thread and plenty to get wrong.
  const tap = Gesture.Tap()
    .runOnJS(true)
    .maxDuration(700)
    .maxDistance(12)
    .onEnd((e, success) => {
      if (success) press(e.x, e.y);
    });

  const pan = Gesture.Pan()
    .runOnJS(true)
    .minDistance(8)
    // onBegin fires immediately on touch-down; onStart only fires once the finger
    // has travelled past minDistance(8) and the gesture activates. Snapshotting the
    // starting angle in onStart would silently discard the arc covered during that
    // initial 8px, undercounting ticks on every short, deliberate scrub — exactly
    // the kind of drift wheel.ts's angle accumulator was built to avoid.
    .onBegin((e) => begin(e.x, e.y))
    .onUpdate((e) => update(e.x, e.y))
    .onFinalize(() => {
      accRef.current = null;
      zoneRef.current = null;
    });

  const gesture = Gesture.Simultaneous(pan, tap);

  const glyphColor = luminance(wheelColor) > 0.6 ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.75)";
  const centerColor = isNearWhite(wheelColor) ? "#C9C9CE" : darken(wheelColor, 0.12);
  const glyphSize = m.diameter * 0.13;
  const glyphInset = m.diameter * 0.055;

  return (
    <GestureDetector gesture={gesture}>
      <View
        style={{
          width: m.diameter,
          height: m.diameter,
          borderRadius: m.radius,
          backgroundColor: wheelColor,
          borderWidth: 1,
          borderColor: "rgba(0,0,0,0.12)",
          alignItems: "center",
          justifyContent: "center",
        }}
        accessibilityRole="adjustable"
        accessibilityLabel="Click wheel"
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
            borderRadius: m.radius,
          }}
          pointerEvents="none"
        />

        <View
          pointerEvents="none"
          style={{ position: "absolute", top: glyphInset }}
          accessibilityLabel="Menu"
        >
          <MenuGlyph size={glyphSize} color={glyphColor} />
        </View>
        <View
          pointerEvents="none"
          style={{ position: "absolute", right: glyphInset }}
          accessibilityLabel="Next track"
        >
          <NextGlyph size={glyphSize} color={glyphColor} />
        </View>
        <View
          pointerEvents="none"
          style={{ position: "absolute", left: glyphInset }}
          accessibilityLabel="Previous track"
        >
          <PrevGlyph size={glyphSize} color={glyphColor} />
        </View>
        <View
          pointerEvents="none"
          style={{ position: "absolute", bottom: glyphInset }}
          accessibilityLabel="Play or pause"
        >
          <PlayPauseGlyph size={glyphSize} color={glyphColor} />
        </View>

        <View
          pointerEvents="none"
          style={{
            width: m.centerDiameter,
            height: m.centerDiameter,
            borderRadius: m.centerRadius,
            backgroundColor: centerColor,
            borderWidth: 1,
            borderColor: "rgba(0,0,0,0.10)",
          }}
        />
      </View>
    </GestureDetector>
  );
}
