<template>
  <template v-if="!$attrs['data-feature-index']">
    <!-- Settings Panel -->
    <div v-if="config" class="adt-container">
      <div class="relative z-10 pr-2 text-[var(--ad-text-secondary)]">
        <p class="mb-6 max-w-3xl">
          {{ t("enhancedScoringDisplay.intro") }}
        </p>

        <section>
          <h3 class="adt-section-title">
            {{ t("enhancedScoringDisplay.sections.options") }}
          </h3>
          <OptionRow :description="t('enhancedScoringDisplay.size.description')" :title="t('enhancedScoringDisplay.size.title')">
            <AppNumberInput
              v-model="size"
              :max="SIZE_MAX"
              :min="SIZE_DEFAULT"
              :step="SIZE_STEP"
              :label="t('enhancedScoringDisplay.size.title')"
              unit="%"
            />
          </OptionRow>
        </section>

        <section class="mt-6">
          <h3 class="adt-section-title">
            {{ t("enhancedScoringDisplay.sections.suggestion") }}
          </h3>
          <OptionRow :description="t('enhancedScoringDisplay.suggestionSize.description')" :title="t('enhancedScoringDisplay.suggestionSize.title')">
            <AppNumberInput
              v-model="suggestionSize"
              :max="SUGGESTION_SIZE_MAX"
              :min="SUGGESTION_SIZE_DEFAULT"
              :step="SUGGESTION_SIZE_STEP"
              :label="t('enhancedScoringDisplay.suggestionSize.title')"
              unit="%"
            />
          </OptionRow>
          <OptionRow :description="t('enhancedScoringDisplay.suggestionColor.description')" :title="t('enhancedScoringDisplay.suggestionColor.title')">
            <div class="flex items-center gap-3">
              <button
                @click="suggestionColor = ''"
                v-if="suggestionColor"
                :aria-label="t('enhancedScoringDisplay.suggestionColor.reset')"
                :title="t('enhancedScoringDisplay.suggestionColor.reset')"
                class="adt-icon-btn"
                type="button"
              >
                <span class="icon-[material-symbols--restart-alt-rounded]" />
              </button>
              <input
                @input="suggestionColor = ($event.target as HTMLInputElement).value"
                :value="suggestionColor || SUGGESTION_COLOR_SHOWN"
                :aria-label="t('enhancedScoringDisplay.suggestionColor.title')"
                class="adt-color-input size-9 shrink-0"
                type="color"
              >
            </div>
          </OptionRow>
        </section>
      </div>
    </div>
  </template>

  <template v-else>
    <!-- Feature Card -->
    <div
      v-if="config"
      class="adt-container adt-interactive h-full min-h-56"
    >
      <div class="relative z-10 flex h-full flex-col justify-between">
        <div>
          <h3 class="adt-card-title mb-1 flex items-center">
            {{ t("features.enhancedScoringDisplay") }}
            <span class="icon-[material-symbols--settings-alert-outline-rounded] ml-2 size-5" />
          </h3>

          <p class="w-2/3 text-white/70">
            {{ t("enhancedScoringDisplay.card") }}
          </p>
        </div>
        <div class="flex items-center justify-between">
          <div class="flex">
            <div @click="$emit('toggle', 'enhanced-scoring-display')" class="absolute inset-y-0 left-12 right-0 cursor-pointer" />
            <AppToggle
              @update:model-value="toggleFeature"
              v-model="config.enhancedScoringDisplay.enabled"
            />
          </div>
          <div class="self-end text-xs text-white/50">
            <AppTrans path="enhancedScoringDisplay.credit" />
          </div>
        </div>
      </div>
      <div class="gradient-mask-left absolute inset-y-0 right-0 w-2/3">
        <img :src="imageUrl" :alt="t('features.enhancedScoringDisplay')" class="size-full object-cover">
      </div>
    </div>
  </template>
</template>

<script setup lang="ts">
import AppNumberInput from "../AppNumberInput.vue";
import AppToggle from "../AppToggle.vue";
import AppTrans from "../AppTrans.vue";

import OptionRow from "./Library/OptionRow.vue";

import {
  SIZE_DEFAULT,
  SIZE_MAX,
  SIZE_STEP,
  SUGGESTION_COLOR_SHOWN,
  SUGGESTION_SIZE_DEFAULT,
  SUGGESTION_SIZE_MAX,
  SUGGESTION_SIZE_STEP,
  sizeOf,
  suggestionColorOf,
  suggestionSizeOf,
} from "@/utils/enhanced-scoring-display";

const emit = defineEmits([ "toggle" ]);
const { t } = useI18n();
const { config } = useConfig();
const imageUrl = browser.runtime.getURL("/images/enhanced-scoring-display.png");

/**
 * The size the match screen draws. A config imported from before there was a
 * size has none, and a hand-edited one may be out of range: either shows as
 * the size it is drawn at.
 */
const size = computed({
  get: () => sizeOf(config.value?.enhancedScoringDisplay.size),
  set: (value: number) => {
    if (config.value) config.value.enhancedScoringDisplay.size = value;
  },
});

/** The suggestion's size, as {@link size}: a config from before there was one shows the site's own. */
const suggestionSize = computed({
  get: () => suggestionSizeOf(config.value?.enhancedScoringDisplay.suggestionSize),
  set: (value: number) => {
    if (config.value) config.value.enhancedScoringDisplay.suggestionSize = value;
  },
});

/** The suggestion's colour, or empty while it keeps the site's own green. */
const suggestionColor = computed({
  get: () => suggestionColorOf(config.value?.enhancedScoringDisplay.suggestionColor),
  set: (value: string) => {
    if (config.value) config.value.enhancedScoringDisplay.suggestionColor = value;
  },
});

async function toggleFeature() {
  if (!config.value) return;

  // Toggle the feature
  const wasEnabled = config.value.enhancedScoringDisplay.enabled;
  config.value.enhancedScoringDisplay.enabled = !wasEnabled;

  // If we're enabling the feature, open settings
  if (!wasEnabled) {
    await nextTick();
    emit("toggle", "enhanced-scoring-display");
  }
}
</script>
