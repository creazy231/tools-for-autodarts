import { followPictures } from "./board-pictures";

import type { IBoard } from "@/utils/board-data-storage";
import type { IGameData } from "@/utils/game-data-storage";
import type { IThrow } from "@/utils/websocket-helpers";
import type { IConfig } from "@/utils/storage";
import type { PictureFeed } from "./board-pictures";

import { addStyles, removeStyles } from "@/utils";
import { AutodartsToolsBoardData } from "@/utils/board-data-storage";
import { AutodartsToolsGameData } from "@/utils/game-data-storage";
import { AutodartsToolsConfig, defaultConfig } from "@/utils/storage";
import { getUserIdFromToken } from "@/utils/helpers";
import { imageReady } from "@/utils/image-ready";
import { wasThrown } from "@/utils/thrown";
import { keepBoardView, viewOwner } from "./board-view";
import type { BoardView } from "./board-view";
import { dressBoardCopy } from "./board-skins";
import { SELECTORS, qs } from "@/utils/selectors";
import { LAYERS } from "@/utils/layers";
import { TEAMS_PILL_TAG } from "@/utils/teams";

/**
 * Darts Zoom — a close-up of where each dart of the current visit landed.
 *
 * The rebuilt site draws its dartboard as four stacked inline SVGs rather than
 * as an image, which is better than what v1 had to work with: a clone of it
 * zooms without going soft, and it carries the site's own hit highlight, so the
 * close-up matches the board on screen exactly. A copy costs well under a
 * millisecond, so each dart gets its own.
 *
 * With a board attached the site shows a camera instead, and swaps a fresh
 * picture onto it a moment after each dart is scored. Those pictures are the
 * camera modes, and they are the one part of this that needs real hardware.
 * The picture that follows a dart is kept against that dart's id — see
 * {@link frames} — and the dart's tile waits for it, so a tile can only ever
 * show a picture taken after its own dart landed. When none comes, or the mode
 * is "image", the cloned board stands in; if even that is gone, the extension's
 * own board.png does.
 *
 * The mode is the same choice Board View offers — camera 1, 2, 3 or the drawn
 * board — because it decides what the board itself shows: the frames are taken
 * off whatever picture is up, so the board has to be on the camera you asked
 * for. See board-view.ts, which presses the site's own button until it is.
 *
 * Unless *Keep the board drawn* is on (#265). The board then stays on the drawn
 * one, and the camera's pictures come over a connection of Darts Zoom's own
 * instead, for the board of the player up — see board-pictures.ts. They are the
 * very pictures the site would have shown, and go to their darts the same way.
 *
 * v1 mounted a Vue app and, for the centre position, cloned `#ad-ext-turn` and
 * wrote zoom tiles into its children — a hook the rebuilt site does not emit,
 * around markup it rebuilds on every dart anyway. Everything here lives in
 * `body`, where React never looks.
 */
const HOST_ID = "adt-zoom";
const STYLE_ID = "zoom";
/**
 * Whatever has to be remeasured as the layout shifts goes in a sheet of its own.
 * Replacing a stylesheet restarts every animation it declares, so the tile
 * animations must not be in the one being rewritten.
 */
const LAYOUT_STYLE_ID = "zoom-layout";

/**
 * Where a throw's coordinates sit on the board, as a fraction of its width.
 *
 * The site reports coordinates against the double ring, `1.0` being its outer
 * edge, and draws that ring at 37.778% of the board's width from the middle.
 * Confirmed against three throws — T20, D6 and the bull — which land on this to
 * four decimal places. `+y` is up, so it is subtracted rather than added.
 */
const RING_FRACTION = 0.37778;

/**
 * The same edge in a camera frame, which is smaller. The boards normalise the
 * pictures they send to an older convention that puts the double ring's outer
 * edge at a third of the width — the site's `OLD_RADIUS`, `SIZE / 3`. The site
 * draws its board to `RADIUS`, the 37.778% above, and lays a frame under that
 * drawing by scaling it up by `RADIUS_SCALE`, the ratio of the two (1.1333); see
 * `liveFeedStyle` in its board component. A tile shows the frame as sent, so it
 * has to slide the dart by the smaller fraction — sliding by the larger one
 * carried every dart past the middle by 13% of its distance from the bull — and
 * is scaled up by the same ratio, so a camera tile shows as much board as a
 * drawn one at the same level.
 */
const FRAME_RING_FRACTION = 1 / 3;
const FRAME_SCALE = RING_FRACTION / FRAME_RING_FRACTION;

/**
 * How hard to zoom for each position, on top of the configured level.
 *
 * The level alone cannot mean the same thing everywhere: the board copy is as
 * wide as its tile, so the same scale magnifies in proportion to the tile. The
 * bottom strip is a third of the window per dart, where the level as written
 * showed barely three segments; scaled back it shows around two thirds of the
 * board's width. The top strip is a third of the throw display per dart — about
 * a third of that — and the level is taken as it is, which shows a third of the
 * board.
 *
 * Never below 1: under that the board would be narrower than the tile and sit in
 * a gap of its own.
 */
const POSITION_ZOOM = { top: 1, bottom: 0.5, board: 1 } as const;

/**
 * The longest a tile may be set to wait for the picture of its dart — see
 * {@link pictureWait}. Anything over that is a dart thrown long before its
 * close-up shows.
 */
const PICTURE_WAIT_MAX = 5000;
/** Marks a tile held back for its dart's picture — see {@link pictureWait}. */
const WAITING_ATTRIBUTE = "data-adt-waiting";

/**
 * The board events that each send one picture of the board that belongs to no
 * dart: the darts are out, and the board has reset. On a followed board on
 * 2026-10-02 every one of 399 such events was followed by a picture, as was
 * every one of 558 "Throw detected"s.
 */
const EMPTY_BOARD_EVENTS = new Set([ "Takeout finished", "Manual reset" ]);
/**
 * How long a picture announced by one of those events is expected, at the
 * least. Normally it is up within half a second, and on a slow connection
 * within as long as a dart's picture is waited for, so it is expected for twice
 * that when the wait is set longer. One that never comes, as when the site
 * moves on to another player's board first, must not take a dart's picture for
 * its own long after.
 */
const EMPTY_BOARD_TTL = 3000;

/**
 * The board position moves the board with the `scale` and `translate`
 * properties rather than with `transform`, because the site already uses
 * `transform` on one of the board's own layers — writing there would either
 * lose to it or, with `!important`, wipe it out. These compose with whatever
 * the site has instead of replacing it.
 *
 * They are pushed through custom properties on the root element: rewriting a
 * `<style>` element drops the rule for an instant, which cancels the transition
 * and makes the board snap back before it moves, and a variable on the root is
 * somewhere React never looks.
 */
const BOARD_SCALE = "--adt-zoom-board-scale";
const BOARD_TRANSLATE = "--adt-zoom-board-translate";

/**
 * Where the site's action bar sits, for the same reason — see
 * {@link actionBarStyles}. Pixels from the top left of the window.
 */
const BAR_X = "--adt-zoom-bar-x";
const BAR_Y = "--adt-zoom-bar-y";
/** Marks the bar mid-drag, which is only worth knowing to change the cursor. */
const DRAGGING_ATTRIBUTE = "data-adt-zoom-dragging";
/**
 * How far the pointer has to travel before a press on the bar is a drag rather
 * than a click.
 *
 * The bar is almost entirely the site's own buttons — undo, Next, the camera —
 * and they have to keep working, so a press is a click until this is passed and
 * the site's handler is only cut out once it is. Small enough that dragging
 * feels immediate, large enough to survive the wobble of a real click.
 */
const DRAG_THRESHOLD = 4;

const STYLES = `
  #${HOST_ID} {
    position: fixed;
    z-index: ${LAYERS.zoom};
    display: flex;
    gap: 0.5rem;
    pointer-events: none;
  }

  /*
   * Below the throw display and as wide as it is, a third of it per dart — the
   * same band through the board as the bottom strip, sized for the oche rather
   * than the desk. It began as a row of squares a few centimetres across, which
   * reads as three small tiles you cannot make out from where you throw. The
   * left and width are measured off the throw display in place(); these are the
   * fallbacks for a screen without one.
   */
  #${HOST_ID}[data-position="top"] {
    left: 20vw;
    width: 60vw;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    min-height: clamp(4.5rem, 14vh, 10rem);
  }

  #${HOST_ID}[data-position="top"] .adt-zoom-tile {
    width: 100%;
    height: clamp(4.5rem, 14vh, 10rem);
  }

  /* a strip across the foot of the window, a third of it per dart */
  #${HOST_ID}[data-position="bottom"] {
    left: 0;
    right: 0;
    bottom: 0;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    padding: 0 0.5rem 0.5rem;
    box-sizing: border-box;
    min-height: calc(clamp(4.5rem, 14vh, 10rem) + 0.5rem);
  }

  #${HOST_ID}[data-position="bottom"] .adt-zoom-tile {
    width: 100%;
    height: clamp(4.5rem, 14vh, 10rem);
  }

  .adt-zoom-tile {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    border-radius: calc(var(--radius, 0.625rem) + 4px);
    background: var(--color-black-90, #01040b);
    box-shadow: 0 0 0 1px rgb(247 248 250 / 15%);
  }

  #${HOST_ID}[data-position="top"] .adt-zoom-tile {
    animation: adt-zoom-fade 300ms ease-out;
  }

  /* the bottom strip rises into place from off the foot of the window */
  #${HOST_ID}[data-position="bottom"] .adt-zoom-tile {
    animation: adt-zoom-rise 320ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  /*
   * A tile waiting for its dart's picture keeps its place and shows nothing. Its
   * entrance plays when it has something to show. This comes after the two rules
   * above, which it has to beat.
   */
  #${HOST_ID} .adt-zoom-tile[${WAITING_ATTRIBUTE}] {
    visibility: hidden;
    animation: none;
  }

  /*
   * The copy of the board, moved so the dart sits in the middle.
   *
   * It is square and as wide as the tile, whatever shape the tile is. In the
   * bottom strip that means it overflows top and bottom and you see a wide band
   * through the board — the dart with the segments either side of it — rather
   * than a squashed board.
   */
  .adt-zoom-view {
    flex: none;
    width: 100%;
    aspect-ratio: 1;
    transform-origin: center;
  }

  .adt-zoom-view > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .adt-zoom-marker {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 0.6rem;
    height: 0.6rem;
    margin: -0.3rem 0 0 -0.3rem;
    border-radius: 50%;
    border: 1px solid #fff;
    background: rgb(96 165 250 / 80%);
  }

  @keyframes adt-zoom-fade {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  @keyframes adt-zoom-rise {
    from { opacity: 0; transform: translateY(100%); }
    to   { opacity: 1; transform: none; }
  }
`;

/**
 * Room for the bottom strip, taken out of the whole match area.
 *
 * The strip spans the window, so everything has to end above it — not just the
 * board. In the narrow landscape layout the player's panel is a full-height
 * column down the left, which shrinking the board alone left half-covered.
 * `main` is `overflow-hidden` with `h-full` children, so padding its foot takes
 * the lot with it. Its top is not touched: the throw display lives in there and
 * the top strip is positioned off it, which would chase its own tail.
 *
 * Taking the room is not free. The widest layout centres a side's player cards
 * in a column of their own, and centring splits any overflow evenly above and
 * below — where `main` clips it. Shrinking that column by the strip's height
 * therefore lifts its contents by half of it, and once the cards no longer fit,
 * what leaves at the top is the panel the site draws over the winning card:
 * the Next Leg and Next Set buttons, and there is no other way to start the
 * next leg. Six players in a short window was enough — the button sat 51px
 * above the window with the strip up and on screen without it.
 *
 * `safe` centring is the whole of the fix, and it is the site's own alignment
 * either way: it centres exactly as before for as long as the cards fit, and
 * falls back to the top edge the moment they do not, so what the site draws
 * over the first card of a side cannot be pushed up out of reach. A column
 * that was not already overflowing is left exactly as it was.
 */
function matchAreaStyles(clearance: number): string {
  return `
    ${SELECTORS.app.contentRoot[0]} {
      padding-bottom: ${clearance}px !important;
    }

    ${SELECTORS.match.playerColumn[0]} {
      justify-content: safe center !important;
    }
  `;
}

/**
 * Room for the top strip, taken out of the board.
 *
 * Only the board is in the way up there — the panels are beside it or above it
 * in every layout. The board is sized from a box pinned with `inset: 0`, so
 * pulling its top edge down shrinks the board and moves it clear. Its own child,
 * the flex box that centres the board, will not do: shrink that and the square
 * overflows it, moving without getting smaller.
 */
function boardRoomStyles(clearance: number): string {
  return `
    ${SELECTORS.match.boardStage[0]} {
      top: ${clearance}px !important;
    }
  `;
}

/**
 * The bottom strip needs the whole width, and the site puts its undo and Next
 * buttons there. Rather than cover them, the bar is moved to the empty space at
 * the top right — with CSS, so React keeps the element exactly where it thinks
 * it is and every handler on it still works. `w-full` has to go with it, or a
 * fixed element stretches to the viewport instead of to its buttons.
 *
 * The top right is only where it starts. The bar can be dragged anywhere in
 * the window from there — see {@link watchBarDrag} — because what is free space
 * on one screen is the scoreboard on another.
 *
 * Both corners are written through custom properties rather than into the rule
 * itself: a drag moves the bar with every pointer event, and rewriting a
 * `<style>` element that often drops its rules for an instant each time. The
 * properties go on the root element, where React never looks. See
 * {@link BOARD_SCALE} for the same reasoning on the board.
 */
function actionBarStyles(): string {
  return `
    ${SELECTORS.match.actionBar[0]} {
      position: fixed !important;
      left: var(${BAR_X}) !important;
      top: var(${BAR_Y}) !important;
      right: auto !important;
      bottom: auto !important;
      width: auto !important;
      min-width: 0 !important;
      margin: 0 !important;
      z-index: ${LAYERS.zoomTile};
      cursor: grab;
      touch-action: none;
    }

    ${SELECTORS.match.actionBar[0]}[${DRAGGING_ATTRIBUTE}] {
      cursor: grabbing;
      user-select: none;
    }
  `;
}

/**
 * The board's own contents, zoomed inside the circle it is already clipped to.
 * Its children are the layers — four SVGs, or the camera view when a board is
 * attached — all pinned to the same box, so one rule moves them together.
 */
const BOARD_STYLES = `
  ${SELECTORS.match.board[0]} > * {
    scale: var(${BOARD_SCALE}, 1);
    translate: var(${BOARD_TRANSLATE}, 0 0);
    transform-origin: center;
    transition: scale 400ms ease, translate 400ms ease;
  }
`;

let gameDataWatcherUnwatch: (() => void) | undefined;
/** The watch kept while the bull-off runs, and nothing else does — see {@link waitForMatch}. */
let bullOffWatcherUnwatch: (() => void) | undefined;
let stopKeepingBoardView: (() => void) | undefined;
let onReposition: (() => void) | null = null;
let layoutObserver: MutationObserver | undefined;
/** The throw display's size, which can change with no mutation at all: see {@link followSize}. */
let barSizeObserver: ResizeObserver | undefined;
let followedBar: Element | null = null;
let pictureObserver: MutationObserver | undefined;
let boardDataWatcherUnwatch: (() => void) | undefined;
let settle: ReturnType<typeof setTimeout> | undefined;
let host: HTMLElement | null = null;
let stopBarWatchers: (() => void) | undefined;
/** True while the pointer is moving the bar, so nothing else repositions it. */
let barDragging = false;
/** The bar's corner as last written, which is what a finished drag saves. */
let barPoint: { x: number; y: number } | null = null;
let resetTimer: ReturnType<typeof setTimeout> | undefined;
/**
 * Every dart the board has already been handed — zoomed in on, or passed over
 * as entered by hand — so that none of them can be zoomed in on twice.
 *
 * Keyed on the throw's own id, which is the one thing a correction leaves
 * alone: editing a dart rewrites its `segment` and its `coords`, and hands
 * every throw of the visit a fresh `createdAt`, but the id it landed with
 * stays. Anything read off where the dart is would therefore take a correction
 * for a new dart and zoom in on it all over again — and `activated`, which is
 * how the rest of the features know an edit when they see one, is no help
 * here: the corrected match arrives *after* it has gone back to -1.
 *
 * It is also what stops a redraw restarting the hold. The board lets go on a
 * timer, so without this any later update — a takeout, the other player's
 * board, a bot working through its visit — would zoom back in on a dart thrown
 * seconds ago.
 *
 * Ids are unique for the life of a match, so nothing leaves here until the
 * feature is torn down.
 */
const zoomed = new Set<string>();
/**
 * The camera picture taken as each dart of the visit landed, as an image of our
 * own, keyed on the throw's id.
 *
 * The site subscribes to pictures of the board being thrown at and swaps each
 * one onto its board as it comes: one per dart, a fraction of a second after
 * the match state that scores it, and two more once the darts are out. That
 * swap is the signal. The picture that appears after a dart is the picture of
 * it, and it is kept here against the dart's id the moment it does — see
 * {@link owed} for which dart that is. Only the darts of the visit in progress
 * are kept, and only an id can be looked up, so a tile shows the frame of its
 * own dart or nothing at all.
 *
 * This replaced a shared, positional list of the last six pictures that the
 * WebSocket handler had been filling on a timer after every board event, from
 * whichever board the event came. Tile `n` read position `n` of that list, and
 * once six pictures had gathered — two visits in — those were its three oldest,
 * so every tile showed a frame from a visit or two back, and with two boards
 * taking turns usually the other player's board.
 *
 * The picture is an `<img>` loaded from the site's blob URL, the way the site
 * loads its own, because the site revokes that URL when the next picture
 * arrives. An image already loaded keeps showing it, so a tile rebuilt after
 * that, for a correction say, still has it. It used to be read into a data URL
 * with `fetch`, which Safari does not allow an extension to do with a page's
 * blob URL. Every copy failed there, and every tile showed the board as it was
 * when the tile was drawn: the previous dart's picture.
 */
const frames = new Map<string, HTMLImageElement>();
/**
 * The darts still owed a picture, oldest first.
 *
 * Every dart that lands while the board shows a camera is followed by one
 * picture of it, in the order the darts landed. So the next picture to go up
 * belongs to the oldest dart still owed one. A dart is owed a picture from the
 * moment it is drawn here, and only from then, since anything already up was
 * taken before it.
 *
 * The exceptions are the board's pictures of itself, once the darts are out
 * and again as it resets. They come as the next player steps up, and on a
 * slow connection after that player's first dart, so the board's word that one
 * is coming is kept in {@link emptyBoards}, and the picture that answers it is
 * passed over.
 *
 * The version before this kept a picture that came with no dart to claim it
 * for half a second, in case its dart was still on its way here. The board's
 * picture of itself was such a picture. A first dart thrown inside that half
 * second took it: a close-up of the spot with no dart in it. Its own picture
 * came a moment later, found the dart already served and was dropped. A slower
 * connection made it common, and passed the mistake on to the darts after it.
 */
const owed = new Set<string>();
/**
 * When each picture of the board, rather than of a dart, was announced, oldest
 * first, until it is up — see {@link EMPTY_BOARD_EVENTS}.
 */
let emptyBoards: number[] = [];
/** Tiles held back for their dart's picture, with the timer that stops waiting — see {@link pictureWait}. */
const waiting = new Map<string, ReturnType<typeof setTimeout>>();
/**
 * Darts whose picture went up but would not load. Their tiles show the board,
 * drawn once more after the picture is up. A tile that had stopped waiting
 * before that showed the board from before the dart, and would keep it if
 * nothing told it to draw again.
 */
const unkept = new Set<string>();
/** Every dart drawn so far, so that each is owed a picture once. */
const seen = new Set<string>();
/** The `src` of the board's picture as last seen, so only a change is kept. */
let lastPicture: string | null = null;
/** Pictures fetched by Darts Zoom itself, with the board kept drawn — see board-pictures.ts. */
let ownPictures: PictureFeed | null = null;
/** The match state most recently drawn. */
let latest: IGameData | null = null;
let boardInset = 0;
let config: IConfig["zoom"] | null = null;
let userId: string | null = null;

export async function zoom() {
  console.log("Autodarts Tools: Darts Zoom");

  // Nothing is set up during the bull-off — see waitForMatch.
  if (isBullOff(await AutodartsToolsGameData.getValue())) return waitForMatch();

  await start();
}

/**
 * Stand aside for the bull-off, and start once the match proper does.
 *
 * The bull-off is one dart each at the bull to decide who throws first. A
 * close-up of it says nothing you cannot already see, and the bottom strip
 * reserves its band across the foot of the match area whether or not a dart has
 * landed — so on a screen the strip is never going to draw in, that band is
 * simply missing height. Worse, the two halves of standing down disagreed: the
 * strip gave the band up on every dart of the bull-off and the layout observer
 * put it back a tenth of a second later, so the match area jumped 151px twice
 * per dart. Never starting at all is the whole of the fix — no host, no styles,
 * no observers, and the board is left on whatever view it came up with.
 *
 * Waiting here rather than leaving it to the match being torn down and rebuilt
 * afterwards, which is what index.ts does when the variant changes: that hangs
 * off a watcher only the URL route registers, so a board page that was sitting
 * idle when its match began — the observer's route — would never start Darts
 * Zoom at all.
 */
function waitForMatch(): void {
  console.log("Autodarts Tools: Darts Zoom - standing down until the bull-off is over");

  bullOffWatcherUnwatch?.();
  bullOffWatcherUnwatch = AutodartsToolsGameData.watch((gameData: IGameData) => {
    if (isBullOff(gameData)) return;
    bullOffWatcherUnwatch?.();
    bullOffWatcherUnwatch = undefined;
    void start();
  });
}

/** The bull-off, which is a variant of its own rather than a phase of the match. */
function isBullOff(gameData: IGameData | null): boolean {
  return gameData?.match?.variant === "Bull-off";
}

async function start() {
  const stored = await AutodartsToolsConfig.getValue();
  // The migration narrows this too, but a content script can load before it has
  // run in this browser, and an unknown value must not mean "no layout".
  const position = stored.zoom?.position;
  config = {
    ...stored.zoom,
    position: position === "top" || position === "board" ? position : "bottom",
    mode: viewMode(stored.zoom?.mode),
    pictureWaitMs: pictureWait(stored.zoom?.pictureWaitMs),
  };
  userId = await getUserIdFromToken();

  boardInset = 0;
  barPoint = null;
  zoomed.clear();
  forgetPictures();
  latest = null;
  addStyles(config.position === "board" ? `${STYLES}\n${BOARD_STYLES}` : STYLES, STYLE_ID);
  mount();

  // The tiles of a camera mode are camera pictures. The board position zooms
  // the site's board itself, and the drawn board is cloned, so neither has any
  // use for them.
  const cameraTiles = config.mode !== "image" && config.position !== "board";
  // With the board kept drawn, Darts Zoom fetches them itself (#265).
  const fetchesOwn = cameraTiles && !!config.keepBoardDrawn;

  // The close-ups come from whatever the board is showing, so put it on the
  // right thing — and keep it there, since the site forgets the view on its
  // own — unless Board Skins or Board View is switched on, in which case that
  // one has already chosen and the two must not press the same button in turn.
  stopKeepingBoardView?.();
  if (!viewOwner(stored)) {
    const view = fetchesOwn ? "image" : config.mode;
    console.log(`Autodarts Tools: Darts Zoom - keeping the board on ${view}`);
    stopKeepingBoardView = keepBoardView(view);
  }

  const root = qs(SELECTORS.app.contentRoot);

  // Either the pictures the site swaps onto its board, or those Darts Zoom
  // fetches itself, which come whatever the board shows.
  pictureObserver?.disconnect();
  pictureObserver = undefined;
  ownPictures?.stop();
  ownPictures = null;
  boardDataWatcherUnwatch?.();
  boardDataWatcherUnwatch = undefined;
  if (cameraTiles) {
    if (fetchesOwn) {
      console.log(`Autodarts Tools: Darts Zoom - fetching the pictures of ${config.mode} itself`);
      ownPictures = followPictures(cameraNumber(config.mode), pictureUp);
    } else {
      watchPictures(root ?? document.body);
    }
    boardDataWatcherUnwatch = AutodartsToolsBoardData.watch(noteEmptyBoard);
  }

  // The throw display can change size with no mutation under the app root,
  // which the layout observer below waits for: Enhanced Scoring Display's Size
  // makes it taller from a stylesheet in <head>, after this has placed the
  // strip, and the strip sat over the bottom of the bar until the next dart.
  // So place() also follows its size, from the first time it runs, in render().
  barSizeObserver?.disconnect();
  barSizeObserver = new ResizeObserver(placeSoon);
  followedBar = null;

  // Darts already on the board have had their pictures, and get the board as it is.
  const current = await AutodartsToolsGameData.getValue();
  for (const thrown of visitInProgress(current) ?? []) seen.add(thrown.id);
  render(current);

  gameDataWatcherUnwatch?.();
  gameDataWatcherUnwatch = AutodartsToolsGameData.watch(render);

  // Only the bottom position moves the bar out of the site's own layout, so it
  // is the only one with anything to drag or to remember.
  stopBarWatchers?.();
  stopBarWatchers = undefined;
  if (config.position === "bottom") {
    const drag = watchBarDrag();
    const setting = watchBarSetting();
    stopBarWatchers = () => {
      drag();
      setting();
    };
  }

  onReposition = () => place();
  window.addEventListener("resize", onReposition);

  // A resize is not the end of it: the site picks its layout from the new width
  // and redraws after the event, so what place() measured then is where the
  // throw display *was*. It moving is a mutation under the app root, as is
  // anything else of the site's that shifts it, so the strip follows it from
  // here — the callback is one measurement, once the redraw has settled.
  layoutObserver?.disconnect();
  layoutObserver = new MutationObserver(placeSoon);
  if (root) layoutObserver.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: [ "class", "style" ] });
}

/** Places the strip once whatever moved the throw display has settled. */
function placeSoon(): void {
  if (settle) clearTimeout(settle);
  settle = setTimeout(() => {
    settle = undefined;
    place();
  }, 100);
}

export function zoomOnRemove() {
  console.log("Autodarts Tools: Darts Zoom removed!");

  gameDataWatcherUnwatch?.();
  gameDataWatcherUnwatch = undefined;
  bullOffWatcherUnwatch?.();
  bullOffWatcherUnwatch = undefined;

  if (onReposition) {
    window.removeEventListener("resize", onReposition);
    onReposition = null;
  }
  layoutObserver?.disconnect();
  layoutObserver = undefined;
  barSizeObserver?.disconnect();
  barSizeObserver = undefined;
  followedBar = null;
  pictureObserver?.disconnect();
  pictureObserver = undefined;
  ownPictures?.stop();
  ownPictures = null;
  boardDataWatcherUnwatch?.();
  boardDataWatcherUnwatch = undefined;
  if (settle) clearTimeout(settle);
  settle = undefined;
  stopKeepingBoardView?.();
  stopKeepingBoardView = undefined;
  stopBarWatchers?.();
  stopBarWatchers = undefined;

  releaseBoard();
  host?.remove();
  host = null;
  config = null;
  forgetPictures();
  lastPicture = null;
  latest = null;
  zoomed.clear();
  boardInset = 0;
  barPoint = null;
  document.documentElement.style.removeProperty(BAR_X);
  document.documentElement.style.removeProperty(BAR_Y);
  removeStyles(STYLE_ID);
  removeStyles(LAYOUT_STYLE_ID);
}

/**
 * The saved view mode, narrowed to what the board can show.
 *
 * The migration narrows this too, but a content script can load before it has
 * run in this browser. "live" is what the mode used to be called before it
 * chose a camera; it meant whichever camera came up first, which is camera 1.
 */
function viewMode(saved: unknown): Exclude<BoardView, "live"> {
  if (saved === "image" || saved === "camera-1" || saved === "camera-2" || saved === "camera-3") return saved;
  return "camera-1";
}

/** The camera a camera mode names, counted from 1 as the site's button counts them. */
function cameraNumber(mode: Exclude<BoardView, "live">): number {
  return Number(mode.replace("camera-", "")) || 1;
}

/**
 * How long a tile waits for the picture of its dart before it makes do with the
 * board as it is: the saved setting, a second and a half unless changed.
 *
 * When a dart is scored, the board on screen still shows the picture taken
 * before it landed. The site puts up the new one 65 to 630ms later, about a
 * fifth of a second as a rule (552 darts on a followed board, 2026-10-02), and
 * later still on a slow connection. A copy of the board taken in between is a
 * close-up of the right spot with no dart in it, so in a camera mode the tile
 * keeps its place but stays hidden until its dart's picture is up. Should none
 * come in time, it shows the board, which is all the site has either, and a
 * picture that turns up later still takes the board's place. A longer wait
 * suits a slow connection. A shorter one suits someone who throws quickly,
 * since a close-up that waits too long shows up after the next dart has landed.
 *
 * The migration fills this in too, but a content script can load before it has
 * run in this browser.
 */
function pictureWait(saved: unknown): number {
  if (typeof saved !== "number" || !Number.isFinite(saved)) return defaultConfig.zoom.pictureWaitMs;
  return Math.min(Math.max(0, saved), PICTURE_WAIT_MAX);
}

function mount(): void {
  document.getElementById(HOST_ID)?.remove();
  host = document.createElement("div");
  host.id = HOST_ID;
  host.setAttribute("data-position", config?.position ?? "bottom-right");
  document.body.appendChild(host);
}

function render(gameData: IGameData): void {
  latest = gameData;
  if (!host || !config) return;

  ownPictures?.follow(boardToFollow(gameData));

  // A bull-off normally means this never started at all — see waitForMatch —
  // but it can also arrive under a strip that is already up, when what was on
  // screen at startup turned out not to be the match being played. Standing
  // down is then the same thing done late.
  if (isBullOff(gameData)) return sleep();

  const throws = visitInProgress(gameData) ?? [];
  reconcileFrames(throws);
  const showing = Boolean(throws.length) && shouldShow(gameData);

  if (config.position === "board") return holdBoardOn(showing ? throws[throws.length - 1] : null);

  if (!showing) {
    host.replaceChildren();
    place();
    return;
  }

  const board = qs<HTMLElement>(SELECTORS.match.board);

  // A visit that has gone backwards — a correction, or the start of a new one —
  // loses the tiles it no longer has darts for.
  while (host.children.length > throws.length) host.lastElementChild?.remove();

  // Everything else is left exactly as it is. Rebuilding the lot on every update
  // would restart the animation on darts that landed several seconds ago, and
  // would re-clone a board that has moved on since.
  throws.forEach((thrown, index) => {
    const existing = host!.children[index] as HTMLElement | undefined;
    const stamp = stampOf(thrown);
    if (existing?.dataset.adtThrow === stamp) return;

    // The same dart, handed its picture, done waiting for it, or moved by a
    // correction: only what the tile shows changes. The tile itself stays, so
    // its entrance runs once, when it first has something to show.
    if (existing?.dataset.adtId === thrown.id) {
      existing.querySelector(".adt-zoom-view")?.replaceWith(view(thrown, board));
      existing.dataset.adtThrow = stamp;
      existing.toggleAttribute(WAITING_ATTRIBUTE, waiting.has(thrown.id));
      return;
    }

    const fresh = tile(thrown, board);
    fresh.dataset.adtThrow = stamp;
    fresh.dataset.adtId = thrown.id;
    if (existing) host!.replaceChild(fresh, existing);
    else host!.appendChild(fresh);
  });

  place();
}

/**
 * Everything off, and nothing reserved: no tiles, no board hold, and none of
 * the room the strip normally takes out of the layout.
 *
 * The measurement is pushed off its real value rather than to zero, because
 * {@link place} skips its work when nothing has changed and would otherwise
 * never put the layout rules back.
 */
function sleep(): void {
  host?.replaceChildren();
  releaseBoard();
  forgetPictures();
  boardInset = -1;
  removeStyles(LAYOUT_STYLE_ID);
}

/**
 * Hold the site's own board on the dart that just landed, then let it go.
 *
 * It lets go on a timer — the visit is usually still in progress and you want
 * the whole board back to throw at — and immediately when the visit ends or
 * passes to someone else, which is what `null` means here.
 *
 * Only a dart that has just been thrown gets a hold; see {@link zoomed} for
 * what that rules out. Correcting the dart the board is already held on is
 * left to run its timer out rather than snatched back early — the hold is a
 * second at its default, and the board pulling out from under a correction
 * would read as the feature reacting to it.
 *
 * A dart entered by hand is new to the board too, with an id of its own, but
 * it is no throw: it is clicked onto the board or typed in on the keypad when
 * the board missed a dart, or after taking a wrong one back. Zooming in on
 * where it was clicked — or on the bull, for a keypad dart, which has no
 * coordinates — was the board reacting to a correction after all, so
 * {@link wasThrown} keeps those off it.
 */
function holdBoardOn(thrown: IThrow | null): void {
  if (!thrown) return releaseBoard();
  if (zoomed.has(thrown.id)) return;
  zoomed.add(thrown.id);
  if (!wasThrown(thrown)) return;

  clearTimeout(resetTimer);
  resetTimer = undefined;

  const scale = Math.max(1, (config?.level ?? 3) * POSITION_ZOOM.board);
  const x = thrown.coords?.x ?? 0;
  const y = thrown.coords?.y ?? 0;

  // `translate` lands outside the scale rather than inside it, so the offset
  // has to carry the scale itself — otherwise the dart stops short of the middle
  // by exactly that factor.
  const root = document.documentElement.style;
  root.setProperty(BOARD_SCALE, String(scale));
  root.setProperty(BOARD_TRANSLATE, `${-scale * RING_FRACTION * x * 100}% ${scale * RING_FRACTION * y * 100}%`);

  const hold = config?.resetAfterMs ?? 1000;
  if (hold > 0) resetTimer = setTimeout(releaseBoard, hold);
}

function releaseBoard(): void {
  clearTimeout(resetTimer);
  resetTimer = undefined;
  document.documentElement.style.removeProperty(BOARD_SCALE);
  document.documentElement.style.removeProperty(BOARD_TRANSLATE);
}

/**
 * What makes a tile out of date: the dart moving, its camera frame arriving,
 * the tile giving up on the frame and taking the board instead, or its picture
 * going up on the board without loading — see {@link unkept}.
 */
function stampOf(thrown: IThrow): string {
  const id = thrown.id;
  const source = config?.mode !== "image" && frames.has(id) ? "frame" : waiting.has(id) ? "waiting" : unkept.has(id) ? "board-after" : "board";
  return `${thrown.segment?.name ?? ""}:${thrown.coords?.x ?? 0}:${thrown.coords?.y ?? 0}:${source}`;
}

/**
 * The darts of the visit being thrown right now, if that is what `turns[0]` is.
 *
 * Handing the visit over does not empty it: the finished visit stays at the
 * head of the list until the next dart lands, so a straight read of
 * `turns[0].throws` keeps the last player's darts on screen through the whole
 * of the next player's approach. The turn names its own player, so ask it.
 */
function visitInProgress(gameData: IGameData | null): IThrow[] | null {
  const match = gameData?.match;
  const turn = match?.turns?.[0] as { throws?: IThrow[]; playerId?: string } | undefined;
  if (!turn) return null;

  const playing = match?.players?.[match.player] as { id?: string } | undefined;
  if (playing?.id && turn.playerId && turn.playerId !== playing.id) return null;

  return turn.throws ?? null;
}

/**
 * The picture the site is showing on its board, when a camera is up. Found
 * inside the board first; the blob it is drawn from is the fallback, and the
 * only one on the match screen.
 */
function boardPicture(): HTMLImageElement | null {
  return qs<HTMLElement>(SELECTORS.match.board)?.querySelector("img")
    ?? document.querySelector<HTMLImageElement>("img[src^='blob:']");
}

/**
 * Keep each new picture the site puts on its board, as it does so, for the dart
 * it is of — see {@link pictureUp}.
 *
 * The site replaces the picture's `src` rather than the element, and does so
 * inside the app root along with every other redraw, so one observer there
 * sees it; anything that is not a change of picture costs a `querySelector`.
 * The picture up when this starts is not kept: nothing has landed since it
 * was taken, and a dart already on the board gets the clone of that board.
 */
function watchPictures(root: Node): void {
  lastPicture = boardPicture()?.src ?? null;
  pictureObserver = new MutationObserver(() => {
    const src = boardPicture()?.src ?? null;
    if (src === lastPicture) return;
    lastPicture = src;
    if (src) pictureUp(src);
  });
  pictureObserver.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: [ "src" ] });
}

/**
 * A new picture of the board, as it goes up on the site's board or, with the
 * board kept drawn, as Darts Zoom has fetched it: `null` for one of those that
 * would not load.
 *
 * Which dart a picture is of is settled now — the oldest one still
 * {@link owed} a picture — rather than once it has loaded, by when another
 * dart could have landed. A picture the board announced as one of itself goes
 * to no dart, and nor does one no dart is owed. Now and then that is a dart's
 * own picture, come before the dart did; the dart then waits out
 * {@link pictureWait} and gets the board, which shows the same picture. One
 * that would not load still settles its dart, which gets the board, so the
 * next picture goes to the next dart rather than to this one.
 */
function pictureUp(src: string | null): void {
  const now = Date.now();
  const expected = Math.max(EMPTY_BOARD_TTL, 2 * (config?.pictureWaitMs ?? 0));
  emptyBoards = emptyBoards.filter(at => now - at < expected);
  if (emptyBoards.length) {
    emptyBoards.shift();
    return;
  }

  const [ dart ] = owed;
  if (!dart) return;
  owed.delete(dart);
  void keepPicture(src, dart);
}

/**
 * The board whose pictures Darts Zoom fetches itself: the board of the player
 * up, if they have one, and if their darts are to be shown. Your own are not
 * when only opponents' darts are, and a bot throws at no board at all.
 */
function boardToFollow(gameData: IGameData): string | null {
  const match = gameData?.match;
  if (!match || isBullOff(gameData)) return null;
  const playing = match.players?.[match.player] as { boardId?: string | null; userId?: string | null } | undefined;
  if (config?.zoomOn === "opponents" && userId && playing?.userId === userId) return null;
  return playing?.boardId || null;
}

/**
 * Whether a dart thrown now will have a picture following it: the site's board
 * shows a camera, or Darts Zoom is fetching the pictures of the board up.
 */
function picturesComing(): boolean {
  if (ownPictures) return ownPictures.live();
  return !!pictureObserver && !!boardPicture();
}

/**
 * Note a picture of the board on its way, as the board announces it — see
 * {@link EMPTY_BOARD_EVENTS}. A record that changes without a new event is the
 * board updating its status, which sends nothing.
 */
function noteEmptyBoard(board: IBoard, previous: IBoard | null): void {
  if (!EMPTY_BOARD_EVENTS.has(board?.event) || board.event === previous?.event) return;
  emptyBoards.push(Date.now());
}

/**
 * Keep a picture for the dart it follows, and show it — see {@link frames}.
 *
 * The image starts loading here, as the picture goes up, long before the site
 * revokes its URL for the next one. A dart gone by the time it has loaded, its
 * visit over or the dart taken back, gets nothing. A picture that will not load
 * leaves the dart the board instead, drawn again now that the picture is on it
 * — see {@link unkept}. So does one Darts Zoom could not fetch, which comes as
 * `null`.
 */
async function keepPicture(src: string | null, id: string): Promise<void> {
  let picture: HTMLImageElement | null = null;
  if (src) {
    picture = document.createElement("img");
    picture.src = src;
    try {
      await imageReady(picture);
    } catch (error) {
      picture = null;
      console.warn("Autodarts Tools: Darts Zoom - could not keep the board's picture", error);
    }
  }
  if (!(visitInProgress(latest) ?? []).some(thrown => thrown.id === id)) return;

  if (picture) frames.set(id, picture);
  else unkept.add(id);
  stopWaiting(id);
  if (latest) render(latest);
}

/**
 * Keep the pictures of the darts on screen only, and set a new dart waiting
 * for its own, if one is coming. A dart entered by hand gets no picture, and
 * neither does one thrown while none is coming, such as a bot's — see
 * {@link picturesComing}.
 */
function reconcileFrames(throws: IThrow[]): void {
  const ids = new Set(throws.map(thrown => thrown.id));
  for (const id of frames.keys()) if (!ids.has(id)) frames.delete(id);
  for (const id of owed) if (!ids.has(id)) owed.delete(id);
  for (const id of waiting.keys()) if (!ids.has(id)) stopWaiting(id);
  for (const id of unkept) if (!ids.has(id)) unkept.delete(id);

  for (const thrown of throws) {
    if (seen.has(thrown.id)) continue;
    seen.add(thrown.id);
    if (!wasThrown(thrown) || !picturesComing()) continue;

    owed.add(thrown.id);
    waiting.set(thrown.id, setTimeout(() => {
      waiting.delete(thrown.id);
      if (latest) render(latest);
    }, config?.pictureWaitMs ?? defaultConfig.zoom.pictureWaitMs));
  }
}

function stopWaiting(id: string): void {
  clearTimeout(waiting.get(id));
  waiting.delete(id);
}

/** Every picture let go of, and every dart waiting for one. */
function forgetPictures(): void {
  for (const timer of waiting.values()) clearTimeout(timer);
  waiting.clear();
  owed.clear();
  seen.clear();
  frames.clear();
  unkept.clear();
  emptyBoards = [];
}

/** One close-up: a board that has been slid so the dart is dead centre. */
function tile(thrown: IThrow, board: HTMLElement | null): HTMLElement {
  const element = document.createElement("div");
  element.className = "adt-zoom-tile";
  element.toggleAttribute(WAITING_ATTRIBUTE, waiting.has(thrown.id));
  element.appendChild(view(thrown, board));
  if (config?.showMarker) {
    const marker = document.createElement("div");
    marker.className = "adt-zoom-marker";
    element.appendChild(marker);
  }
  return element;
}

/** What a tile shows: the dart's own frame, or a board, moved so the dart is in the middle. */
function view(thrown: IThrow, board: HTMLElement | null): HTMLElement {
  const box = document.createElement("div");
  box.className = "adt-zoom-view";

  const frame = config?.mode !== "image" ? frames.get(thrown.id) : undefined;
  if (frame) {
    // The same image every time, moved here from the view this one replaces:
    // a new one would load from a URL the site may have revoked by now.
    box.appendChild(frame);
  } else if (waiting.has(thrown.id)) {
    // Nothing yet. The tile is hidden, and the board would show the picture
    // from before the dart.
  } else if (board) {
    // The site's own board, hit highlight and all. Its children are absolutely
    // positioned against it, so the copy needs its own size back — and the
    // skin, if Board Skins is drawing one, as it is not a board to the
    // stylesheet any more.
    const copy = board.cloneNode(true) as HTMLElement;
    copy.removeAttribute("role");
    copy.removeAttribute("aria-label");
    copy.style.width = "100%";
    copy.style.height = "100%";
    dressBoardCopy(copy);
    box.appendChild(copy);
  } else {
    const image = document.createElement("img");
    image.src = browser.runtime.getURL("/images/board.png");
    box.appendChild(image);
  }

  const x = thrown.coords?.x ?? 0;
  const y = thrown.coords?.y ?? 0;
  // Translate first, then scale about the middle: the dart ends up where the
  // marker is, magnified. Percentages are of the copy's own box, so this holds
  // at any tile size. A frame is a smaller board in the same box, so it slides
  // by its own fraction and is scaled up to match — see FRAME_RING_FRACTION.
  const level = Math.max(1, (config?.level ?? 3) * POSITION_ZOOM[config?.position ?? "bottom"]);
  const ring = frame ? FRAME_RING_FRACTION : RING_FRACTION;
  const scale = frame ? level * FRAME_SCALE : level;
  box.style.transform = `scale(${scale}) translate(${-ring * x * 100}%, ${ring * y * 100}%)`;

  return box;
}

/**
 * Everything that depends on where things currently are: the top strip hangs
 * off the throw display and takes its width, the board gives up the room the
 * strip needs, and in the bottom layout the site's buttons move out of the
 * strip's way.
 *
 * Nothing here is measured against something this then moves. The strip's own
 * height is reserved by the stylesheet whether or not a dart has landed, the
 * throw display is unaffected by either rule below, and the bottom strip is the
 * size of the window.
 */
function place(): void {
  if (!host || !config) return;

  // The other way into the layout rules, and the one that used to undo standing
  // down: sleep() gives the strip's room back, and the redraw that follows is a
  // mutation, so a tenth of a second later this measured the empty strip and
  // took the room straight back again.
  if (isBullOff(latest)) return;

  host.setAttribute("data-position", config.position);
  if (config.position === "board") return;

  const panel = qs<HTMLElement>(SELECTORS.match.turnBarPanel);
  followSize(panel);
  const turnBar = panel?.getBoundingClientRect();
  if (config.position === "top") {
    // Teams' pill sits under the turn bar while a team plays; the strip goes under it.
    const pill = document.querySelector(TEAMS_PILL_TAG)?.getBoundingClientRect();
    const below = pill && pill.height > 0 ? Math.max(turnBar?.bottom ?? 0, pill.bottom) : (turnBar?.bottom ?? 0);
    host.style.top = `${Math.round(below + 8)}px`;
    host.style.left = turnBar ? `${Math.round(turnBar.left)}px` : "";
    host.style.width = turnBar ? `${Math.round(turnBar.width)}px` : "";
  } else {
    host.style.top = "";
    host.style.left = "";
    host.style.width = "";
  }

  const strip = host.getBoundingClientRect();
  const clearance = Math.round(strip.height + 8);

  if (clearance !== boardInset) {
    boardInset = clearance;
    const rules = config.position === "top"
      ? [ boardRoomStyles(clearance) ]
      : [ matchAreaStyles(clearance), actionBarStyles() ];
    addStyles(rules.join("\n"), LAYOUT_STYLE_ID);
  }

  // After the rules rather than with them: the bar has to be out of the flow
  // before it measures as its buttons rather than as the width of the screen.
  // Every pass, because this is also what pulls a corner saved on a wider
  // window back into a narrower one — place() already runs on a resize.
  if (config.position === "bottom") placeActionBar(turnBar);
}

/** Watches the size of the throw display the site draws now: React may replace it. */
function followSize(panel: HTMLElement | null): void {
  if (panel === followedBar) return;
  if (followedBar) barSizeObserver?.unobserve(followedBar);
  followedBar = panel;
  if (panel) barSizeObserver?.observe(panel);
}

/**
 * Put the action bar where it belongs: where it was last dragged to, or the
 * corner the bottom strip moves it to until it has been dragged anywhere.
 */
function placeActionBar(turnBar?: DOMRect): void {
  if (barDragging) return;

  const bar = qs<HTMLElement>(SELECTORS.match.actionBar);
  if (!bar) return;

  const { width, height } = bar.getBoundingClientRect();
  // Clear of the throw display, and never higher than the window's own header:
  // the display grows with the player count and can reach most of the way
  // across, at which point a bar pinned near the top would sit on top of it.
  const corner = { x: window.innerWidth - width - 16, y: Math.max(56, (turnBar?.bottom ?? 0) + 8) };
  moveActionBar(config?.actionBarPosition ?? corner, width, height);
}

/**
 * Let the bar be dragged anywhere in the window, and remember where.
 *
 * The listeners are on the document, not on the bar: the bar is React's and is
 * rebuilt on every redraw, so anything attached to the element itself would not
 * last a turn.
 *
 * A press is a click until the pointer has travelled {@link DRAG_THRESHOLD} —
 * the bar is almost entirely the site's own buttons, and undo and Next have to
 * go on working. Once it has, the bar follows the pointer, and the click that
 * ends the press is swallowed so a drag that finishes over Next does not press
 * it. The pointer is captured on the root element rather than on the bar for
 * the same reason as the listeners: a redraw mid-drag would drop the capture.
 */
function watchBarDrag(): () => void {
  let bar: HTMLElement | null = null;
  let pointer = -1;
  let startX = 0;
  let startY = 0;
  let offsetX = 0;
  let offsetY = 0;
  let width = 0;
  let height = 0;
  let swallowClick = false;

  const finish = () => {
    bar?.removeAttribute(DRAGGING_ATTRIBUTE);
    try {
      document.documentElement.releasePointerCapture(pointer);
    } catch {}
    bar = null;
    pointer = -1;
    barDragging = false;
  };

  const onPointerDown = (event: PointerEvent) => {
    // Whatever the last press left armed, this one is a fresh click.
    swallowClick = false;
    if (bar || event.button !== 0 || !config) return;
    // Only the bottom position moves the bar, and it lets go of it entirely
    // while it is standing down for a bull-off.
    if (config.position !== "bottom" || isBullOff(latest)) return;

    const found = qs<HTMLElement>(SELECTORS.match.actionBar);
    if (!found || !(event.target instanceof Node) || !found.contains(event.target)) return;

    const box = found.getBoundingClientRect();
    bar = found;
    pointer = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    offsetX = event.clientX - box.left;
    offsetY = event.clientY - box.top;
    width = box.width;
    height = box.height;
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!bar || event.pointerId !== pointer) return;

    if (!barDragging) {
      if (Math.abs(event.clientX - startX) < DRAG_THRESHOLD && Math.abs(event.clientY - startY) < DRAG_THRESHOLD) return;
      barDragging = true;
      bar.setAttribute(DRAGGING_ATTRIBUTE, "");
      try {
        document.documentElement.setPointerCapture(pointer);
      } catch {}
    }

    moveActionBar({ x: event.clientX - offsetX, y: event.clientY - offsetY }, width, height);
    event.preventDefault();
  };

  const onPointerUp = (event: PointerEvent) => {
    if (!bar || event.pointerId !== pointer) return;
    const dragged = barDragging;
    const point = barPoint;
    finish();
    if (!dragged || !point) return;

    swallowClick = true;
    void saveBarPosition(point);
  };

  const onClick = (event: MouseEvent) => {
    if (!swallowClick) return;
    swallowClick = false;
    event.stopPropagation();
    event.preventDefault();
  };

  document.addEventListener("pointerdown", onPointerDown, true);
  document.addEventListener("pointermove", onPointerMove, true);
  document.addEventListener("pointerup", onPointerUp, true);
  document.addEventListener("pointercancel", onPointerUp, true);
  document.addEventListener("click", onClick, true);

  return () => {
    if (bar) finish();
    document.removeEventListener("pointerdown", onPointerDown, true);
    document.removeEventListener("pointermove", onPointerMove, true);
    document.removeEventListener("pointerup", onPointerUp, true);
    document.removeEventListener("pointercancel", onPointerUp, true);
    document.removeEventListener("click", onClick, true);
  };
}

/**
 * Follow the one setting that can change under a running match.
 *
 * Everything else this feature reads is fixed when it starts, but the settings
 * panel's *Reset bar position* has to reach a match already in progress —
 * otherwise the button appears to do nothing until the page is reloaded. A drag
 * writes the same value, so an unchanged point is ignored rather than replacing
 * the bar on top of itself.
 */
function watchBarSetting(): () => void {
  return AutodartsToolsConfig.watch((next: IConfig) => {
    if (!config || config.position !== "bottom") return;
    const saved = next.zoom?.actionBarPosition ?? null;
    const mine = config.actionBarPosition ?? null;
    if (saved?.x === mine?.x && saved?.y === mine?.y) return;
    config.actionBarPosition = saved;
    place();
  });
}

/**
 * Keep where the bar was dropped, both in storage and on the copy of the
 * settings this run is working from — without the second, the next place()
 * would read the old value and put the bar straight back.
 */
async function saveBarPosition(point: { x: number; y: number }): Promise<void> {
  if (config) config.actionBarPosition = point;
  try {
    const stored = await AutodartsToolsConfig.getValue();
    await AutodartsToolsConfig.setValue({ ...stored, zoom: { ...stored.zoom, actionBarPosition: point } });
  } catch (error) {
    console.warn("Autodarts Tools: Darts Zoom - could not save where the action bar was dropped", error);
  }
}

/** Write a corner to the properties the rule reads, with the bar kept on screen. */
function moveActionBar(point: { x: number; y: number }, width: number, height: number): void {
  const x = Math.min(Math.max(0, point.x), Math.max(0, window.innerWidth - width));
  const y = Math.min(Math.max(0, point.y), Math.max(0, window.innerHeight - height));

  barPoint = { x, y };
  const root = document.documentElement.style;
  root.setProperty(BAR_X, `${Math.round(x)}px`);
  root.setProperty(BAR_Y, `${Math.round(y)}px`);
}

/** v1's two filters: whose darts to magnify, and whether to bother off a finish. */
function shouldShow(gameData: IGameData): boolean {
  const match = gameData?.match;
  if (!match || !config) return false;

  if (config.zoomOn === "opponents") {
    const playing = match.players?.[match.player];
    if (!playing || !userId || playing.userId === userId) return false;
  }

  if (!config.onlyOnCheckout) return true;

  // A finished leg is worth seeing however it was left.
  const won = (match.gameWinner ?? -1) >= 0 || (match.winner ?? -1) >= 0;
  if (won) return true;

  const state = match.state as {
    checkoutGuide?: unknown[];
    checkoutGuides?: Array<unknown[] | null>;
  } | undefined;
  const route = state?.checkoutGuides?.[match.player] ?? state?.checkoutGuide;

  return Boolean(route?.length) && (match.gameScores?.[match.player] ?? 0) > 0;
}
