import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef } from "react";
import { FlatList, Pressable, Text, View } from "react-native";

import { ChevronGlyph } from "@/components/pod/WheelGlyphs";
import ArtworkTile from "@/components/screen/ArtworkTile";
import { resolveBodyColor } from "@/constants/bodyColors";
import { isNearWhite } from "@/lib/color";
import { useSettingsStore } from "@/store/settingsStore";

export type ScreenListItem = {
  key: string;
  label: string;
  /** Rendered right-aligned in the row, e.g. a track count. */
  detail?: string;
  hasChildren?: boolean;
  /** Missing files render greyed and are not selectable targets. */
  dimmed?: boolean;
  /** Song artwork rendered left of the label — falls back to a letter tile. */
  thumbnail?: { uri?: string; title: string };
};

type Props = {
  items: ScreenListItem[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onActivate: (index: number) => void;
  /** Hold a row to bring up its actions (rename/delete/remove). Optional per screen. */
  onLongPress?: (index: number) => void;
  rowHeight?: number;
  emptyMessage?: string;
};

/**
 * The list used by every in-display screen. Selection is owned by the caller because
 * the click wheel drives it; rows are also directly tappable, since the wheel is the
 * flavour of the app, not a gate on using it (design.md §8).
 */
export default function ScreenList({
  items,
  selectedIndex,
  onSelect,
  onActivate,
  onLongPress,
  rowHeight = 28,
  emptyMessage = "Nothing here yet",
}: Props) {
  const bodyColor = useSettingsStore((s) => s.bodyColor);
  const bodySpec = resolveBodyColor(bodyColor);
  // A near-white body needs a dark selection highlight, or the gradient's own
  // near-white stops would make the "selected" row unreadable against it.
  const isWhiteish =
    bodyColor.kind === "preset" ? bodyColor.id === "white" : isNearWhite(bodyColor.hex);
  const selectedColors: [string, string] = isWhiteish
    ? ["#4A4A4A", "#2C2C2C"]
    : [bodySpec.stops[0], bodySpec.stops[1]];

  const ref = useRef<FlatList<ScreenListItem>>(null);
  const viewportRef = useRef(0);
  const offsetRef = useRef(0);

  // Scroll only when the selection leaves the viewport, and only far enough to bring
  // it back to the edge. That is what a real click wheel does — a list that recentres
  // on every tick slides under your thumb and is much harder to aim.
  useEffect(() => {
    if (items.length === 0 || viewportRef.current === 0) return;

    const index = Math.min(Math.max(selectedIndex, 0), items.length - 1);
    const rowTop = index * rowHeight;
    const rowBottom = rowTop + rowHeight;
    const viewTop = offsetRef.current;
    const viewBottom = viewTop + viewportRef.current;

    let next = viewTop;
    if (rowTop < viewTop) next = rowTop;
    else if (rowBottom > viewBottom) next = rowBottom - viewportRef.current;
    else return;

    const maxOffset = Math.max(0, items.length * rowHeight - viewportRef.current);
    next = Math.min(Math.max(next, 0), maxOffset);
    offsetRef.current = next;
    ref.current?.scrollToOffset({ offset: next, animated: true });
  }, [selectedIndex, items.length, rowHeight]);

  if (items.length === 0) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.85)" }}>
          {emptyMessage}
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      ref={ref}
      data={items}
      keyExtractor={(item) => item.key}
      getItemLayout={(_, index) => ({
        length: rowHeight,
        offset: rowHeight * index,
        index,
      })}
      onLayout={(e) => {
        viewportRef.current = e.nativeEvent.layout.height;
      }}
      onScroll={(e) => {
        offsetRef.current = e.nativeEvent.contentOffset.y;
      }}
      scrollEventThrottle={16}
      showsVerticalScrollIndicator={false}
      renderItem={({ item, index }) => {
        const selected = index === selectedIndex;
        const baseTextColor = "#1C1C1E";
        const content = (
          <View
            style={{
              height: rowHeight,
              paddingHorizontal: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {item.thumbnail ? (
              <ArtworkTile
                uri={item.thumbnail.uri}
                title={item.thumbnail.title}
                size={rowHeight - 12}
                radius={6}
              />
            ) : null}
            <Text
              numberOfLines={1}
              style={{
                flex: 1,
                fontSize: 13,
                fontWeight: selected ? "700" : "600",
                marginLeft: item.thumbnail ? 10 : 0,
                color: selected ? "#FFFFFF" : item.dimmed ? "#A0A0A5" : baseTextColor,
              }}
            >
              {item.label}
            </Text>
            {item.detail ? (
              <Text
                style={{
                  fontSize: 11,
                  marginLeft: 6,
                  color: selected ? "rgba(255,255,255,0.85)" : "#8E8E93",
                }}
              >
                {item.detail}
              </Text>
            ) : null}
            {item.hasChildren ? (
              <View style={{ marginLeft: 6 }}>
                <ChevronGlyph
                  size={10}
                  color={selected ? "#FFFFFF" : "#C7C7CC"}
                />
              </View>
            ) : null}
          </View>
        );

        return (
          <Pressable
            onPress={() => {
              if (selected) onActivate(index);
              else onSelect(index);
            }}
            onLongPress={onLongPress ? () => onLongPress(index) : undefined}
            delayLongPress={450}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={item.label}
          >
            {selected ? (
              <LinearGradient
                colors={selectedColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  borderRadius: 10,
                  marginHorizontal: 6,
                  marginVertical: 1.5,
                  overflow: "hidden",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.15,
                  shadowRadius: 3,
                  elevation: 2,
                }}
              >
                {content}
              </LinearGradient>
            ) : (
              <View
                style={{
                  backgroundColor: "rgba(255,255,255,0.92)",
                  marginHorizontal: 6,
                  marginVertical: 1.5,
                  borderRadius: 10,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05,
                  shadowRadius: 2,
                  elevation: 1,
                }}
              >
                {content}
              </View>
            )}
          </Pressable>
        );
      }}
    />
  );
}
