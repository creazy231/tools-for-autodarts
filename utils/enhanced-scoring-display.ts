/**
 * Enhanced Scoring Display's Size: how large the score bar draws each dart's
 * points, their notation and the visit's total, in percent of the display's
 * standard size. The settings offer it, and the match screen draws it
 * (entrypoints/match.content/enhanced-scoring-display.ts).
 */

/** The standard size: what a new install and a config saved before there was a size start at. */
export const SIZE_DEFAULT = 100;

/**
 * The largest size the settings offer: what the score bar has room for at
 * 1920 × 1080, measured on 2 December 2026 once the site had resized its board
 * to the taller bar. At 220 % the widest dart values keep a word's space
 * between them, a quarter of their type; at 230 % they are 2 px short of it.
 * The taller the bar, the less room the site leaves its board and so the bar,
 * so each step up has less room than the last. A smaller window, or Darts
 * Zoom's close-ups, leaves less room still, and the match screen then draws the
 * largest size the bar has room for.
 */
export const SIZE_MAX = 220;

/** The settings' step, and the match screen's when it looks for a size the bar has room for. */
export const SIZE_STEP = 10;

/** A saved size as one the display can draw: a number from 100 to {@link SIZE_MAX}. Anything that isn't a number is 100. */
export function sizeOf(raw: unknown): number {
  if (typeof raw !== "number" || !Number.isFinite(raw)) return SIZE_DEFAULT;
  return Math.min(SIZE_MAX, Math.max(SIZE_DEFAULT, raw));
}

/**
 * The largest size, `wanted` or a step of {@link SIZE_STEP} below it, at which
 * `fits` holds. 100 % is the site's own look and is drawn whatever the room, so
 * it is never asked about. A size that fits is taken to mean that every smaller
 * one does too, which lets this ask a handful of times rather than once a step.
 */
export function largestFitting(wanted: number, fits: (size: number) => boolean): number {
  if (wanted <= SIZE_DEFAULT) return SIZE_DEFAULT;
  if (fits(wanted)) return wanted;

  // Counted in steps above 100: `fitting` fits (0 is 100 itself), `failing` doesn't.
  let fitting = 0;
  let failing = Math.ceil((wanted - SIZE_DEFAULT) / SIZE_STEP);
  while (failing - fitting > 1) {
    const middle = Math.floor((fitting + failing) / 2);
    if (fits(SIZE_DEFAULT + middle * SIZE_STEP)) fitting = middle;
    else failing = middle;
  }
  return SIZE_DEFAULT + fitting * SIZE_STEP;
}

/**
 * The checkout suggestion: the site's own route for the darts still to come,
 * drawn in the slots after the ones thrown. Its size is a percentage of the
 * site's own, its colour a hex colour, or empty for the site's green.
 */
export const SUGGESTION_SIZE_DEFAULT = 100;
/** The largest suggestion size the settings offer: twice the site's, which the bar's 72 px cells still hold. */
export const SUGGESTION_SIZE_MAX = 200;
export const SUGGESTION_SIZE_STEP = 10;
/** What the colour field shows while the site's own colour is kept: the site's green, near enough. */
export const SUGGESTION_COLOR_SHOWN = "#3fdc94";

/** A saved suggestion size as one that can be drawn: a number from 100 to {@link SUGGESTION_SIZE_MAX}. Anything that isn't a number is 100. */
export function suggestionSizeOf(raw: unknown): number {
  if (typeof raw !== "number" || !Number.isFinite(raw)) return SUGGESTION_SIZE_DEFAULT;
  return Math.min(SUGGESTION_SIZE_MAX, Math.max(SUGGESTION_SIZE_DEFAULT, raw));
}

/** A saved suggestion colour as one that can be drawn: `#rrggbb`, or empty for the site's own. */
export function suggestionColorOf(raw: unknown): string {
  return typeof raw === "string" && /^#[0-9a-f]{6}$/i.test(raw) ? raw : "";
}
