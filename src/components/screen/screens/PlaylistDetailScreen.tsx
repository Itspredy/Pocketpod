import ScreenList, { type ScreenListItem } from "@/components/screen/ScreenList";
import { formatMs } from "@/lib/time";
import type { Song } from "@/types";

type Props = {
  songs: Song[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onActivate: (index: number) => void;
  onLongPress?: (index: number) => void;
};

export default function PlaylistDetailScreen({
  songs,
  selectedIndex,
  onSelect,
  onActivate,
  onLongPress,
}: Props) {
  const items: ScreenListItem[] = songs.map((s) => ({
    key: s.id,
    label: `${s.title} — ${s.artist}`,
    detail: formatMs(s.durationMs),
    dimmed: s.missing,
  }));

  return (
    <ScreenList
      items={items}
      selectedIndex={selectedIndex}
      onSelect={onSelect}
      onActivate={onActivate}
      onLongPress={onLongPress}
      emptyMessage="This playlist is empty"
    />
  );
}
