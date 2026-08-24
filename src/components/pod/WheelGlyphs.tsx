import Svg, { Path, Rect } from "react-native-svg";

type GlyphProps = { size: number; color: string };

/**
 * Wheel labels as vector paths rather than text. Unicode transport glyphs (⏮ ⏭ ⏯)
 * font-fall-back inconsistently across platforms and render as tofu on some Android
 * builds and in the web preview; paths always look the same.
 */

export function MenuGlyph({ size, color }: GlyphProps) {
  const bar = size * 0.12;
  const gap = size * 0.28;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {[0, 1, 2].map((i) => (
        <Rect
          key={i}
          x={size * 0.15}
          y={size * 0.5 - gap + i * gap - bar / 2}
          width={size * 0.7}
          height={bar}
          rx={bar / 2}
          fill={color}
        />
      ))}
    </Svg>
  );
}

export function NextGlyph({ size, color }: GlyphProps) {
  const s = size;
  return (
    <Svg width={s} height={s} viewBox="0 0 24 24">
      <Path d="M4 5.5v13l9-6.5-9-6.5z" fill={color} />
      <Path d="M13 5.5v13l7-6.5-7-6.5z" fill={color} />
      <Rect x="20" y="5" width="2.2" height="14" rx="1.1" fill={color} />
    </Svg>
  );
}

export function PrevGlyph({ size, color }: GlyphProps) {
  const s = size;
  return (
    <Svg width={s} height={s} viewBox="0 0 24 24">
      <Path d="M20 5.5v13l-9-6.5 9-6.5z" fill={color} />
      <Path d="M11 5.5v13l-7-6.5 7-6.5z" fill={color} />
      <Rect x="1.8" y="5" width="2.2" height="14" rx="1.1" fill={color} />
    </Svg>
  );
}

export function PlayPauseGlyph({ size, color }: GlyphProps) {
  const s = size;
  return (
    <Svg width={s} height={s} viewBox="0 0 24 24">
      <Path d="M3 4.5v15l11-7.5-11-7.5z" fill={color} />
      <Rect x="16" y="4.5" width="2.6" height="15" rx="1.3" fill={color} />
      <Rect x="20.2" y="4.5" width="2.6" height="15" rx="1.3" fill={color} />
    </Svg>
  );
}

export function PlayGlyph({ size, color }: GlyphProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M6 4v16l13-8-13-8z" fill={color} />
    </Svg>
  );
}

export function PauseGlyph({ size, color }: GlyphProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x="6" y="4" width="4" height="16" rx="1.4" fill={color} />
      <Rect x="14" y="4" width="4" height="16" rx="1.4" fill={color} />
    </Svg>
  );
}

export function ShuffleGlyph({ size, color }: GlyphProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M16 4l4 3.5-4 3.5V9h-2.2c-1.5 0-2.4.8-3.4 2.2l-.7 1c-1.3 1.9-2.6 3.3-5.2 3.3H3v-2h1.5c1.6 0 2.4-.8 3.4-2.2l.7-1C9.9 8.4 11.2 7 13.8 7H16V4z"
        fill={color}
      />
      <Path
        d="M16 13l4 3.5-4 3.5v-2h-2.2c-1.9 0-3.2-.9-4.3-2.3l1.3-1.8c.9 1.2 1.6 2.1 3 2.1H16v-3z"
        fill={color}
      />
      <Path
        d="M3 7h1.5c1.9 0 3.2.9 4.3 2.3L7.5 11.1C6.6 9.9 5.9 9 4.5 9H3V7z"
        fill={color}
      />
    </Svg>
  );
}

export function RepeatGlyph({ size, color }: GlyphProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M7 6h10v-2l4 3.5-4 3.5v-2H7c-1.1 0-2 .9-2 2v1H3v-1c0-2.8 2.2-5 4-5z"
        fill={color}
      />
      <Path
        d="M17 18H7v2l-4-3.5L7 13v2h10c1.1 0 2-.9 2-2v-1h2v1c0 2.8-2.2 5-4 5z"
        fill={color}
      />
    </Svg>
  );
}

export function ChevronGlyph({ size, color }: GlyphProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M9 5l7 7-7 7"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}
