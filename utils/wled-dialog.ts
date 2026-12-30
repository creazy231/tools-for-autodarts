import type { IWled, IWledLook } from "@/utils/storage";
import type { Rgb } from "@/utils/wled-preview";

import { WledType } from "@/utils/storage";
import { hostOf } from "@/utils/wled-address";
import { durationMs } from "@/utils/wled-duration";
import { lengthMs } from "@/utils/wled-hold";
import { BASIC_EFFECTS, DEFAULT_LOOK, lookEffect, lookOf, lookState } from "@/utils/wled-look";
import { deviceOrigin } from "@/utils/wled-preview";
import { wledBrightness } from "@/utils/wled-request";

/**
 * The WLED effect dialog's own logic (components/Settings/Wled.vue and its
 * Colour & effect fields, Wled/LookFields.vue): what the dialog edits, what
 * that saves as, and what the fields offer. Spec:
 * docs/superpowers/specs/2026-10-21-wled-simpler-design.md, §2 and §3.
 *
 * Saving rebuilds an effect from the fields the dialog knows, as it always
 * did, so an effect of 3.4.0 opened and saved comes out as it went in, and an
 * effect's duration, length, brightness and look are fields the dialog knows. Nothing here
 * reads, sends or stores, so tsx runs it.
 */

/**
 * The dialog's types: *Colour & effect* first, then the three an effect is
 * stored as. A Colour & effect is stored as a JSON API effect with its look
 * (utils/wled-look.ts), so it is the dialog's type only.
 */
export type WledEffectKind = "look" | WledType;

/**
 * What the dialog edits. The triggers are edited as chips beside it, and the
 * switch is the list's, so neither is here.
 */
export interface WledEffectDraft {
  kind: WledEffectKind;
  name: string;
  /** The address of a look's or a preset's WLED, a link, or a JSON API endpoint: one field the types share, as they did before looks. */
  url: string;
  preset: string;
  json_api: string;
  /** The Colour & effect fields, kept while another type shows, so switching back finds them. */
  look: IWledLook;
  /** Seconds; 0 plays until the next effect. */
  duration: number;
  /** Seconds the next effect waits for, one run of its animation (utils/wled-hold.ts); 0 lets it take over at once. */
  length: number;
  /** Percent; 0 takes the settings' *Brightness in the game*. A URL effect saves none. */
  brightness: number;
  /** It opened on a Colour & effect, a new effect's or a stored one's, so its JSON is always what its look sends. */
  openedAsLook: boolean;
  /**
   * The endpoint and JSON a draft that opened as another type had when it last went to Colour & effect, and the
   * state its look sent then (lookState): back on JSON API with that look unchanged, it gets them back.
   */
  beforeLook?: { url: string; json_api: string; look: string };
}

/** A choice of the look's effect: its id on the device and its name there. */
export interface LookEffectChoice {
  id: number;
  name: string;
}

/** A choice of the look's palette: its id, and its name on the device when the device's list is known. */
export interface LookPaletteChoice {
  id: number;
  name?: string;
}

/** What /json/eff calls an id it doesn't use. */
const UNUSED_EFFECT = "RSVD";

/**
 * A new effect's draft: a Colour & effect in the default look, at `address`
 * (the user's WLED as *Your WLED* shows it, or ""), playing until the next
 * effect, which takes over at once. The look is a copy, so editing it never
 * edits DEFAULT_LOOK.
 */
export function newEffectDraft(address: string): WledEffectDraft {
  return { kind: "look", name: "", url: address, preset: "0", json_api: "", look: freshLook(), duration: 0, length: 0, brightness: 0, openedAsLook: true };
}

/**
 * The draft that edits `effect`: a JSON API effect that still sends its look
 * opens as a Colour & effect on its device's address, typed as people type it
 * (a host for http, the origin for https), and any other effect as its own
 * type, with the default look to switch to. The duration and the length are
 * the stored ones when they count as such, even past what the fields take:
 * they are kept until edited.
 */
export function effectDraftOf(effect: IWled): WledEffectDraft {
  const look = lookOf(effect);
  const duration = durationMs(effect) > 0 ? effect.duration as number : 0;
  const length = lengthMs(effect) > 0 ? effect.length as number : 0;
  const brightness = wledBrightness(effect.brightness) ? effect.brightness as number : 0;
  if (look) return { kind: "look", name: effect.name || "", url: typedAddress(effect.url ?? ""), preset: "0", json_api: effect.json_api || "", look, duration, length, brightness, openedAsLook: true };
  return {
    kind: effect.type,
    name: effect.name || "",
    url: effect.url || "",
    preset: effect.preset || "0",
    json_api: effect.json_api || "",
    look: freshLook(),
    duration,
    length,
    brightness,
    openedAsLook: false,
  };
}

/**
 * The effect `draft` saves as, or sends from Test: a Colour & effect as the
 * JSON API effect lookEffect makes, whose `url` is "" when its address names
 * no device, which the dialog refuses; any other type from its fields, as
 * before looks, with no look. Either has a duration, a length and a
 * brightness only when they are above 0, and a link never has a brightness, as
 * it is sent as typed.
 */
export function savedEffect(draft: WledEffectDraft, base: { triggers: readonly string[]; enabled: boolean }): IWled {
  const name = draft.name.trim();
  const triggers = [ ...base.triggers ];
  const duration = draft.duration > 0 ? draft.duration : 0;
  const length = draft.length > 0 ? draft.length : 0;
  const brightness = draft.brightness > 0 && draft.kind !== WledType.URL ? draft.brightness : 0;
  if (draft.kind === "look") return lookEffect(draft.look, draft.url, { name, triggers, enabled: base.enabled, duration, length, brightness });
  return {
    name,
    type: draft.kind,
    url: draft.url.trim(),
    preset: draft.preset,
    json_api: draft.json_api.trim(),
    enabled: base.enabled,
    triggers,
    ...(duration > 0 && { duration }),
    ...(length > 0 && { length }),
    ...(brightness > 0 && { brightness }),
  };
}

/**
 * `draft` shown as `kind`. A Colour & effect switched to JSON API shows what it
 * sends, its device's /json/state as the endpoint (the address as it was when
 * it names no device) and its look's state as the JSON, when it opened as a
 * Colour & effect or its look was changed in the dialog. A draft of another
 * type that only passed through, its look still the default one it opened with
 * and as it was when it got there, gets back the endpoint and JSON it went
 * there with: a look in passing never rewrites a webhook. Any other switch
 * keeps the fields as they are.
 */
export function switchedEffectDraft(draft: WledEffectDraft, kind: WledEffectKind): WledEffectDraft {
  if (kind === "look" && draft.kind !== "look") {
    if (draft.openedAsLook) return { ...draft, kind };
    return { ...draft, kind, beforeLook: { url: draft.url, json_api: draft.json_api, look: lookState(draft.look) } };
  }
  if (draft.kind !== "look" || kind !== WledType.API) return { ...draft, kind };
  // Only a draft that opened as another type has a `beforeLook`, taken above.
  const shown = lookState(draft.look);
  const before = draft.beforeLook;
  if (before && shown === before.look && shown === lookState(DEFAULT_LOOK)) {
    return { ...draft, kind, url: before.url, json_api: before.json_api };
  }
  const sent = lookEffect(draft.look, draft.url, { name: draft.name, triggers: [] });
  return { ...draft, kind, url: sent.url || draft.url, json_api: sent.json_api };
}

/**
 * The effects the look's list offers, by id: the device's own (`/json/eff`,
 * whose index is the id) without the ids it doesn't use, Solid first and the
 * rest by name, as WLED's own list has them; BASIC_EFFECTS when the device's
 * list isn't known. The look's own effect is kept where the list lacks it, by
 * the name it was made with, so the list always shows the effect it sends.
 */
export function lookEffectChoices(names: readonly string[], look: Pick<IWledLook, "fx" | "fxName">): LookEffectChoice[] {
  const listed = names.map((name, id) => ({ id, name })).filter(choice => choice.name && choice.name !== UNUSED_EFFECT);
  const offered: LookEffectChoice[] = listed.length ? listed : [ ...BASIC_EFFECTS ];
  if (!offered.some(choice => choice.id === look.fx)) offered.push({ id: look.fx, name: look.fxName });
  return listed.length ? firstThenByName(offered) : offered;
}

/**
 * The palettes the look's list offers, by id: the device's own (`/json/pal`),
 * Default first and the rest by name, as WLED's own list has them; only
 * Default (0) when the device's list isn't known. The look's own palette is
 * kept where the list lacks it, without a name, as none is stored.
 */
export function lookPaletteChoices(names: readonly string[], palette: number): LookPaletteChoice[] {
  const listed: LookPaletteChoice[] = names.map((name, id) => ({ id, name })).filter(choice => choice.name);
  const offered = listed.length ? listed : [ { id: 0 } ];
  if (!offered.some(choice => choice.id === palette)) offered.push({ id: palette });
  return firstThenByName(offered);
}

/** A colour as a colour input and CSS take it: `#rrggbb`. */
export function rgbToHex(color: readonly number[]): string {
  return `#${color.slice(0, 3).map(channel => channel.toString(16).padStart(2, "0")).join("")}`;
}

/** The colour a colour input gives, `#rrggbb`, as a new array; `undefined` for anything else. */
export function hexToRgb(hex: string): Rgb | undefined {
  const digits = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex.trim());
  return digits ? [ Number.parseInt(digits[1], 16), Number.parseInt(digits[2], 16), Number.parseInt(digits[3], 16) ] : undefined;
}

/** Whether two colours are the same. */
export function sameColor(a: readonly number[], b: readonly number[]): boolean {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
}

/** A copy of DEFAULT_LOOK, its colour included. */
function freshLook(): IWledLook {
  return { ...DEFAULT_LOOK, color: [ ...DEFAULT_LOOK.color ] };
}

/** The address an effect's `url` names, as people type it: the host for http, the origin for https, "" for none. */
function typedAddress(url: string): string {
  const origin = deviceOrigin(url);
  if (!origin) return "";
  return origin.startsWith("https:") ? origin : hostOf(origin);
}

/** Id 0 first, then the rest by name, an unnamed one after the named ones by id. */
function firstThenByName<T extends { id: number; name?: string }>(choices: T[]): T[] {
  const rest = choices.filter(choice => choice.id !== 0).sort((a, b) => {
    if (a.name && b.name) return a.name.localeCompare(b.name) || a.id - b.id;
    if (a.name || b.name) return a.name ? -1 : 1;
    return a.id - b.id;
  });
  return [ ...choices.filter(choice => choice.id === 0), ...rest ];
}
