/**
 * Numbers for a settings field: on the step's grid and inside the limits.
 *
 * The grid starts at the minimum, as a number input's own does. Float steps
 * leave tails (three tenths are 0.30000000000000004), so a result is cut to
 * the decimal places of the step and the minimum, and "on the grid" allows
 * for the tail.
 */
export interface NumberLimits {
  min?: number;
  max?: number;
  step?: number;
}

function places(value: number): number {
  const text = String(value);
  const dot = text.indexOf(".");
  return dot === -1 ? 0 : text.length - dot - 1;
}

/** The nearest number on the step's grid, then inside the limits. */
export function snapNumber(value: number, { min, max, step = 1 }: NumberLimits): number {
  const base = min ?? 0;
  const snapped = step > 0 ? base + Math.round((value - base) / step) * step : value;
  const clamped = Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min ?? Number.NEGATIVE_INFINITY, snapped));
  return Number(clamped.toFixed(Math.max(places(step), places(base))));
}

/** Whether a number is already what snapNumber would make it: in range and on the grid. */
export function onStep(value: number, limits: NumberLimits): boolean {
  return Number.isFinite(value) && Math.abs(snapNumber(value, limits) - value) < 1e-9;
}

/**
 * A countdown's length in seconds, as its settings field allows it: one at
 * least.
 *
 * Automatic Next Leg and Auto Next Player on Takeout took their seconds from a
 * free text field until 3.1.0, which stored an emptied field as 0, and 2.x
 * counted such a countdown down as a second all the same. Since 3.0.4 a
 * countdown of 0 is never started (see
 * entrypoints/match.content/button-countdown.ts), and since 3.1.0 the field
 * starts at 1 — but a 0 saved before then came through as it was and switched
 * the feature off without a word (#276). It is the second it always meant. A
 * value that is not a number at all is the feature's default.
 */
export function countdownSeconds(value: unknown, fallback: number): number {
  const numeric = typeof value === "number" || (typeof value === "string" && value.trim() !== "");
  const seconds = numeric ? Number(value) : Number.NaN;
  return Number.isFinite(seconds) ? Math.max(1, seconds) : fallback;
}
