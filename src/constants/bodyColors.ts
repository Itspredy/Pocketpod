import { darken, lighten, luminance } from "@/lib/color";
import type { BodyColor, BodyColorId } from "@/types";

export type BodyColorSpec = {
  id: BodyColorId;
  label: string;
  /** Vertical 3-stop gradient — the third stop is what reads as "metal". */
  stops: [string, string, string];
  /** Body colours dark enough that display/wheel borders need lightening. */
  isDark: boolean;
};

// Values measured from REFERANCE/IMG_9566.PNG — see design.md §2.4.
export const BODY_COLORS: BodyColorSpec[] = [
  { id: "white", label: "White", stops: ["#FFFFFF", "#F2F2F2", "#D8D8D8"], isDark: false },
  { id: "black", label: "Black", stops: ["#6E6E6E", "#4A4A4A", "#2C2C2C"], isDark: true },
  { id: "red", label: "Red", stops: ["#F0143C", "#D40B30", "#A00722"], isDark: true },
  { id: "orange", label: "Orange", stops: ["#FF9A1E", "#F08000", "#C25E00"], isDark: false },
  { id: "yellow", label: "Yellow", stops: ["#F5D000", "#E0BC00", "#B08F00"], isDark: false },
  { id: "green", label: "Green", stops: ["#7CD442", "#5FBF25", "#3F8F15"], isDark: false },
  { id: "blue", label: "Blue", stops: ["#2E7BF6", "#1259D6", "#0B3F9E"], isDark: true },
  { id: "pink", label: "Pink", stops: ["#F0247A", "#D4105F", "#A00A46"], isDark: true },
  { id: "purple", label: "Purple", stops: ["#7A2BF5", "#5E10D6", "#3F089E"], isDark: true },
];

const BY_ID = new Map(BODY_COLORS.map((c) => [c.id, c]));

export function getBodyColor(id: BodyColorId): BodyColorSpec {
  return BY_ID.get(id) ?? BODY_COLORS[0];
}

/**
 * Resolve either a curated preset or a free-form custom hex into the
 * gradient/darkness info `PodBody` and `ScreenList` actually render. A custom
 * hex has no hand-tuned 3-stop gradient like the presets do, so one is
 * synthesized (lighter → base → darker) — visually consistent with the
 * presets' "brushed metal" look without needing a curated stop per hue.
 */
export function resolveBodyColor(color: BodyColor): Pick<BodyColorSpec, "stops" | "isDark"> {
  if (color.kind === "preset") {
    const spec = getBodyColor(color.id);
    return { stops: spec.stops, isDark: spec.isDark };
  }
  const hex = color.hex;
  return {
    stops: [lighten(hex, 0.3), hex, darken(hex, 0.22)],
    isDark: luminance(hex) < 0.55,
  };
}
