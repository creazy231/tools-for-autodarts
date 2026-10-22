<template>
  <!--
    Key moments, between the effect sets and the list: a row for each moment most lights are set up for
    (utils/wled-moments.ts), with the effects of the set being viewed that are on its trigger, and one quiet button to
    set one up; the resting light's row also offers the starter set while the set has none. The panel's one blue
    button stays the list's Add.
  -->
  <section class="mb-10">
    <h3 class="adt-section-title">
      {{ t("wled.moments.title") }}
    </h3>
    <p class="mt-2 text-sm text-[var(--ad-text-muted)]">
      {{ t("wled.moments.intro") }}
    </p>

    <!-- A group named for its moment, so a screen reader says whose Set or Edit a button is. -->
    <OptionRow
      v-for="row in rows"
      :key="row.id"
      :aria-label="t(row.titleKey)"
      :description="row.descriptionKey ? t(row.descriptionKey) : undefined"
      :title="t(row.titleKey)"
      role="group"
    >
      <!-- The resting light's row says what having none means, under what it is. -->
      <template v-if="row.id === 'rest' && !restingLight" #description>
        {{ t("wled.moments.rest.description") }}
        <span class="mt-1 block text-[var(--ad-warning)]">{{ t("wled.moments.noRest") }}</span>
      </template>

      <!--
        Right of the text, and under it on a phone, where it starts at the left: the effects wrap, the button last.
        Narrower while the panel is, so the text beside it keeps room for its lines.
      -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2 sm:max-w-64 sm:justify-end lg:max-w-xs">
        <span
          v-for="index in row.indexes"
          :key="stableKey(effects[index])"
          class="flex min-w-0 max-w-full items-center gap-2"
          :class="[{ 'opacity-45': !effects[index].enabled }]"
        >
          <PlayButton @click="emit('play', index)" :label="nameOf(effects[index])" :playing="sending.includes(stableKey(effects[index]))" :title="t('wled.list.send')" />
          <span class="truncate text-sm font-bold text-[var(--ad-text-primary)]" :title="nameOf(effects[index])">{{ nameOf(effects[index]) }}</span>
          <span v-if="durationMs(effects[index]) > 0" class="shrink-0 text-xs text-[var(--ad-text-muted)]">{{ t("wled.list.duration", { n: effects[index].duration ?? 0 }) }}</span>
        </span>
        <!-- Without a resting light, the starter set, which brings one, before the row's own button. -->
        <AppButton @click="emit('starter')" v-if="row.id === 'rest' && !restingLight" :loading="starting" auto size="sm" :title="t('wled.starter.hint')">
          {{ t("wled.starter.label") }}
        </AppButton>
        <AppButton @click="press(row)" auto size="sm">
          {{ t(row.buttonKey) }}
        </AppButton>
      </div>
    </OptionRow>
  </section>
</template>

<script setup lang="ts">
import AppButton from "../../AppButton.vue";
import OptionRow from "../Library/OptionRow.vue";
import PlayButton from "../Library/PlayButton.vue";
import { stableKey } from "../Library/stable-key";

import type { MessageKey } from "@/utils/i18n";
import type { IWled } from "@/utils/storage";
import type { MomentId } from "@/utils/wled-moments";

import { durationMs } from "@/utils/wled-duration";
import { MOMENTS, hasRestingLight, momentEffects, triggerList } from "@/utils/wled-moments";

const props = withDefaults(defineProps<{
  /** The effects of the set being viewed, the list the library edits: what `edit` and `play` count their indexes in. */
  effects: IWled[];
  /** The effects on their way from a play button, by stableKey: the panel's, so a row here and the list's agree. */
  sending?: readonly number[];
  /** The starter set is being made, from here or elsewhere in the panel: its button waits until it is. */
  starting?: boolean;
}>(), {
  sending: () => [],
  starting: false,
});

const emit = defineEmits<{
  /** A new effect on the moment's trigger, from Set or Add another. */
  add: [ trigger: string ];
  /** The moment's one effect, to open in its dialog. */
  edit: [ index: number ];
  /** An effect sent from its play button. */
  play: [ index: number ];
  /** The starter set, from the resting light's row while the set has none. */
  starter: [];
}>();

/** Each moment's name, and the line under it where the name doesn't say it all. */
const TEXTS: Record<MomentId, { titleKey: MessageKey; descriptionKey?: MessageKey }> = {
  rest: { titleKey: "wled.moments.rest.title", descriptionKey: "wled.moments.rest.description" },
  max: { titleKey: "wled.moments.max.title" },
  bust: { titleKey: "wled.moments.bust.title" },
  leg: { titleKey: "wled.moments.leg.title" },
  match: { titleKey: "wled.moments.match.title" },
  takeout: { titleKey: "wled.moments.takeout.title", descriptionKey: "wled.moments.takeout.description" },
  after: { titleKey: "wled.moments.after.title", descriptionKey: "wled.moments.after.description" },
};

const { t } = useI18n();

/** A row per moment: its texts, its effects by index, and its button, which says Set with none, Edit with one, Add another with more. */
const rows = computed(() => MOMENTS.map((moment) => {
  const indexes = momentEffects(props.effects, moment.trigger);
  const buttonKey: MessageKey = !indexes.length ? "wled.moments.set" : indexes.length === 1 ? "wled.moments.edit" : "wled.moments.add";
  return { ...moment, ...TEXTS[moment.id], indexes, buttonKey };
}));
/** Whether the set has a resting light that plays: one on gameon that is switched on. */
const restingLight = computed(() => hasRestingLight(props.effects));

/** An effect as the list names it: its name, else its first trigger. */
function nameOf(effect: IWled): string {
  return effect.name || triggerList(effect.triggers)[0] || t("wled.list.untitled");
}

/** A row's button: Edit opens the one effect, Set and Add another a new one on the moment's trigger. */
function press(row: { trigger: string; indexes: number[] }) {
  if (row.indexes.length === 1) emit("edit", row.indexes[0]);
  else emit("add", row.trigger);
}
</script>
