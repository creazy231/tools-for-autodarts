import type { IConfig, IWled, IWledLook } from "@/utils/storage";
import type { Rgb } from "@/utils/wled-preview";

import { activateLibrarySet, addLibrarySet, librarySetNameTaken, listLibrarySets } from "@/utils/library-sets";
import { WARM_WHITE, effectIdByName, lookEffect } from "@/utils/wled-look";

/**
 * The starter set: six effects for an LED ring or strip whose WLED has no presets yet, a resting light, a 180, a
 * bust, the two wins and the light after the match, made in one click as an effect set of their own. Each is a
 * Colour & effect (utils/wled-look.ts), so nothing is put on the device, and any WLED version with any number of
 * LEDs plays them, matrices included. Spec: docs/superpowers/specs/2026-10-21-wled-simpler-design.md, §5.
 *
 * Nothing here reads, sends or stores, so tsx runs it.
 */

/** The names the six effects are stored under, in the language the user has when the set is made. */
export interface StarterNames { rest: string; max: string; bust: string; leg: string; match: string; after: string }

/** WLED's settings, whose effects come in sets. */
type WledFx = IConfig["wledFx"];

/** What an effect the device lacks becomes: Solid, which is 0 in every WLED version. */
const SOLID = { id: 0, name: "Solid" };

const WHITE: Rgb = [ 255, 255, 255 ];
const RED: Rgb = [ 255, 0, 0 ];
const GOLD: Rgb = [ 255, 170, 0 ];
/**
 * Warm white at a quarter, the light after the match. Dimmed in the colour, never by a brightness: a look's
 * brightness is WLED's master brightness, which stays until a request sets it again, so the resting light and every
 * effect of the next match would play at a quarter too.
 */
const DIM_WARM_WHITE: Rgb = [ 64, 43, 22 ];

/**
 * The six effects, in the set's order: each by the key of its name, its trigger, the WLED effect it plays by that
 * effect's name, its colour and speed, and a duration in seconds where the resting light comes back after it.
 * Palette 0 and intensity 128 for all, and no brightness, so the device's own stays. No takeout effect: pulling the
 * darts would cut a win's effect short.
 */
const STARTER: readonly { name: keyof StarterNames; trigger: string; fx: string; color: Rgb; speed: number; duration?: number }[] = [
  { name: "rest", trigger: "gameon", fx: SOLID.name, color: WARM_WHITE, speed: 128 },
  { name: "max", trigger: "180", fx: "Rainbow", color: WHITE, speed: 128, duration: 6 },
  { name: "bust", trigger: "busted", fx: "Blink", color: RED, speed: 230, duration: 3 },
  { name: "leg", trigger: "gameshot", fx: "Chase", color: GOLD, speed: 200, duration: 6 },
  { name: "match", trigger: "matchshot", fx: "Fireworks", color: WHITE, speed: 128, duration: 10 },
  { name: "after", trigger: "idle", fx: SOLID.name, color: DIM_WARM_WHITE, speed: 128 },
];

/**
 * The starter set's effects for the device at `address`, typed any way (only its origin counts), under `names`.
 * Each WLED effect's id is the one the device's own list, `deviceEffects` (its `/json/eff`), gives its name, as the
 * ids move between WLED versions; an effect the list lacks becomes Solid in the same colour, so the set always plays.
 * A list that didn't come would make every one Solid, so the panel makes no set from one.
 */
export function starterEffects(address: string, deviceEffects: readonly string[], names: StarterNames): IWled[] {
  return STARTER.map((effect) => {
    const id = effectIdByName(deviceEffects, effect.fx);
    const look: IWledLook = {
      fx: id ?? SOLID.id,
      fxName: id === undefined ? SOLID.name : effect.fx,
      color: effect.color,
      palette: 0,
      speed: effect.speed,
      intensity: 128,
    };
    return lookEffect(look, address, { name: names[effect.name], triggers: [ effect.trigger ], duration: effect.duration });
  });
}

/**
 * `section` with a new set holding a copy of `effects`, named `name`, or `name 2`, `name 3` … while a set has that
 * name, and the set's id. As a pack's set (addPackSet), it plays at once only when the set in use has no effects, as
 * nothing would play otherwise; else the set in use goes on playing, and `inUse` says which. `section` isn't changed.
 */
export function addStarterSet(section: WledFx, name: string, effects: IWled[], defaultName: string): { section: WledFx; id: string; inUse: boolean } {
  const sets = listLibrarySets(section, "effects");
  const added = addLibrarySet(section, "effects", freeName(sets, name, defaultName), effects);
  if (sets.find(set => set.active)?.items.length) return { section: added.section, id: added.id, inUse: false };
  return { section: activateLibrarySet(added.section, "effects", added.id), id: added.id, inUse: true };
}

/** `name` if no set has it, else the first of `name 2`, `name 3` … that none has. */
function freeName(sets: readonly { id: string; name: string }[], name: string, defaultName: string): string {
  if (!librarySetNameTaken(sets, name, defaultName)) return name;
  for (let count = 2; ; count++) {
    const numbered = `${name} ${count}`;
    if (!librarySetNameTaken(sets, numbered, defaultName)) return numbered;
  }
}
