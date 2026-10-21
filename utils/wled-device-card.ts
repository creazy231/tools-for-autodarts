/**
 * *Your WLED*, the card at the top of the WLED panel
 * (components/Settings/Wled/DeviceCard.vue): what its address field stores.
 * The field shows the address most effects use while none is stored, and that
 * guess is never saved: only what the user types is, so a config from 3.4.0
 * opens without a write (docs/superpowers/specs/2026-10-21-wled-simpler-design.md,
 * Ruling 9). Nothing here reads or stores, so tsx runs it.
 */

/**
 * What to store as `wledFx.device` after the field was edited to `typed`: the
 * trimmed text, `undefined` to remove the field when it was emptied, or `null`
 * to leave the config as it is, when the text is what is stored already or the
 * field is empty with nothing stored. Three answers, so the caller writes only
 * on a change and never stores an empty address.
 */
export function nextDevice(stored: string | undefined, typed: string): string | undefined | null {
  const text = typed.trim();
  if (text === (stored ?? "")) return null;
  return text || undefined;
}
