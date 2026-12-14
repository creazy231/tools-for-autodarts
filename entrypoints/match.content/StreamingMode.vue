<template>
  <div
    @click.capture="swallowDragClick"
    v-if="enabled && config"
    class="fixed inset-0 font-sans"
    :style="{ zIndex: LAYERS.streamingMode }"
  >
    <div
      v-if="settings"
      :class="twMerge('absolute inset-0 z-[100] flex items-center justify-center', !isV2 && 'bg-black/70 backdrop-blur-sm')"
      :style="isV2 ? { backgroundColor: 'var(--ad-scrim)', backdropFilter: 'var(--ad-blur-overlay)' } : undefined"
    >
      <OnClickOutside
        @trigger="handleToggleSettings"
        :class="twMerge(
          'relative w-full max-w-sm overflow-hidden p-6',
          !isV2 && 'gradient-bg rounded-md border border-white/10 shadow-lg',
        )"
        :style="isV2 ? {
          backgroundColor: 'var(--ad-surface-overlay)',
          borderRadius: 'var(--ad-radius-xl)',
          boxShadow: 'var(--ad-shadow-overlay)',
          fontFamily: 'var(--ad-font-body)',
        } : undefined"
      >
        <div class="space-y-8">
          <!--
            Where the layout is arranged is where it is locked, so the switch is here as well as on
            the settings page. Locked, the two sliders and Reset below stand still with it.
          -->
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-4">
              <p class="font-semibold">
                {{ t("streamingMode.lock.title") }}
              </p>
              <AppToggle @update:model-value="setLocked" :model-value="locked" :aria-label="t('streamingMode.lock.title')" size="sm" />
            </div>
            <p class="text-sm opacity-70">
              {{ t("streamingMode.overlay.lockHint") }}
            </p>
          </div>
          <div v-if="config.streamingMode.board" :class="twMerge('space-y-2', locked && 'opacity-50')">
            <p class="font-semibold">
              {{ t("streamingMode.overlay.boardScale", { percent: 100 / 5 * coordsElementScale }) }}
            </p>
            <SliderRoot
              @update:model-value="handleSliderUpdate('coords', $event || [coordsElementScale])"
              @value-commit="savePlacement"
              class="relative flex h-5 w-full touch-none select-none items-center"
              :disabled="locked"
              :max="5"
              :min="0.5"
              :step="0.1"
              :model-value="[coordsElementScale]"
            >
              <SliderTrack class="relative h-[3px] grow rounded-full bg-white/30">
                <SliderRange :class="twMerge('absolute h-full rounded-full', !isV2 && 'bg-white')" :style="isV2 ? { backgroundColor: 'var(--ad-action-primary)' } : undefined" />
              </SliderTrack>
              <SliderThumb
                :aria-label="t('streamingMode.overlay.volume')"
                :class="twMerge('block size-5 rounded-[10px] shadow-[0_2px_10px] focus:outline-none', !isV2 && 'bg-white')"
                :style="isV2 ? { backgroundColor: 'var(--ad-action-primary)' } : undefined"
              />
            </SliderRoot>
          </div>
          <div :class="twMerge('space-y-2', locked && 'opacity-50')">
            <p class="font-semibold">
              {{ t("streamingMode.overlay.scoreScale", { percent: 100 / 5 * scoreBoardScale }) }}
            </p>
            <SliderRoot
              @update:model-value="handleSliderUpdate('score', $event || [scoreBoardScale])"
              @value-commit="savePlacement"
              class="relative flex h-5 w-full touch-none select-none items-center"
              :disabled="locked"
              :max="5"
              :min="0.5"
              :step="0.1"
              :model-value="[scoreBoardScale]"
            >
              <SliderTrack class="relative h-[3px] grow rounded-full bg-white/30">
                <SliderRange :class="twMerge('absolute h-full rounded-full', !isV2 && 'bg-white')" :style="isV2 ? { backgroundColor: 'var(--ad-action-primary)' } : undefined" />
              </SliderTrack>
              <SliderThumb
                :aria-label="t('streamingMode.overlay.volume')"
                :class="twMerge('block size-5 rounded-[10px] shadow-[0_2px_10px] focus:outline-none', !isV2 && 'bg-white')"
                :style="isV2 ? { backgroundColor: 'var(--ad-action-primary)' } : undefined"
              />
            </SliderRoot>
          </div>
          <!--
            The two buttons share the row, so each is as wide as half of it whatever its label
            says. Their padding is small because it only ever took room from the label, which
            is centred and truncates: Dutch "Opnieuw instellen" does not fit beside 16px of it.
          -->
          <div class="flex justify-end gap-3">
            <AppButton
              @click="handleResetSettings"
              class="rounded-md border border-white/10 bg-transparent p-2 hover:bg-white/10"
              :disabled="locked"
            >
              {{ t("common.reset") }}
            </AppButton>
            <AppButton
              @click="handleCloseSettings"
              :class="twMerge('rounded-md p-2', !isV2 && 'bg-cyan-600 hover:bg-cyan-700')"
              :style="isV2 ? { backgroundColor: 'var(--ad-action-primary)', borderRadius: 'var(--ad-radius-md)' } : undefined"
            >
              {{ t("common.save") }}
            </AppButton>
          </div>
        </div>
      </OnClickOutside>
    </div>
    <!--
      The backdrop doubles as the way out: while the overlay is up it covers the
      header, so the button that switched it on cannot be reached to switch it
      off again. It used to forward the click to that button, which left no way
      out at all whenever the button had failed to be built — so it toggles the
      state itself now. The footer carries a labelled exit too.
    -->
    <div
      @click="toggleEnabled"
      class="absolute inset-0"
      :style="{
        backgroundColor: config.streamingMode.chromaKeyColor,
        backgroundImage: (config.streamingMode.backgroundImage && config.streamingMode.image) ? `url(${config.streamingMode.image})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }"
    />
    <!--
      35 % of the window wide, unless the layout is locked: then the width it had
      when it was locked, so a window of another size changes nothing.
    -->
    <div
      @pointerdown="startDrag('board', $event)"
      v-if="config.streamingMode.board"
      :key="`coords-${coordsElementScale}`"
      ref="coordsElement"
      class="absolute origin-bottom-right overflow-hidden rounded-full"
      :style="{
        width: boardSize,
        height: boardSize,
        transform: `scale(${coordsElementScale})`,
        left: `${coordsElementX}px`,
        top: `${coordsElementY}px`,
        cursor: dragCursor(isCoordsDragging),
        touchAction: locked ? undefined : 'none',
        zIndex: isCoordsDragging ? 100 : 10,
      }"
    >
      <!--
        Live board: a camera frame, which only exists while a board is attached
        and pushing them. Drawn board: a copy of the site's own, filled in by
        `paintBoard` — see there for why this is not an image.
      -->
      <img v-if="liveFrame" :alt="t('streamingMode.overlay.dartboard')" :src="liveFrame" class="pointer-events-none size-full">
      <div v-else ref="boardMount" class="pointer-events-none relative size-full" />
    </div>
    <!--
      Until it is first moved, CSS keeps it in the bottom-right corner (`x` and `y`
      both 0). Placed, `y` is the top of a two-player scoreboard, lifted a row for
      every player past the second so that its bottom edge stays put.
    -->
    <div
      @pointerdown="startDrag('score', $event)"
      v-if="gameData?.match?.players?.length"
      ref="scoreBoardElement"
      :class="twMerge(
        'fixed origin-bottom-right',
        scoreBoardInCorner && 'bottom-8 right-24',
      )"
      :style="{
        transform: `scale(${scoreBoardScale * appliedFit})`,
        left: scoreBoardInCorner ? undefined : `${scoreBoardElementX}px`,
        top: scoreBoardInCorner ? undefined : `${scoreBoardElementY - rowLift(rows.length, metrics.rowPx)}px`,
        cursor: dragCursor(isScoreBoardDragging),
        touchAction: locked ? undefined : 'none',
        zIndex: isScoreBoardDragging ? 100 : 10,
      }"
    >
      <!--
        Which skin to wear is a user setting, and a live one: this swaps under a
        match in progress, because the point of offering the choice is being able
        to see both against the stream before settling on one.

        Everything either skin draws is worked out here and handed over, so the
        two cannot disagree about a number, and neither can reach the game data
        to start disagreeing later.
      -->
      <component
        :is="isV2 ? StreamingBoardV2 : StreamingBoardClassic"
        :rows="rows"
        :title="title"
        :footer="footer"
        :visit-throws="visitThrows"
        :visit-points="visitPoints"
        :busted="!!gameData?.match?.turnBusted"
        :checkout="possibleCheckout"
        :show-avg="!!showAvg"
        :show-throws="!!config.streamingMode.throws"
        :has-sets="!!gameData?.match?.sets"
        @settings="handleToggleSettings"
        @exit="toggleEnabled"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { twMerge } from "tailwind-merge";
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "radix-vue";
import { OnClickOutside } from "@vueuse/components";

import type { Ref } from "vue";
import type {
  IConfig,
} from "@/utils/storage";
import type { IGameData } from "@/utils/game-data-storage";
import type { IBoardImages } from "@/utils/board-image-storage";
import type { IThrow } from "@/utils/websocket-helpers";
import type { MessageKey } from "@/utils/i18n";
import type { IStreamingRow } from "./streaming-board";

import { waitForElement } from "@/utils";
import {
  AutodartsToolsConfig,
  AutodartsToolsStreamingModeStatus,
} from "@/utils/storage";
import AppButton from "@/components/AppButton.vue";
import AppToggle from "@/components/AppToggle.vue";
import { AutodartsToolsGameData } from "@/utils/game-data-storage";
import { AutodartsToolsBoardImages } from "@/utils/board-image-storage";
import { GameMode } from "@/utils/game-modes";
import { onLanguageChange } from "@/utils/i18n";
import { canonicalJson } from "@/utils/canonical-json";
import { SELECTORS, qs } from "@/utils/selectors";
import { setBoardView, viewOwner } from "./board-view";
import { dressBoardCopy } from "./board-skins";
import StreamingBoardClassic from "./StreamingBoardClassic.vue";
import StreamingBoardV2 from "./StreamingBoardV2.vue";
import { DRAG_THRESHOLD_PX, layoutOrigin, metricsFor, rowLift } from "./streaming-board";
import { LAYERS } from "@/utils/layers";

/** The header button, so it can be found again to restyle or remove. */
const BUTTON_ID = "adt-stream-mode-button";

/**
 * The room the scoreboard is given: it hangs `right-24` off the right edge, and
 * a gap on the left so it does not sit flush against it.
 */
const SCOREBOARD_GUTTER_PX = 24 * 4 + 8;

/**
 * The same, downwards: it sits `bottom-8` off the bottom edge, and a gap above
 * so a tall scoreboard does not run flush into the top of the window.
 */
const SCOREBOARD_GUTTER_Y_PX = 8 * 4 + 8;

/** The board's width while the window decides it: 35 % of the window's. */
const BOARD_WINDOW_SHARE = 0.35;

/**
 * How many of this overlay's own writes are remembered until storage hands them
 * back. Only a handful are ever in flight at once — one a drag, one a slider
 * released — so this is a bound for the case where one never comes back.
 */
const OWN_WRITES_KEPT = 20;

/**
 * The games' names in the title, by the variant autodarts sends. English keeps
 * the variant as the title always showed it ("CountUp", "ATC"); German and
 * Dutch use the site's own names for the games: the short ones of its
 * statistics page where it has one (Cricket, Random Checkout, …), since the
 * Autodarts scoreboard's title cell truncates, and its game picker's for the
 * rest (gameModes.modes.*). A game that is not here is shown as autodarts sent it.
 */
const VARIANT_TITLES: Record<string, MessageKey> = {
  [GameMode.X01]: "streamingMode.title.variant.x01",
  [GameMode.CRICKET]: "streamingMode.title.variant.cricket",
  [GameMode.COUNT_UP]: "streamingMode.title.variant.countUp",
  [GameMode.ATC]: "streamingMode.title.variant.atc",
  [GameMode.RANDOM_CHECKOUT]: "streamingMode.title.variant.randomCheckout",
  [GameMode.RTW]: "streamingMode.title.variant.rtw",
  [GameMode.SEGMENT_TRAINING]: "streamingMode.title.variant.segmentTraining",
  [GameMode.BOBS_27]: "streamingMode.title.variant.bobs27",
  [GameMode.TRAINING_121]: "streamingMode.title.variant.game121",
  [GameMode.SHANGHAI]: "streamingMode.title.variant.shanghai",
  [GameMode.GOTCHA]: "streamingMode.title.variant.gotcha",
  [GameMode.BERMUDA]: "streamingMode.title.variant.bermuda",
  [GameMode.KILLER]: "streamingMode.title.variant.killer",
  [GameMode.BULL_OFF]: "streamingMode.title.variant.bullOff",
};

const { t, language } = useI18n();

const enabled = ref(false);
const settings = ref(false);

const coordsElement = ref<HTMLElement | null>(null);
const coordsElementScale = ref(1);
const coordsElementX = ref(0);
const coordsElementY = ref(0);
const isCoordsDragging = ref(false);

const scoreBoardElement = ref<HTMLElement | null>(null);
const scoreBoardScale = ref(1);
const scoreBoardElementX = ref(0);
const scoreBoardElementY = ref(0);
const isScoreBoardDragging = ref(false);

const config: Ref<IConfig | null> = ref(null);
const gameData: Ref<IGameData | null> = ref(null);

const defaultBoardImage = browser.runtime.getURL("/images/board.png");
const currentBoardImage = ref<string>("");
/** Where the copy of the site's own board goes — see {@link paintBoard}. */
const boardMount = ref<HTMLElement | null>(null);

const streamingModeButton: Ref<HTMLButtonElement | null> = ref(null);

// Storage watchers outlive the component unless their handles are kept, and
// this one is mounted and unmounted per match — so every match played would
// otherwise add another pair firing on every dart, each holding a dead
// component instance alive with it. Reported by @MaB-MaN in #230.
let gameDataUnwatch: (() => void) | null = null;
let boardImagesUnwatch: (() => void) | null = null;
let statusUnwatch: (() => void) | null = null;
let configUnwatch: (() => void) | null = null;
/** Follows the language for the header button, whose text is written once. */
let stopLanguageListener: (() => void) | null = null;
let onResize: (() => void) | null = null;
let scoreBoardResize: ResizeObserver | null = null;
let headerObserver: MutationObserver | null = null;
/** Guards {@link initStreamModeButton} against being run twice at once. */
let building = false;
/**
 * Set when the overlay unmounts. `onMounted` reads storage twice before it
 * registers its watchers, and {@link initStreamModeButton} waits up to 15 s for
 * the site's header, so one that is still waiting when the overlay goes has to
 * find that out afterwards, before it registers anything.
 */
let unmounted = false;

/**
 * A press on the board or the scoreboard, from `pointerdown` until it is let go.
 * It only moves anything once it has travelled {@link DRAG_THRESHOLD_PX}.
 */
let drag: {
  target: "board" | "score";
  pointerId: number;
  startX: number;
  startY: number;
  /** The `x`, `y` the element is placed at, where the press started. */
  fromX: number;
  fromY: number;
  moving: boolean;
} | null = null;

/**
 * Set as a drag ends, so that the click it ends with does not press what it was
 * let go over. The scoreboard carries the gear and the ✕ and moves with the
 * pointer, so a drag started on the ✕ ends over it, and its click left Streaming
 * Mode. Only that click: it is cleared again once the release has been handled.
 */
let swallowClick = false;

/**
 * The placements this overlay has written that storage has not handed back yet,
 * as {@link placementKey}s, oldest first.
 *
 * Every write comes back through the config watcher, and taking one back as news
 * is what kept a scoreboard moving after it was dropped: each mouse move used to
 * be saved, the writes of a large config (a background image is part of it)
 * came back after the drag had ended, and each one put the scoreboard back where
 * it had been a moment before — and was saved again, round and round. Measured
 * at 316 writes of a 3 MB config in 15 s after one fast drag, cycling through 14
 * old positions until the tab left the match.
 */
const ownWrites: string[] = [];

/** Saves run one at a time, so a later one is always the later write. */
let saving: Promise<void> = Promise.resolve();

const showAvg = computed(() => config.value?.streamingMode.avg);

/**
 * Which of the two scoreboards to draw.
 *
 * Read as "v2 or else classic" rather than matched against both, so a config
 * written before the setting existed — where this is `undefined` — draws the
 * skin its owner has always had.
 */
const isV2 = computed(() => config.value?.streamingMode.design === "v2");

/** The chosen skin's own size, which the fit below is measured against. */
const metrics = computed(() => metricsFor(config.value?.streamingMode.design));

/** The line along the bottom of the overlay, which the user can replace. */
const footer = computed(() => config.value?.streamingMode.footerText || t("streamingMode.footerDefault"));

/**
 * The scoreboard's rows, in a fixed order.
 *
 * `match.players` is re-ordered at the start of every leg so that whoever
 * throws first is first in the list, and `gameScores`, `scores`, `stats` and
 * `player` are all positions in *that* list rather than in the seating. Read
 * straight off it — which is what this did — every number was against the right
 * name, but the rows themselves changed places from one leg to the next.
 *
 * So each row is paired with its position in the live list here, and the rows
 * are then sorted by `player.index`: the seat, which is fixed for the whole
 * match. On a stream that is the difference between a scoreboard and a
 * distraction.
 */
const rows = computed<IStreamingRow[]>(() => {
  const match = gameData.value?.match;
  if (!match?.players?.length) return [];

  return match.players
    .map((player, at) => ({
      player,
      at,
      gameScore: match.gameScores?.[at],
      score: match.scores?.[at] ?? undefined,
      stats: match.stats?.[at],
      throwing: match.player === at,
    }))
    .sort((a, b) => (a.player.index ?? a.at) - (b.player.index ?? b.at));
});

/**
 * The darts of the visit being thrown right now.
 *
 * Handing the visit over does not empty `turns[0]`: the finished visit stays at
 * the head of the list until the next dart lands, so a straight read of it kept
 * the last player's three darts on the overlay through the whole of the next
 * player's approach. The turn names its own player, so ask it — the same check
 * Darts Zoom makes.
 */
const currentVisit = computed(() => {
  const match = gameData.value?.match;
  const turn = match?.turns?.[0];
  if (!turn) return null;

  const playing = match?.players?.[match.player];
  if (playing?.id && turn.playerId && turn.playerId !== playing.id) return null;

  return turn;
});

const visitThrows = computed<IThrow[]>(() => currentVisit.value?.throws ?? []);
const visitPoints = computed(() => currentVisit.value?.points ?? 0);

/**
 * The camera frame to show, or nothing.
 *
 * Only in "Live Board" mode, and only while a board is actually pushing frames
 * — with no board attached there are none, and the drawn board below is a
 * better answer than a stale one. What it replaced showed whichever frame it
 * had last seen in either mode.
 */
const liveFrame = computed(() =>
  (config.value?.streamingMode.boardImage && currentBoardImage.value) || "");

/**
 * What the overlay calls this game: "121 - First to 3 Legs - SI-DO".
 *
 * Built from the match data rather than read off the screen. v1 read the spans
 * under `#ad-ext-game-variant`, a hook the rebuilt site does not emit, so this
 * cell was simply blank. The pills the site draws along the top of the match
 * screen say the same three things — but only on its widest layout, and while
 * it is moving between layouts it draws some of them, so a title read at the
 * wrong moment was a third of a title and stayed that way until the next dart.
 *
 * The data says all of it at every window size and never half-way through a
 * render. It says it in the language autodarts is showing, as the pills did,
 * like the rest of this extension's text: the race is the site's own "First to"
 * with its count (a plural, so "1 Leg"), and the game is named as the site
 * names it (see {@link VARIANT_TITLES}). The code for the in and out modes
 * stays as the site abbreviates it.
 *
 * Handed over in pieces rather than as a sentence: the two skins punctuate it
 * differently, and joining it here would make one of them take the other's
 * separator apart again.
 */
const title = computed<string[]>(() => {
  const match = gameData.value?.match;
  if (!match) return [];

  const settings = match.settings as { baseScore?: number; inMode?: string; outMode?: string } | undefined;

  const race = match.sets
    ? t("streamingMode.title.firstToSets", { count: match.sets })
    : (match.legs ? t("streamingMode.title.firstToLegs", { count: match.legs }) : "");

  // The site abbreviates the in and out modes to their initial plus I or O.
  // Only X01 and its relatives have them; the rest are named by variant.
  const modes = settings?.inMode && settings?.outMode
    ? `${settings.inMode[0].toUpperCase()}I-${settings.outMode[0].toUpperCase()}O`
    : "";

  return [ settings?.baseScore ? String(settings.baseScore) : variantName(match.variant), race, modes ]
    .filter(Boolean) as string[];
});

/**
 * The title's name for a game: the site's word for it where the catalogs have
 * one, else the variant as autodarts sent it. Own entries only — autodarts
 * sends the variant, and "constructor" is no game for the table's prototype to
 * hand a function back for.
 */
function variantName(variant: string | undefined): string | undefined {
  if (variant === undefined || !Object.prototype.hasOwnProperty.call(VARIANT_TITLES, variant)) return variant;
  return t(VARIANT_TITLES[variant]);
}

/** Kept in step with the window, since `fitScale` is measured against it. */
const viewportWidth = ref(window.innerWidth);
const viewportHeight = ref(window.innerHeight);

/**
 * The scoreboard's own laid-out height — watched, rather than worked out from
 * the number of rows.
 *
 * Height is not a constant the way the columns are: it depends on how many
 * players are in the match, whether the throws row is on, and which skin is
 * drawing. Measuring it is both simpler and right for all of those at once.
 *
 * `transform: scale()` does not affect layout, so this stays the *unscaled*
 * height and the scale derived from it below cannot feed back into it.
 */
const scoreBoardHeight = ref(0);

/**
 * How much the scoreboard has to give up to fit on screen, on top of whatever
 * the Score Scale slider asks for.
 *
 * Its columns are fixed `rem` widths adding up to 46rem — 736px at the usual
 * root size — and it is pinned to the bottom right. Below about 830px that put
 * the whole left-hand side of it, the player names included, off the left edge
 * of the window: at 420px all that was left on screen were two numbers. The
 * board went with it, since the scoreboard was drawn over the top.
 *
 * Never above 1, so a wide window is left exactly as it was, and the slider
 * still multiplies over it — a user who wants it bigger than the window can
 * still have that.
 */
const fitScale = computed(() => {
  const columns = gameData.value?.match?.sets ? metrics.value.widthWithSets : metrics.value.width;
  const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

  const across = (viewportWidth.value - SCOREBOARD_GUTTER_PX) / (columns * rem);
  // Height was not considered at all, which was fine while there was one skin
  // three players tall. It is not: a six-player match, or the taller of the two
  // skins in a short window, ran off the top of the screen exactly the way the
  // narrow window ran off the side. Until it has been measured once there is
  // nothing to divide by, and width alone is the answer.
  const down = scoreBoardHeight.value
    ? (viewportHeight.value - SCOREBOARD_GUTTER_Y_PX) / scoreBoardHeight.value
    : 1;

  return Math.min(1, across, down);
});

/** Lock layout: nothing can be dragged or scaled, and the window decides nothing. */
const locked = computed(() => !!config.value?.streamingMode.locked);

/**
 * What the window had decided when the layout was locked: the scoreboard's fit
 * and the board's width. Nothing while unlocked, and nothing in the moment
 * between locking from the settings page and this overlay working it out — see
 * {@link freezeLayout}. A value that cannot be a size is no value.
 */
const lockedFit = computed(() => {
  const fit = locked.value ? config.value?.streamingMode.lockedFit : undefined;
  if (!fit || !(fit.scoreBoard > 0) || !(fit.boardPx > 0)) return undefined;
  return fit;
});

/**
 * The scoreboard's fit to the window: {@link fitScale} as the window has it now,
 * or, locked, as it had it then. Locking is meant to keep a crop in the streaming
 * software valid, which a scoreboard that shrinks for a narrower window, a sets
 * match or more players than fit would not.
 */
const appliedFit = computed(() => lockedFit.value?.scoreBoard ?? fitScale.value);

/** The board's width and height. */
const boardSize = computed(() => lockedFit.value ? `${lockedFit.value.boardPx}px` : `${BOARD_WINDOW_SHARE * 100}vw`);

/** Whether the scoreboard is still in the corner CSS keeps it in until it is first moved. */
const scoreBoardInCorner = computed(() => scoreBoardElementX.value === 0 && scoreBoardElementY.value === 0);

// Helper to get number of throws in current turn
const currentThrowCount = computed(() => visitThrows.value.length);

// Computed property to check for possible checkout
// Returns the checkout guide adjusted for darts already thrown
const possibleCheckout = computed(() => {
  // Check if checkout feature is enabled in config
  if (!config.value?.streamingMode.checkout) return null;

  const match = gameData.value?.match;
  const state = match?.state as {
    checkoutGuide?: Array<{ name: string }>;
    checkoutGuides?: Array<Array<{ name: string }> | null>;
  } | undefined;
  if (!match || !state) return null;

  const currentPlayerIndex = match.player;
  const currentScore = match.gameScores?.[currentPlayerIndex];

  // Return null if no valid score
  if (!currentScore || currentScore <= 0) return null;

  // The rebuilt site sends a route per player; older payloads carry only the
  // singular one, which belongs to whoever is throwing. Either way what is
  // wanted here is the route for the player at the oche.
  const checkoutGuide = state.checkoutGuides?.[currentPlayerIndex] ?? state.checkoutGuide;
  if (!checkoutGuide?.length) return null;

  const throwsAlreadyMade = currentThrowCount.value;

  // Build an array where each position matches the dart position (0, 1, 2)
  // For darts already thrown, the position is null
  // For remaining darts, map from the checkoutGuide
  const result: (typeof checkoutGuide[0] | null)[] = [ null, null, null ];

  for (let i = 0; i < 3; i++) {
    if (i < throwsAlreadyMade) {
      // This dart has already been thrown
      result[i] = null;
    } else {
      // Map from checkout guide: index in guide = dart position - throws already made
      const guideIndex = i - throwsAlreadyMade;
      result[i] = checkoutGuide[guideIndex] || null;
    }
  }

  return result;
});

onMounted(async () => {
  config.value = await AutodartsToolsConfig.getValue();
  gameData.value = await AutodartsToolsGameData.getValue();

  // The overlay goes when the match does, and a match can be left while those two
  // reads are pending. The watchers and the resize listener registered below would
  // outlive it, with the unmount that releases them already behind us.
  if (unmounted) return;

  gameDataUnwatch?.();
  gameDataUnwatch = AutodartsToolsGameData.watch((value) => {
    gameData.value = value;

    // A dart has landed, so the site's board has a new hit highlight on it.
    paintBoard();
  });

  // Settings were read once here and never again, so nothing chosen on the
  // settings page — the chroma colour, the background, which rows to show, the
  // footer — reached a match already in progress. You had to leave the match and
  // come back, which is not a thing to ask of anyone mid-broadcast.
  configUnwatch?.();
  configUnwatch = AutodartsToolsConfig.watch((value: IConfig) => {
    // Our own write, handed back. The placement in it is already on screen, and
    // one older than the last we wrote is out of date: taking that one would
    // put the board back where it was a moment ago. See `ownWrites`.
    const own = ownWrites.indexOf(placementKey(value?.streamingMode));
    if (own >= 0) {
      const latest = own === ownWrites.length - 1;
      ownWrites.splice(0, own + 1);
      if (latest) config.value = value;
      return;
    }

    config.value = value;
    adoptPlacement(value);
  });

  // Set up board image watcher
  boardImagesUnwatch?.();
  boardImagesUnwatch = AutodartsToolsBoardImages.watch((boardImages: IBoardImages) => {
    if (boardImages.images.length > 0) {
      currentBoardImage.value = boardImages.images[boardImages.images.length - 1];
    }
  });

  onResize = () => {
    viewportWidth.value = window.innerWidth;
    viewportHeight.value = window.innerHeight;
  };
  window.addEventListener("resize", onResize);

  // The header button belongs to the match screen, not to this component, so it
  // has to be put back whenever the site re-renders the header away.
  statusUnwatch?.();
  statusUnwatch = AutodartsToolsStreamingModeStatus.watch((value: boolean) => {
    enabled.value = value;
    syncButton();
  });

  try {
    await initStreamModeButton();

    // Load saved positions and scales
    coordsElementScale.value = config.value?.streamingMode.coordsSettings?.scale || 1;
    scoreBoardScale.value = config.value?.streamingMode.scoreBoardSettings?.scale || 1;
    coordsElementX.value = config.value?.streamingMode.coordsSettings?.x || 0;
    coordsElementY.value = config.value?.streamingMode.coordsSettings?.y || 0;
    scoreBoardElementX.value = config.value?.streamingMode.scoreBoardSettings?.x || 0;
    scoreBoardElementY.value = config.value?.streamingMode.scoreBoardSettings?.y || 0;

    enabled.value = await AutodartsToolsStreamingModeStatus.getValue() || false;
    syncButton();

    nextTick(paintBoard);
  } catch (e) {
    console.error("Autodarts Tools: Streaming Mode - initialization error", e);
  }
});

/**
 * Put the board on what the overlay is about to show, once.
 *
 * v1 clicked `button[aria-label='Live mode']` / `'Coords mode'`, neither of
 * which the rebuilt site emits — it has one button that cycles through the
 * cameras and the drawn board, so asking for a particular view means pressing
 * it until that view comes up. That is what Board View does, so this borrows it.
 *
 * On entering the overlay rather than on every dart: pressing is a loop with a
 * delay between presses, and running that on each update would leave the board
 * permanently mid-cycle.
 *
 * The board is left alone while Board Skins or Board View is switched on —
 * that one has already chosen, and two features pressing the same button in
 * turn would fight.
 */
async function syncBoardView() {
  if (!enabled.value || !config.value?.streamingMode.board) return;
  if (viewOwner(config.value)) return;

  await setBoardView(config.value.streamingMode.boardImage ? "live" : "image")
    .catch(e => console.error("Autodarts Tools: Streaming Mode - board view", e));
}

watch([ enabled, () => config.value?.streamingMode.boardImage, () => config.value?.streamingMode.board ], () => {
  syncBoardView();
  nextTick(paintBoard);
});

/**
 * Fill the overlay's board with a copy of the site's own.
 *
 * The board is four stacked inline SVGs on the rebuilt site, not an image, so
 * there is nothing to point an `<img>` at — the static PNG this used to fall
 * back to showed no darts and no hit highlight, and the camera frames it
 * preferred only exist when a board is attached. A copy is live, sharp at any
 * scale, and needs no board at all, which is what makes the drawn mode worth
 * having.
 *
 * The layers are positioned by Tailwind classes on the page, and this copy
 * lands in a shadow root where those classes may not have been generated — so
 * they are pinned inline instead. Nothing in the markup refers to a CSS
 * variable, so the colours come across as they are.
 */
function paintBoard(): void {
  const mount = boardMount.value;
  if (!mount) return;

  const board = qs<HTMLElement>(SELECTORS.match.board);
  if (!board) {
    // No board drawn yet — before the match screen has settled, or on a screen
    // that does not show one. The bundled picture is better than a hole.
    if (mount.firstElementChild?.tagName !== "IMG") {
      const image = document.createElement("img");
      image.src = defaultBoardImage;
      image.alt = t("streamingMode.overlay.dartboard");
      image.style.width = "100%";
      image.style.height = "100%";
      mount.replaceChildren(image);
    }
    return;
  }

  const copy = board.cloneNode(true) as HTMLElement;
  copy.removeAttribute("role");
  copy.removeAttribute("aria-label");
  // The site puts the active player's glow on the board with an inline shadow;
  // outside its layout that reads as an accident rather than a highlight.
  copy.style.cssText = "position:relative;width:100%;height:100%;border-radius:9999px;overflow:hidden";
  copy.querySelectorAll("svg").forEach((layer) => {
    layer.style.position = "absolute";
    layer.style.inset = "0";
    layer.style.width = "100%";
    layer.style.height = "100%";
  });
  // Nor does a stylesheet on the page reach in here, Board Skins' included.
  dressBoardCopy(copy);

  mount.replaceChildren(copy);
}

// The mount point comes and goes with the overlay and with the board switch, so
// a copy has to be put into whichever one is on screen now.
watch(boardMount, () => nextTick(paintBoard));

// The stand-in picture is built by hand and stays until the site draws a board,
// so a language picked meanwhile has to reach its alt text.
watch(language, () => {
  const picture = boardMount.value?.firstElementChild;
  if (picture?.tagName === "IMG") (picture as HTMLImageElement).alt = t("streamingMode.overlay.dartboard");
});

/**
 * Follow the scoreboard's height for {@link fitScale}.
 *
 * Re-attached rather than set up once: the element comes and goes with the match
 * data, and swapping skins replaces it outright.
 */
watch(scoreBoardElement, (element) => {
  scoreBoardResize?.disconnect();
  scoreBoardResize = null;
  if (!element) {
    scoreBoardHeight.value = 0;
    return;
  }

  scoreBoardHeight.value = element.offsetHeight;
  scoreBoardResize = new ResizeObserver(() => {
    scoreBoardHeight.value = element.offsetHeight;
  });
  scoreBoardResize.observe(element);
}, { immediate: true });

/**
 * Freeze a layout that was locked somewhere this overlay could not see: on the
 * settings page, or in another tab. Waits until there is a scoreboard to measure.
 */
watch([ enabled, scoreBoardElement, locked, () => config.value?.streamingMode.lockedFit ], () => {
  if (!enabled.value || !locked.value || lockedFit.value) return;
  nextTick(() => {
    if (locked.value && !lockedFit.value && freezeLayout()) savePlacement();
  });
});

onUnmounted(() => {
  unmounted = true;
  endDrag();

  gameDataUnwatch?.();
  gameDataUnwatch = null;

  boardImagesUnwatch?.();
  boardImagesUnwatch = null;

  statusUnwatch?.();
  statusUnwatch = null;

  configUnwatch?.();
  configUnwatch = null;

  stopLanguageListener?.();
  stopLanguageListener = null;

  if (onResize) window.removeEventListener("resize", onResize);
  onResize = null;

  scoreBoardResize?.disconnect();
  scoreBoardResize = null;

  headerObserver?.disconnect();
  headerObserver = null;

  // Injected into the page rather than rendered by this component, so unmounting
  // does not take it with it.
  document.getElementById(BUTTON_ID)?.remove();
  streamingModeButton.value = null;
});

/**
 * Take the board's and the scoreboard's placement from settings, when settings
 * has something different to say.
 *
 * The refs are what the overlay is drawn from, and while a drag is in progress
 * they are the newer truth — so the two are only pulled together when nothing is
 * being dragged and the values actually differ. That last condition is what
 * stops this and the watcher that saves them from writing to each other in a
 * circle; it is also what makes *Reset Positions* on the settings page move an
 * overlay that is already on screen.
 */
function adoptPlacement(value: IConfig): void {
  if (isCoordsDragging.value || isScoreBoardDragging.value) return;

  const coords = value.streamingMode.coordsSettings;
  const board = value.streamingMode.scoreBoardSettings;

  if (coords) {
    if (coordsElementScale.value !== (coords.scale ?? 1)) coordsElementScale.value = coords.scale ?? 1;
    if (coordsElementX.value !== (coords.x ?? 0)) coordsElementX.value = coords.x ?? 0;
    if (coordsElementY.value !== (coords.y ?? 0)) coordsElementY.value = coords.y ?? 0;
  }

  if (board) {
    if (scoreBoardScale.value !== (board.scale ?? 1)) scoreBoardScale.value = board.scale ?? 1;
    if (scoreBoardElementX.value !== (board.x ?? 0)) scoreBoardElementX.value = board.x ?? 0;
    if (scoreBoardElementY.value !== (board.y ?? 0)) scoreBoardElementY.value = board.y ?? 0;
  }
}

/** The state the overlay is in, and the only place it is written. */
function toggleEnabled(): void {
  enabled.value = !enabled.value;
  AutodartsToolsStreamingModeStatus.setValue(enabled.value);
  syncButton();
}

/** Keep the header button showing which state the overlay is in. */
function syncButton(): void {
  const button = streamingModeButton.value;
  if (!button) return;

  button.toggleAttribute("data-active", enabled.value);
  // The header's icon buttons carry no active state of their own, so this is
  // the extension's: the site's blue for on, its own muted grey for off.
  button.style.color = enabled.value ? "var(--color-blue-40, #63b3ed)" : "";
  button.title = enabled.value ? t("streamingMode.overlay.leave") : t("features.streamingMode");
}

/**
 * The overlay's switch, in the match header beside the site's own icons.
 *
 * v1 cloned the last item out of the Chakra mode bar and appended a copy —
 * neither that bar nor the `#ad-ext-*` hooks it was found through exist on the
 * rebuilt site, so no button was ever built and the overlay could not be
 * switched on from a match at all. This builds its own and borrows the class off
 * a sibling, which is how Automatic Fullscreen puts one there.
 */
async function initStreamModeButton() {
  if (document.getElementById(BUTTON_ID) || building) return;

  // Held across the wait below, not just checked before it. The observer that
  // calls this again fires on every DOM change, and the wait is long — so
  // without the flag a header that had gone away collected one pending build per
  // mutation, and every one of them appended a button when the header returned.
  building = true;
  try {
    const header = await waitForElement(SELECTORS.match.header, 15000).catch(() => null);

    // The overlay goes when the match does, and a match can be left inside those
    // 15 s. A button, a header observer and a language listener registered now
    // would outlive it, with the unmount that releases them already behind us.
    if (unmounted) return;

    if (!header) {
      console.warn("Autodarts Tools: Streaming Mode - no match header found; use the overlay's own controls");
      return;
    }

    // The icon buttons live in the header's right-hand group; a sibling of the
    // existing ones inherits their hit area and spacing for free.
    const iconGroup = qs<HTMLElement>(SELECTORS.match.headerIconGroup, header) ?? header;
    const sibling = iconGroup.querySelector("button");

    const button = document.createElement("button");
    button.id = BUTTON_ID;
    button.type = "button";
    button.setAttribute("aria-label", t("features.streamingMode"));
    button.className = sibling?.className ?? "";
    button.style.cursor = "pointer";
    button.innerHTML = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\"><g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><path d=\"M7 9h.01m9.74 3H22l-3.5 7l-3.09-4.32\"/><path d=\"m18 9.5l-4 8l-10.39-5.2a2.92 2.92 0 0 1-1.3-3.91L3.69 5.6a2.92 2.92 0 0 1 3.92-1.3ZM2 19h3.76a2 2 0 0 0 1.8-1.1L9 15m-7 6v-4\"/></g></svg>";
    button.addEventListener("click", toggleEnabled);

    iconGroup.appendChild(button);
    streamingModeButton.value = button;
    syncButton();

    // The button's name is written once and the button then stays in the header
    // for the whole match, so a language picked meanwhile has to reach it, and
    // its tooltip, which `syncButton` words for the state it is in. A run after
    // the header re-rendered the old button away replaces a listener that holds
    // a node nobody can see.
    stopLanguageListener?.();
    stopLanguageListener = onLanguageChange(() => {
      button.setAttribute("aria-label", t("features.streamingMode"));
      syncButton();
    });

    watchHeader(iconGroup);
  } finally {
    building = false;
  }
}

/**
 * Put the button back when the site re-renders the header without it.
 *
 * The header is React and is rebuilt on route and layout changes, which takes
 * anything of ours in it with it. Every other injected control on this screen is
 * CSS on an attribute and comes back by itself; this one is a real element, and
 * losing it while the overlay is off leaves nothing to switch it on with.
 */
function watchHeader(iconGroup: HTMLElement): void {
  headerObserver?.disconnect();
  headerObserver = new MutationObserver(() => {
    if (document.getElementById(BUTTON_ID)) return;

    const button = streamingModeButton.value;
    if (!button) return;

    if (iconGroup.isConnected) iconGroup.appendChild(button);
    else initStreamModeButton().catch(e => console.error(e));
  });

  // The app shell rather than the header, which is itself one of the things
  // that gets replaced. One `getElementById` per mutation is cheap enough to
  // sit under a screen that re-renders on every dart.
  const root = qs<HTMLElement>(SELECTORS.app.root) ?? document.body;
  headerObserver.observe(root, { childList: true, subtree: true });
}

function handleToggleSettings() {
  settings.value = !settings.value;
}

async function handleCloseSettings() {
  settings.value = false;
}

/**
 * Follow a slider as it moves. It is saved once, when it is let go
 * (`@value-commit`), not at every step.
 */
function handleSliderUpdate(type: "coords" | "score", value: number[]) {
  if (locked.value) return;

  switch (type) {
    case "coords":
      coordsElementScale.value = value[0];
      break;
    case "score":
      scoreBoardScale.value = value[0];
      break;
  }
}

function handleResetSettings() {
  if (locked.value) return;

  coordsElementScale.value = 1;
  coordsElementY.value = 0;
  coordsElementX.value = 0;
  scoreBoardScale.value = 1;
  scoreBoardElementY.value = 0;
  scoreBoardElementX.value = 0;
  savePlacement();
}

/** The cursor over the board or the scoreboard: none to grab while locked. */
function dragCursor(dragging: boolean): string {
  if (locked.value) return "default";
  return dragging ? "grabbing" : "grab";
}

/**
 * Start a press on the board or the scoreboard, which becomes a drag once it has
 * moved {@link DRAG_THRESHOLD_PX}. Until then it is a click, so the gear and the
 * ✕ on the scoreboard go on working, and a click no longer nudges anything.
 *
 * The listeners are on the document for the length of the press, so a pointer
 * that outruns the element is still followed.
 */
function startDrag(target: "board" | "score", event: PointerEvent): void {
  if (locked.value || drag || event.button !== 0 || !event.isPrimary) return;

  const from = target === "board"
    ? { x: coordsElementX.value, y: coordsElementY.value }
    : scoreBoardPlacement();
  if (!from) return;

  drag = {
    target,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    fromX: from.x,
    fromY: from.y,
    moving: false,
  };
  document.addEventListener("pointermove", onDragMove);
  document.addEventListener("pointerup", onDragEnd);
  document.addEventListener("pointercancel", onDragEnd);
}

/**
 * Where the scoreboard is placed, as the `x`, `y` it is stored as.
 *
 * A scoreboard still in its default corner is placed by CSS, and its `x`, `y`
 * are the 0, 0 that say so — a drag that started from those threw it into the
 * top-left corner, mostly off screen. It is measured where it is drawn instead.
 */
function scoreBoardPlacement(): { x: number; y: number } | null {
  if (!scoreBoardInCorner.value) return { x: scoreBoardElementX.value, y: scoreBoardElementY.value };

  const element = scoreBoardElement.value;
  if (!element) return null;

  const at = layoutOrigin(element.getBoundingClientRect(), element.offsetWidth, element.offsetHeight);
  return { x: at.left, y: at.top + rowLift(rows.value.length, metrics.value.rowPx) };
}

/**
 * Follow the pointer, one to one. The movement used to be divided by the
 * element's scale, but `left` and `top` are not scaled, so at any scale but 100 %
 * the element slid out from under the pointer: at 150 %, a third behind it.
 */
function onDragMove(event: PointerEvent): void {
  if (!drag || event.pointerId !== drag.pointerId) return;

  const dx = event.clientX - drag.startX;
  const dy = event.clientY - drag.startY;

  if (!drag.moving) {
    if (Math.abs(dx) < DRAG_THRESHOLD_PX && Math.abs(dy) < DRAG_THRESHOLD_PX) return;
    drag.moving = true;
    if (drag.target === "board") isCoordsDragging.value = true;
    else isScoreBoardDragging.value = true;
  }

  if (drag.target === "board") {
    coordsElementX.value = drag.fromX + dx;
    coordsElementY.value = drag.fromY + dy;
  } else {
    scoreBoardElementX.value = drag.fromX + dx;
    scoreBoardElementY.value = drag.fromY + dy;
  }
  event.preventDefault();
}

/** Let go: saved once, here, where every move used to be. */
function onDragEnd(event: PointerEvent): void {
  if (!drag || event.pointerId !== drag.pointerId) return;

  const moved = drag.moving;
  endDrag();
  if (!moved) return;

  // The click, if the release makes one, is dispatched with it, before this runs.
  swallowClick = true;
  setTimeout(() => {
    swallowClick = false;
  }, 0);
  savePlacement();
}

/** Drop whatever press is in progress, without saving it. */
function endDrag(): void {
  document.removeEventListener("pointermove", onDragMove);
  document.removeEventListener("pointerup", onDragEnd);
  document.removeEventListener("pointercancel", onDragEnd);
  drag = null;
  isCoordsDragging.value = false;
  isScoreBoardDragging.value = false;
}

/** The click that ends a drag, kept from whatever it was let go over. */
function swallowDragClick(event: MouseEvent): void {
  if (!swallowClick) return;
  swallowClick = false;
  event.stopPropagation();
  event.preventDefault();
}

/**
 * Lock the layout, or unlock it, from the overlay's own dialog.
 *
 * Locking keeps what the window has decided so far ({@link freezeLayout}), so it
 * moves nothing; unlocking hands those decisions back to the window. Both go to
 * the config on this overlay at once, as well as to storage, so the dialog does
 * not wait on a write that a background image can make slow.
 */
function setLocked(on: boolean): void {
  const streaming = config.value?.streamingMode;
  if (!streaming || on === locked.value) return;

  endDrag();
  streaming.locked = on;
  if (on) freezeLayout();
  else delete streaming.lockedFit;
  savePlacement();
}

/**
 * Keep what the window has decided about the layout, on the config this overlay
 * draws from: the scoreboard's fit, the board's width, and the scoreboard's place
 * if CSS is still keeping it in its corner. Locking with these kept changes
 * nothing on screen; locking without them grew a scoreboard that had been shrunk
 * to fit, which could then only be made smaller by unlocking it — and shrinking
 * it again.
 *
 * @returns whether there was a scoreboard to measure.
 */
function freezeLayout(): boolean {
  const streaming = config.value?.streamingMode;
  if (!streaming || !scoreBoardElement.value) return false;

  const at = scoreBoardPlacement();
  if (at) {
    scoreBoardElementX.value = at.x;
    scoreBoardElementY.value = at.y;
  }

  streaming.lockedFit = {
    scoreBoard: fitScale.value,
    boardPx: coordsElement.value?.offsetWidth || window.innerWidth * BOARD_WINDOW_SHARE,
  };
  return true;
}

/**
 * The part of the config this overlay writes, as canonical JSON: the two
 * placements and the lock. Used to tell its own writes, coming back from storage,
 * from anyone else's.
 */
function placementKey(streaming: Partial<IConfig["streamingMode"]> | undefined): string {
  return canonicalJson({
    coordsSettings: streaming?.coordsSettings ?? null,
    scoreBoardSettings: streaming?.scoreBoardSettings ?? null,
    locked: !!streaming?.locked,
    lockedFit: streaming?.lockedFit ?? null,
  });
}

/**
 * Save the board's and the scoreboard's placement and the lock, as they are on
 * the overlay now. Called when something is let go — a drag, a slider — rather
 * than as it moves, and queued behind any save still running.
 */
function savePlacement(): Promise<void> {
  saving = saving
    .then(writePlacement)
    .catch(e => console.error("Autodarts Tools: Streaming Mode - could not save the layout", e));
  return saving;
}

/**
 * The write itself: storage as it is now, with only this overlay's part of it
 * replaced, so a setting changed elsewhere meanwhile is not written back over.
 * The whole config used to be written from the copy this overlay held.
 */
async function writePlacement(): Promise<void> {
  const streaming = config.value?.streamingMode;
  if (!streaming) return;

  const stored = await AutodartsToolsConfig.getValue();
  const next: IConfig["streamingMode"] = {
    ...stored.streamingMode,
    coordsSettings: { scale: coordsElementScale.value, x: coordsElementX.value, y: coordsElementY.value },
    scoreBoardSettings: { scale: scoreBoardScale.value, x: scoreBoardElementX.value, y: scoreBoardElementY.value },
    locked: !!streaming.locked,
  };
  if (streaming.locked && streaming.lockedFit) next.lockedFit = { ...streaming.lockedFit };
  else delete next.lockedFit;

  const key = placementKey(next);
  if (key === placementKey(stored.streamingMode)) return;

  ownWrites.push(key);
  if (ownWrites.length > OWN_WRITES_KEPT) ownWrites.shift();
  await AutodartsToolsConfig.setValue({ ...stored, streamingMode: next });
}
</script>

<style scoped>
.gradient-bg {
  background-image: radial-gradient(50% 30% at 86% 0%, rgba(49, 51, 112, 0.89) 0%, rgba(64, 52, 134, 0) 100%),
                    radial-gradient(50% 70% at 70% 22%, rgba(38, 89, 154, 0.9) 0%, rgba(64, 52, 134, 0) 100%),
                    radial-gradient(50% 70% at 112% 44%, rgba(44, 67, 108, 0.85) 0%, rgba(64, 52, 134, 0) 100%),
                    radial-gradient(90% 90% at -12% 89%, rgba(15, 47, 80, 0.88) 0%, rgba(64, 52, 134, 0) 100%),
                    radial-gradient(50% 70% at -2% 53%, rgba(52, 32, 95, 0.89) 0%, rgba(64, 52, 134, 0) 100%),
                    radial-gradient(50% 70% at 36% 22%, rgba(64, 52, 134, 0.83) 0%, rgba(64, 52, 134, 0) 100%),
                    radial-gradient(50% 40% at 66% 59%, rgba(32, 111, 185, 0.87) 7%, rgba(32, 111, 185, 0) 100%),
                    radial-gradient(75% 75% at 50% 50%, rgb(54, 98, 185) 1%, rgb(45, 40, 91) 100%);
}
</style>
