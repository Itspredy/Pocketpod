import type { WheelZone } from "@/types";

/** Degrees of finger travel around the ring that equal one selection step. */
export const DEGREES_PER_TICK = 18;

export type WheelGeometry = {
  /** Wheel centre in the same coordinate space as the touch. */
  cx: number;
  cy: number;
  outerRadius: number;
  centerRadius: number;
};

/**
 * Angle of (x, y) about the wheel centre, in degrees.
 *
 * 0° points UP (12 o'clock) and angles increase CLOCKWISE, which is how a user
 * describes a click wheel. Screen y grows downward, so the vertical component is
 * negated to get a conventional "up is zero" bearing.
 *
 * Returns a value in [0, 360).
 */
export function angleFromCenter(
  x: number,
  y: number,
  cx: number,
  cy: number
): number {
  const dx = x - cx;
  const dy = cy - y; // flip: screen-down is negative bearing
  const deg = (Math.atan2(dx, dy) * 180) / Math.PI;
  return (deg + 360) % 360;
}

/**
 * Signed shortest rotation from `from` to `to`, in (-180, 180].
 * Positive is clockwise.
 *
 * This exists because the naive `to - from` produces a ~359° jump whenever the
 * finger crosses the 0°/360° seam at the top of the wheel, which sends the
 * selection rocketing to the opposite end of the list. Normalising into the
 * half-open range is the whole fix.
 */
export function deltaAngle(from: number, to: number): number {
  let d = (to - from) % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

/** Squared distance — avoids a sqrt in the hit test. */
function dist2(x: number, y: number, cx: number, cy: number): number {
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy;
}

/**
 * Which control a touch at (x, y) hit.
 *
 * - inside the centre disc  → "center"
 * - on the ring             → one of four 90° sectors, rotated so each label
 *                             (≡ ⏮ ⏭ ⏯) sits at the middle of its sector
 * - outside the wheel       → null
 */
export function zoneForTouch(
  x: number,
  y: number,
  g: WheelGeometry
): WheelZone | null {
  const d2 = dist2(x, y, g.cx, g.cy);

  if (d2 <= g.centerRadius * g.centerRadius) return "center";
  if (d2 > g.outerRadius * g.outerRadius) return null;

  const a = angleFromCenter(x, y, g.cx, g.cy);
  // Shift by 45° so sector 0 spans 315°..45° — i.e. centred on the ≡ label at 0°.
  const sector = Math.floor(((a + 45) % 360) / 90);
  switch (sector) {
    case 0:
      return "menu"; // top
    case 1:
      return "next"; // right
    case 2:
      return "playPause"; // bottom
    default:
      return "prev"; // left
  }
}

export type TickAccumulator = {
  /** Angle of the last processed sample. */
  lastAngle: number;
  /** Sub-tick rotation carried forward between samples. */
  residual: number;
};

export function createAccumulator(startAngle: number): TickAccumulator {
  return { lastAngle: startAngle, residual: 0 };
}

/**
 * Feed a new touch angle in; get back how many whole selection steps it produced
 * and the accumulator to use for the next sample.
 *
 * Residual rotation is carried, not discarded, so a slow drag still accumulates into
 * a tick instead of being rounded away sample after sample.
 */
export function accumulateTicks(
  acc: TickAccumulator,
  angle: number,
  degreesPerTick: number = DEGREES_PER_TICK
): { ticks: number; next: TickAccumulator } {
  const delta = deltaAngle(acc.lastAngle, angle);
  const total = acc.residual + delta;
  const ticks = Math.trunc(total / degreesPerTick);
  return {
    ticks,
    next: { lastAngle: angle, residual: total - ticks * degreesPerTick },
  };
}

/**
 * Move a selection index by `delta` within `length`, clamping at both ends.
 *
 * Deliberately clamps rather than wraps: when scrubbing fast through a long list,
 * silently teleporting from the last item to the first is disorienting.
 */
export function moveSelection(
  index: number,
  delta: number,
  length: number
): number {
  if (length <= 0) return 0;
  const next = index + delta;
  if (next < 0) return 0;
  if (next > length - 1) return length - 1;
  return next;
}
