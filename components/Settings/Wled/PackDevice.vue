<template>
  <!--
    Where the packs go: a line that says what answered at the address, with Change, which opens the address field in
    its place, for a WLED other than Your WLED, such as a matrix beside the strip the effects go to. The tab keeps the
    field open from then on (`open`), and has it open whenever there is no address to use (none stored, no usual one,
    or one that doesn't parse) and none was typed here.
  -->
  <div ref="root">
    <PackAddress v-if="open" v-model="address" :disabled="disabled" :reading="reading" :text="text" :warns="warns" />
    <div v-else class="flex items-center gap-3 rounded-[var(--ad-radius-lg)] border border-[var(--ad-border-subtle)] bg-[var(--ad-surface-card)] px-4 py-3">
      <span v-if="reading" aria-hidden="true" class="icon-[material-symbols--progress-activity] shrink-0 text-base motion-safe:animate-spin" />
      <span v-else-if="warns" aria-hidden="true" class="icon-[material-symbols--warning-outline-rounded] shrink-0 text-base text-[var(--ad-warning)]" />
      <span v-else-if="found" aria-hidden="true" class="size-2 shrink-0 rounded-full bg-[var(--ad-green-500)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--ad-green-500)_16%,transparent)]" />
      <p aria-live="polite" class="min-w-0 flex-1 text-sm" :class="[warns ? 'text-[var(--ad-warning)]' : '']">
        {{ text }}
      </p>
      <AppButton @click="change" :disabled="disabled" auto size="sm">
        {{ t("wled.packs.device.change") }}
      </AppButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppButton from "../../AppButton.vue";

import PackAddress from "./PackAddress.vue";

defineProps<{
  /** The line: what answered at the address, or how to start. */
  text: string;
  reading: boolean;
  /** Said as a warning: nothing answered there, not as a WLED, or a strip did. */
  warns: boolean;
  /** A matrix answered there: the packs can go on it. */
  found: boolean;
  /** While an install's dialog is open or one runs: the WLED it goes to stays the one named. */
  disabled: boolean;
}>();

/** The WLED's address, as the field shows it. */
const address = defineModel<string>({ required: true });
/** Whether the address field shows, in place of the line. */
const open = defineModel<boolean>("open", { required: true });

const { t } = useI18n();

const root = ref<HTMLElement>();

/** Opens the field, and takes the focus into it: the Change that was pressed went with the line. */
async function change() {
  open.value = true;
  await nextTick();
  root.value?.querySelector("input")?.focus();
}
</script>
