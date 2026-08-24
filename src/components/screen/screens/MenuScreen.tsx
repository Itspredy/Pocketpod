import { Text, View } from "react-native";
import ScreenList, { type ScreenListItem } from "@/components/screen/ScreenList";
import { useLibraryStore } from "@/store/libraryStore";

export const MENU_ITEMS: { key: string; label: string }[] = [
  { key: "playlists", label: "Playlists" },
  { key: "songs", label: "Songs" },
  { key: "nowPlaying", label: "Now Playing" },
  { key: "shuffleAll", label: "Shuffle All" },
  { key: "settings", label: "Settings" },
];

type Props = {
  selectedIndex: number;
  onSelect: (index: number) => void;
  onActivate: (index: number) => void;
};

export default function MenuScreen({ selectedIndex, onSelect, onActivate }: Props) {
  const songs = useLibraryStore((s) => s.songs);
  const songCount = songs.length;

  const items: ScreenListItem[] = MENU_ITEMS.map((m) => ({
    key: m.key,
    label: m.label,
    hasChildren: m.key !== "shuffleAll",
  }));

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <ScreenList
          items={items}
          selectedIndex={selectedIndex}
          onSelect={onSelect}
          onActivate={onActivate}
          rowHeight={30}
        />
      </View>
      <View
        style={{
          height: 22,
          paddingHorizontal: 12,
          justifyContent: "center",
          backgroundColor: "rgba(0,0,0,0.04)",
          borderTopWidth: 1,
          borderTopColor: "rgba(0,0,0,0.06)",
        }}
      >
        <Text style={{ fontSize: 11, color: "rgba(0,0,0,0.45)", fontWeight: "500" }}>
          {songCount} {songCount === 1 ? "song" : "songs"}
        </Text>
      </View>
    </View>
  );
}
