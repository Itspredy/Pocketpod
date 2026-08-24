/**
 * Raw token values for places NativeWind classes cannot reach — gradient stop arrays,
 * SVG fills, and animated style interpolations. Keep in sync with tailwind.config.js.
 */
export const COLORS = {
  purple50: "#F6F0FF",
  purple200: "#E3CCFF",
  purple400: "#C77DFF",
  purple500: "#A855F7",
  purple600: "#9333EA",

  bgBase: "#EAEAEA",
  bgCard: "#F2F2F2",
  bgField: "#FFFFFF",
  bgPaywall: "#FAF8FF",

  ink900: "#000000",
  ink700: "#2B2B2B",
  ink500: "#5A5A5A",
  ink400: "#8E8E93",
  inkDisabled: "#8A8A8A",

  hairline: "#D1D1D6",

  screenRow: "#FFFFFF",
  screenRowAlt: "#F7F7F8",
  screenDivider: "#E5E5EA",

  white: "#FFFFFF",
  black: "#000000",
  transparent: "transparent",
} as const;

/** Quick-pick swatches shown above the HSV picker for the click wheel color. */
export const WHEEL_COLOR_PRESETS: string[] = [
  "#FFFFFF",
  "#3A3A3C",
  "#C7C7CC",
  "#A855F7",
  "#F5A623",
] as const;

/** Geometry of the pod, as fractions of body width. See design.md §4. */
export const POD_METRICS = {
  /** width / height */
  bodyAspect: 0.585,
  bodyRadius: 26,

  displayInsetX: 0.065,
  displayInsetTop: 0.05,
  /** display width / display height — 0.946 makes the display ~42.5% of a
   * standard 390-wide phone's screen height, matching preview/home.html. */
  displayAspect: 0.946,
  displayRadius: 8,

  wheelDiameter: 0.62,
  /** As a fraction of the wheel diameter, not of the body. */
  wheelCenterRatio: 0.34,
} as const;
