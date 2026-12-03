import type { IConfig } from "@/utils/storage";

import { type Here, type Seat, isInTheRoom, ownBoard } from "@/utils/own-board";

export type InstantReplayConfig = IConfig["instantReplay"];

/**
 * Instant Replay as it starts out: ten seconds of run-up, the number *Duration*
 * started at, and three of what follows the dart, which is about what the
 * replay showed before it was cut to the second.
 *
 * Only legs won at your board, for configs saved before that was a choice too:
 * every place a config is read passes it through {@link normalizeInstantReplay}.
 */
export function defaultInstantReplay(): InstantReplayConfig {
  return {
    enabled: false,
    deviceId: "",
    onlyOwnBoard: true,
    before: 10,
    after: 3,
    startDelay: 3,
    viewMode: "board-only",
    zoom: 1,
    positionX: 0,
    positionY: 0,
  };
}

/** A number of seconds, or nothing. */
function seconds(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : undefined;
}

/**
 * Settings from anywhere, in the current shape.
 *
 * Storage migrates what it holds, but an exported or a pasted config is merged
 * over the defaults as it is, so the settings page runs those through here as
 * well — and so does the match script, so an old shape never reaches the
 * recorder.
 *
 * The replay used to be counted back from the moment it began, *Start delay*
 * after the win, and played whole stretches of recording that added up to at
 * least *Duration*. *Duration* read as the run-up to the winning dart, and that
 * is what `before` is now, exactly, so its number carries over. What followed
 * the dart was the start delay, so that is where `after` starts.
 *
 * *Only legs won at your board* is a boolean or the default: a hand-edited
 * `null` would read as off, and any string as on, whatever it says.
 */
export function normalizeInstantReplay(saved: unknown): InstantReplayConfig {
  const defaults = defaultInstantReplay();
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return defaults;

  const old = saved as Record<string, any>;
  const next: Record<string, any> = {
    ...defaults,
    ...old,
    onlyOwnBoard: typeof old.onlyOwnBoard === "boolean" ? old.onlyOwnBoard : defaults.onlyOwnBoard,
    before: seconds(old.before) ?? seconds(old.duration) ?? defaults.before,
    after: seconds(old.after) ?? seconds(old.startDelay) ?? defaults.after,
    startDelay: seconds(old.startDelay) ?? defaults.startDelay,
  };
  delete next.duration;
  delete next.delay;
  return next as InstantReplayConfig;
}

/** A seat as the replay asks about it: where it throws, and whether it is a bot. */
export type ReplaySeat = Seat & { cpuPPR?: number | null };

/**
 * Whether the leg `match` reports won was won somewhere the camera can't see.
 *
 * The camera is pointed at your board, so a replay of a leg won anywhere else
 * shows nobody throwing: an online opponent's checkout at their own board, the
 * #275 report. Who throws at your board is utils/own-board.ts's to say, the
 * rule WLED, Sound FX and Quiet Own Darts ask too: you, a guest you added, a
 * friend at your board with an account of their own. A bot is left out, as
 * Quiet Own Darts leaves it out: you added it, but its darts land on no board.
 *
 * The winner is `players[gameWinner]`, or `players[winner]` in a frame that
 * names only the match's: both index the order the leg is thrown in, which is
 * the order `players` is in for that leg. False with no winner, and while the
 * winner can't be told, for want of your account: a replay that shows nothing
 * is the lesser miss.
 */
export function wonElsewhere(
  match: { gameWinner?: number; winner?: number; players?: readonly ReplaySeat[] } | undefined,
  me: string | null | undefined,
  here: Here,
): boolean {
  const index = (match?.gameWinner ?? -1) >= 0 ? match!.gameWinner! : (match?.winner ?? -1);
  const seat = index >= 0 ? match?.players?.[index] : undefined;
  if (!seat) return false;
  if (seat.cpuPPR) return true;
  return isInTheRoom(seat, me, ownBoard(match!.players, me, here)) === false;
}
