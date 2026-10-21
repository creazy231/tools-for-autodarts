<template>
  <!--
    A Colour & effect's fields (utils/wled-look.ts): one of the WLED's own effects and its colour, for any effect but
    Solid its palette, speed and intensity, and the brightness. The lists are the device's, read through the background
    as its previews are; a device that can't be read offers the effects every WLED has.
  -->
  <div class="space-y-5">
    <div>
      <AppSelect @update:model-value="pickEffect" id="look-effect" :label="t('wled.look.effect')" :model-value="String(look.fx)" :options="effectOptions" />
      <p v-if="status === 'reading'" class="adt-field-hint flex items-center gap-1.5">
        <span aria-hidden="true" class="icon-[material-symbols--progress-activity] shrink-0 motion-safe:animate-spin" />
        {{ t("wled.device.reading") }}
      </p>
      <p v-else-if="fallback" class="adt-field-hint">
        {{ t("wled.look.fallback") }}
      </p>
    </div>

    <div>
      <p id="look-color" class="adt-field-label">
        {{ t("wled.look.color") }}
      </p>
      <!--
        Wraps on a phone. The picked colour is ringed at the button's edge, apart from its colour, so that White shows
        its ring too. Rings are inset shadows, not outlines: Safari before 16.4 draws an outline square.
      -->
      <div aria-labelledby="look-color" class="flex flex-wrap items-center gap-2" role="group">
        <button
          @click="pickColor(swatch.rgb)"
          v-for="swatch in LOOK_SWATCHES"
          :key="swatch.id"
          :aria-label="t(`wled.look.swatches.${swatch.id}`)"
          :aria-pressed="sameColor(look.color, swatch.rgb)"
          class="size-9 shrink-0 rounded-full p-1 focus-visible:shadow-[var(--ad-focus-ring)] focus-visible:outline-none"
          :class="[{ 'ring-2 ring-inset ring-white': sameColor(look.color, swatch.rgb) }]"
          :title="t(`wled.look.swatches.${swatch.id}`)"
          type="button"
        >
          <span class="block size-full rounded-full ring-1 ring-inset ring-white/15" :style="{ backgroundColor: rgbToHex(swatch.rgb) }" />
        </button>
        <!-- Any other colour: the browser's own picker, which starts from the colour the look has. -->
        <label
          class="flex h-9 cursor-pointer items-center gap-2 rounded-full bg-[var(--ad-surface-sunken)] pl-1 pr-3 text-sm ring-inset"
          :class="custom ? 'font-semibold text-[var(--ad-text-primary)] ring-2 ring-white' : 'text-[var(--ad-text-muted)] ring-1 ring-white/15'"
        >
          <input
            @input="pickHex"
            :value="rgbToHex(look.color)"
            class="adt-color-input size-7 shrink-0 rounded-full [&::-moz-color-swatch]:rounded-full [&::-webkit-color-swatch]:rounded-full"
            type="color"
          >
          {{ t("wled.look.otherColor") }}
        </label>
      </div>
    </div>

    <!-- Solid is the colour alone: it has no palette, speed or intensity. -->
    <template v-if="look.fx !== SOLID">
      <AppSelect @update:model-value="pickPalette" id="look-palette" :label="t('wled.look.palette')" :model-value="String(look.palette)" :options="paletteOptions" />
      <!-- Side by side where there is room, one under the other on a phone. -->
      <div class="grid gap-x-8 sm:grid-cols-2">
        <div>
          <p class="adt-field-label">
            {{ t("wled.look.speed") }} <span class="font-medium tabular-nums text-[var(--ad-text-muted)]">{{ look.speed }}</span>
          </p>
          <AppSlider
            @update:model-value="setLevel('speed', $event)"
            :autofocus="false"
            :label="t('wled.look.speed')"
            :max="255"
            :min="0"
            :model-value="look.speed"
            :show-value="false"
          />
        </div>
        <div>
          <p class="adt-field-label">
            {{ t("wled.look.intensity") }} <span class="font-medium tabular-nums text-[var(--ad-text-muted)]">{{ look.intensity }}</span>
          </p>
          <AppSlider
            @update:model-value="setLevel('intensity', $event)"
            :autofocus="false"
            :label="t('wled.look.intensity')"
            :max="255"
            :min="0"
            :model-value="look.intensity"
            :show-value="false"
          />
        </div>
      </div>
    </template>

    <AppSelect @update:model-value="pickBrightness" id="look-brightness" :label="t('wled.look.brightness')" :model-value="look.brightness === undefined ? '' : String(look.brightness)" :options="brightnessOptions" />
  </div>
</template>

<script setup lang="ts">
import AppSelect from "../../AppSelect.vue";
import AppSlider from "../../AppSlider.vue";

import type { IWledLook } from "@/utils/storage";

import { brightnessPercent, hexToRgb, lookBrightnessChoices, lookEffectChoices, lookPaletteChoices, rgbToHex, sameColor } from "@/utils/wled-dialog";
import { wledDevices } from "@/utils/wled-device";
import { LOOK_SWATCHES } from "@/utils/wled-look";

const props = defineProps<{
  /** The origin of the look's WLED, or "" while its address names none. */
  address: string;
}>();

const look = defineModel<IWledLook>({ required: true });

/** WLED's Solid, the colour alone: 0 in every version. */
const SOLID = 0;
/** How long the typing has to stop before the address is read. */
const READ_DEBOUNCE_MS = 400;

const { t } = useI18n();

/** The device's effects and palettes by id, once read: none while it isn't, or when a list didn't come. */
const lists = ref<{ effects: string[]; palettes: string[] }>({ effects: [], palettes: [] });
/** The read of the address: none without one, then reading, and read or failed. */
const status = ref<"none" | "reading" | "read" | "failed">("none");
/** Which read is the latest: an older one's answer is dropped. */
let reads = 0;

const effectChoices = computed(() => lookEffectChoices(lists.value.effects, look.value));
const effectOptions = computed(() => effectChoices.value.map(choice => ({ value: String(choice.id), label: choice.name })));
/** Only the basic effects are offered: the device couldn't be read, or its list of effects didn't come. */
const fallback = computed(() => status.value === "failed" || (status.value === "read" && !lists.value.effects.length));
/** The device's palettes by their own names; without its list, our name for Default and a number for another. */
const paletteOptions = computed(() => lookPaletteChoices(lists.value.palettes, look.value.palette).map(choice => ({
  value: String(choice.id),
  label: choice.name ?? (choice.id === 0 ? t("wled.look.defaultPalette") : t("wled.look.paletteNumber", { n: choice.id })),
})));
const brightnessOptions = computed(() => lookBrightnessChoices(look.value.brightness).map(level => ({
  value: level === undefined ? "" : String(level),
  label: level === undefined ? t("wled.look.unchanged") : `${brightnessPercent(level)}%`,
})));
/** The look's colour is none of the swatches: the picker's. */
const custom = computed(() => !LOOK_SWATCHES.some(swatch => sameColor(swatch.rgb, look.value.color)));

onMounted(() => read());

// Another address: what was read at the one before no longer counts, and an older read's answer is dropped. Until
// the typing stops and it is read, the list says so.
watch(() => props.address, (now) => {
  reads++;
  lists.value = { effects: [], palettes: [] };
  status.value = now ? "reading" : "none";
});

watchDebounced(() => props.address, () => read(), { debounce: READ_DEBOUNCE_MS });

/** Reads the device's lists, as its previews read it: once a page, through the background. */
async function read() {
  const address = props.address;
  const mine = ++reads;
  if (!address) {
    status.value = "none";
    return;
  }
  status.value = "reading";
  const result = await wledDevices.loadDevice(address);
  if (mine !== reads) return;
  if (result.ok) lists.value = { effects: result.device.effects, palettes: result.device.palettes };
  status.value = result.ok ? "read" : "failed";
}

/** An effect of the list: its id, and the name it has on the device, which the id is found by again where ids moved. */
function pickEffect(value: string) {
  const choice = effectChoices.value.find(option => String(option.id) === value);
  if (choice) look.value = { ...look.value, fx: choice.id, fxName: choice.name };
}

/** A swatch's colour, as a copy: the swatch's own array is never the look's. */
function pickColor(color: readonly number[]) {
  look.value = { ...look.value, color: [ color[0], color[1], color[2] ] };
}

function pickHex(event: Event) {
  const color = hexToRgb((event.target as HTMLInputElement).value);
  if (color) look.value = { ...look.value, color };
}

function pickPalette(value: string) {
  look.value = { ...look.value, palette: Number(value) };
}

function setLevel(key: "speed" | "intensity", value: number) {
  look.value = { ...look.value, [key]: value };
}

/** "" is *unchanged*, which leaves the key out: the look then sends no brightness. */
function pickBrightness(value: string) {
  const next = { ...look.value };
  delete next.brightness;
  if (value !== "") next.brightness = Number(value);
  look.value = next;
}
</script>
