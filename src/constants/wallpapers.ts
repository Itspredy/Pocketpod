export type WallpaperPreset = {
  id: string;
  label: string;
  /** Vertical gradient painted behind the display contents. */
  colors: [string, string];
};

// Only the purple preset appears in REFERANCE/IMG_9564.PNG; the rest are additions.
export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  { id: "purple", label: "Purple", colors: ["#C77DFF", "#E9A6FF"] },
  { id: "sunset", label: "Sunset", colors: ["#FF8A5B", "#FFC46B"] },
  { id: "mint", label: "Mint", colors: ["#4ED8B4", "#9BF0D2"] },
  { id: "ocean", label: "Ocean", colors: ["#3A7BD5", "#79C7F0"] },
  { id: "graphite", label: "Graphite", colors: ["#3A3A3C", "#6E6E73"] },
  { id: "cream", label: "Cream", colors: ["#F3E5D0", "#FFF7EC"] },
];

const BY_ID = new Map(WALLPAPER_PRESETS.map((w) => [w.id, w]));

export function getWallpaperPreset(id: string): WallpaperPreset {
  return BY_ID.get(id) ?? WALLPAPER_PRESETS[0];
}
