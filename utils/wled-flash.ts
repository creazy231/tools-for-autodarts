import type { IWled } from "@/utils/storage";
import type { SendOutcome } from "@/utils/wled-send";

import { WledType } from "@/utils/storage";
import { type WledDefaults, type WledRequest, wledRequest } from "@/utils/wled-request";

/**
 * The settings' Test: a short, plainly visible flash on the user's WLED, sent
 * the way effects are, and then what was showing put back
 * (docs/superpowers/specs/2026-10-21-wled-simpler-design.md). The device reader,
 * the send and the clock come in as FlashDeps, so tsx runs it.
 */

/** Where a device takes a state. */
const STATE_PATH = "/json/state";

/** How long the flash shows before what was showing comes back. */
export const FLASH_MS = 1500;

/**
 * The state the flash sends, as the JSON text an effect holds: the lights on at
 * full brightness and Blink (1 in every WLED version), white on black, at speed
 * 200: a cycle of about a second, half of it white. What Blink reads is set, so
 * the flash is the same over whatever the segment showed: `ix` is its duty
 * cycle, which a segment keeps when only `fx` changes (an animation pack's Image
 * and Copy Segment segments have 0, which leaves one frame of white a cycle),
 * and `pal` 0 keeps it from drawing the segment's palette in place of white.
 * `tt` takes the crossfade out of this one change; `transition` would set the
 * device's own crossfade for good, which a Test must not touch. `seg` is an
 * object without `id`, which WLED applies to the selected segments, as a look's
 * is (utils/wled-look.ts), and `frz: false` thaws a frozen one.
 */
export const FLASH_STATE = JSON.stringify({ on: true, bri: 255, tt: 0, seg: { fx: 1, sx: 200, ix: 128, pal: 0, col: [ [ 255, 255, 255 ], [ 0, 0, 0 ] ], frz: false } });

/**
 * How a flash went: sent, and whether what was showing came back (`restored`
 * is false when there was nothing to put back, or the request that does
 * didn't arrive), or why the flash wasn't sent.
 */
export type FlashResult = { ok: true; restored: boolean } | { ok: false; error: "timeout" | "network" };

/** What `flashDevice` takes from outside: the device's state (`wledDevices.readState`), a send that says whether it arrived (`sendWledRequest`), and the clock. */
export interface FlashDeps {
  readState: (origin: string) => Promise<Record<string, unknown> | undefined>;
  send: (request: WledRequest) => Promise<SendOutcome>;
  wait: (ms: number) => Promise<void>;
}

/**
 * The JSON that puts back what `before`, a device's `/json/state`, showed: the
 * playlist that was running (`pl` above 0, as -1 is none), else the preset that
 * was playing (`ps` above 0), either with the brightness it had (`bri`) when
 * there is one, else its `on`, `bri` and `seg`, those it has. `undefined` when
 * it has none of them, so there is nothing to put back. A playlist comes first
 * because while one runs `ps` is only the entry it is on: putting that back
 * would freeze a pack's looping animation on one entry, where the playlist's own
 * preset starts it again. The brightness goes along because the flash raised it
 * to the full, and a preset sets the brightness only when it carries one, which
 * none of the animation packs' presets does; WLED takes the request's `bri`
 * before the preset is applied, so a preset that has its own still sets it.
 * Nothing else of the state goes back: the nightlight, the sync settings and the
 * like aren't the flash's business.
 */
export function restoreState(before: Record<string, unknown>): string | undefined {
  const { pl, ps, on, bri, seg } = before;
  const brightness = typeof bri === "number" && { bri };
  if (isPresetId(pl)) return JSON.stringify({ ps: pl, ...brightness });
  if (isPresetId(ps)) return JSON.stringify({ ps, ...brightness });
  const back = {
    ...(typeof on === "boolean" && { on }),
    ...brightness,
    ...(Array.isArray(seg) && { seg }),
  };
  return Object.keys(back).length ? JSON.stringify(back) : undefined;
}

/**
 * Flashes the device at `origin` (`http://192.168.0.69`) and puts back what it
 * showed. The state is read first, as the flash replaces it. A flash that
 * didn't arrive ends it there, with why; one that did is shown for FLASH_MS,
 * and then what `restoreState` makes of the state is sent, when it makes
 * something. A state that couldn't be read leaves the flash showing: nothing is
 * known to put back. The flash shows on the segments the effects are kept to
 * (`segments`), when there are any.
 */
export async function flashDevice(origin: string, deps: FlashDeps, segments?: WledDefaults["segments"]): Promise<FlashResult> {
  const before = await deps.readState(origin);
  const flashed = await deps.send(stateRequest(origin, FLASH_STATE, segments));
  if (!flashed.ok) return { ok: false, error: flashed.error };
  await deps.wait(FLASH_MS);
  const back = before && restoreState(before);
  if (!back) return { ok: true, restored: false };
  const restored = await deps.send(stateRequest(origin, back));
  return { ok: true, restored: restored.ok };
}

/** `json` as a JSON API effect on the device's state would send it: the flash and what follows it travel as effects do. */
function stateRequest(origin: string, json: string, segments?: WledDefaults["segments"]): WledRequest {
  const effect: IWled = { name: "", type: WledType.API, url: `${origin}${STATE_PATH}`, preset: "0", json_api: json, enabled: true, triggers: [] };
  return wledRequest(effect, "", { segments });
}

/** Whether `value` is the number of a preset or a playlist: a whole number above 0, as WLED reports -1 for none. */
function isPresetId(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}
