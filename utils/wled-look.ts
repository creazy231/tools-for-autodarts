import type { IWled, IWledLook } from "@/utils/storage";
import type { Rgb } from "@/utils/wled-preview";

import { WledType } from "@/utils/storage";
import { deviceOrigin } from "@/utils/wled-preview";

/**
 * WLED looks: a colour with one of the device's own effects, sent without a
 * preset. A look is stored as the JSON API effect that sends it, with the look
 * beside it so its dialog can open on it again: `json_api` holds the state, so
 * a Tools that doesn't know looks (3.4.0, an import into an older one) sends
 * the very same request. Spec: docs/superpowers/specs/2026-10-21-wled-simpler-design.md.
 *
 * Nothing here reads or sends: wledRequest (utils/wled-request.ts) sends what
 * lookEffect makes, as it sends any JSON API effect.
 */

/** Where a device takes a state. */
const STATE_PATH = "/json/state";

/** A warm, bulb-like white: the colour of the default look and of the starter set's resting light. */
export const WARM_WHITE: Rgb = [ 255, 172, 89 ];

export type SwatchId = "warmWhite" | "white" | "red" | "orange" | "yellow" | "green" | "cyan" | "blue" | "purple" | "pink";

/** The colours the dialog offers as swatches, in its order. Their names aren't here: the dialog labels each by its `id`. */
export const LOOK_SWATCHES: readonly { id: SwatchId; rgb: Rgb }[] = [
  { id: "warmWhite", rgb: WARM_WHITE },
  { id: "white", rgb: [ 255, 255, 255 ] },
  { id: "red", rgb: [ 255, 0, 0 ] },
  { id: "orange", rgb: [ 255, 96, 0 ] },
  { id: "yellow", rgb: [ 255, 200, 0 ] },
  { id: "green", rgb: [ 0, 255, 0 ] },
  { id: "cyan", rgb: [ 0, 255, 255 ] },
  { id: "blue", rgb: [ 0, 0, 255 ] },
  { id: "purple", rgb: [ 128, 0, 255 ] },
  { id: "pink", rgb: [ 255, 0, 128 ] },
];

/**
 * The effects to offer for a device that couldn't be read: Solid, Blink and
 * Breathe are 0, 1 and 2 in every WLED version, while the ids of the rest move
 * (effectIdByName).
 */
export const BASIC_EFFECTS: readonly { id: number; name: string }[] = [
  { id: 0, name: "Solid" },
  { id: 1, name: "Blink" },
  { id: 2, name: "Breathe" },
];

/** What a new look starts as: the resting light, Solid in warm white. */
export const DEFAULT_LOOK: IWledLook = { fx: 0, fxName: "Solid", color: WARM_WHITE, palette: 0, speed: 128, intensity: 128 };

/**
 * The JSON a look sends to `/json/state`: the lights on, the brightness when
 * the look has one (the dialog gives none, as it is WLED's master brightness,
 * which would stay for every effect after it; one a look was stored with is
 * still sent), and the effect with its colour, palette, speed and
 * intensity. `seg` is an object without `id`, which WLED applies to the
 * selected segments, as its own colour picker does (`deserializeState` in
 * json.cpp): not segment 0 alone, not every segment. Setting `fx` ends a
 * running playlist (`deserializeSegment`), so a look takes over from an
 * animation in progress, and `frz: false` thaws a frozen segment. The keys
 * always come in this order, because `lookOf` compares the text.
 */
export function lookState(look: IWledLook): string {
  return JSON.stringify({
    on: true,
    ...(typeof look.brightness === "number" && { bri: look.brightness }),
    seg: { fx: look.fx, col: [ look.color ], pal: look.palette, sx: look.speed, ix: look.intensity, frz: false },
  });
}

/**
 * The JSON API effect that sends `look` to the device at `address`, typed any
 * way (`192.168.0.69`, `http://wled.local/`: only its origin counts). It holds
 * a copy of `look`, so editing one never edits the other. `duration` and
 * `length` are kept when positive, as none means until the next effect and no
 * hold. An address that names no device leaves `url` empty.
 */
export function lookEffect(look: IWledLook, address: string, base: { name: string; triggers: string[]; enabled?: boolean; duration?: number; length?: number; brightness?: number }): IWled {
  const own = copyLook(look);
  const origin = deviceOrigin(address);
  return {
    name: base.name,
    type: WledType.API,
    url: origin ? `${origin}${STATE_PATH}` : "",
    preset: "0",
    json_api: lookState(own),
    enabled: base.enabled ?? true,
    triggers: [ ...base.triggers ],
    ...((base.duration ?? 0) > 0 && { duration: base.duration }),
    ...((base.length ?? 0) > 0 && { length: base.length }),
    ...((base.brightness ?? 0) > 0 && { brightness: base.brightness }),
    look: own,
  };
}

/**
 * The look `effect` was made from, a copy to edit, or none: only a JSON API
 * effect whose look is well formed and whose JSON is still what that look
 * sends. One whose JSON was edited since (in the JSON API view, or in an
 * export) is a plain JSON API effect again, and shows its JSON: opening it as a
 * look would show settings it no longer sends.
 */
export function lookOf(effect: IWled): IWledLook | undefined {
  if (effect.type !== WledType.API) return undefined;
  const look = readLook(effect.look);
  return look && effect.json_api === lookState(look) ? look : undefined;
}

/**
 * The id of the effect called `name` in a device's `/json/eff`, which lists
 * its effects by id: WLED's ids move between versions, its names don't. None
 * when the device has no such effect.
 */
export function effectIdByName(names: readonly string[], name: string): number | undefined {
  const id = names.indexOf(name);
  return id < 0 ? undefined : id;
}

/** The look in `value`, as a copy, when it is a look: whole numbers in WLED's ranges and a three-number colour. */
function readLook(value: unknown): IWledLook | undefined {
  if (!isRecord(value)) return undefined;
  const { fx, fxName, color, palette, speed, intensity, brightness } = value;
  if (!isByte(fx) || typeof fxName !== "string" || !isColor(color) || !isByte(palette) || !isByte(speed) || !isByte(intensity)) return undefined;
  if (brightness !== undefined && !(isByte(brightness) && brightness >= 1)) return undefined;
  return copyLook({ fx, fxName, color, palette, speed, intensity, brightness });
}

/** A look with nothing shared with `look`: its colour copied, and `brightness` only when it has one. */
function copyLook(look: IWledLook): IWledLook {
  return {
    fx: look.fx,
    fxName: look.fxName,
    color: [ look.color[0], look.color[1], look.color[2] ],
    palette: look.palette,
    speed: look.speed,
    intensity: look.intensity,
    ...(typeof look.brightness === "number" && { brightness: look.brightness }),
  };
}

/** WLED keeps effects, palettes, speeds, brightnesses and colour channels in bytes. */
function isByte(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 255;
}

function isColor(value: unknown): value is Rgb {
  return Array.isArray(value) && value.length === 3 && value.every(isByte);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
