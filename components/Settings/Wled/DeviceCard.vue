<template>
  <!--
    Your WLED, the panel's third tab: the user's WLED, typed once, what answers there, a test flash, Chrome's
    permission for the local network, and the effects a new address can take along. What answered, and Chrome's
    permission, also go to the panel (`status`), for the dot after the tab's label.
  -->
  <section>
    <p class="mb-4 text-sm text-[var(--ad-text-muted)]">
      {{ t("wled.device.intro") }}
    </p>

    <label class="adt-field-label" for="wled-device-address">{{ t("wled.device.label") }}</label>
    <div class="flex items-center gap-2">
      <div class="min-w-0 flex-1">
        <!-- Stored once the typing stops, and at once when the field is left or Enter is pressed: a click elsewhere goes by it. -->
        <AppInput
          @blur="flush"
          @keydown.enter="flush"
          @update:model-value="edit"
          id="wled-device-address"
          :model-value="shown"
          :placeholder="ADDRESS_EXAMPLE"
          autocapitalize="off"
          autocomplete="off"
          spellcheck="false"
        >
          <template #icon>
            <span class="icon-[material-symbols--router-outline-rounded]" />
          </template>
        </AppInput>
      </div>
      <!--
        As tall and as round as the field. Busy until the flash is over and what showed is back: a second press
        meanwhile would read the flash as what to put back.
      -->
      <AppButton @click="test" :disabled="!origin" :loading="testing" auto class="h-[52px] rounded-[var(--ad-radius-xl)]" size="lg">
        {{ t("wled.device.test") }}
      </AppButton>
    </div>
    <p aria-live="polite" class="adt-field-hint flex items-center gap-1.5" :class="[probe.state === 'failed' ? '!text-[var(--ad-warning)]' : '']">
      <span v-if="probe.state === 'reading'" aria-hidden="true" class="icon-[material-symbols--progress-activity] shrink-0 motion-safe:animate-spin" />
      {{ statusText }}
    </p>

    <!-- A strip that is one segment has nothing to pick from. -->
    <div v-if="segments.length > 1" class="mt-5">
      <p id="wled-segments-label" class="adt-field-label">
        {{ t("wled.device.segments.label") }}
      </p>
      <div aria-labelledby="wled-segments-label" class="flex flex-wrap gap-2" role="group">
        <button
          @click="toggleSegment(segment.id)"
          v-for="segment in segments"
          :key="segment.id"
          :aria-pressed="pickedSegments.includes(segment.id)"
          class="flex items-center gap-2 rounded-[var(--ad-radius-xl)] border px-4 py-2 text-sm font-semibold transition-colors"
          :class="pickedSegments.includes(segment.id) ? 'border-[var(--ad-green-500)] text-[var(--ad-text-primary)]' : 'border-white/20 text-[var(--ad-text-muted)] hover:border-white/40'"
          type="button"
        >
          <span aria-hidden="true" :class="pickedSegments.includes(segment.id) ? 'icon-[material-symbols--check-box-rounded] text-[var(--ad-green-500)]' : 'icon-[material-symbols--check-box-outline-blank]'" class="text-lg" />
          {{ segment.name || t("wled.device.segments.unnamed", { n: segment.id }) }}
        </button>
      </div>
      <p class="adt-field-hint">
        {{ pickedSegments.length ? t("wled.device.segments.hintPicked") : t("wled.device.segments.hintNone") }}
      </p>
    </div>

    <AppAlert v-if="tested" class="mt-3" compact :variant="tested.ok ? 'success' : 'error'">
      {{ tested.ok ? t("wled.device.sent") : t("wled.device.notSent") }}
    </AppAlert>
    <AppAlert v-if="permissionText" class="mt-3" compact variant="warning">
      {{ permissionText }}
    </AppAlert>
    <!-- The button under the sentence, not beside it: with an address in it, it can be too wide to share a phone's row. -->
    <AppAlert v-if="offer" class="mt-3" :title="t('wled.device.move', { count: offer.count, from: offer.from })">
      <AppButton @click="move" auto class="mt-1 max-w-full" size="sm">
        {{ t("wled.device.moveButton", { to: offer.to }) }}
      </AppButton>
    </AppAlert>

    <AppNotification @close="hideNotification" :message="notification.message" :show="notification.show" :type="notification.type" />
  </section>
</template>

<script setup lang="ts">
import AppAlert from "../../AppAlert.vue";
import AppButton from "../../AppButton.vue";
import AppInput from "../../AppInput.vue";
import AppNotification from "../../AppNotification.vue";

import type { LocalNetworkState } from "@/utils/local-network";
import type { FlashDeps, FlashResult } from "@/utils/wled-flash";
import type { DeviceSummary } from "@/utils/wled-packs";
import type { DeviceDot } from "@/utils/wled-panel";

import { sendWledRequest } from "@/entrypoints/match.content/wled";
import { isLocalAddress, localNetworkPermission } from "@/utils/local-network";
import { effectsAt, hostOf, moveEffects, usualAddress } from "@/utils/wled-address";
import { type WledSegment, segmentsIn, wledDevices } from "@/utils/wled-device";
import { nextDevice } from "@/utils/wled-device-card";
import { flashDevice } from "@/utils/wled-flash";
import { probeDevice } from "@/utils/wled-pack-catalog";
import { sizeLabel } from "@/utils/wled-packs";
import { deviceDot } from "@/utils/wled-panel";
import { deviceOrigin } from "@/utils/wled-preview";

const emit = defineEmits<{ status: [ dot: DeviceDot ] }>();

/** An example address: the same in every language. */
const ADDRESS_EXAMPLE = "192.168.0.69";
/** How long the typing has to stop before the address is tried. */
const PROBE_DEBOUNCE_MS = 400;
/** How long the typing has to stop before the address is stored. */
const SAVE_DEBOUNCE_MS = 600;
/** The Test's way to the device: its state read through the background, the flash sent as effects are. */
const FLASH_DEPS: FlashDeps = {
  readState: wledDevices.readState,
  send: sendWledRequest,
  wait: ms => new Promise<void>(resolve => setTimeout(resolve, ms)),
};

const { t } = useI18n();
const { config } = useConfig();
const { notification, showNotification, hideNotification } = useNotification();

/**
 * The field's text once the user has typed in it, theirs from then on. Until then the field shows the address
 * stored, or the one most effects use, which is shown and never stored.
 */
const draft = ref<string>();
const probe = ref<{ state: "idle" } | { state: "reading" } | { state: "found"; device: DeviceSummary } | { state: "failed"; reason: "unreachable" | "not-wled" }>({ state: "idle" });
const testing = ref(false);
/** The segments of the WLED at the address shown, once it has answered. */
const segments = ref<WledSegment[]>([]);
/** How the last Test at the address shown went. */
const tested = ref<FlashResult>();
const permission = ref<LocalNetworkState>("unknown");
/**
 * Where the effects went before the address was changed here, and how many went there when it last changed: what a
 * move takes along. Kept while the typing goes on, so that a pause halfway through the new address doesn't lose it.
 */
const moveFrom = ref<{ address: string; count: number }>();
/** Which address read is the latest: an older one's answer is dropped. */
let probing = 0;
/** The save the typing waits for, while it waits. */
let saveTimer: ReturnType<typeof setTimeout> | undefined;

const shown = computed(() => {
  const fx = config.value?.wledFx;
  return draft.value ?? fx?.device ?? (fx ? usualAddress(fx) : "");
});
const origin = computed(() => deviceOrigin(shown.value) ?? "");
const statusText = computed(() => {
  const now = probe.value;
  if (now.state === "reading") return t("wled.device.reading");
  if (now.state === "failed") {
    const address = hostOf(origin.value);
    return now.reason === "unreachable" ? t("wled.device.unreachable", { address }) : t("wled.device.notWled", { address });
  }
  if (now.state === "found") {
    const { name, version, layout } = now.device;
    const size = layout.height < 2 ? t("wled.device.leds", { count: layout.width }) : sizeLabel(layout);
    return t("wled.device.found", { name: name || "WLED", version, size });
  }
  return "";
});
/** Chrome's permission, for a device on the local network: where it says no, and where it will ask. */
const permissionText = computed(() => {
  if (!isLocalAddress(shown.value)) return "";
  if (permission.value === "denied") return t("wled.device.permissionDenied");
  if (permission.value === "prompt") return t("wled.device.permissionPrompt");
  return "";
});
/** The segments the effects are kept to on the WLED shown, of those it has. */
const pickedSegments = computed(() => {
  const stored = config.value?.wledFx.segments;
  if (!stored || stored.device !== origin.value) return [];
  return segments.value.map(segment => segment.id).filter(id => stored.ids.includes(id));
});
/** The effects a move would take from the address before to the one stored, while those are two devices. */
const offer = computed(() => {
  const from = moveFrom.value;
  const stored = config.value?.wledFx.device;
  const fromOrigin = from && deviceOrigin(from.address);
  const toOrigin = stored && deviceOrigin(stored);
  if (!from?.count || !fromOrigin || !toOrigin || fromOrigin === toOrigin) return undefined;
  return { count: from.count, from: hostOf(fromOrigin), to: hostOf(toOrigin) };
});

onMounted(async () => {
  tryAddress();
  permission.value = await localNetworkPermission();
});

// A new address: what answered at the one before, and how its Test went, no longer count, and an older read's
// answer is dropped. Until the typing stops and it is read, the line says so.
watch(origin, (now) => {
  probing++;
  probe.value = now ? { state: "reading" } : { state: "idle" };
  tested.value = undefined;
  segments.value = [];
});

watchDebounced(origin, () => tryAddress(), { debounce: PROBE_DEBOUNCE_MS });

// What the panel's tab shows after its label: the dot for what answered and Chrome's permission (utils/wled-panel.ts),
// told from the start and after every change.
watch([ () => probe.value.state, permission ], ([ state, allowed ]) => {
  emit("status", deviceDot(state, allowed));
}, { immediate: true });

/** The field was typed in: its text is the user's from now on, and stored once the typing stops. */
function edit(text: string) {
  draft.value = text;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, SAVE_DEBOUNCE_MS);
}

/**
 * The field was left, or Enter pressed in it: what it holds is stored now, as save() stores it, before a click
 * elsewhere (the new effect's, the starter set's) reads the address. The save the typing waited for is dropped, so
 * it can't store the text again over an address stored since, in another tab.
 */
function flush() {
  clearTimeout(saveTimer);
  saveTimer = undefined;
  save();
}

/**
 * Stores what the field holds, as nextDevice says, and notes where the effects went before, which a move takes
 * them from. That stays the address the typing started from while effects still go there.
 */
function save() {
  const fx = config.value?.wledFx;
  if (!fx || draft.value === undefined) return;
  const next = nextDevice(fx.device, draft.value);
  if (next === null) return;
  const before = fx.device ?? usualAddress(toRaw(fx));
  if (next === undefined) delete fx.device;
  else fx.device = next;
  const section = toRaw(fx);
  const from = moveFrom.value && effectsAt(section, moveFrom.value.address) ? moveFrom.value.address : before;
  moveFrom.value = { address: from, count: effectsAt(section, from) };
}

/** Reads what answers at the address shown. */
async function tryAddress() {
  const target = origin.value;
  const mine = ++probing;
  if (!target) {
    probe.value = { state: "idle" };
    return;
  }
  probe.value = { state: "reading" };
  const read = await probeDevice(target);
  if (mine !== probing) return;
  probe.value = read.ok ? { state: "found", device: read.device } : { state: "failed", reason: read.reason };
  if (!read.ok) return;
  const state = await wledDevices.readState(target);
  if (mine === probing) segments.value = segmentsIn(state);
}

/** Keeps the effects to a segment, or no longer. With none left, WLED's own selection counts again. */
function toggleSegment(id: number) {
  const fx = config.value?.wledFx;
  if (!fx || !origin.value) return;
  const ids = pickedSegments.value.includes(id) ? pickedSegments.value.filter(other => other !== id) : [ ...pickedSegments.value, id ];
  if (ids.length) fx.segments = { device: origin.value, ids };
  else delete fx.segments;
}

/** Flashes the WLED at the address shown, then puts back what it showed (flashDevice), and says how it went. */
async function test() {
  const target = origin.value;
  if (!target || testing.value) return;
  testing.value = true;
  tested.value = undefined;
  try {
    const result = await flashDevice(target, FLASH_DEPS, toRaw(config.value?.wledFx.segments));
    // Said only for the address it was sent to.
    if (origin.value === target) tested.value = result;
  } finally {
    testing.value = false;
  }
  // Chrome asks at the flash when it asks at all, so its answer is known now.
  permission.value = await localNetworkPermission();
}

/** Points the effects that still go to the address before at the one stored, in every set, and says how many moved. */
function move() {
  const shownOffer = offer.value;
  const from = moveFrom.value;
  const stored = config.value?.wledFx.device;
  if (!config.value || !shownOffer || !from || !stored) return;
  const section = toRaw(config.value.wledFx);
  const moved = moveEffects(section, from.address, stored);
  // Gone once moved, whatever is still counted at the address before: a few odd forms of a link count there but don't move.
  moveFrom.value = undefined;
  if (moved === section) return;
  const count = effectsAt(moved, stored) - effectsAt(section, stored);
  config.value.wledFx = moved;
  showNotification(t("wled.device.moved", { count, to: shownOffer.to }), "success");
}
</script>
