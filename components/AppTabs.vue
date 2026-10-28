<template>
  <!--
    Design system › Tabs › NavTabs — "underline tabs for switching views inside
    a page". The four Tools tabs do exactly that, so they use this rather than
    PillTabs, which the system reserves for filtering within a single view.

    No pill background: the active tab is bold and full-contrast with a 2px
    white rule, matching the site's own "Upcoming / Running / Finished".

    `size="sm"` is for tabs inside a dialog (the WLED panel): a step down from
    the page's own tabs. The `tab` slot stands in for a tab's label, so a tab
    can carry an icon, a count or a dot (a part with no text is aria-hidden, and
    a dot that means something gets sr-only text); left out, it is the label's
    text. With `idPrefix`, each button has the id `<prefix>-tab-<index>` and
    points at `<prefix>-panel-<index>`, so a panel with that id can name its tab
    as its label.
  -->
  <nav class="adt-tabs w-full overflow-x-auto" :class="{ 'is-sm': size === 'sm' }" role="tablist">
    <button
      @click="updateActiveTab(index)"
      v-for="(tab, index) in tabs"
      :id="idPrefix ? `${idPrefix}-tab-${index}` : undefined"
      :key="index"
      :class="[ 'adt-tab whitespace-nowrap', { 'is-active': activeTab === index } ]"
      :aria-controls="idPrefix ? `${idPrefix}-panel-${index}` : undefined"
      :aria-selected="activeTab === index"
      type="button"
      role="tab"
    >
      <slot :tab="tab" :index="index" :active="activeTab === index" name="tab">
        {{ tab }}
      </slot>
    </button>
  </nav>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  tabs: string[];
  modelValue: number;
  size?: "md" | "sm";
  idPrefix?: string;
}>(), {
  size: "md",
  idPrefix: undefined,
});

const emit = defineEmits<{
  (e: "update:modelValue", value: number): void;
}>();

const activeTab = computed(() => props.modelValue);

function updateActiveTab(index: number) {
  emit("update:modelValue", index);
}
</script>
