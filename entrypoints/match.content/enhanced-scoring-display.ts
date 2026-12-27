import type { IGameData } from "@/utils/game-data-storage";
import type { IThrow } from "@/utils/websocket-helpers";

import { addStyles, removeStyles } from "@/utils";
import { SIZE_DEFAULT, SIZE_STEP, SUGGESTION_SIZE_DEFAULT, largestFitting, sizeOf, suggestionColorOf, suggestionSizeOf } from "@/utils/enhanced-scoring-display";
import { AutodartsToolsGameData } from "@/utils/game-data-storage";
import { SELECTORS } from "@/utils/selectors";
import { AutodartsToolsConfig } from "@/utils/storage";

/**
 * Enhanced Scoring Display — show what each dart was worth, not just where it landed.
 *
 * The rebuilt bar prints the notation only: "T20", "BULL", "S3". This puts the
 * points above it in large type and drops the notation to a caption, and makes
 * the turn total match.
 *
 * v1 rewrote the slots' innerHTML. That is not an option here — the bar is
 * React and rebuilds those nodes on every dart — so nothing in the page is
 * touched at all. The values go into a stylesheet as generated content, keyed
 * on each slot's position, and the sheet is rewritten whenever the turn
 * changes. React has nothing to undo.
 *
 * Keyed on position means keyed on the slots that have a dart in them: the
 * remaining slots carry the site's checkout suggestion for the darts still to
 * come. Those keep the site's own look unless the settings give the
 * suggestion a size or a colour of its own: a route in the site's green is
 * hard to read from the oche, and keyed on the slots after the darts thrown,
 * a colour of its own also tells it apart from them at a glance.
 *
 * Size draws all of it larger: every font by the same factor, and the bar
 * taller to hold it, as the cells are 72 px tall and the bar cuts off what
 * leaves them. The total's cell widens by as much, which the slots' box gives
 * up. At 100 % the sheet is the one drawn before there was a size, and
 * nothing is measured.
 *
 * Above 100 % the bar may have no room for the size asked for: a smaller
 * window, Darts Zoom's strip above the board, or the board itself, which the
 * site shrinks as the bar grows taller, narrowing the bar with it. So the
 * largest size up to it that the bar, as it stands, has room for is drawn
 * (roomFor). The bar is measured once its slots' box has held its size for a
 * moment, after every change: the site lays it out anew a little after one,
 * and a size given up for a box measured in between would be gone for the rest
 * of the match. The size only shrinks that way. It grows back only on a window
 * resize: grown on room alone, it see-saws, since a shorter bar gets its room
 * back as soon as it shrinks.
 */
const STYLE_ID = "enhanced-scoring-display";

/** The turn total's font at 100 %, in rem. */
const TOTAL_REM = 2.6;
/** The notation's font at 100 %, as a caption under the value, in rem. */
const NOTATION_REM = 0.8;
/** A dart's value's font at 100 %, in rem. */
const VALUE_REM = 1.9;
/** How much a scored slot is scaled, value and caption together. */
const CELL_SCALE = 1.5;
/** The site's cells: `h-18` tall, and the total's `max-w-25` wide, in rem. */
const CELL_HEIGHT_REM = 4.5;
const CELL_WIDTH_REM = 6.25;

/**
 * The widest a dart's value is, in em: "20", in the site's number face at the
 * value's weight (measured on 2 December 2026). Every value is one or two
 * digits, and the bar is judged by the widest one, so that the size doesn't
 * change from visit to visit.
 */
const VALUE_WIDTH_EM = 1.18;
/**
 * The least room between two values: a word's space, a quarter of their type.
 * Less, and three values read as one number from the oche.
 */
const GAP_EM = 0.25;
/** The least room between a value and the edge of the slots' box, in px. */
const EDGE_PX = 4;
/**
 * How long the slots' box has to hold its size before it is measured, and a
 * window resize to have stopped before the size asked for is drawn again, in ms.
 */
const SETTLE_MS = 200;

interface Scored { nth: number; points: number }

let gameDataWatcherUnwatch: (() => void) | undefined;
/** The size the settings ask for, in percent. */
let wanted = SIZE_DEFAULT;
/** The size drawn: `wanted`, or less where the bar has no room for it. */
let size = SIZE_DEFAULT;
/** The darts of the turn last drawn. */
let scored: Scored[] = [];
/** How many darts of the turn last drawn were thrown: the slots after them hold the suggestion. */
let thrown = 0;
/** The suggestion's size in percent, and its colour, or empty for the site's own. */
let suggestionSize = SUGGESTION_SIZE_DEFAULT;
let suggestionColor = "";
let barObserver: ResizeObserver | undefined;
let observedBox: Element | undefined;
let fitTimer: ReturnType<typeof setTimeout> | undefined;
let resizeTimer: ReturnType<typeof setTimeout> | undefined;
/** Counts starts and removals, so that a start overtaken by either gives up: see {@link enhancedScoringDisplay}. */
let generation = 0;

/**
 * Reads the config and the game data, then draws and watches. A start that a
 * removal or another start overtook while it read gives up: leaving a match as
 * it loaded ran it on after its removal, and with two starts at once the bar
 * could end up watched by nobody, its narrowing never followed.
 */
export async function enhancedScoringDisplay() {
  console.log("Autodarts Tools: Enhanced Scoring Display");

  const run = ++generation;
  const [ config, gameData ] = await Promise.all([ AutodartsToolsConfig.getValue(), AutodartsToolsGameData.getValue() ]);
  if (run !== generation) return;

  stopFitting();
  wanted = sizeOf(config?.enhancedScoringDisplay?.size);
  size = wanted;
  suggestionSize = suggestionSizeOf(config?.enhancedScoringDisplay?.suggestionSize);
  suggestionColor = suggestionColorOf(config?.enhancedScoringDisplay?.suggestionColor);
  if (wanted > SIZE_DEFAULT) {
    barObserver = new ResizeObserver(fitSoon);
    window.addEventListener("resize", onResize);
  }

  render(gameData);

  gameDataWatcherUnwatch?.();
  gameDataWatcherUnwatch = AutodartsToolsGameData.watch(render);
}

export async function enhancedScoringDisplayOnRemove() {
  console.log("Autodarts Tools: Enhanced Scoring Display removed!");
  generation++;
  gameDataWatcherUnwatch?.();
  gameDataWatcherUnwatch = undefined;
  stopFitting();
  removeStyles(STYLE_ID);
}

function render(gameData: IGameData): void {
  const turn = gameData?.match?.turns?.[0];

  // Only the slots holding a dart that has been thrown. The slots after those
  // hold the site's checkout suggestion for the darts still to come — same
  // elements, different meaning — and restyling them shrank the site's own
  // suggestion to caption size.
  thrown = turn?.throws?.length ?? 0;
  scored = ((turn?.throws ?? []) as IThrow[])
    .map((thrown, index) => ({ nth: index + 1, points: pointsOf(thrown.segment?.name ?? "") }))
    .filter((entry): entry is Scored => entry.points !== null);

  // A dart doesn't change the bar's room, so it measures nothing: the box, if
  // new, is measured once it has held its size (fitSoon, through the observer).
  draw(size);
  if (wanted > SIZE_DEFAULT) observeBar();
}

/** Writes the stylesheet for the turn last rendered, at `at` percent. */
function draw(at: number): void {
  const scale = at / 100;
  const rem = (value: number) => `${+(value * scale).toFixed(4)}rem`;
  const slot = SELECTORS.match.dartSlots[0];
  const total = SELECTORS.match.turnTotal[0];

  const rules = [ `
    ${total} > span {
      font-size: ${rem(TOTAL_REM)} !important;
      font-weight: 800 !important;
    }
  ` ];

  if (at > SIZE_DEFAULT) {
    rules.push(`
      /* taller, all of the bar's cells at once, and the bar with them */
      ${slot}, ${total} {
        height: ${rem(CELL_HEIGHT_REM)} !important;
      }
      ${total} {
        max-width: ${rem(CELL_WIDTH_REM)} !important;
      }
    `);
  }

  if (scored.length) {
    // Each of these has to carry its own suffix. `a, b::before` attaches the
    // pseudo-element to `b` only, and `a` quietly takes the rule itself — which
    // is how the first slot ended up scaled as a whole cell.
    const slots = scored.map(entry => `${slot}:nth-child(${entry.nth})`).join(", ");
    const values = scored.map(entry => `${slot}:nth-child(${entry.nth})::before`).join(", ");
    const notation = scored.map(entry => `${slot}:nth-child(${entry.nth}) > span:not([aria-hidden="true"])`).join(", ");

    rules.push(`
      /*
       * Stack the value over the notation; ::before is the first flex item.
       *
       * The whole cell is scaled rather than just the number: a transform does
       * not lay out, so the slot keeps its size and the ones beside it stay
       * where they are — the turn bar spaces them well apart enough to take it.
       */
      ${slots} {
        flex-direction: column !important;
        justify-content: center !important;
        gap: 0 !important;
        line-height: 1 !important;
        transform: scale(${CELL_SCALE});
      }
      /* the notation the site prints becomes the caption */
      ${notation} {
        font-size: ${rem(NOTATION_REM)} !important;
        opacity: 0.65;
      }
      ${values} {
        font-size: ${rem(VALUE_REM)};
        font-weight: 800;
        line-height: 1;
      }
    `);

    for (const entry of scored) {
      rules.push(`${slot}:nth-child(${entry.nth})::before { content: "${entry.points}"; }`);
    }
  }

  rules.push(...suggestionRules(slot));

  addStyles(rules.join("\n"), STYLE_ID);
}

/**
 * The suggestion's own size and colour, on the slots after the darts thrown.
 * The same `nth-child` key as the darts' rules, so it outranks the Colors
 * feature's text colour on the bar. Scaled rather than resized, as the darts
 * are, so the slots beside it stay where they are.
 */
function suggestionRules(slot: string): string[] {
  const rules: string[] = [];
  const text = SELECTORS.match.checkoutSuggestion[0];
  const chip = SELECTORS.match.checkoutChip[0];
  const chipColumnParent = SELECTORS.match.checkoutChipsCard[0];
  const open = thrown < 3 ? `${slot}:nth-child(n+${thrown + 1})` : "";

  if (suggestionSize > SUGGESTION_SIZE_DEFAULT) {
    const scale = suggestionSize / 100;
    if (open) {
      rules.push(`
        ${open} {
          transform: scale(${scale});
          font-weight: 800 !important;
        }
      `);
    }
    // The chips on the card are laid out in a column, so they are resized
    // rather than scaled, or they would run into each other: the site's
    // 2 rem chip and 1.25 rem type, times the size.
    rules.push(`
      ${chip} {
        height: ${+(2 * scale).toFixed(3)}rem !important;
        font-size: ${+(1.25 * scale).toFixed(3)}rem !important;
        padding-inline: ${+(0.75 * scale).toFixed(3)}rem !important;
        font-weight: 800 !important;
      }
      /* the card centres its name and score over its whole width, the
         chips' column laid over its left edge: a margin on the name and
         score moves them clear of the larger chips. Not padding on the box
         itself: that is the container the site measures to show the chips
         at all (@[340px]), and they vanished */
      ${chipColumnParent} > div.flex-1 {
        margin-left: ${+(3 * scale).toFixed(3)}rem !important;
      }
    `);
  }
  if (suggestionColor) {
    /* the site draws the route as gradient text, clipped to the glyphs over a
       transparent colour, so the text's own fill is what shows */
    const targets = [ text, `${text} *` ];
    if (open) targets.push(open, `${open} *`, `${open}::before`, `${open}::after`, `${open} *::before`, `${open} *::after`);
    rules.push(`
      ${targets.join(", ")} {
        color: ${suggestionColor} !important;
        -webkit-text-fill-color: ${suggestionColor} !important;
        fill: ${suggestionColor} !important;
        background-image: none !important;
      }
    `);
  }
  return rules;
}

/**
 * Draws the largest size, up to the one drawn now, that the bar has room for.
 * Never a larger one: see {@link onResize}.
 */
function fit(): void {
  if (size <= SIZE_DEFAULT || roomFor(size)) return;
  const from = size;
  size = largestFitting(size - SIZE_STEP, (candidate) => {
    draw(candidate);
    return roomFor(candidate);
  });
  draw(size);
  console.log(`Autodarts Tools: Enhanced Scoring Display has no room for ${from} %, draws ${size} %`);
}

/**
 * Whether the bar has room for `at` percent, as drawn now: every value, at the
 * widest a value is, clear of the next by {@link GAP_EM} and of the slots'
 * box's edges by {@link EDGE_PX}, beyond which the box cuts it off. A value is
 * drawn at its slot's centre, which the slot's scale leaves where it is. A bar
 * not laid out, or not there (the narrow layouts have no such slots), has room.
 */
function roomFor(at: number): boolean {
  const slots = [ ...document.querySelectorAll<HTMLElement>(SELECTORS.match.dartSlots[0]) ];
  const box = slots[0]?.parentElement?.getBoundingClientRect();
  if (!box?.width) return true;

  const rootPx = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const type = VALUE_REM * (at / 100) * rootPx * CELL_SCALE;
  const value = VALUE_WIDTH_EM * type;
  const centres = slots.map((slot) => {
    const { left, right } = slot.getBoundingClientRect();
    return (left + right) / 2;
  });

  if (centres[0] - value / 2 < box.left + EDGE_PX) return false;
  if (centres[centres.length - 1] + value / 2 > box.right - EDGE_PX) return false;
  return centres.every((centre, index) => index === 0 || centre - centres[index - 1] >= value + GAP_EM * type);
}

/** Watches the slots' box for a change of size, the one the site draws now. React may replace it. */
function observeBar(): void {
  const box = document.querySelector(SELECTORS.match.dartSlots[0])?.parentElement ?? undefined;
  if (box === observedBox) return;
  if (observedBox) barObserver?.unobserve(observedBox);
  observedBox = box;
  if (box) barObserver?.observe(box);
}

/**
 * Fits once the slots' box has held its size for {@link SETTLE_MS}, a moment's
 * narrower bar costing nothing, and watches the box drawn by then: React may
 * have replaced the one watched so far. Never in the observer's own callback,
 * which a size changed from there would call again.
 */
function fitSoon(): void {
  clearTimeout(fitTimer);
  fitTimer = setTimeout(() => {
    fitTimer = undefined;
    observeBar();
    fit();
  }, SETTLE_MS);
}

/**
 * A window resize gives the size asked for back, once it has stopped. This is
 * the only way the size grows: the bar's own box narrowing shrinks it, and a
 * shorter bar widens the box again (the site's board and Darts Zoom's strip
 * both give it back room). The bar may be a new one, the wide layout's after a
 * narrow one's, which fitSoon watches from then on.
 */
function onResize(): void {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    resizeTimer = undefined;
    size = wanted;
    draw(size);
    fitSoon();
  }, SETTLE_MS);
}

function stopFitting(): void {
  barObserver?.disconnect();
  barObserver = undefined;
  observedBox = undefined;
  clearTimeout(fitTimer);
  fitTimer = undefined;
  clearTimeout(resizeTimer);
  resizeTimer = undefined;
  window.removeEventListener("resize", onResize);
}

/**
 * Points for a segment name.
 *
 * "BULL" is 50 and "25" the outer ring; a miss is named M<number> and is worth
 * nothing, but still deserves the 0 rather than an empty slot.
 */
function pointsOf(name: string): number | null {
  const segment = name.trim().toUpperCase();
  if (!segment) return null;
  if (segment === "BULL") return 50;
  if (segment === "25") return 25;

  const match = segment.match(/^([SDTM])(\d{1,2})$/);
  if (!match) return null;

  const [ , bed, number ] = match;
  if (bed === "M") return 0;
  return Number(number) * (bed === "T" ? 3 : bed === "D" ? 2 : 1);
}
