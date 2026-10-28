<template>
  <section>
    <!--
      Heading, search and filters stay in view while the list scrolls under
      them. The dialog body is the scroller, so this sticks to its top edge on
      the dialog's own colour, a pixel above, because the edge falls between
      pixels and a sliver of what scrolled under would show. A panel with a
      sticky bar of its own above the list (WLED's tabs) sets --adt-sticky-top
      to that bar's height and this sticks under it; unset, it is the edge, as
      before.
    -->
    <div class="sticky top-[calc(var(--adt-sticky-top,0px)_-_1px)] z-20 border-b border-[var(--ad-border-subtle)] bg-[var(--ad-surface-overlay)] pb-3 pt-px">
      <div class="flex min-h-12 items-center justify-between gap-3 pt-2">
        <!--
          One run of text: a title too long for its line, a set's name in it on a
          phone, wraps with the count after its last word, not beside the lines.
          It may break inside a word, so a long one ("Weihnachtsbeleuchtung")
          can't push the actions out of the row. Focusable by script only
          (focusHeading), and without an outline: it is not a control.
        -->
        <h3 ref="heading" class="adt-section-title min-w-0 outline-none [overflow-wrap:anywhere]" tabindex="-1">
          <span>{{ title }}<span v-if="entries.length" class="adt-section-count whitespace-nowrap">&nbsp;·&nbsp;{{ entries.length }}</span></span>
        </h3>
        <div class="flex items-center gap-2">
          <slot name="actions" />
        </div>
      </div>
      <template v-if="entries.length">
        <AppSearchInput v-model="query" :placeholder="placeholder" class="mt-3" />
        <div v-if="showPills || filtering" class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <AppFilterPills v-if="showPills" v-model="filter" :label="t('library.section.show')" :options="pills" />
          <p v-if="filtering" aria-live="polite" class="ml-auto text-sm font-semibold tabular-nums text-[var(--ad-text-muted)]">
            {{ t("library.section.shownOf", { shown: shown.length, total: entries.length }) }}
          </p>
        </div>
      </template>
    </div>

    <div ref="list" :class="listClass">
      <slot :entries="shown" :filtering="filtering" :query="query" />
    </div>

    <div v-if="!entries.length" class="flex flex-col items-center px-6 py-14 text-center">
      <span class="mb-4 text-5xl text-white/25" :class="[emptyIcon]" />
      <p class="text-lg font-bold text-white">
        {{ emptyTitle }}
      </p>
      <p class="mt-1 max-w-md text-sm text-[var(--ad-text-muted)]">
        {{ emptyText }}
      </p>
      <div v-if="$slots.empty" class="mt-6 flex flex-wrap justify-center gap-2">
        <slot name="empty" />
      </div>
    </div>

    <div v-else-if="!shown.length" class="flex flex-col items-center px-6 py-14 text-center">
      <span class="icon-[material-symbols--search-off-rounded] mb-4 text-5xl text-white/25" />
      <p class="text-lg font-bold text-white">
        {{ t("library.section.nothingMatches") }}
      </p>
      <p class="mt-1 max-w-md text-sm text-[var(--ad-text-muted)]">
        {{ noMatch }}
      </p>
      <AppButton @click="reset" auto class="mt-6" size="sm">
        {{ t("common.clearSearch") }}
      </AppButton>
    </div>

    <p v-else-if="sortable && filtering && shown.length > 1" class="mt-4 text-center text-xs text-[var(--ad-text-muted)]">
      {{ dragHint }}
    </p>
  </section>
</template>

<script setup lang="ts">
import Sortable from "sortablejs";

import type { LibraryEntry, LibraryFilter, TriggerCategory } from "@/utils/library-search";

import AppButton from "@/components/AppButton.vue";
import AppFilterPills from "@/components/AppFilterPills.vue";
import AppSearchInput from "@/components/AppSearchInput.vue";
import { CATEGORY_LABEL_KEYS, CATEGORY_ORDER, filterCounts, keptFilter, matchesFilter, searchLibrary, showsFilters } from "@/utils/library-search";

/**
 * A feature's list of items: the heading with its count and actions, the
 * search, the trigger filters, and the list itself, which the parent renders
 * through the default slot from the entries this hands it. A panel can set
 * three things from outside: the search text and the picked pill, by binding
 * v-model:query and v-model:filter, and --adt-sticky-top, the height of a
 * sticky bar above the list for the heading to stick under. It can also ask
 * for the focus on the heading (focusHeading), once it has scrolled the list
 * into view.
 *
 * Order is the user's own arrangement, since the engines pick at random among
 * matching items. So the list is filtered, never regrouped, and it can be
 * dragged whenever it shows everything.
 */
const props = withDefaults(defineProps<{
  title: string;
  entries: LibraryEntry[];
  emptyTitle: string;
  emptyText: string;
  emptyIcon?: string;
  /** Left out, it says "Search by name or trigger" in the current language. */
  searchPlaceholder?: string;
  /** Layout of the list: rows by default, a grid for pictures. */
  listClass?: string;
  /** Pill labels that replace the catalog's, as finished text. */
  categoryLabels?: Partial<Record<TriggerCategory, string>>;
  /** Whether items can be dragged into a new order. Not for a list kept in an order of its own, such as the saved players. */
  sortable?: boolean;
  /** Said when a search finds nothing. Left out, the current language's "No item has that in its name, triggers or source." */
  noMatchText?: string;
}>(), {
  emptyIcon: "icon-[material-symbols--library-music-outline-rounded]",
  searchPlaceholder: undefined,
  listClass: "",
  categoryLabels: () => ({}),
  sortable: true,
  noMatchText: undefined,
});

const emit = defineEmits<{ reorder: [ from: number, to: number ] }>();

const { t } = useI18n();

/** The search text: this section's own, unless a panel binds it. */
const query = defineModel<string>("query", { default: "" });
/** The picked pill, the same way: a panel that binds it can put it back on All. */
const filter = defineModel<LibraryFilter>("filter", { default: "all" });
const list = ref<HTMLElement>();
const heading = ref<HTMLElement>();
let sorter: Sortable | undefined;

const matching = computed(() => searchLibrary(props.entries, query.value));
const shown = computed(() => matching.value.filter(entry => matchesFilter(entry, filter.value)));
const filtering = computed(() => query.value.trim() !== "" || filter.value !== "all");
/** Which pills there are comes from the whole library, so they stay put while typing… */
const present = computed(() => filterCounts(props.entries));
/** …and their numbers from what the search leaves. */
const counts = computed(() => filterCounts(matching.value));
const showPills = computed(() => showsFilters(present.value));
const placeholder = computed(() => props.searchPlaceholder ?? t("library.section.searchPlaceholder"));
const noMatch = computed(() => props.noMatchText ?? t("library.section.noMatch"));
/** What dragging needs: the whole list back. These name the All pill and the search's clear button. */
const dragHint = computed(() => {
  const searching = query.value.trim() !== "";
  if (searching && filter.value !== "all") return t("library.section.dragHint.searchAndFilter");
  return searching ? t("library.section.dragHint.search") : t("library.section.dragHint.filter");
});
const pills = computed(() => {
  const options = [ { value: "all", label: t("library.section.all"), count: counts.value.all } ];
  for (const category of CATEGORY_ORDER) {
    if (present.value[category]) {
      const label = props.categoryLabels[category] ?? t(CATEGORY_LABEL_KEYS[category]);
      options.push({ value: category, label, count: counts.value[category] });
    }
  }
  if (present.value.off) options.push({ value: "off", label: t("common.off"), count: counts.value.off });
  return options;
});

onMounted(() => {
  if (!list.value || !props.sortable) return;
  sorter = Sortable.create(list.value, {
    animation: 150,
    handle: ".adt-drag-handle",
    draggable: "[data-index]",
    ghostClass: "adt-sortable-ghost",
    disabled: filtering.value,
    onEnd({ from, item, oldIndex, newIndex }) {
      if (oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) return;
      // Put the node back where Vue left it. Vue moves it itself once the array changes.
      from.removeChild(item);
      from.insertBefore(item, from.children[oldIndex] ?? null);
      emit("reorder", oldIndex, newIndex);
    },
  });
});

watch(filtering, (value) => {
  sorter?.option("disabled", value);
});

// A pill whose last item has gone (the last one off switched back on) goes back
// to All, and so does any pill once the whole row hides.
watch(present, (value) => {
  filter.value = keptFilter(filter.value, value);
});

onBeforeUnmount(() => sorter?.destroy());

function reset() {
  query.value = "";
  filter.value = "all";
}

/**
 * The focus to the heading, for a panel that has just scrolled the list into view from somewhere else: left where it
 * was, it would stay on what was pressed, off screen, and a screen reader would say nothing of where the person is
 * now. The scroll is the panel's own, so this never scrolls.
 */
function focusHeading() {
  heading.value?.focus({ preventScroll: true });
}

defineExpose({ focusHeading });
</script>
