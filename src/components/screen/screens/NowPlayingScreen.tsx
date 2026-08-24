import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";

import { RepeatGlyph, ShuffleGlyph } from "@/components/pod/WheelGlyphs";
import ArtworkTile from "@/components/screen/ArtworkTile";
import ProgressBar from "@/components/screen/ProgressBar";
import { COLORS } from "@/constants/colors";
import { formatMs } from "@/lib/time";
import type { RepeatMode, Song } from "@/types";

type Props = {
  song: Song | undefined;
  positionMs: number;
  durationMs: number;
  repeat: RepeatMode;
  shuffle: boolean;
  onSeek: (ms: number) => void;
  onCycleRepeat: () => void;
  onToggleShuffle: () => void;
};

export default function NowPlayingScreen({
  song,
  positionMs,
  durationMs,
  repeat,
  shuffle,
  onSeek,
  onCycleRepeat,
  onToggleShuffle,
}: Props) {
  if (!song) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.9)" }}>
          Nothing playing
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* Blurred, darkened artwork backdrop — the look from the reference recording. */}
      {song.artworkUri ? (
        <Image
          source={{ uri: song.artworkUri }}
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
          contentFit="cover"
          blurRadius={18}
        />
      ) : null}
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.45)",
        }}
      />

      <View style={{ flex: 1, padding: 8, justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <ArtworkTile
            uri={song.artworkUri}
            title={song.title}
            size={54}
            radius={3}
          />
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text
              numberOfLines={1}
              style={{ fontSize: 11, fontWeight: "700", color: "#FFFFFF" }}
            >
              {song.title}
            </Text>
            <Text
              numberOfLines={1}
              style={{ fontSize: 9, color: "rgba(255,255,255,0.7)", marginTop: 2 }}
            >
              {song.artist}
            </Text>
          </View>
        </View>

        <View>
          <ProgressBar
            positionMs={positionMs}
            durationMs={durationMs || song.durationMs}
            onSeek={onSeek}
          />
          <View
            style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 1 }}
          >
            {/* tabular-nums stops the labels jittering once a second. */}
            <Text
              style={{
                fontSize: 8,
                color: "rgba(255,255,255,0.85)",
                fontVariant: ["tabular-nums"],
              }}
            >
              {formatMs(positionMs)}
            </Text>
            <Text
              style={{
                fontSize: 8,
                color: "rgba(255,255,255,0.85)",
                fontVariant: ["tabular-nums"],
              }}
            >
              {formatMs(durationMs || song.durationMs)}
            </Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Pressable
            onPress={onCycleRepeat}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={`Repeat ${repeat}`}
            style={{ flexDirection: "row", alignItems: "center" }}
          >
            <RepeatGlyph
              size={14}
              color={repeat === "off" ? "rgba(255,255,255,0.45)" : COLORS.purple400}
            />
            {repeat === "one" ? (
              <Text
                style={{
                  fontSize: 7,
                  fontWeight: "700",
                  color: COLORS.purple400,
                  marginLeft: 1,
                }}
              >
                1
              </Text>
            ) : null}
          </Pressable>

          <Pressable
            onPress={onToggleShuffle}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={shuffle ? "Shuffle on" : "Shuffle off"}
          >
            <ShuffleGlyph
              size={14}
              color={shuffle ? COLORS.purple400 : "rgba(255,255,255,0.45)"}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
