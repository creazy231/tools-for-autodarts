<template>
  <template v-if="!$attrs['data-feature-index']">
    <!-- Settings Panel -->
    <!--
      Visible overflow, or the list's heading and the tab bar could not stick: a
      container that clips is a scroll container of its own, and they would stick
      to it rather than to the dialog that actually scrolls.
    -->
    <div v-if="config" ref="panel" class="adt-container !overflow-visible" :style="{ '--adt-sticky-top': `${tabBarHeight}px` }">
      <div class="relative z-10 pr-2 text-[var(--ad-text-secondary)]">
        <!--
          The tab bar stays in view while a tab scrolls under it, one pixel above the dialog's edge as the list's
          heading is. That heading sticks right under it: --adt-sticky-top is the bar's height, and it carries its unit.

          Below sm the four tabs don't fit and the nav scrolls sideways. Its scrollbar is hidden: a classic one (Windows,
          Linux) grew the bar from 35 to 50 px, and the bar's height is the offset the heading sticks at. A fade at the
          nav's right edge says there is more to swipe. It lies over a spacer after the last tab, and a tab that is
          scrolled into view (by focus, say) stops short of the edge by as much (scroll-padding), so no tab in view is
          under it. The spacer is a box of its own, which counts as scrollable overflow in every engine; the end padding
          of a scroller has not always been counted.
        -->
        <div
          ref="tabBar"
          class="sticky -top-px z-30 bg-[var(--ad-surface-overlay)] pt-px [&_nav::-webkit-scrollbar]:hidden max-sm:[&_nav::after]:w-8 max-sm:[&_nav::after]:shrink-0 max-sm:[&_nav::after]:content-[''] [&_nav]:[scrollbar-width:none] max-sm:[&_nav]:scroll-pr-8 max-sm:[&_nav]:[-webkit-mask-image:linear-gradient(90deg,#000_calc(100%_-_2rem),transparent)] max-sm:[&_nav]:[mask-image:linear-gradient(90deg,#000_calc(100%_-_2rem),transparent)]"
        >
          <AppTabs v-model="tabIndex" :id-prefix="TAB_ID_PREFIX" :tabs="tabLabels" size="sm">
            <!--
              The star, the number of packs and the dot are not part of a tab's name: they are hidden from a screen reader,
              which hears "Animation packs", and the dot's meaning is said in words. A block-level flex: an inline one is
              aligned by its first item's baseline, which for the star is its bottom edge, and that would set the label
              higher than the others and the whole bar taller.
            -->
            <template #tab="{ tab: label, index }">
              <span v-if="WLED_TABS[index] === 'packs'" class="flex items-center gap-1.5">
                <span aria-hidden="true" class="icon-[material-symbols--star-shine-rounded] ![background:var(--ad-gradient-brand)]" />
                {{ label }}
                <span v-if="packCount > 0" aria-hidden="true" class="font-semibold text-[var(--ad-text-muted)]">{{ packCount }}</span>
              </span>
              <span v-else-if="WLED_TABS[index] === 'device' && deviceStatus !== 'none'" class="flex items-center gap-1.5">
                {{ label }}
                <span
                  aria-hidden="true"
                  class="size-2 shrink-0 rounded-full"
                  :class="deviceStatus === 'ok' ? 'bg-[var(--ad-green-500)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--ad-green-500)_16%,transparent)]' : 'bg-[var(--ad-warning)]'"
                />
                <span class="sr-only">{{ deviceStatus === "ok" ? t("wled.tabs.deviceOk") : t("wled.tabs.deviceWarn") }}</span>
              </span>
              <template v-else>
                {{ label }}
              </template>
            </template>
          </AppTabs>
        </div>

        <!--
          All four tabs stay mounted and are shown with v-show, as the one-page panel mounted everything: Your WLED
          reads the device as the dialog opens, and no tab loses its state when another is picked. A panel's id is
          the one AppTabs points its tab at, and the tab's is its label (tabId, panelId: both by the tab's place in
          WLED_TABS), so each tab controls its panel and each panel is named by its tab, whatever the order.
        -->
        <div v-show="tab === 'effects'" :id="panelId('effects')" :aria-labelledby="tabId('effects')" class="mt-6" role="tabpanel">
          <!--
            A first run's banner: the new effects, the starter set and the packs have no address to go to (none stored,
            none that an effect names), and the set viewed has no effect. Someone with effects is past this, a list of
            URL effects included: it has no usual address (usualAddress finds one only among preset and Colour & effect
            effects). Set up shows the Your WLED tab and takes the focus to it (showTab): the button that was pressed
            goes with this panel.
          -->
          <AppAlert v-if="!yourWled() && !effects.length" class="mb-6" :title="t('wled.setup.title')" variant="warning">
            {{ t("wled.setup.body") }}
            <template #action>
              <AppButton @click="showTab('device')" auto size="sm">
                {{ t("wled.setup.button") }}
              </AppButton>
            </template>
          </AppAlert>

          <KeyMoments
            @add="openAddEffectModal"
            @edit="editEffect"
            @play="sendEffect(effects[$event])"
            @show="showMoment"
            @starter="createStarterSet"
            :effects="effects"
            :sending="sending"
            :set="several ? viewedLabel : undefined"
            :starting="makingStarter"
          />

          <!-- Right above the list it switches, so the pills read as the list's own. -->
          <LibrarySets
            @create="createSet"
            @delete="deleteSet"
            @rename="renameSet"
            @use="useSet"
            v-model="viewedId"
            :sets="sets"
            compact
            feature="wledFx"
          />

          <!-- Keyed by the set it shows, so each set opens with its filters on All. The search and the pill are the panel's (listQuery, listFilter), and empty with the set. -->
          <LibrarySection
            @reorder="moveEffect"
            ref="listSection"
            :key="viewed?.id"
            v-model:filter="listFilter"
            v-model:query="listQuery"
            class="scroll-mt-[var(--adt-sticky-top,0px)]"
            :empty-text="t('wled.list.emptyText')"
            :empty-title="t('wled.list.emptyTitle')"
            :entries="entries"
            :search-placeholder="t('wled.list.searchPlaceholder')"
            :title="libraryTitle"
            empty-icon="icon-[material-symbols--lightbulb-outline-rounded]"
          >
            <template #actions>
              <AppMenu :items="moreActions">
                <template #trigger="{ open, toggle }">
                  <button @click="toggle" :aria-expanded="open" :aria-label="t('library.moreActions')" class="adt-icon-btn" :title="t('library.more')" type="button">
                    <span class="icon-[material-symbols--more-horiz]" />
                  </button>
                </template>
              </AppMenu>
              <AppMenu :items="addActions">
                <template #trigger="{ open, toggle }">
                  <AppButton @click="toggle" :aria-expanded="open" auto size="sm" type="primary">
                    <span class="flex items-center gap-1">
                      <span class="icon-[material-symbols--add-rounded] text-lg" />
                      {{ t("common.add") }}
                      <span class="icon-[material-symbols--expand-more-rounded] -mr-1 text-lg" />
                    </span>
                  </AppButton>
                </template>
              </AppMenu>
            </template>

            <template #default="{ entries: shown, filtering, query }">
              <LibraryItem
                @delete="removeEffect(entry.index)"
                @edit="editEffect(entry.index)"
                @toggle="effects[entry.index].enabled = $event"
                v-for="entry in shown"
                :key="stableKey(effects[entry.index])"
                :data-index="entry.index"
                :draggable="!filtering"
                :enabled="entry.enabled"
                :query="query"
                :title="entry.name"
                :triggers="entry.triggers"
              >
                <template #lead>
                  <!-- Playing while it is on its way, up to the send's timeout: a second press waits for it. -->
                  <PlayButton @click="sendEffect(effects[entry.index])" :label="entry.name" :playing="sending.includes(stableKey(effects[entry.index]))" :title="t('wled.list.send')" />
                </template>
                <template #meta>
                  <PresetPreview :still="!entry.enabled" :target="previewTargets[entry.index]" variant="row" />
                  <!-- A Colour & effect has no preview: a dot in its colour, which is what it is, not a state. -->
                  <span v-if="looks[entry.index]" aria-hidden="true" class="size-2.5 shrink-0 rounded-full ring-1 ring-inset ring-white/15" :style="{ backgroundColor: dotColor(looks[entry.index]) }" />
                  <span v-else class="shrink-0 text-sm" :class="[TYPE_ICONS[effects[entry.index].type]]" />
                  <span class="truncate">{{ describe(effects[entry.index], looks[entry.index]) }}</span>
                </template>
              </LibraryItem>
            </template>

            <!-- An empty list's first step, in blue beside the library's Add as before: the starter set, then the other ways to add effects. -->
            <template #empty>
              <AppButton @click="createStarterSet" :loading="makingStarter" auto type="primary">
                {{ t("wled.starter.label") }}
              </AppButton>
              <AppButton @click="openAddEffectModal" auto>
                {{ t("wled.add.effect.label") }}
              </AppButton>
              <AppButton @click="openImportCSVModal" auto>
                {{ t("wled.add.csv.label") }}
              </AppButton>
              <AppButton @click="showPacks" auto>
                {{ t("wled.add.packs.label") }}
              </AppButton>
            </template>
          </LibrarySection>
        </div>

        <div v-show="tab === 'packs'" :id="panelId('packs')" :aria-labelledby="tabId('packs')" class="mt-6" role="tabpanel">
          <!--
            A whole pack's Done shows the Effects tab, on the pack's set (`added` made it the one viewed), and takes the
            focus to that tab's button, as the Done that was pressed is gone with its dialog.
          -->
          <PacksTab @added="showAddedSet" @done="showTab('effects')" ref="packsTab" :target-set="viewed?.id ?? ''" />
        </div>

        <div v-show="tab === 'device'" :id="panelId('device')" :aria-labelledby="tabId('device')" class="mt-6" role="tabpanel">
          <DeviceCard @status="deviceStatus = $event" />

          <!--
            What comes after the address, while no set has an effect (every set counts, not only the one viewed): the
            Effects tab, where the starter set is the empty list's first button and the packs are in the Add menu. The
            link takes the focus to that tab (showTab): the link that was pressed goes with this panel.
          -->
          <AppAlert v-if="!sets.some(set => set.items.length)" class="mt-4" variant="info">
            <AppTrans path="wled.device.next">
              <template #effects>
                <button @click="showTab('effects')" class="font-semibold text-[var(--ad-text-primary)] underline underline-offset-2" type="button">
                  {{ t("wled.tabs.effects") }}
                </button>
              </template>
            </AppTrans>
          </AppAlert>
        </div>

        <div v-show="tab === 'options'" :id="panelId('options')" :aria-labelledby="tabId('options')" class="mt-6" role="tabpanel">
          <OptionRow
            :description="t('wled.onlyOnce.description')"
            :title="t('wled.onlyOnce.title')"
          >
            <AppToggle v-model="config.wledFx.onlyOnce" size="sm" />
          </OptionRow>
          <OptionRow
            :description="t('wled.keepTurnEffect.description')"
            :title="t('wled.keepTurnEffect.title')"
          >
            <AppToggle @update:model-value="config.wledFx.keepTurnEffect = $event" :model-value="config.wledFx.keepTurnEffect ?? false" size="sm" />
          </OptionRow>
          <OptionRow
            :description="t('wled.brightness.description')"
            :title="t('wled.brightness.title')"
          >
            <div class="flex items-center gap-3">
              <AppNumberInput
                v-if="config.wledFx.brightness !== undefined"
                v-model="config.wledFx.brightness"
                :label="t('wled.brightness.title')"
                :max="100"
                :min="1"
                :step="5"
                unit="%"
              />
              <AppToggle
                @update:model-value="config.wledFx.brightness = $event ? BRIGHTNESS_START : undefined"
                :model-value="config.wledFx.brightness !== undefined"
                size="sm"
              />
            </div>
          </OptionRow>
          <OptionRow :description="t('wled.gameModes.description')" :title="t('gameModes.title')">
            <GameModesField v-model="config.wledFx.disabledGameModes" :intro="t('wled.gameModes.intro')" feature="wledFx" />
          </OptionRow>
          <OptionRow :description="t('wled.priority.description')" :title="t('triggerPriorities.title')">
            <PriorityOrderField v-model="config.wledFx.priorityOrder" :intro="t('wled.priority.intro')" feature="wledFx" />
          </OptionRow>
        </div>
      </div>
    </div>

    <!-- Import CSV -->
    <AppModal @close="closeImportCSVModal" :show="showImportCSVModal" ghost-close size="lg" :title="t('wled.csv.title')">
      <div class="space-y-4">
        <p class="text-sm text-[var(--ad-text-muted)]">
          {{ t("wled.csv.intro") }}
        </p>
        <pre class="adt-code-block">{{ csvImportPlaceholder }}</pre>
        <AppTextarea
          id="csv-data"
          v-model="csvData"
          :autosize="false"
          :placeholder="t('wled.csv.example')"
          :rows="8"
          label="CSV"
          monospace
        />
        <AppAlert v-if="csvError" compact variant="error">
          {{ t(csvError.key, csvError.params) }}
        </AppAlert>
      </div>
      <template #footer>
        <AppButton @click="closeImportCSVModal" auto>
          {{ t("common.cancel") }}
        </AppButton>
        <AppButton @click="processCSV" :disabled="!csvData" auto type="primary">
          {{ t("wled.csv.button") }}
        </AppButton>
      </template>
    </AppModal>

    <!-- Effect (add / edit) -->
    <AppModal @close="closeEffectModal" :show="showEffectModal" :title="isEditMode ? t('wled.dialog.editTitle') : t('wled.dialog.addTitle')" ghost-close>
      <div class="space-y-5">
        <AppInput id="effect-name" v-model="newEffect.name" :label="t('wled.dialog.nameLabel')" :placeholder="t('wled.dialog.namePlaceholder')" />

        <div>
          <p class="adt-field-label">
            {{ t("wled.dialog.typeLabel") }}
          </p>
          <!-- Two to a row on a phone: four don't fit its width in one. -->
          <AppRadioGroup @update:model-value="switchType" :model-value="newEffect.kind" :options="EFFECT_TYPES" button-size="sm" class-name="is-grid" />
          <p class="adt-field-hint">
            <AppTrans :params="PLACEHOLDERS" :path="TYPE_HINTS[newEffect.kind]" />
          </p>
        </div>

        <template v-if="newEffect.kind === 'look' || newEffect.kind === WledType.PRESET">
          <div>
            <AppInput id="effect-url" v-model="newEffect.url" :label="t('wled.address.label')" :placeholder="t('wled.address.placeholder')">
              <template #icon>
                <span class="icon-[material-symbols--router-outline-rounded]" />
              </template>
            </AppInput>
            <p v-if="urlError" class="adt-field-hint !text-[var(--ad-rose-500)]">
              {{ t(urlError) }}
            </p>
            <p v-else-if="newEffect.url && !newEffect.url.startsWith('https://')" class="adt-field-hint !text-[var(--ad-warning)]">
              {{ t("wled.address.mixedContent") }}
            </p>
          </div>
          <LookFields v-if="newEffect.kind === 'look'" v-model="newEffect.look" :address="draftOrigin" />
          <div v-else>
            <AppSelect id="effect-preset" v-model="newEffect.preset" :label="t('wled.preset.label')" :options="availablePresetsOptions" />
            <p v-if="presetError" class="adt-field-hint !text-[var(--ad-rose-500)]">
              {{ t(presetError) }}
            </p>
            <p v-else class="adt-field-hint">
              {{ t("wled.preset.hint") }}
            </p>
          </div>
        </template>

        <div v-if="newEffect.kind === WledType.URL">
          <AppInput id="effect-url" v-model="newEffect.url" :label="t('wled.link.label')" :placeholder="t('wled.link.placeholder')">
            <template #icon>
              <span class="icon-[material-symbols--link-rounded]" />
            </template>
          </AppInput>
          <p v-if="urlError" class="adt-field-hint !text-[var(--ad-rose-500)]">
            {{ t(urlError) }}
          </p>
          <p v-else-if="newEffect.url.startsWith('http://')" class="adt-field-hint !text-[var(--ad-warning)]">
            {{ t("wled.link.mixedContent") }}
          </p>
        </div>

        <template v-if="newEffect.kind === WledType.API">
          <div>
            <AppInput id="effect-url" v-model="newEffect.url" :label="t('wled.api.endpointLabel')" :placeholder="t('wled.api.endpointPlaceholder')">
              <template #icon>
                <span class="icon-[material-symbols--link-rounded]" />
              </template>
            </AppInput>
            <p v-if="urlError" class="adt-field-hint !text-[var(--ad-rose-500)]">
              {{ t(urlError) }}
            </p>
            <p v-else-if="newEffect.url.startsWith('http://')" class="adt-field-hint !text-[var(--ad-warning)]">
              {{ t("wled.link.mixedContent") }}
            </p>
          </div>
          <div>
            <AppTextarea id="wled-json-api" v-model="newEffect.json_api" :autosize="false" :rows="6" label="JSON" monospace placeholder="{}" />
            <p v-if="jsonError" class="adt-field-hint !text-[var(--ad-rose-500)]">
              {{ t(jsonError) }}
            </p>
          </div>
        </template>

        <div v-if="draftTarget">
          <p class="adt-field-label">
            {{ t("wled.preview.title") }}
          </p>
          <PresetPreview :target="draftTarget" variant="dialog" />
        </div>

        <TriggerField id="effect-triggers" v-model="effectTriggers" feature="wled" />

        <!--
          How long it shows, and how long the next effect waits for it: side by side where there is room, one under the
          other on a phone. A duration or a length stored past its field's limit, as a CSV line or a pack can give, stays
          until the field is edited. The length takes tenths, as one run of an animation is written (l:3.1).
        -->
        <div class="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <div>
            <p class="adt-field-label">
              {{ t("wled.dialog.duration") }}
            </p>
            <AppNumberInput v-model="newEffect.duration" :label="t('wled.dialog.duration')" :max="MAX_DURATION_S" :min="0" :step="1" unit="s" />
            <p v-if="noRestingLight" class="adt-field-hint !text-[var(--ad-warning)]">
              {{ t("wled.dialog.durationNoRest") }}
            </p>
            <p v-else class="adt-field-hint">
              {{ t("wled.dialog.durationHint") }}
            </p>
          </div>
          <div>
            <p class="adt-field-label">
              {{ t("wled.dialog.length") }}
            </p>
            <AppNumberInput v-model="newEffect.length" :label="t('wled.dialog.length')" :max="MAX_LENGTH_S" :min="0" :step="0.1" unit="s" />
            <p class="adt-field-hint">
              {{ t("wled.dialog.lengthHint") }}
            </p>
          </div>
          <!-- A link is sent as typed, so it has no brightness of its own. -->
          <div v-if="newEffect.kind !== WledType.URL">
            <p class="adt-field-label">
              {{ t("wled.dialog.brightness") }}
            </p>
            <AppNumberInput v-model="newEffect.brightness" :label="t('wled.dialog.brightness')" :max="100" :min="0" :step="5" unit="%" />
            <p class="adt-field-hint">
              {{ config?.wledFx.brightness === undefined ? t("wled.dialog.brightnessHintOff") : t("wled.dialog.brightnessHint", { n: config.wledFx.brightness }) }}
            </p>
          </div>
        </div>
      </div>

      <template #footer>
        <!-- Busy until it is known whether the effect arrived, up to the send's timeout: a second press would stack. -->
        <AppButton @click="testDraft" :disabled="!canTestDraft" :loading="testing" auto class="mr-auto">
          <span class="flex items-center gap-1.5">
            <span class="icon-[material-symbols--play-arrow-rounded] text-lg" />
            {{ t("wled.dialog.test") }}
          </span>
        </AppButton>
        <AppButton @click="closeEffectModal" auto>
          {{ t("common.cancel") }}
        </AppButton>
        <AppButton @click="saveEffect" auto type="primary">
          {{ isEditMode ? t("common.save") : t("wled.dialog.addButton") }}
        </AppButton>
      </template>

      <!-- The panel's notification sits behind this dialog: what Test or Save say while it is open shows here. -->
      <AppNotification @close="hideNotification" :message="notification.message" :show="notification.show" :type="notification.type" />
    </AppModal>

    <!-- Delete all -->
    <AppModal @close="closeDeleteAllModal" :show="showDeleteAllModal" :title="t('wled.deleteAll.title', { count: effects.length })" ghost-close size="sm">
      <p class="text-sm text-[var(--ad-text-muted)]">
        {{ t("wled.deleteAll.body") }}
      </p>
      <template #footer>
        <AppButton @click="closeDeleteAllModal" auto>
          {{ t("common.cancel") }}
        </AppButton>
        <AppButton @click="deleteAllEffects" auto type="danger">
          {{ t("library.deleteAll") }}
        </AppButton>
      </template>
    </AppModal>

    <AppNotification
      @close="hideNotification"
      :show="notification.show"
      :message="notification.message"
      :type="notification.type"
    />
  </template>

  <template v-else>
    <!-- Feature Card -->
    <div v-if="config" class="adt-container adt-interactive h-full min-h-56">
      <div class="relative z-10 flex h-full flex-col justify-between">
        <div>
          <h3 class="adt-card-title mb-1 flex items-center">
            {{ t("features.wled") }}
            <span class="icon-[material-symbols--settings-alert-outline-rounded] ml-2 size-5" />
          </h3>
          <p class="w-2/3 text-white/70">
            {{ t("wled.card") }}
          </p>
        </div>
        <div class="flex items-center gap-3">
          <div
            @click="$emit('toggle', 'wled-fx')"
            class="absolute inset-y-0 left-12 right-0 cursor-pointer"
          />
          <AppToggle @update:model-value="toggleFeature" v-model="config.wledFx.enabled" />
          <p v-if="several" class="flex min-w-0 max-w-[45%] items-center gap-1.5 text-sm font-semibold text-white/80">
            <span class="icon-[material-symbols--lightbulb-outline-rounded] shrink-0 text-base" aria-hidden="true" />
            <span class="sr-only">{{ t("library.sets.wledFx.cardLabel") }}</span>
            <span class="truncate">{{ inUseLabel }}</span>
          </p>
        </div>
      </div>
      <div class="gradient-mask-left absolute inset-y-0 right-0 w-2/3">
        <img :src="imageUrl" :alt="t('wled.imageAlt')" class="size-full object-cover">
      </div>
    </div>
  </template>
</template>

<script setup lang="ts">
import { useStorage } from "@vueuse/core";

import AppAlert from "../AppAlert.vue";
import AppButton from "../AppButton.vue";
import AppInput from "../AppInput.vue";
import AppMenu from "../AppMenu.vue";
import AppModal from "../AppModal.vue";
import AppNotification from "../AppNotification.vue";
import AppNumberInput from "../AppNumberInput.vue";
import AppRadioGroup from "../AppRadioGroup.vue";
import AppSelect from "../AppSelect.vue";
import AppTabs from "../AppTabs.vue";
import AppTextarea from "../AppTextarea.vue";
import AppToggle from "../AppToggle.vue";
import AppTrans from "../AppTrans.vue";

import GameModesField from "./Library/GameModesField.vue";
import LibraryItem from "./Library/LibraryItem.vue";
import LibrarySection from "./Library/LibrarySection.vue";
import OptionRow from "./Library/OptionRow.vue";
import PlayButton from "./Library/PlayButton.vue";
import PriorityOrderField from "./Library/PriorityOrderField.vue";
import TriggerField from "./Library/TriggerField.vue";
import { stableKey } from "./Library/stable-key";
import LibrarySets from "./Library/LibrarySets.vue";
import DeviceCard from "./Wled/DeviceCard.vue";
import KeyMoments from "./Wled/KeyMoments.vue";
import LookFields from "./Wled/LookFields.vue";
import PresetPreview from "./Wled/PresetPreview.vue";
import PacksTab from "./Wled/PacksTab.vue";

import type { MessageKey, Params } from "@/utils/i18n";
import type { LibraryEntry, LibraryFilter } from "@/utils/library-search";
import type { WledEffectDraft, WledEffectKind } from "@/utils/wled-dialog";
import type { DeviceDot, WledTab } from "@/utils/wled-panel";

import { useNotification } from "@/composables/useNotification";
import { tryEffect } from "@/entrypoints/match.content/wled";
import { getAuthToken } from "@/utils/helpers";
import { listLibrarySets } from "@/utils/library-sets";
import { localNetworkPermission } from "@/utils/local-network";
import { type IWled, type IWledLook, WledType } from "@/utils/storage";
import { tokenAccount } from "@/utils/team-room";
import { hostOf, usualAddress } from "@/utils/wled-address";
import { parseWledCsv } from "@/utils/wled-csv";
import { wledDevices } from "@/utils/wled-device";
import { effectDraftOf, newEffectDraft, rgbToHex, savedEffect, switchedEffectDraft } from "@/utils/wled-dialog";
import { MAX_DURATION_S, durationMs } from "@/utils/wled-duration";
import { MAX_LENGTH_S, lengthMs } from "@/utils/wled-hold";
import { wledBrightness } from "@/utils/wled-request";
import { lookOf } from "@/utils/wled-look";
import { RESTING_TRIGGER, hasRestingLight, triggerList } from "@/utils/wled-moments";
import { loadPackIndex } from "@/utils/wled-pack-catalog";
import { WLED_TABS, firstTab } from "@/utils/wled-panel";
import { type PresetRef, deviceOrigin, presetNames, presetRef } from "@/utils/wled-preview";
import { addStarterSet, starterEffects } from "@/utils/wled-starter";

const emit = defineEmits([ "toggle" ]);
useStorage("adt:active-settings", "wled-fx");

const { t } = useI18n();
const attrs = useAttrs();

/**
 * `WledType` is what an effect is stored as and what a CSV line names it by: only the labels are said in the language.
 * A Colour & effect comes first, the type of a new effect, and is stored as a JSON API effect (utils/wled-dialog.ts).
 */
const EFFECT_TYPES = computed<{ label: string; value: WledEffectKind }[]>(() => [
  { label: t("wled.type.options.look"), value: "look" },
  { label: t("wled.type.options.preset"), value: WledType.PRESET },
  { label: t("wled.type.options.url"), value: WledType.URL },
  { label: t("wled.type.options.api"), value: WledType.API },
]);

/** The line under the type picker. The URL and JSON API lines name the placeholders, as they are typed. */
const TYPE_HINTS: Record<WledEffectKind, MessageKey> = {
  look: "wled.type.hints.look",
  [WledType.PRESET]: "wled.type.hints.preset",
  [WledType.URL]: "wled.type.hints.url",
  [WledType.API]: "wled.type.hints.api",
};

/** The placeholders as they are typed: the same in every language. */
const PLACEHOLDERS = { player: "{player}", player_ascii: "{player_ascii}" };

const TYPE_ICONS: Record<WledType, string> = {
  [WledType.PRESET]: "icon-[material-symbols--lightbulb-outline-rounded]",
  [WledType.URL]: "icon-[material-symbols--link-rounded]",
  [WledType.API]: "icon-[material-symbols--data-object-rounded]",
};

/** Where *Brightness in the game* starts when it is switched on: dim enough for most boards' cameras to take no notice. */
const BRIGHTNESS_START = 40;

/** The prefix of the ids AppTabs gives its tabs (`<prefix>-tab-<index>`) and points them at (`<prefix>-panel-<index>`). */
const TAB_ID_PREFIX = "wled";

/** The tab bar's labels. `WLED_TABS` (utils/wled-panel.ts) gives the tabs and their order. */
const TAB_LABELS: Record<WledTab, MessageKey> = {
  effects: "wled.tabs.effects",
  packs: "wled.tabs.packs",
  device: "wled.tabs.device",
  options: "wled.tabs.options",
};

const { config } = useConfig();
const imageUrl = browser.runtime.getURL("/images/ad_wled_logo.png");
const showEffectModal = ref(false);
const isEditMode = ref(false);
/** What the effect dialog edits (utils/wled-dialog.ts). Its triggers are `effectTriggers`, and its switch stays the list's. */
const newEffect = ref<WledEffectDraft>(newEffectDraft(""));
/** The dialog's triggers, as chips. */
const effectTriggers = ref<string[]>([]);
const editingIndex = ref<number | null>(null);
/** The dialog's Test is on its way, until it is known whether it arrived. */
const testing = ref(false);
/** The listed effects on their way from their play buttons, by stableKey. */
const sending = ref<number[]>([]);
/** The preset the dialog's effect plays, once the typing has stopped: its preview's. */
const draftTarget = ref<PresetRef>();
/**
 * What the dialog's fields refuse, as the key of the line said under each: it follows a language picked while it
 * shows. "" is nothing to say.
 */
const urlError = ref<MessageKey | "">("");
const presetError = ref<MessageKey | "">("");
const jsonError = ref<MessageKey | "">("");
/**
 * The preset picker's options. A note of ours (type the address first, couldn't read, pick one) holds its message
 * key, so it follows a language picked while the dialog is open; a preset of the device is shown by its own name.
 * The value "0" is no preset.
 */
const presetChoices = ref<{ value: string; key?: MessageKey; label?: string }[]>([
  { value: "0", key: "wled.preset.typeAddress" },
]);

// Import CSV modal
const showImportCSVModal = ref(false);
const csvData = ref("");
/** Why the pasted lines are refused: the key of the message and its params (the line). */
const csvError = ref<{ key: MessageKey; params: Params } | null>(null);
// The form of a line as it is typed: its type names are what a line is read by, so it is the same in every language.
const csvImportPlaceholder = ref(
  "[name];URL;[url];[trigger][;[trigger]...][;d:[seconds]][;l:[seconds]][;b:[percent]]\n"
  + "[name];PRESET;[url];[preset_id];[trigger][;[trigger]...][;d:[seconds]][;l:[seconds]][;b:[percent]]\n"
  + "[name];API;[api_url];[json];[trigger][;[trigger]...][;d:[seconds]][;l:[seconds]][;b:[percent]]",
);

// Delete all modal
const showDeleteAllModal = ref(false);

// The tabs
/** The tab shown: Effects, until the config has loaded and says whether this is a first run (utils/wled-panel.ts). */
const tab = ref<WledTab>("effects");
/** What *Your WLED* has found out, for the dot after its tab's label. */
const deviceStatus = ref<DeviceDot>("none");
/** How many packs the catalog holds, for the Animation packs tab's label. */
const packCount = ref(0);
/** The list's search. The panel holds it, not the list, so that what lies outside the list can fill it, and showing another set can empty it. */
const listQuery = ref("");
/** The list's picked pill, held for the same reason: a key moment shown in the list puts it back on All, or the list could hide the moment's effects. */
const listFilter = ref<LibraryFilter>("all");
const panel = ref<HTMLElement>();
const tabBar = ref<HTMLElement>();
const listSection = ref<InstanceType<typeof LibrarySection>>();
const packsTab = ref<InstanceType<typeof PacksTab>>();
/** The tab bar's height, border and padding too: what the list's heading sticks below, so it sticks under the bar and not behind it. */
const { height: tabBarHeight } = useElementSize(tabBar, undefined, { box: "border-box" });
/** Where each tab's scroll was left, while the panel is open: a tab shown for the first time starts at the top. */
const scrollTops = new Map<WledTab, number>();
/** The tab whose place the dialog's body is to be scrolled to, once the render that shows it is done. */
let restoreFor: WledTab | undefined;

/** The starter set is being made, until the device has been read: a second press meanwhile makes no second set. */
const makingStarter = ref(false);

const { notification, showNotification, hideNotification } = useNotification();
/**
 * The effect sets (composables/useLibrarySets.ts). `effects` is the list the
 * library edits, in place: the stored list of the set being viewed, which for
 * the set in use is `wledFx.effects` itself.
 */
const {
  viewedId, sets, several, viewed, items: effects, viewedLabel, inUseLabel,
  useSet, createSet, renameSet, deleteSet,
} = useLibrarySets("wledFx", { notify: showNotification, closeDialogs });

const libraryTitle = computed(() => (several.value ? t("library.sets.wledFx.listTitle", { set: viewedLabel.value }) : t("wled.list.title")));

const tabLabels = computed(() => WLED_TABS.map(id => t(TAB_LABELS[id])));
/**
 * AppTabs counts its tabs: the one shown is the entry of `WLED_TABS` at that index. No other tab while the Animation
 * packs tab puts a pack, or one of its animations, on the WLED: the install's dialog lies over the bar, but AppModal
 * doesn't trap the keyboard's focus, and a tab picked from behind it would hide the dialog with the packs' panel, and
 * with it what keeps the settings from closing mid-install.
 */
const tabIndex = computed({
  get: () => WLED_TABS.indexOf(tab.value),
  set: (index: number) => {
    if (packsTab.value?.busy) return;
    tab.value = WLED_TABS[index];
  },
});

/** The preset each listed effect plays, for its preview: none for a link to anything but a preset. */
const previewTargets = computed(() => effects.value.map(effect => presetRef(effect)));
/** The look of each listed effect that is a Colour & effect, for its line. */
const looks = computed(() => effects.value.map(effect => lookOf(effect)));

const entries = computed<LibraryEntry[]>(() => effects.value.map((effect, index) => {
  const triggers = triggerList(effect.triggers);
  return {
    index,
    name: effect.name || triggers[0] || t("wled.list.untitled"),
    triggers,
    // What a search also matches: the type's stored name, the address, "preset <n>" and a look's effect as the device
    // names it. They are tokens and names, not text, so they are the same in every language.
    source: `${effect.type} ${effect.url} ${effect.type === WledType.PRESET ? `preset ${effect.preset}` : ""} ${looks.value[index]?.fxName ?? ""}`,
    enabled: effect.enabled,
  };
}));

/** The origin of the WLED the dialog's address names, or "" while it names none. */
const draftOrigin = computed(() => deviceOrigin(newEffect.value.url) ?? "");
/** A Colour & effect is tried once its address names a device, a preset once one is picked, the rest once they have an address. */
const canTestDraft = computed(() => {
  const draft = newEffect.value;
  if (draft.kind === "look") return !!draftOrigin.value;
  return !!draft.url.trim() && (draft.kind !== WledType.PRESET || draft.preset !== "0");
});
/**
 * The dialog's duration has nothing to come back to: the set it goes into has no resting light (hasRestingLight: a
 * switched-off one never plays) but for the one edited, which counts with the triggers it will be saved with. Said
 * only for a duration, which is what would come back.
 */
const noRestingLight = computed(() => newEffect.value.duration > 0
  && !effectTriggers.value.includes(RESTING_TRIGGER)
  && !hasRestingLight(effects.value.filter((_, index) => index !== editingIndex.value)));

/** What the picker shows: our notes said in the current language, the device's presets as they are named. */
const availablePresetsOptions = computed(() => presetChoices.value.map(choice => ({
  value: choice.value,
  label: choice.key ? t(choice.key) : (choice.label ?? ""),
})));

const addActions = computed(() => [
  { label: t("wled.add.packs.label"), hint: t("wled.add.packs.hint"), icon: "icon-[material-symbols--library-add-outline-rounded]", action: showPacks },
  { label: t("wled.starter.label"), hint: t("wled.starter.hint"), icon: "icon-[material-symbols--auto-awesome-outline-rounded]", disabled: makingStarter.value, action: createStarterSet },
  { label: t("wled.add.effect.label"), hint: t("wled.add.effect.hint"), icon: "icon-[material-symbols--add-rounded]", action: openAddEffectModal },
  { label: t("wled.add.csv.label"), hint: t("wled.add.csv.hint"), icon: "icon-[material-symbols--content-paste-rounded]", action: openImportCSVModal },
]);

const moreActions = computed(() => [
  {
    label: t("wled.menu.sort.label"),
    hint: t("wled.menu.sort.hint"),
    icon: "icon-[material-symbols--sort-by-alpha-rounded]",
    disabled: effects.value.length < 2,
    action: sortEffectsByTriggers,
  },
  {
    label: t("library.deleteAllMenu"),
    icon: "icon-[material-symbols--delete-outline-rounded]",
    danger: true,
    separated: true,
    disabled: !effects.value.length,
    action: openDeleteAllModal,
  },
]);

onMounted(async () => {
  // The feature's card on the settings page is this component too, and has no tab bar to count the packs in.
  if (attrs["data-feature-index"]) return;
  const index = await loadPackIndex();
  packCount.value = index?.packs.length ?? 0;
});

// Which tab opens is decided once, when the config has loaded: Effects, except on a first run, which starts with the
// address on Your WLED (utils/wled-panel.ts). Every set counts for having effects, not only the one viewed.
whenever(config, (loaded) => {
  tab.value = firstTab({
    address: yourWled(),
    hasEffects: listLibrarySets(toRaw(loaded.wledFx), "effects").some(set => set.items.length > 0),
  });
}, { immediate: true, once: true });

// The dialog's body is what scrolls, and all four tabs share it: each tab keeps its place while the panel is open. The
// old tab's place is read before the render that hides it (this pre-flush watch), and the new one's is set by that
// render's own `updated` hook, in the same flush, once v-show has shown the new panel. Not by a `flush: "post"` watch:
// it runs before the directives' hooks, so the old panel would still be showing, and a place on a tab taller than the
// one that was showing would be cut to that one's height. And not after an `await nextTick()` in the watch: that
// continuation runs after the one of a caller that shows a tab and scrolls once the DOM is updated
// (`tab.value = x; await nextTick(); …`), and would overwrite its scroll.
watch(tab, (now, before) => {
  const body = dialogBody();
  if (body) scrollTops.set(before, body.scrollTop);
  restoreFor = now;
});

onUpdated(() => {
  if (!restoreFor) return;
  const body = dialogBody();
  if (body) body.scrollTop = scrollTops.get(restoreFor) ?? 0;
  restoreFor = undefined;
});

// The list is keyed by the set it shows, which would reset a search and a pill of its own but not the ones the panel holds.
watch(() => viewed.value?.id, () => {
  listQuery.value = "";
  listFilter.value = "all";
  // A set changed from another tab (a pack's, which Done then shows) opens the Effects tab at its top: the place it was left at belongs to the old set's list.
  if (tab.value !== "effects") scrollTops.delete("effects");
});

// Once the typing has stopped, not on every key: each read goes to the device.
watchDebounced(() => [ newEffect.value.url, newEffect.value.kind ], async () => {
  if (newEffect.value.kind === WledType.PRESET && newEffect.value.url) await fetchPresets();
}, { debounce: 400 });

watchDebounced(() => [ newEffect.value.kind, newEffect.value.url, newEffect.value.preset, newEffect.value.json_api ], () => {
  draftTarget.value = draftPreview(newEffect.value);
}, { debounce: 400 });

/** A row's line: what the effect plays, then how long for when it has a duration, how long at least when it has a length, and its own brightness. */
function describe(effect: IWled, look: IWledLook | undefined): string {
  const parts = [ played(effect, look) ];
  if (durationMs(effect) > 0) parts.push(t("wled.list.duration", { n: effect.duration ?? 0 }));
  if (lengthMs(effect) > 0) parts.push(t("wled.list.length", { n: effect.length ?? 0 }));
  if (effect.type !== WledType.URL && wledBrightness(effect.brightness)) parts.push(t("wled.list.brightness", { n: effect.brightness ?? 0 }));
  return parts.join(" · ");
}

/** What a row's effect plays: a look's effect as the device names it, a preset and its address, or the address. */
function played(effect: IWled, look: IWledLook | undefined): string {
  if (look) return look.fxName;
  if (effect.type === WledType.PRESET) return t("wled.list.preset", { n: effect.preset, url: effect.url });
  if (effect.type === WledType.API) return t("wled.list.api", { url: effect.url });
  return effect.url;
}

/** The colour of a row's dot. */
function dotColor(look: IWledLook | undefined): string {
  return look ? rgbToHex(look.color) : "";
}

/** The preset the dialog's effect plays, for its preview: none for a Colour & effect, which plays no preset. */
function draftPreview(draft: WledEffectDraft): PresetRef | undefined {
  return draft.kind === "look" ? undefined : presetRef({ type: draft.kind, url: draft.url, preset: draft.preset, json_api: draft.json_api });
}

/** The address a new effect starts from: the user's WLED as *Your WLED* shows it, the one typed there or else the one most effects use. */
function yourWled(): string {
  const fx = config.value?.wledFx;
  return fx ? fx.device || usualAddress(fx) : "";
}

function moveEffect(from: number, to: number) {
  const list = effects.value;
  const [ moved ] = list.splice(from, 1);
  list.splice(to, 0, moved);
}

// Modal handling
function openImportCSVModal() {
  showImportCSVModal.value = true;
  csvData.value = "";
  csvError.value = null;
}

/** AppTabs' id for a tab's button, by the tab's place in `WLED_TABS`: a reordering moves the tab and its panel together. */
function tabId(id: WledTab): string {
  return `${TAB_ID_PREFIX}-tab-${WLED_TABS.indexOf(id)}`;
}

/** The id AppTabs points a tab at, for the panel that shows it (see tabId). */
function panelId(id: WledTab): string {
  return `${TAB_ID_PREFIX}-panel-${WLED_TABS.indexOf(id)}`;
}

/** The settings dialog's body, which scrolls the panel, and which its sticky parts stick to. */
function dialogBody(): Element | null | undefined {
  return panel.value?.closest(".adt-modal-body");
}

/**
 * Shows a tab from outside the bar, such as a button in a panel or an item of a menu, and moves the focus to the tab's
 * button once the DOM is updated: the button that was pressed may be in the panel this hides, and focus on an element
 * that is gone is focus lost to the page. The bar's own search, not document.getElementById: the page is in a shadow root.
 * Nothing changes while the Animation packs tab installs, as for the bar (tabIndex).
 */
async function showTab(id: WledTab) {
  if (packsTab.value?.busy) return;
  tab.value = id;
  await nextTick();
  tabBar.value?.querySelector<HTMLElement>(`#${tabId(id)}`)?.focus();
}

/** The Animation packs tab, from the Add menu and the empty list, at its list of packs: where both say they lead. */
function showPacks() {
  showTab("packs");
  packsTab.value?.showList();
}

/**
 * A key moment's several effects, shown in the list: its pill goes back to All and its search is set to the moment's
 * trigger (a pill left on Off or on another kind of trigger would hide some or all of them), and once the list has
 * narrowed to it, the list scrolls to just under the tab bar (the section's scroll margin). Smoothly, unless the person
 * has asked for less motion. The focus follows to the list's heading: left on the tile that was pressed, it would be
 * off screen, and a screen reader would say nothing. No tab changes, so the scroll the panel restores on a change of
 * tab does not apply.
 */
async function showMoment(trigger: string) {
  listFilter.value = "all";
  listQuery.value = trigger;
  await nextTick();
  listSection.value?.$el.scrollIntoView({
    block: "start",
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
  });
  listSection.value?.focusHeading();
}

/** A pack's set was added or brought up to date, or an animation of a pack went into a set: the list shows that set. */
function showAddedSet(id: string) {
  viewedId.value = id;
}

/**
 * The starter set (utils/wled-starter.ts), from the Add menu, the empty list or the resting light's row: six Colour &
 * effect effects for the WLED Your WLED shows, made from the effects it has, as an effect set of their own, which the
 * list then shows. Nothing is put on the device, and nothing is made without an address or while the device, or its
 * list of effects, can't be read. It plays at once only when the set in use has no effects, and the notification
 * says which (starterAdded). WLED's own switch, on its card, is never switched on here.
 */
async function createStarterSet() {
  if (makingStarter.value) return;
  const origin = deviceOrigin(yourWled());
  if (!origin) {
    showNotification(t("wled.starter.needsDevice"), "error");
    return;
  }
  makingStarter.value = true;
  try {
    const read = await wledDevices.loadDevice(origin);
    // A device whose list of effects didn't come counts as one that didn't answer: the set would be six Solid effects.
    if (!read.ok || !read.device.effects.length) {
      showNotification(t("wled.starter.unreachable", { address: hostOf(origin) }), "error");
      return;
    }
    // The settings as they are once the device has answered: another tab may have written them meanwhile.
    if (!config.value) return;
    const names = {
      rest: t("wled.starter.names.rest"),
      max: t("wled.starter.names.max"),
      bust: t("wled.starter.names.bust"),
      leg: t("wled.starter.names.leg"),
      match: t("wled.starter.names.match"),
      after: t("wled.starter.names.after"),
    };
    const effects = starterEffects(origin, read.device.effects, names);
    const added = addStarterSet(toRaw(config.value.wledFx), t("wled.starter.setName"), effects, t("library.sets.defaultName"));
    config.value.wledFx = added.section;
    viewedId.value = added.id;
    showNotification(t(starterAdded(added.inUse, !!added.section.enabled)), "success");
  } finally {
    makingStarter.value = false;
  }
}

/** What the starter set says once made: it plays now, or waits for Use this set, and while WLED is switched off, that it plays only once switched on. */
function starterAdded(inUse: boolean, on: boolean): MessageKey {
  if (!on) return inUse ? "wled.starter.addedOff" : "wled.starter.addedOffWaiting";
  return inUse ? "wled.starter.addedPlaying" : "wled.starter.addedWaiting";
}

function closeImportCSVModal() {
  showImportCSVModal.value = false;
  csvData.value = "";
  csvError.value = null;
}

async function processCSV() {
  if (!config.value || !showImportCSVModal.value) return;

  csvError.value = null;
  const result = parseWledCsv(csvData.value);

  if (!result.ok) {
    csvError.value = { key: result.key, params: { line: result.line } };
    return;
  }

  result.effects.forEach((effect) => {
    effects.value.unshift(effect);
  });

  closeImportCSVModal();
  showNotification(t("wled.csv.imported", { count: result.effects.length }), "success");
}

/**
 * The preset picker's options: the device's presets by number and name. Read
 * through the background (utils/wled-device.ts), which Firefox needs: a
 * content script there can send to a device on the LAN but not read its
 * answer. A device is read once a page, and its previews read the same copy.
 */
async function fetchPresets() {
  const address = deviceOrigin(newEffect.value.url);
  if (!address) return;
  presetChoices.value = [ { value: newEffect.value.preset, key: "wled.preset.readFailed" } ];
  const read = await wledDevices.loadDevice(address);
  // Typed on meanwhile: the newer address's read decides.
  if (deviceOrigin(newEffect.value.url) !== address || !read.ok) return;
  presetChoices.value = [
    { value: "0", key: "wled.preset.pick" },
    ...presetNames(read.device.presets).map(([ id, name ]) => ({ value: String(id), label: `[${id}] ${name}` })),
  ];
}

/** A new effect: a Colour & effect at the user's WLED, on a key moment's trigger when it comes from one. Nothing is stored until Save. */
function openAddEffectModal(trigger?: string) {
  newEffect.value = newEffectDraft(yourWled());
  draftTarget.value = undefined;
  effectTriggers.value = trigger ? [ trigger ] : [];
  isEditMode.value = false;
  editingIndex.value = null;
  urlError.value = "";
  presetError.value = "";
  jsonError.value = "";
  showEffectModal.value = true;
}

function closeEffectModal() {
  newEffect.value = newEffectDraft("");
  effectTriggers.value = [];
  showEffectModal.value = false;
  editingIndex.value = null;
  urlError.value = "";
  presetError.value = "";
  jsonError.value = "";
}

/** An effect in the dialog: a Colour & effect as one, with its duration and its length (utils/wled-dialog.ts). */
function editEffect(index: number) {
  const effect = effects.value[index];

  newEffect.value = effectDraftOf(effect);
  draftTarget.value = draftPreview(newEffect.value);
  effectTriggers.value = triggerList(effect.triggers);

  isEditMode.value = true;
  editingIndex.value = index;
  urlError.value = "";
  presetError.value = "";
  jsonError.value = "";
  showEffectModal.value = true;
}

/**
 * Another type: a Colour & effect switched to JSON API shows what it sends, and an effect that only passed through it
 * gets its own endpoint and JSON back (switchedEffectDraft). The preview follows at once, as a Colour & effect has
 * none, and what the fields refused was the other type's.
 */
function switchType(kind: WledEffectKind) {
  newEffect.value = switchedEffectDraft(newEffect.value, kind);
  draftTarget.value = draftPreview(newEffect.value);
  urlError.value = "";
  presetError.value = "";
  jsonError.value = "";
}

/** A listed effect, from its play button. Pressed again while it is on its way, it waits for that send rather than send again. */
async function sendEffect(effect: IWled) {
  const key = stableKey(effect);
  if (sending.value.includes(key)) return;
  sending.value = [ ...sending.value, key ];
  try {
    await tryAndTell(effect);
  } finally {
    sending.value = sending.value.filter(other => other !== key);
  }
}

/** The effect as the dialog holds it, to try it before it is saved: what Save would store, sent once. */
async function testDraft() {
  if (testing.value || !canTestDraft.value) return;
  testing.value = true;
  try {
    await tryAndTell(savedEffect(newEffect.value, { triggers: effectTriggers.value, enabled: true }));
  } finally {
    testing.value = false;
  }
}

/**
 * Sends an effect from here, with its play button or Test, and says when it didn't arrive; one that did shows on the
 * lights. Chrome is named only where it denies this page the local network: Firefox and Safari have no such
 * permission. Its `{player}` is the account signed in, as on their own turn, or "Player" signed out.
 */
async function tryAndTell(effect: IWled) {
  const outcome = await tryEffect(effect, tokenAccount(await getAuthToken())?.name ?? t("wled.samplePlayer"), config.value?.wledFx);
  if (outcome.ok) return;
  if (await localNetworkPermission() === "denied") showNotification(t("wled.notifications.notSentBlocked"), "error");
  else showNotification(t("wled.notifications.notSent"), "error");
}

async function saveEffect() {
  if (!showEffectModal.value) return;
  if (!config.value) {
    showNotification(t("wled.notifications.configNotLoaded"), "error");
    return;
  }

  // Check if we have triggers
  if (!effectTriggers.value.length) {
    showNotification(t("wled.notifications.needsTrigger"), "error");
    return;
  }

  const draft = newEffect.value;
  if (draft.kind === WledType.URL) {
    // Check if URL is valid
    if (!draft.url.trim()) {
      showNotification(t("wled.notifications.needsUrl"), "error");
      return;
    }
    if (!draft.url.startsWith("https://") && !draft.url.startsWith("http://")) {
      urlError.value = "wled.errors.linkScheme";
      return;
    }
  } else if (draft.kind === WledType.PRESET) {
    if (draft.preset === "0") {
      presetError.value = "wled.errors.presetFirst";
      return;
    }
  } else if (draft.kind === WledType.API) {
    // Check if json is valid
    try {
      JSON.parse(draft.json_api);
    } catch (e) {
      showNotification(t("wled.notifications.jsonInvalid"), "error");
      jsonError.value = "wled.errors.jsonInvalid";
      return;
    }
  }

  // An edited effect keeps its switch; its duration, length, brightness and look are the dialog's fields.
  const editing = isEditMode.value && editingIndex.value !== null ? effects.value[editingIndex.value] : undefined;
  const effect = savedEffect(draft, { triggers: effectTriggers.value, enabled: editing?.enabled ?? true });

  // A Colour & effect without a device would be sent to the page itself.
  if (draft.kind === "look" && !effect.url) {
    urlError.value = "wled.errors.address";
    return;
  }

  urlError.value = "";
  presetError.value = "";
  jsonError.value = "";

  if (editing && editingIndex.value !== null) {
    effects.value[editingIndex.value] = effect;
  } else {
    effects.value.unshift(effect);
  }

  // Reset form and close modal
  closeEffectModal();
  showNotification(t(isEditMode.value ? "wled.notifications.updated" : "wled.notifications.added"), "success");
}

async function removeEffect(index: number) {
  if (!config.value) return;
  effects.value.splice(index, 1);
  showNotification(t("wled.notifications.removed"), "success");
}

async function toggleFeature() {
  if (!config.value) return;

  // Toggle the feature
  const wasEnabled = config.value.wledFx.enabled;
  config.value.wledFx.enabled = !wasEnabled;

  // If we're enabling the feature, open settings
  if (!wasEnabled) {
    await nextTick();
    emit("toggle", "wled-fx");
  }
}

/**
 * The set being viewed was deleted elsewhere (another tab): the dialogs open on
 * it close, rather than act on the set shown in its place, which is the one in
 * use. Says whether one was open, so the composable can say why.
 */
function closeDialogs(): boolean {
  const open = showEffectModal.value || showImportCSVModal.value || showDeleteAllModal.value;
  if (showEffectModal.value) closeEffectModal();
  if (showImportCSVModal.value) closeImportCSVModal();
  if (showDeleteAllModal.value) closeDeleteAllModal();
  return open;
}

function sortEffectsByTriggers() {
  if (effects.value.length <= 1) {
    return;
  }

  // Sort effects by their first trigger alphabetically
  effects.value.sort((a, b) => {
    // Get first trigger from each effect, or empty string if no triggers
    const triggerA = Array.isArray(a.triggers) && a.triggers.length > 0 ? a.triggers[0] : "";
    const triggerB = Array.isArray(b.triggers) && b.triggers.length > 0 ? b.triggers[0] : "";

    // Sort numerically if both are numbers
    if (!Number.isNaN(Number(triggerA)) && !Number.isNaN(Number(triggerB))) {
      return Number(triggerA) - Number(triggerB);
    }

    // Otherwise sort alphabetically
    return triggerA.localeCompare(triggerB);
  });

  // Show notification
  showNotification(t("wled.notifications.sorted"), "success");
}

function openDeleteAllModal() {
  showDeleteAllModal.value = true;
}

function closeDeleteAllModal() {
  showDeleteAllModal.value = false;
}

async function deleteAllEffects() {
  if (!config.value || !showDeleteAllModal.value) return;

  const effectCount = effects.value.length;

  // Empty the list of the set being viewed, in place
  effects.value.splice(0);

  // Close modal and show notification
  closeDeleteAllModal();
  showNotification(t("wled.notifications.allDeleted", { count: effectCount }), "error");
}
</script>
