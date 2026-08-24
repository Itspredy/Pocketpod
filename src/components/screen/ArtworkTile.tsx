import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Text, View } from "react-native";

import { COLORS } from "@/constants/colors";

type Props = {
  uri?: string;
  title: string;
  size: number;
  radius?: number;
};

/**
 * Album art, or a generated tile when a song has none. A blank grey square in the
 * Cover Flow carousel reads as a loading failure; a coloured letter tile reads as
 * "this track has no art", which is the truth.
 */
export default function ArtworkTile({ uri, title, size, radius = 4 }: Props) {
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size, borderRadius: radius }}
        contentFit="cover"
        transition={120}
      />
    );
  }

  const letter = (title.trim()[0] ?? "?").toUpperCase();

  return (
    <LinearGradient
      colors={[COLORS.purple400, COLORS.purple600]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{
          fontSize: size * 0.42,
          fontWeight: "700",
          color: "rgba(255,255,255,0.92)",
        }}
      >
        {letter}
      </Text>
    </LinearGradient>
  );
}
