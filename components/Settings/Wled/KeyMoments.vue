<template>
  <!--
    Key moments, the first thing on the Effects tab: a tile for each moment most lights are set up for
    (utils/wled-moments.ts), seven in a grid. A tile names the effect that plays on its trigger beside a play button,
    and one press on the rest of it does what comes next: a moment with no effect gets a new one, a moment with one
    opens it, and a moment with several is shown in the list. The panel's one blue button stays the list's Add.
    Spec: docs/superpowers/specs/2026-10-28-wled-tabs-design.md, §2.

    The tile is one button: the stretched button's ::after covers it, and the play button, a button of its own, sits
    above it (z-10), so nothing interactive is nested. The ::after has the tile's corners itself (`inherit` would take
    the button's, which has none) and draws the focus ring itself: Tailwind's shadow utility given a var() only sets
    the colour of a shadow, and no ring comes of it.
  -->
  <section class="mb-10">
    <div class="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <h3 class="adt-section-title min-w-0 [overflow-wrap:anywhere]">
        {{ set ? t("wled.moments.titleIn", { set }) : t("wled.moments.title") }}
      </h3>
      <p class="whitespace-nowrap text-sm text-[var(--ad-text-muted)]">
        {{ t("wled.moments.count", { set: setCount, total: MOMENTS.length }) }}
      </p>
    </div>

    <div class="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-7">
      <!-- A group named for its moment, so a screen reader says whose Set, Edit or Show a button is. -->
      <div
        v-for="tile in tiles"
        :key="tile.id"
        :aria-label="t(tile.titleKey)"
        :class="tileClass(tile)"
        :title="tile.descriptionKey ? t(tile.descriptionKey) : undefined"
        class="relative min-w-0 rounded-[var(--ad-radius-md)] border p-2.5 transition-colors"
        role="group"
      >
        <p class="truncate text-[10px] font-extrabold uppercase tracking-wider" :class="tile.warn ? 'text-[var(--ad-warning)]' : 'text-[var(--ad-text-muted)]'">
          {{ t(tile.titleKey) }}
        </p>
        <span v-if="tile.descriptionKey" :id="descriptionId(tile)" class="sr-only">{{ t(tile.descriptionKey) }}</span>

        <div class="mt-2 flex min-w-0 items-center gap-2">
          <template v-if="tile.effect">
            <!-- The design system's small size (as its xs button), over the list's: a tile is 125 to 150 px wide at lg, and the name needs the room. -->
            <PlayButton
              @click="play(tile)"
              :label="nameOf(tile.effect)"
              :playing="sending.includes(stableKey(tile.effect))"
              :title="t('wled.list.send')"
              class="relative z-10 !size-6 !rounded-[var(--ad-radius-sm)] !text-[18px]"
            />
            <button
              @click="press(tile)"
              :aria-describedby="tile.descriptionKey ? descriptionId(tile) : undefined"
              :aria-label="pressLabel(tile)"
              :class="PRESS_CLASS"
              class="min-w-0 flex-1 truncate text-left text-sm font-bold text-[var(--ad-text-primary)]"
              type="button"
            >
              {{ nameOf(tile.effect) }}
            </button>
            <span v-if="durationMs(tile.effect) > 0" class="shrink-0 text-xs text-[var(--ad-text-muted)]">{{ t("wled.list.duration", { n: tile.effect.duration ?? 0 }) }}</span>
            <span v-if="tile.indexes.length > 1" class="shrink-0 rounded-[5px] bg-white/10 px-[5px] py-px text-[10.5px] font-extrabold text-[var(--ad-text-secondary)]">{{ t("wled.moments.more", { count: tile.indexes.length - 1 }) }}</span>
          </template>
          <button
            @click="press(tile)"
            v-else
            :aria-describedby="tile.descriptionKey ? descriptionId(tile) : undefined"
            :aria-label="pressLabel(tile)"
            :class="PRESS_CLASS"
            class="flex min-h-6 min-w-0 flex-1 items-center gap-1.5 text-left text-sm font-bold text-[var(--ad-text-secondary)]"
            type="button"
          >
            <span class="icon-[material-symbols--add-rounded] shrink-0 text-base" aria-hidden="true" />
            <span class="truncate">{{ t("wled.moments.set") }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- The resting light's tile is amber for the same reason; the starter set brings one. -->
    <AppAlert v-if="restMissing" class="mt-3" compact variant="warning">
      {{ t("wled.moments.noRest") }}
      <template #action>
        <AppButton @click="emit('starter')" :loading="starting" auto size="sm" :title="t('wled.starter.hint')">
          {{ t("wled.starter.label") }}
        </AppButton>
      </template>
    </AppAlert>
  </section>
</template>

<script setup lang="ts">
import AppAlert from "../../AppAlert.vue";
import AppButton from "../../AppButton.vue";
import PlayButton from "../Library/PlayButton.vue";
import { stableKey } from "../Library/stable-key";

import type { MessageKey } from "@/utils/i18n";
import type { IWled } from "@/utils/storage";
import type { MomentId, MomentTile } from "@/utils/wled-moments";

import { durationMs } from "@/utils/wled-duration";
import { MOMENTS, momentTile, restingLightMissing, triggerList } from "@/utils/wled-moments";

const props = withDefaults(defineProps<{
  /** The effects of the set being viewed, the list the library edits: what `edit` and `play` count their indexes in. */
  effects: IWled[];
  /** The effects on their way from a play button, by stableKey: the panel's, so a tile here and a row in the list agree. */
  sending?: readonly number[];
  /** The starter set is being made, from here or elsewhere in the panel: its button waits until it is. */
  starting?: boolean;
  /** The set being viewed, by its label, for the heading: given only while there are several sets, as the list's title is. */
  set?: string;
}>(), {
  sending: () => [],
  starting: false,
  set: undefined,
});

const emit = defineEmits<{
  /** A new effect on the moment's trigger, from a tile that has none. */
  add: [ trigger: string ];
  /** The moment's one effect, to open in its dialog. */
  edit: [ index: number ];
  /** An effect sent from its play button. */
  play: [ index: number ];
  /** The moment's several effects, to be shown in the list: it is searched for the trigger. */
  show: [ trigger: string ];
  /** The starter set, from the warning that the set has no resting light. */
  starter: [];
}>();

/** Each moment's name, and the line a tile carries where the name doesn't say it all. */
const TEXTS: Record<MomentId, { titleKey: MessageKey; descriptionKey?: MessageKey }> = {
  rest: { titleKey: "wled.moments.rest.title", descriptionKey: "wled.moments.rest.description" },
  max: { titleKey: "wled.moments.max.title" },
  bust: { titleKey: "wled.moments.bust.title" },
  leg: { titleKey: "wled.moments.leg.title" },
  match: { titleKey: "wled.moments.match.title" },
  takeout: { titleKey: "wled.moments.takeout.title", descriptionKey: "wled.moments.takeout.description" },
  after: { titleKey: "wled.moments.after.title", descriptionKey: "wled.moments.after.description" },
};

/** A tile's button is the whole tile through its ::after, which takes the tile's corners and draws the focus ring (see the comment at the top). */
const PRESS_CLASS = "after:absolute after:inset-0 after:rounded-[var(--ad-radius-md)] after:content-[''] focus-visible:outline-none focus-visible:after:[box-shadow:var(--ad-focus-ring)]";

/** What a tile shows of its moment: the effects on its trigger (utils/wled-moments.ts), and the moment's texts. */
interface Tile extends MomentTile {
  id: MomentId;
  trigger: string;
  titleKey: MessageKey;
  descriptionKey?: MessageKey;
  /** The effect at `shown`, the one the tile names. */
  effect?: IWled;
  /** The resting light's tile while the set has effects but no resting light that plays. */
  warn: boolean;
}

const { t } = useI18n();

/** Whether the set has effects but no resting light that plays: the resting light's tile warns of it, and a note says what to do. */
const restMissing = computed(() => restingLightMissing(props.effects));
const tiles = computed<Tile[]>(() => MOMENTS.map((moment) => {
  const tile = momentTile(props.effects, moment.trigger);
  return {
    ...moment,
    ...TEXTS[moment.id],
    ...tile,
    effect: tile.shown === undefined ? undefined : props.effects[tile.shown],
    warn: moment.id === "rest" && restMissing.value,
  };
}));
/** How many moments have an effect: the heading's count. */
const setCount = computed(() => tiles.value.filter(tile => tile.indexes.length > 0).length);

/** An effect as the list names it: its name, else its first trigger. */
function nameOf(effect: IWled): string {
  return effect.name || triggerList(effect.triggers)[0] || t("wled.list.untitled");
}

/** A tile's fill and border: a card with effects, an outline without, a dashed amber one for the resting light that is missing, and dimmed while every effect is off. */
function tileClass(tile: Tile): string[] {
  const hasEffects = tile.indexes.length > 0;
  const classes = [ hasEffects ? "bg-[var(--ad-surface-card)] hover:bg-[var(--ad-surface-card-hover)]" : "hover:bg-white/5" ];
  // 60 % of the warning colour: an opacity modifier makes no CSS for a var(), a colour-mix() does.
  if (tile.warn) classes.push("border-dashed border-[color-mix(in_srgb,var(--ad-warning)_60%,transparent)]");
  else classes.push(hasEffects ? "border-[var(--ad-border-subtle)]" : "border-dashed border-white/20");
  if (tile.off) classes.push("opacity-45");
  return classes;
}

/** The id of the line a tile's button is described by, for the moments that have one. */
function descriptionId(tile: Tile): string {
  return `wled-moment-${tile.id}-description`;
}

/** What a screen reader calls a tile's button, whose visible text is only an effect's name, or Set. */
function pressLabel(tile: Tile): string {
  const moment = t(tile.titleKey);
  if (!tile.effect) return t("wled.moments.tile.set", { moment });
  if (tile.indexes.length === 1) return t("wled.moments.tile.edit", { moment, name: nameOf(tile.effect) });
  return t("wled.moments.tile.show", { moment, count: tile.indexes.length });
}

/** A tile's play button sends the effect the tile names. */
function play(tile: Tile) {
  if (tile.shown !== undefined) emit("play", tile.shown);
}

/** A tile's press: a moment with none gets a new effect, one with one opens it, one with several is shown in the list. */
function press(tile: Tile) {
  if (!tile.indexes.length) emit("add", tile.trigger);
  else if (tile.indexes.length === 1) emit("edit", tile.indexes[0]);
  else emit("show", tile.trigger);
}
</script>
