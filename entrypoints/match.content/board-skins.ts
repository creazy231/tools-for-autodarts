import { keepBoardView } from "./board-view";

import type { IConfig } from "@/utils/storage";
import type { IGameData } from "@/utils/game-data-storage";

import { addStyles, removeStyles } from "@/utils";
import { AutodartsToolsConfig } from "@/utils/storage";
import { AutodartsToolsGameData } from "@/utils/game-data-storage";
import { boardSkin } from "@/utils/board-skins";
import { getUserIdFromToken } from "@/utils/helpers";
import { selectedBoard } from "@/utils/lobby-guests";
import { isPlayerUpInTheRoom } from "@/utils/own-board";
import { SELECTORS } from "@/utils/selectors";

/**
 * Board Skins — autodarts' drawn dartboard in another design.
 *
 * The site draws its board as a stack of layers in one element: the segments,
 * then the maker's branding and the number ring, then — last, on top — the
 * layer holding the darts and the yellow of a hit. A skin takes the place of
 * the first three and leaves the last alone, so the darts, the highlight and
 * aiming with the pointer all work exactly as before: the picture lines up with
 * them because it is drawn to the site's own grid — see utils/board-skins.ts.
 *
 * It is a stylesheet, and adds no markup. React owns every one of those layers
 * and redraws them on every dart; a rule keeps applying through all of that,
 * through the screen being rebuilt after the bull-off and through the layout
 * changing with the window, where anything written into the board would have to
 * be put back each time. The picture is the segment layer's own background, and
 * the segments drawn over it are made transparent — so it moves with the layer
 * when Darts Zoom's board position zooms in, and it is gone the moment a camera
 * takes over, since the site draws the camera's picture in the segment layer's
 * place and the rules then have nothing to apply to.
 *
 * Only the drawn board can wear a skin, so this also keeps the board on it, the
 * way Board View does — and while it is on, it is the feature that decides what
 * the board shows. See `viewOwner` in board-view.ts.
 *
 * *Only visits at your board* narrows both to the visits thrown in this room
 * (#256). Everybody else's board is left as the site shows it, which for an
 * online opponent is their camera: their live board, which a skin would hide
 * and the drawn board would replace. Nothing is pressed while their board is
 * up, so the site's own choice stands — camera 1, unless somebody switches.
 */
const STYLE_ID = "board-skins";

/**
 * Raised on <html> while the skin is to be seen; every rule of the stylesheet
 * hangs off it. Without *Only visits at your board* it is up for as long as
 * the skin is on; with it, it follows the player at the oche.
 */
const SKIN_ATTR = "data-adt-board-skin";

/**
 * How a dimmed segment is drawn.
 *
 * The games played at particular numbers dim every other segment to 20%, over
 * the near-black of the site's own board. A transparent segment dims to nothing
 * at all, so a dimmed one is painted in that near-black at 80% instead: the same
 * mix — a fifth of the colour underneath, the rest black — whatever the skin's
 * own colours are. The site fades the dimming in and out, and that comes across
 * too: the opacity is what changes, and the transition on it is the site's.
 *
 * The outer ring is left out. On the site's own board the numbers are a layer
 * of their own on top, so they never dim; a skin draws them into that ring,
 * which would otherwise dim with everything else — the number being aimed at
 * included. The ring's paths are the ones drawn out to the board's edge, which
 * d3 writes into them as the radius `A500,500`. Should that ever stop matching,
 * the numbers simply dim along with their segments.
 */
const DIM_FILL = "#01040B";
const DIM_OPACITY = "0.8";
const OUTER_RING = "[d*='A500,500']";

/** Candidate selectors for one layer of a board, relative to the board. */
type Layers = readonly string[];

/** The skin being drawn, for {@link dressBoardCopy}. Null while none is. */
let art: string | null = null;
let stopKeeping: (() => void) | null = null;
/** *Only visits at your board*, as it was when the skin went on. */
let onlyOwnBoard = false;
/**
 * Whether the player at the oche throws at your board, as utils/own-board.ts
 * tells it, and undefined while that can't be told. Only followed while
 * {@link onlyOwnBoard} is on.
 */
let upHere: boolean | undefined;
let localUserId: string | null = null;
let stopFollowing: (() => void) | null = null;
/**
 * Bumped by every start and every stop, so that a start still waiting for its
 * picture can tell it has been overtaken — by the match being left, say — and
 * does not put a skin up after the stop that should have taken it down.
 */
let generation = 0;

/**
 * Where the skin goes, and what gives way to it, relative to one board. Later
 * rules win where they overlap, as they would in a stylesheet.
 */
function rules(picture: string): [ Layers, Record<string, string> ][] {
  const segments = SELECTORS.match.boardSegments;
  const inSegments = (tail: string) => segments.map(layer => `${layer} > ${tail}`);

  return [
    [ segments, { background: `url("${picture}") center / 100% 100% no-repeat` } ],
    // The board's own backdrop, drawn under the segments.
    [ inSegments("g > circle"), { "fill-opacity": "0" } ],
    [ inSegments("g > path[fill-opacity]"), { "fill": DIM_FILL, "fill-opacity": "0" } ],
    [ inSegments(`g > path[fill-opacity]:not([fill-opacity='1'], ${OUTER_RING})`), { "fill-opacity": DIM_OPACITY } ],
    // The wires, which the site draws in with the segments.
    [ inSegments("g > g"), { display: "none" } ],
    [ SELECTORS.match.boardArtwork, { display: "none" } ],
  ];
}

function stylesheet(picture: string): string {
  return rules(picture).map(([ layers, declarations ]) => {
    const selector = SELECTORS.match.anyBoard
      .flatMap(board => layers.map(layer => `:root[${SKIN_ATTR}] ${board} > ${layer}`))
      .join(",\n");
    const body = Object.entries(declarations).map(([ property, value ]) => `  ${property}: ${value};`).join("\n");
    return `${selector} {\n${body}\n}`;
  }).join("\n\n");
}

/**
 * Put the current skin on a copy of the board.
 *
 * Darts Zoom and Streaming Mode draw copies of the site's board, and neither is
 * reached by the stylesheet: both take the board's role and label off their
 * copy, which is what the stylesheet recognises a board by, and Streaming Mode's
 * sits in a shadow root besides. A copy is a snapshot redrawn on every change,
 * so the same rules are written onto it directly instead. Does nothing while no
 * skin is being drawn, nor while the board up is somebody else's and the skin
 * keeps to your own.
 */
export function dressBoardCopy(copy: HTMLElement): void {
  if (!art || !skinShows()) return;

  for (const [ layers, declarations ] of rules(art)) {
    const selector = layers.map(layer => `:scope > ${layer}`).join(", ");
    copy.querySelectorAll<HTMLElement | SVGElement>(selector).forEach((element) => {
      for (const [ property, value ] of Object.entries(declarations)) element.style.setProperty(property, value);
    });
  }
}

/**
 * Whether a picture loads, once it has.
 *
 * The segments turn transparent the moment the stylesheet is in, so a picture
 * still on its way would leave the board empty for as long as it takes — and
 * for good, should it never arrive. Decoding it first means the site's board
 * only ever gives way to a skin that is ready, and stays up in place of one that
 * is missing.
 *
 * Except in a tab nobody is looking at. Chrome decodes nothing there until the
 * tab is shown, so `decode()` would not settle until then — and the match's
 * other features start after this one, so a match opened in a background tab
 * had none of them, the Caller and Darts Zoom included, until it was brought
 * up. There the picture having loaded is as far as anyone can wait; it is
 * decoded when it is first painted.
 */
async function decodes(picture: string): Promise<boolean> {
  const image = new Image();
  image.src = picture;
  try {
    if (document.visibilityState === "hidden") await loaded(image);
    else await image.decode();
    return true;
  } catch {
    return false;
  }
}

function loaded(image: HTMLImageElement): Promise<void> {
  return new Promise((resolve, reject) => {
    if (image.complete) {
      if (image.naturalWidth) resolve();
      else reject(new Error("broken picture"));
      return;
    }
    image.addEventListener("load", () => resolve(), { once: true });
    image.addEventListener("error", () => reject(new Error("picture did not load")), { once: true });
  });
}

/**
 * Whether the skin is to be seen on the board up now. A player whose board
 * can't be told yet gets it, as everybody did before the skin could keep to
 * your own board: what must not happen to them is a press of the camera
 * button, and that waits for a yes — see `keepBoardView` below.
 */
function skinShows(): boolean {
  return !onlyOwnBoard || upHere !== false;
}

function showSkin(): void {
  document.documentElement.toggleAttribute(SKIN_ATTR, !!art && skinShows());
}

/**
 * Follow whose board the player at the oche throws at, for *Only visits at
 * your board*, and put the skin on and off to match.
 *
 * The user id is asked for again on every update until it comes: it is read
 * out of the access token, which is captured from the page's own traffic and
 * can land after the match does. Most of the time it isn't needed at all —
 * the board this browser autoscores with settles every seat that has a board.
 * An update that overtakes another while that is being asked is the one that
 * counts.
 */
async function followPlayerUp(run: number): Promise<void> {
  let updates = 0;
  const update = async (gameData?: IGameData) => {
    const seq = ++updates;
    const match = (gameData ?? await AutodartsToolsGameData.getValue())?.match;
    if (!localUserId) localUserId = await getUserIdFromToken();
    if (seq !== updates || run !== generation) return;

    const next = isPlayerUpInTheRoom(match, localUserId, { url: window.location.href, selected: selectedBoard() });
    if (next === upHere) return;
    upHere = next;
    showSkin();
  };

  await update();
  if (run !== generation) return;
  stopFollowing = AutodartsToolsGameData.watch((value: IGameData) => {
    void update(value);
  });
}

export async function boardSkins() {
  const run = ++generation;
  const config: IConfig = await AutodartsToolsConfig.getValue();
  const skin = boardSkin(config.boardSkins?.skin);
  const ready = !!skin.art && await decodes(skin.art);
  if (run !== generation) return;

  if (skin.art && !ready) console.warn(`Autodarts Tools: Board Skins - ${skin.id} did not load, leaving autodarts' own board`);
  art = ready ? skin.art : null;

  // Whose board is up has to be known before the skin goes on, or an
  // opponent's would wear it for as long as the first answer takes.
  stopFollowing?.();
  stopFollowing = null;
  upHere = undefined;
  onlyOwnBoard = config.boardSkins?.onlyOwnBoard === true;
  if (onlyOwnBoard) {
    await followPlayerUp(run);
    if (run !== generation) return;
  }

  if (art) addStyles(stylesheet(art), STYLE_ID);
  else removeStyles(STYLE_ID);
  showSkin();

  console.log(`Autodarts Tools: Board Skins - ${skin.id}, keeping ${onlyOwnBoard ? "your own board" : "the board"} on the drawn one`);
  stopKeeping?.();
  stopKeeping = onlyOwnBoard ? keepBoardView("image", () => upHere === true) : keepBoardView("image");
}

/**
 * Stop keeping the view, and take the skin off.
 *
 * Except on the way out of the bull-off. The match is torn down and started
 * again a couple of seconds later, and taking the skin off in between shows the
 * site's own board for those seconds, just as the match proper begins.
 * Starting again replaces the stylesheet whatever it finds, and looks again at
 * whose board is up.
 */
export function boardSkinsOnRemove(fromBullOff = false) {
  generation++;
  stopKeeping?.();
  stopKeeping = null;
  stopFollowing?.();
  stopFollowing = null;
  if (fromBullOff) return;

  removeStyles(STYLE_ID);
  document.documentElement.removeAttribute(SKIN_ATTR);
  art = null;
  upHere = undefined;
}
