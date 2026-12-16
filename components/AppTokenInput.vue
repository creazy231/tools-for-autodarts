<template>
  <div>
    <div @click="input?.focus()" class="adt-token-input">
      <span
        v-for="(token, index) in modelValue"
        :key="token"
        class="adt-token"
        :class="[{ 'is-invalid': errors.get(token) }]"
        :title="errors.get(token) || token"
      >
        <span class="truncate">{{ token }}</span>
        <button
          @click.stop="remove(index)"
          :aria-label="t('common.remove', { name: token })"
          class="adt-token-remove"
          type="button"
        >
          <span class="icon-[material-symbols--close-rounded]" />
        </button>
      </span>
      <input
        @blur="commit"
        @keydown="onKeydown"
        @paste="onPaste"
        :id="id"
        ref="input"
        v-model="draft"
        :placeholder="modelValue.length ? '' : placeholderText"
        autocapitalize="off"
        autocomplete="off"
        spellcheck="false"
        type="text"
      >
    </div>
    <!--
      In the flow rather than floating: the trigger field is the last thing in
      every dialog, and a list laid over the dialog's edge would be cut off by
      its scroller. It scrolls by itself, and a press on its scrollbar leaves
      the focus in the field, which would add what is typed as it lost it.
    -->
    <div @mousedown.prevent v-if="suggested.length" ref="list" class="adt-suggestions" role="listbox">
      <button
        @mousedown.prevent="pick(hint.trigger)"
        v-for="(hint, index) in suggested"
        :key="hint.trigger"
        :aria-selected="index === active"
        class="adt-suggestion"
        :class="[{ 'is-active': index === active }]"
        role="option"
        tabindex="-1"
        type="button"
      >
        <span class="adt-suggestion-trigger">{{ hint.trigger }}</span>
        <span class="adt-suggestion-text">{{ hint.description }}</span>
      </button>
    </div>
    <p v-if="firstError" class="adt-field-hint !text-[var(--ad-rose-500)]">
      {{ firstError }}
    </p>
  </div>
</template>

<script setup lang="ts">
/**
 * Values as chips in a field: triggers, board IDs.
 *
 * Enter adds what was typed, and so does leaving the field, so a Save clicked
 * with a word still in it keeps the word. Pasted lines become one chip each,
 * which is what the old one-per-line boxes held. A space never splits one,
 * because a player's name is one trigger with spaces in it.
 */
const props = withDefaults(defineProps<{
  modelValue: string[];
  id?: string;
  /** Left out, the field says "Type and press Enter" in the current language. */
  placeholder?: string;
  /** What to offer for what is typed, best first, without the chips the field has: utils/trigger-suggestions.ts. */
  suggest?: (typed: string, taken: readonly string[]) => { trigger: string; description: string }[];
  /** A message for a chip that will not work, or "" for one that will. */
  validate?: (token: string) => string;
  /** Triggers are stored lower case; board IDs are kept as typed. */
  lowercase?: boolean;
}>(), {
  id: undefined,
  placeholder: undefined,
  suggest: undefined,
  validate: undefined,
  lowercase: true,
});

const emit = defineEmits<{ "update:modelValue": [ value: string[] ] }>();

const { t } = useI18n();

const draft = ref("");
const active = ref(-1);
const input = ref<HTMLInputElement>();
const list = ref<HTMLElement>();

const placeholderText = computed(() => props.placeholder ?? t("common.typeAndPressEnter"));
const errors = computed(() => new Map(props.modelValue.map(token => [ token, props.validate?.(token) ?? "" ])));
const firstError = computed(() => [ ...errors.value.values() ].find(Boolean) ?? "");
const suggested = computed(() => props.suggest?.(draft.value, props.modelValue) ?? []);

// Every letter is a new list, read from its top.
watch(draft, () => {
  active.value = -1;
  if (list.value) list.value.scrollTop = 0;
});
// It opens below the field, where a dialog often ends: the dialog scrolls to show it.
watch(suggested, () => list.value?.scrollIntoView({ block: "nearest" }), { flush: "post" });
watch(active, index => list.value?.children[index]?.scrollIntoView({ block: "nearest" }), { flush: "post" });

function normalize(text: string): string {
  const trimmed = text.trim();
  return props.lowercase ? trimmed.toLowerCase() : trimmed;
}

function add(tokens: string[]) {
  const next = [ ...props.modelValue ];
  for (const raw of tokens) {
    const token = normalize(raw);
    if (token && !next.includes(token)) next.push(token);
  }
  if (next.length !== props.modelValue.length) emit("update:modelValue", next);
}

function commit() {
  if (draft.value.trim()) add([ draft.value ]);
  draft.value = "";
}

function pick(trigger: string) {
  add([ trigger ]);
  draft.value = "";
  input.value?.focus();
}

function remove(index: number) {
  emit("update:modelValue", props.modelValue.filter((_, at) => at !== index));
}

function onKeydown(event: KeyboardEvent) {
  if (event.isComposing) return;
  const hints = suggested.value;

  if ((event.key === "ArrowDown" || event.key === "ArrowUp") && hints.length) {
    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : -1;
    active.value = active.value < 0
      ? (step > 0 ? 0 : hints.length - 1)
      : (active.value + step + hints.length) % hints.length;
  } else if (event.key === "Enter") {
    event.preventDefault();
    if (hints[active.value]) pick(hints[active.value].trigger);
    else commit();
  } else if (event.key === "Backspace" && !draft.value && props.modelValue.length) {
    remove(props.modelValue.length - 1);
  } else if (event.key === "Escape" && draft.value) {
    draft.value = "";
  }
}

function onPaste(event: ClipboardEvent) {
  const text = event.clipboardData?.getData("text") ?? "";
  if (!/[\r\n]/.test(text)) return; // one line pastes into the field as usual
  event.preventDefault();
  add(`${draft.value}${text}`.split(/\r\n|\n|\r/));
  draft.value = "";
}
</script>
