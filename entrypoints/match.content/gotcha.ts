import type { IGameData } from "@/utils/game-data-storage";
import type { CardInfo, CardSeat } from "@/utils/player-cards";

import { addStyles, removeStyles } from "@/utils";
import { AutodartsToolsGameData } from "@/utils/game-data-storage";
import { SELECTORS, anyOf } from "@/utils/selectors";
import { dartFor } from "@/utils/checkout";
import { assignCards } from "@/utils/player-cards";

/**
 * Gotcha Helper — name the dart that resets the player who is ahead.
 *
 * In Gotcha you count up to the target, and landing exactly on another player's
 * score sends them back to zero. So the number worth knowing is not your own
 * score, it is the gap: this puts that gap on every player who is ahead of
 * whoever is throwing, written as the dart that closes it — "T20", "D11",
 * "BULL" — or as "+37" when no single dart can.
 *
 * v1 mounted a Vue app inside each player's score element. The rebuilt cards
 * are React and are rebuilt on every dart, so nothing is inserted here: the
 * value goes on the card as an attribute and CSS draws it as generated content,
 * styled to match the checkout chips the site itself puts in that spot in X01.
 * A re-render can drop the attribute, never the rule, so putting it back is one
 * cheap write.
 */
const HINT_ATTR = "data-adt-gotcha";
const STYLE_ID = "gotcha";

/**
 * The site's own checkout chip, matched token for token:
 * `bg-black-70 rounded-lg h-8 px-3 font-number text-xl leading-none uppercase`,
 * in the `left-3` column it reserves for them, where the eye already looks for
 * "throw this". The custom properties are the site's, so a palette change
 * carries.
 */
const STYLES = `
  [${HINT_ATTR}]::after {
    content: attr(${HINT_ATTR});
    position: absolute;
    left: 0.75rem;
    top: 0;
    bottom: 0;
    margin: auto 0;
    height: 2rem;
    padding: 0.25rem 0.75rem 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 0.5rem;
    background: var(--color-black-70, #292c33);
    color: var(--color-black-05, #f7f8fa);
    font-family: var(--font-number, inherit);
    font-size: 1.25rem;
    line-height: 1;
    text-transform: uppercase;
    pointer-events: none;
  }
`;

/** Every player's score card, full or small, in whichever layout the site draws. */
const CARDS = anyOf(SELECTORS.match.scoreCard);
const SMALL_CARD = anyOf(SELECTORS.match.smallScoreCard);

let gameDataWatcherUnwatch: (() => void) | undefined;
let reapplyObserver: MutationObserver | null = null;
let frame = 0;
/** Counts starts and removals, so that a start overtaken by either gives up: see {@link gotcha}. */
let generation = 0;

/**
 * What the cards are written from, kept so that a change of the page alone can
 * write them again: the players in this leg's throwing order, each one's hint
 * (`null` for nothing to show), and whoever is up.
 */
let shown: { players: readonly CardSeat[]; hints: Array<string | null>; up: number } | null = null;

/**
 * Reads the game data, then draws and watches. A start that a removal or
 * another start overtook while it read gives up: leaving a match as it loaded
 * ran it on after its removal, watching the whole page for nothing.
 */
export async function gotcha() {
  console.log("Autodarts Tools: Gotcha Helper");

  const run = ++generation;
  const gameData = await AutodartsToolsGameData.getValue();
  if (run !== generation) return;

  addStyles(STYLES, STYLE_ID);
  render(gameData);

  gameDataWatcherUnwatch?.();
  gameDataWatcherUnwatch = AutodartsToolsGameData.watch(render);
}

export function gotchaOnRemove() {
  console.log("Autodarts Tools: Gotcha Helper removed!");
  generation++;
  gameDataWatcherUnwatch?.();
  gameDataWatcherUnwatch = undefined;
  reapplyObserver?.disconnect();
  reapplyObserver = null;
  cancelAnimationFrame(frame);
  frame = 0;
  shown = null;
  clear();
  removeStyles(STYLE_ID);
}

function render(gameData: IGameData): void {
  const match = gameData?.match;
  const scores = match?.gameScores;

  // Every other variant, and the moment a leg is won, has nothing to catch.
  if (!match || match.variant !== "Gotcha" || !scores || (match.gameWinner ?? -1) >= 0) {
    shown = null;
    clear();
    return;
  }

  const throwing = scores[match.player] ?? 0;
  shown = {
    players: match.players ?? [],
    hints: scores.map(score => (score - throwing > 0 ? dartFor(score - throwing) : null)),
    up: match.player,
  };

  apply();
  watchDom();
}

/**
 * Write each player's hint on the cards that show them, and only where it
 * changed.
 *
 * The hints follow `match.players`, which the site puts in throwing order every
 * leg. The cards don't: the wide and sidebar layouts keep them in seat order,
 * and the stacked one puts a big card for whoever is up after its top bar. So a
 * card is matched to its player by the name it shows (utils/player-cards.ts),
 * never by where it is. By position, every hint sat one card further along from
 * the second leg on (#274), and the sidebar, one big card among small ones,
 * showed none at all.
 *
 * A phone's top bar with four players or more gets none. It is a carousel then,
 * with one cell more than there are players, whoever threw before the player up
 * shown at both ends, and its cells are too narrow for a chip beside the score:
 * at 430 px wide each is 129 px, and the chip sat on the digits. 3.4.0 drew
 * nothing there either. With three players or fewer a phone draws one cell or
 * card per player, no carousel, and each gets its chip as in 3.4.0, though
 * there too the chip covers part of the score (measured on 3 December 2026).
 */
function apply(): void {
  if (!shown) return;
  const { players, hints, up } = shown;
  const cards = [ ...document.querySelectorAll<HTMLElement>(CARDS) ];
  const infos = cards.map(cardInfo);
  const seats = assignCards(infos, players, up);
  const carousel = infos.filter(card => card.small).length > players.length;

  cards.forEach((card, index) => {
    const hint = carousel && infos[index].small ? null : (hints[seats[index]] ?? null);

    if (hint === null) card.removeAttribute(HINT_ATTR);
    else if (card.getAttribute(HINT_ATTR) !== hint) card.setAttribute(HINT_ATTR, hint);
  });

  // A node that stopped being a card, left in the page, would go on showing its chip.
  for (const stale of document.querySelectorAll<HTMLElement>(`[${HINT_ATTR}]`)) {
    if (!cards.includes(stale)) stale.removeAttribute(HINT_ATTR);
  }
}

/** What {@link assignCards} reads off a card: the name it shows, and whether it is a small one. */
function cardInfo(card: HTMLElement): CardInfo {
  return {
    name: card.querySelector(SELECTORS.match.playerName[0])?.textContent ?? "",
    small: card.matches(SMALL_CARD),
  };
}

/**
 * Put the hints back whenever the page changes under them. React rebuilds the
 * cards between game-data updates (a dart landing, the timer, the viewer
 * count) and takes our attribute with them. The layout changes when the window
 * is resized or a tablet turned, with no dart thrown. And the stacked top bar
 * keeps its cells and writes other names into them, which changes text and
 * nothing else. So the whole body is watched, text included. Setting an
 * attribute is neither, so this cannot retrigger itself.
 */
function watchDom(): void {
  if (reapplyObserver) return;

  reapplyObserver = new MutationObserver(schedule);
  reapplyObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
}

/** {@link apply}, once a frame at most. */
function schedule(): void {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    apply();
  });
}

function clear(): void {
  for (const el of document.querySelectorAll(`[${HINT_ATTR}]`)) el.removeAttribute(HINT_ATTR);
}
