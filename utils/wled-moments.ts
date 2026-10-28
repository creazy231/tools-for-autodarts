import type { IWled } from "@/utils/storage";

/**
 * The key moments of the WLED panel (components/Settings/Wled/KeyMoments.vue):
 * the few moments most lights are set up for, each by the trigger its effects
 * play on, above the effects library that holds everything else. Spec:
 * docs/superpowers/specs/2026-10-21-wled-simpler-design.md, §2 and §4.
 *
 * A moment is only a trigger: an effect belongs to one by having that trigger,
 * so a moment's effects are the library's own, and nothing is stored for it.
 * Nothing here reads, sends or stores, so tsx runs it.
 */

export type MomentId = "rest" | "max" | "bust" | "leg" | "match" | "takeout" | "after";

/** The resting light's trigger: the light in normal play, which an effect with a duration comes back to. */
export const RESTING_TRIGGER = "gameon";

/** The key moments, in the panel's order, the resting light first. */
export const MOMENTS: readonly { id: MomentId; trigger: string }[] = [
  { id: "rest", trigger: RESTING_TRIGGER },
  { id: "max", trigger: "180" },
  { id: "bust", trigger: "busted" },
  { id: "leg", trigger: "gameshot" },
  { id: "match", trigger: "matchshot" },
  { id: "takeout", trigger: "takeout" },
  { id: "after", trigger: "idle" },
];

/** An effect's triggers as a list: stored triggers are an array, or a newline-separated string in configs from before. */
export function triggerList(triggers: string | string[]): string[] {
  return Array.isArray(triggers)
    ? triggers
    : String(triggers || "").split("\n").map(trigger => trigger.trim()).filter(Boolean);
}

/**
 * The indexes in `effects` of those whose triggers include exactly `trigger`, switched off or not, in the list's
 * order: a moment shows the effects that are on its trigger itself, never a range or a combination that takes it in.
 */
export function momentEffects(effects: readonly IWled[], trigger: string): number[] {
  return effects.flatMap((effect, index) => (triggerList(effect.triggers).includes(trigger) ? [ index ] : []));
}

/**
 * Whether `effects` have a resting light: one that is switched on and has gameon. A switched-off effect never plays
 * (the runtime's pickEffect skips it), so without such an effect every other one stays on until the next.
 */
export function hasRestingLight(effects: readonly IWled[]): boolean {
  return effects.some(effect => effect.enabled && triggerList(effect.triggers).includes(RESTING_TRIGGER));
}

/**
 * What a moment's tile in components/Settings/Wled/KeyMoments.vue shows of the effects on its trigger. Spec:
 * docs/superpowers/specs/2026-10-28-wled-tabs-design.md, §2.
 */
export interface MomentTile {
  /** The effects on the trigger, as momentEffects gives them: their indexes in the list, in its order. */
  indexes: number[];
  /** The index of the effect the tile names; none while no effect is on the trigger. */
  shown?: number;
  /** Every effect on the trigger is switched off, so the tile is dimmed as a row is. False with no effect at all. */
  off: boolean;
}

/**
 * The tile of the moment whose trigger is `trigger`. It names the first effect on the trigger that is switched on, as a
 * switched-off effect never plays (the runtime's pickEffect skips it), and the first of them all when none is.
 */
export function momentTile(effects: readonly IWled[], trigger: string): MomentTile {
  const indexes = momentEffects(effects, trigger);
  const on = indexes.find(index => effects[index].enabled);
  return { indexes, shown: on ?? indexes[0], off: indexes.length > 0 && on === undefined };
}

/**
 * Whether KeyMoments.vue warns that there is no resting light (an amber tile, and a note under the tiles): `effects`
 * has effects, but none that is a resting light (hasRestingLight). An empty set misses nothing, as its empty list
 * offers the starter set first.
 */
export function restingLightMissing(effects: readonly IWled[]): boolean {
  return effects.length > 0 && !hasRestingLight(effects);
}
