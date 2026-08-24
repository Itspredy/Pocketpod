import { Pressable, Text, View } from "react-native";

import { PauseGlyph, PlayGlyph } from "@/components/pod/WheelGlyphs";

type Props = {
  title: string;
  isPlaying: boolean;
  /** Nothing has ever been played — hide the transport glyph entirely. */
  hasTrack: boolean;
  onHeaderPress?: () => void;
  /** Rename/delete for the screen's current item (playlist or song). Hidden when absent. */
  onOptionsPress?: () => void;
};

/** The translucent title bar inside the display. Mirrors the reference exactly. */
export default function ScreenChrome({
  title,
  isPlaying,
  hasTrack,
  onHeaderPress,
  onOptionsPress,
}: Props) {
  return (
    <View
      style={{
        height: 22,
        paddingHorizontal: 8,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "rgba(245,245,247,0.82)",
        borderBottomWidth: 1,
        borderBottomColor: "rgba(0,0,0,0.10)",
      }}
    >
      <Pressable
        onPress={onHeaderPress}
        accessibilityRole="header"
        accessibilityLabel={`${title} header`}
        style={{ flex: 1 }}
      >
        <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: "600", color: "#1C1C1E" }}>
          {title}
        </Text>
      </Pressable>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        {hasTrack ? (
          isPlaying ? (
            <PlayGlyph size={10} color="#1C1C1E" />
          ) : (
            <PauseGlyph size={10} color="#1C1C1E" />
          )
        ) : null}
        {onOptionsPress ? (
          <Pressable
            onPress={onOptionsPress}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Rename or delete"
          >
            <Text style={{ fontSize: 14, fontWeight: "800", color: "#1C1C1E" }}>⋯</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
