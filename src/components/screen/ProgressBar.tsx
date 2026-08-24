import { useRef, useState } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

import { COLORS } from "@/constants/colors";
import { clamp } from "@/lib/time";

type Props = {
  positionMs: number;
  durationMs: number;
  onSeek: (ms: number) => void;
};

export default function ProgressBar({ positionMs, durationMs, onSeek }: Props) {
  const widthRef = useRef(0);
  // While dragging, the thumb follows the finger rather than the (still-old) player
  // position — otherwise it snaps back on every frame until the seek lands.
  const [dragFraction, setDragFraction] = useState<number | null>(null);

  const fraction =
    dragFraction ??
    (durationMs > 0 ? clamp(positionMs / durationMs, 0, 1) : 0);

  const toFraction = (x: number) =>
    widthRef.current > 0 ? clamp(x / widthRef.current, 0, 1) : 0;

  const commit = (f: number) => {
    setDragFraction(null);
    if (durationMs > 0) onSeek(f * durationMs);
  };

  const pan = Gesture.Pan()
    .runOnJS(true)
    .minDistance(0)
    .onBegin((e) => setDragFraction(toFraction(e.x)))
    .onUpdate((e) => setDragFraction(toFraction(e.x)))
    .onEnd((e) => commit(toFraction(e.x)))
    .onFinalize(() => setDragFraction(null));

  const tap = Gesture.Tap()
    .runOnJS(true)
    .maxDistance(12)
    .onEnd((e, success) => {
      if (success) commit(toFraction(e.x));
    });

  return (
    // onLayout measured here, OUTSIDE the GestureDetector — a View that is the
    // direct child of GestureDetector never fires onLayout on react-native-web (see
    // the identical fix + writeup in HsvColorPicker.tsx). Getting this backwards
    // means widthRef.current stays 0 forever, so toFraction always divides by zero
    // and every seek silently lands at fraction 0.
    <View
      onLayout={(e) => {
        widthRef.current = e.nativeEvent.layout.width;
      }}
      // Generous vertical padding: the visible track is 3px, but a 3px touch target
      // is unusable. The padding is transparent and does not affect the visual.
      style={{ paddingVertical: 8, justifyContent: "center" }}
      accessibilityRole="adjustable"
      accessibilityLabel="Playback position"
    >
      <View
        style={{
          height: 3,
          borderRadius: 2,
          backgroundColor: "rgba(255,255,255,0.3)",
          overflow: "hidden",
        }}
      >
        <View
          style={{
            width: `${fraction * 100}%`,
            height: "100%",
            backgroundColor: COLORS.purple400,
          }}
        />
      </View>
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: `${fraction * 100}%`,
          width: 8,
          height: 8,
          borderRadius: 4,
          marginLeft: -4,
          backgroundColor: "#FFFFFF",
        }}
      />
      <GestureDetector gesture={Gesture.Simultaneous(pan, tap)}>
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
          }}
        />
      </GestureDetector>
    </View>
  );
}
