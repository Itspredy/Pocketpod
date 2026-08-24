import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { TextInput, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

import { clamp } from "@/lib/time";
import { hexToHsv, hsvToHex, type Hsv } from "@/lib/color";

type Props = {
  value: string;
  onChange: (hex: string) => void;
  /**
   * Explicit width rather than measured via onLayout. On react-native-web, a View
   * that is the direct child of `GestureDetector` never fires `onLayout` — and that
   * is the structure this component needs (see below) — so the geometry is a prop
   * instead of something fought out of the DOM. Every caller sits in a 24px-gutter
   * screen, so callers pass `Dimensions.get("window").width - 48`.
   */
  width: number;
};

const HUE_STOPS: readonly [string, string, ...string[]] = [
  "#FF0000",
  "#FFFF00",
  "#00FF00",
  "#00FFFF",
  "#0000FF",
  "#FF00FF",
  "#FF0000",
];

const PANE_HEIGHT = 200;
const STRIP_HEIGHT = 44;
const KNOB = 22;

function Knob({ x, y }: { x: number; y: number }) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: x - KNOB / 2,
        top: y - KNOB / 2,
        width: KNOB,
        height: KNOB,
        borderRadius: KNOB / 2,
        borderWidth: 3,
        borderColor: "#1C1C1E",
        backgroundColor: "#FFFFFF",
      }}
    />
  );
}

/**
 * SV pane + hue strip + hex field. Seeded from `value` once — after that it manages
 * hue/saturation/value locally and reports out via `onChange`. Recomputing HSV from
 * the hex on every render would snap the hue whenever saturation or value hits an
 * edge (white, black, and greys all have an undefined hue), fighting the user's own
 * drag mid-gesture.
 *
 * Structure mirrors `ClickWheel` deliberately: `GestureDetector` wraps the outermost
 * View directly, with decorative gradients as plain children inside it. An earlier
 * version tried a separate absolutely-positioned gesture overlay *sibling* placed
 * after the gradients — visually identical, but on react-native-web it silently
 * never received pointer events at all (confirmed empirically: `document.
 * elementFromPoint` kept resolving to a plain gradient div, `touch-action: none`
 * marker never present). `GestureDetector` wrapping the real outer container is the
 * only variant proven to actually receive events.
 */
export default function HsvColorPicker({ value, onChange, width }: Props) {
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(value) ?? { h: 0, s: 0, v: 1 });
  const [hexText, setHexText] = useState(value);

  const commit = (next: Hsv) => {
    setHsv(next);
    const hex = hsvToHex(next);
    setHexText(hex);
    onChange(hex);
  };

  const paneToSv = (x: number, y: number) => ({
    s: clamp(x / width, 0, 1),
    v: clamp(1 - y / PANE_HEIGHT, 0, 1),
  });

  // Gesture.Pan alone never fires for a plain tap-and-release with zero pointer
  // movement, only for an actual drag — Tap is composed alongside it (as in
  // ClickWheel) so a single tap places the knob immediately too.
  const paneGesture = Gesture.Simultaneous(
    Gesture.Pan()
      .runOnJS(true)
      .minDistance(0)
      .onBegin((e) => commit({ ...hsv, ...paneToSv(e.x, e.y) }))
      .onUpdate((e) => commit({ ...hsv, ...paneToSv(e.x, e.y) })),
    Gesture.Tap()
      .runOnJS(true)
      .onEnd((e, success) => {
        if (success) commit({ ...hsv, ...paneToSv(e.x, e.y) });
      })
  );

  const stripToHue = (x: number) => clamp(x / width, 0, 1) * 360;

  const stripGesture = Gesture.Simultaneous(
    Gesture.Pan()
      .runOnJS(true)
      .minDistance(0)
      .onBegin((e) => commit({ ...hsv, h: stripToHue(e.x) }))
      .onUpdate((e) => commit({ ...hsv, h: stripToHue(e.x) })),
    Gesture.Tap()
      .runOnJS(true)
      .onEnd((e, success) => {
        if (success) commit({ ...hsv, h: stripToHue(e.x) });
      })
  );

  // Only commits on a valid, complete hex — invalid or partial text (mid-keystroke)
  // is left in the field without moving the pickers, per onboarding.md step 2.
  const onHexSubmit = (text: string) => {
    const parsedHsv = hexToHsv(text);
    if (parsedHsv) commit(parsedHsv);
    else setHexText(text);
  };

  const pureHueHex = hsvToHex({ h: hsv.h, s: 1, v: 1 });
  const knobX = hsv.s * width;
  const knobY = (1 - hsv.v) * PANE_HEIGHT;
  const hueKnobX = (hsv.h / 360) * width;

  return (
    <View>
      <GestureDetector gesture={paneGesture}>
        <View
          style={{
            width,
            height: PANE_HEIGHT,
            borderRadius: 12,
            overflow: "hidden",
          }}
        >
          {/*
            pointerEvents="none" on every decorative child is load-bearing, not
            cosmetic: without it, a real tap lands on whichever gradient happens to
            be topmost at that pixel. The event still bubbles to this View's own
            listeners in principle, but empirically that path did not reliably drive
            RNGH-web's pointer-capture-based tracking (confirmed by testing this
            exact scenario) — only a hit that resolves to this View *itself* did.
            Rather than depend on that bubbling behaving a particular way, every
            overlay here is excluded from hit-testing so the tap always resolves to
            the gesture-handled View directly, matching how ClickWheel is set up.
          */}
          <LinearGradient
            colors={["#FFFFFF", pureHueHex]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ flex: 1 }}
            pointerEvents="none"
          />
          <LinearGradient
            colors={["rgba(0,0,0,0)", "#000000"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
            pointerEvents="none"
          />
          <Knob x={knobX} y={knobY} />
        </View>
      </GestureDetector>

      <GestureDetector gesture={stripGesture}>
        <View
          style={{
            width,
            height: STRIP_HEIGHT,
            borderRadius: STRIP_HEIGHT / 2,
            overflow: "hidden",
            marginTop: 16,
          }}
        >
          <LinearGradient
            colors={HUE_STOPS}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ flex: 1 }}
            pointerEvents="none"
          />
          <Knob x={hueKnobX} y={STRIP_HEIGHT / 2} />
        </View>
      </GestureDetector>

      <TextInput
        value={hexText}
        onChangeText={setHexText}
        // onEndEditing does not exist on react-native-web's TextInput at all (not a
        // no-op — the prop is simply not wired), so blurring the field without
        // pressing Enter would never commit on web. onBlur is the web-compatible
        // equivalent and is included alongside the native handlers rather than
        // replacing them.
        onEndEditing={(e) => onHexSubmit(e.nativeEvent.text)}
        onSubmitEditing={(e) => onHexSubmit(e.nativeEvent.text)}
        onBlur={() => onHexSubmit(hexText)}
        autoCapitalize="none"
        autoCorrect={false}
        style={{
          height: 56,
          borderRadius: 12,
          backgroundColor: "#FFFFFF",
          marginTop: 16,
          textAlign: "center",
          fontSize: 17,
          fontWeight: "700",
          fontFamily: "monospace",
        }}
        accessibilityLabel="Hex color code"
      />
    </View>
  );
}
