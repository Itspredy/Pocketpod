import { Text, View } from "react-native";

import ScreenList, { type ScreenListItem } from "@/components/screen/ScreenList";
import type { Song } from "@/types";

type Props = {
  songs: Song[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onActivate: (index: number) => void;
  onLongPress?: (index: number) => void;
};

export default function SongsScreen({
  songs,
  selectedIndex,
  onSelect,
  onActivate,
  onLongPress,
}: Props) {
  if (songs.length === 0) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            backgroundColor: "rgba(168,85,247,0.15)",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 14,
          }}
        >
          <Text style={{ fontSize: 24 }}>🎵</Text>
        </View>
        <Text style={{ fontSize: 15, fontWeight: "700", color: "#1C1C1E", marginBottom: 4 }}>
          Your library is empty
        </Text>
        <Text style={{ fontSize: 12, color: "#8E5FE0", textAlign: "center" }}>
          Import MP3, FLAC or M4A files from Files to begin.
        </Text>
      </View>
    );
  }

  const items: ScreenListItem[] = songs.map((s) => ({
    key: s.id,
    label: s.title,
    detail: s.artist,
    dimmed: s.missing,
    thumbnail: { uri: s.artworkUri, title: s.title },
  }));

  return (
    <ScreenList
      items={items}
      selectedIndex={selectedIndex}
      onSelect={onSelect}
      onActivate={onActivate}
      onLongPress={onLongPress}
      rowHeight={56}
    />
  );
}
