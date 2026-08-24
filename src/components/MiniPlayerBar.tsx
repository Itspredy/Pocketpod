import { Pressable, Text, View } from "react-native";

import ArtworkTile from "@/components/screen/ArtworkTile";
import type { Song } from "@/types";

type Props = {
  song: Song | undefined;
  onPress: () => void;
};

/** Hidden entirely when nothing has ever been played — see function.md §3.7. */
export default function MiniPlayerBar({ song, onPress }: Props) {
  if (!song) return null;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Now playing: ${song.title} by ${song.artist}`}
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 4,
        paddingVertical: 4,
      }}
    >
      <ArtworkTile uri={song.artworkUri} title={song.title} size={22} radius={3} />
      <Text
        numberOfLines={1}
        style={{ marginLeft: 8, fontSize: 12, color: "#3A3A3C", flex: 1 }}
      >
        {song.artist} – {song.title}
      </Text>
    </Pressable>
  );
}
