import type { IWled } from "@/utils/storage";

/**
 * How long a WLED effect shows, and what comes back once it has: the resting
 * effect. Spec: docs/superpowers/specs/2026-10-21-wled-simpler-design.md, §2.
 *
 * Nothing here keeps time or sends: the match and lobby runtime
 * (entrypoints/match.content/wled.ts) does, with what these give back.
 */

/**
 * The longest an effect shows for, in seconds. Longer is no effect anybody
 * waits out, and a timer's delay past 2^31 − 1 ms, about 25 days, fires at once.
 */
export const MAX_DURATION_S = 600;

/**
 * How long `effect` shows before the resting effect comes back, in ms, at most
 * MAX_DURATION_S. 0 means until the next effect, as before 3.5: no duration, or
 * one that isn't a positive number, so a hand-edited config can't end it at once.
 */
export function durationMs(effect: Pick<IWled, "duration">): number {
  const seconds = effect.duration;
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds <= 0) return 0;
  return Math.min(seconds, MAX_DURATION_S) * 1000;
}

/** What the resting effect depends on, as the runtime knows it when a duration ends. */
export interface RestContext {
  /** A match frame was acted on, on this page, and it isn't a lobby or a tournament page. */
  inMatch: boolean;
  /** The last match frame acted on was of a won match. */
  matchWon: boolean;
  /** The player up throws in this room (utils/own-board.ts). */
  playerUpHere: boolean;
  /** An effect is on `other`. */
  otherPresent: boolean;
  /** *Keep the player's effect between darts* (`wledFx.keepTurnEffect`). */
  keepTurnEffect: boolean;
  /** The turn up started with an effect, settled on one, and it isn't the one ending. */
  turnEffectSettled: boolean;
}

/** A trigger to pick the resting effect from, or `turn`: the effect the turn up started with. */
export type RestTarget = "idle" | "other" | "turn" | "gameon";

/**
 * What comes back once an effect's duration is over: the light of the moment
 * when no effect of its own is playing. `idle` outside a match and once it is
 * won; `other` while somebody elsewhere is up, as for their darts; the turn's
 * own effect where *Keep the player's effect between darts* keeps it; else `gameon`.
 */
export function restTarget(context: RestContext): RestTarget {
  if (!context.inMatch || context.matchWon) return "idle";
  if (!context.playerUpHere && context.otherPresent) return "other";
  if (context.keepTurnEffect && context.turnEffectSettled) return "turn";
  return "gameon";
}
