import ScreenList, { type ScreenListItem } from "@/components/screen/ScreenList";
import type { Playlist } from "@/types";

type Props = {
  playlists: Playlist[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onActivate: (index: number) => void;
  /** Index 0 is always the synthetic "+ New Playlist" row and has no action. */
  onLongPress?: (index: number) => void;
};

/**
 * A synthetic "+ New Playlist" row is always item 0, ahead of the real playlists —
 * it is how playlist creation is reached both by wheel and by touch. Callers that
 * index into `playlists` from an activate/onLongPress index must subtract 1.
 */
export default function PlaylistsScreen({
  playlists,
  selectedIndex,
  onSelect,
  onActivate,
  onLongPress,
}: Props) {
  const items: ScreenListItem[] = [
    { key: "__new__", label: "+ New Playlist" },
    ...playlists.map((p) => ({
      key: p.id,
      label: p.name,
      detail: String(p.songIds.length),
      hasChildren: true,
    })),
  ];

  return (
    <ScreenList
      items={items}
      selectedIndex={selectedIndex}
      onSelect={onSelect}
      onActivate={onActivate}
      onLongPress={onLongPress}
    />
  );
}
