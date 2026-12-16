/**
 * The named triggers each feature knows, with a line on when each goes off,
 * and what may be joined to each with `+`. Taken from the README, which stays
 * the full reference. Numbers, segments and combinations follow patterns, so
 * they are not listed here: utils/trigger-suggestions.ts puts them together,
 * with these, into what the trigger field suggests as it is typed into, and
 * one line under the field sums them up.
 *
 * The lines are message keys (locales/en/triggers.ts and its translations),
 * not text: the field turns them into the language shown with `t()`, in
 * composables/useTriggerSuggestions.ts, so this module never does. The
 * triggers themselves are what is typed, and are the same in every language.
 */

import type { MessageKey } from "@/utils/i18n";

import { GameMode } from "@/utils/game-modes";
import { hasBots } from "@/utils/teams";

export type TriggerFeature = "caller" | "soundFx" | "wled" | "animations";

export interface TriggerHint {
  trigger: string;
  descriptionKey: MessageKey;
  /**
   * Its line as part of a `+` trigger, where the one above says too much or
   * something else: a plain `bulloff` goes off once, `bulloff+alice` whenever
   * it is Alice's turn.
   */
  joinedKey?: MessageKey;
}

/** Who a `+` trigger can be kept to: anyone by their seat, a player or a team by its name, a bot by its own. */
export type Who = "seat" | "player" | "bot";

/**
 * What a trigger may be joined with by `+`, so that the field can suggest it
 * (utils/game-events/match.ts). Only what can go off together is worth
 * suggesting: a lucky number is never left in Cricket.
 */
export interface TriggerJoins {
  who?: readonly Who[];
  /** The games it can be kept to. None for one that goes off in a single game anyway. */
  games?: readonly GameMode[];
  /** The darts that did it: the one that hit, the last of a bust, or for a win its last one or the visit's two or three together. */
  darts?: "one" | "last" | "visit";
}

const README = "https://github.com/creazy231/tools-for-autodarts?tab=readme-ov-file";

/** The README section with the full list: one table for all four, with a column each. */
export const TRIGGER_DOCS: Record<TriggerFeature, string> = {
  caller: `${README}#-triggers`,
  soundFx: `${README}#-triggers`,
  wled: `${README}#-triggers`,
  animations: `${README}#-triggers`,
};

/** The pattern-shaped triggers, in one line each. */
export const TRIGGER_PATTERN_KEYS: Record<TriggerFeature, MessageKey> = {
  caller: "triggers.patterns.caller",
  soundFx: "triggers.patterns.soundFx",
  wled: "triggers.patterns.wled",
  animations: "triggers.patterns.animations",
};

/** The board's events: one table for every feature since utils/game-events/board.ts. */
function board(prefix = ""): TriggerHint[] {
  return [
    { trigger: `${prefix}board_starting`, descriptionKey: "triggers.board.boardStarting" },
    { trigger: `${prefix}board_started`, descriptionKey: "triggers.board.boardStarted" },
    { trigger: `${prefix}board_stopping`, descriptionKey: "triggers.board.boardStopping" },
    { trigger: `${prefix}board_stopped`, descriptionKey: "triggers.board.boardStopped" },
    { trigger: `${prefix}manual_reset_done`, descriptionKey: "triggers.board.manualResetDone" },
    { trigger: `${prefix}throw`, descriptionKey: "triggers.board.throw" },
    { trigger: `${prefix}last_throw`, descriptionKey: "triggers.board.lastThrow" },
    { trigger: `${prefix}takeout`, descriptionKey: "triggers.board.takeout" },
    { trigger: `${prefix}takeout_finished`, descriptionKey: "triggers.board.takeoutFinished" },
    { trigger: `${prefix}calibration_started`, descriptionKey: "triggers.board.calibrationStarted" },
    { trigger: `${prefix}calibration_finished`, descriptionKey: "triggers.board.calibrationFinished" },
  ];
}

const CRICKET: TriggerHint[] = [
  { trigger: "cricket_hit", descriptionKey: "triggers.cricket.hit" },
  { trigger: "cricket_miss", descriptionKey: "triggers.cricket.miss" },
];

/** A lucky number left, and Gotcha's and Killer's own moments (utils/game-events/derive.ts). */
function variants(prefix = ""): TriggerHint[] {
  return [
    { trigger: `${prefix}luckynumber`, descriptionKey: "triggers.variants.luckynumber" },
    { trigger: `${prefix}gotcha`, descriptionKey: "triggers.variants.gotcha" },
    { trigger: `${prefix}killer_became_killer`, descriptionKey: "triggers.variants.killerBecameKiller" },
    { trigger: `${prefix}killer_killed`, descriptionKey: "triggers.variants.killerKilled", joinedKey: "triggers.variants.killerKilledBy" },
  ];
}

/** Every game there is something to win in: all but the bull-off, where only `bulloff` goes off. */
export const EVERY_GAME: readonly GameMode[] = Object.values(GameMode).filter(mode => mode !== GameMode.BULL_OFF);

/** The games in which a player can bust, and in which the Caller calls what is left to check out. */
export const CHECKOUT_GAMES: readonly GameMode[] = [ GameMode.X01, GameMode.RANDOM_CHECKOUT, GameMode.TRAINING_121, GameMode.GOTCHA ];

const BOT_GAMES = EVERY_GAME.filter(hasBots);

export const ANYONE: readonly Who[] = [ "seat", "player", "bot" ];
/** Where it can't be a bot: a game autodarts has none for, or somebody outside the room. */
export const PLAYERS: readonly Who[] = [ "seat", "player" ];

/**
 * What each named trigger may be joined with, by its name without `ambient_`.
 * One that is missing joins nothing: what stands in for a dart (`outside`,
 * `double`), `you_require`, and everything looked up on its own, which is the
 * board's, the lobby's and the tournaments' events, `idle`, `other` and WLED's
 * `bot_throw` (its bot coming up, see {@link joinsOf}).
 */
const TRIGGER_JOINS: Partial<Record<string, TriggerJoins>> = {
  gameon: { who: ANYONE, games: EVERY_GAME },
  // Not a player's name: their name alone is the trigger for that.
  next_player: { who: [ "seat" ], games: EVERY_GAME },
  bot: { who: [ "seat", "bot" ], games: BOT_GAMES },
  bulloff: { who: ANYONE },
  gameshot: { who: ANYONE, games: EVERY_GAME, darts: "visit" },
  matchshot: { who: ANYONE, games: EVERY_GAME, darts: "visit" },
  busted: { who: ANYONE, games: CHECKOUT_GAMES, darts: "last" },
  partner_rule: { who: ANYONE },
  cricket_hit: { who: ANYONE, darts: "one" },
  cricket_miss: { who: ANYONE },
  luckynumber: { who: ANYONE, games: [ GameMode.X01, GameMode.RANDOM_CHECKOUT ] },
  gotcha: { who: PLAYERS },
  killer_became_killer: { who: PLAYERS },
  killer_killed: { who: PLAYERS },
  bot_throw: { who: [ "seat", "bot" ], games: BOT_GAMES },
  opponent_throw: { who: PLAYERS, games: EVERY_GAME },
};

/** What a feature's named trigger may be joined with, by its name without `ambient_`. */
export function joinsOf(feature: TriggerFeature, trigger: string): TriggerJoins | undefined {
  if (feature === "wled" && trigger === "bot_throw") return undefined;
  return TRIGGER_JOINS[trigger];
}

export const TRIGGER_HINTS: Record<TriggerFeature, TriggerHint[]> = {
  caller: [
    { trigger: "gameon", descriptionKey: "triggers.caller.gameon" },
    { trigger: "gameshot", descriptionKey: "triggers.caller.gameshot" },
    { trigger: "matchshot", descriptionKey: "triggers.caller.matchshot", joinedKey: "triggers.joined.matchshot" },
    { trigger: "busted", descriptionKey: "triggers.caller.busted" },
    { trigger: "partner_rule", descriptionKey: "triggers.caller.partnerRule" },
    { trigger: "you_require", descriptionKey: "triggers.caller.youRequire" },
    { trigger: "next_player", descriptionKey: "triggers.caller.nextPlayer" },
    { trigger: "bot", descriptionKey: "triggers.caller.bot" },
    { trigger: "bulloff", descriptionKey: "triggers.caller.bulloff", joinedKey: "triggers.joined.bulloff" },
    { trigger: "bull", descriptionKey: "triggers.caller.bull" },
    { trigger: "miss", descriptionKey: "triggers.caller.miss" },
    { trigger: "outside", descriptionKey: "triggers.caller.outside" },
    { trigger: "single", descriptionKey: "triggers.caller.single" },
    { trigger: "double", descriptionKey: "triggers.caller.double" },
    { trigger: "triple", descriptionKey: "triggers.caller.triple" },
    ...CRICKET,
    ...variants(),
    ...board(),
  ],
  soundFx: [
    { trigger: "ambient_gameon", descriptionKey: "triggers.soundFx.ambientGameon" },
    { trigger: "ambient_gameshot", descriptionKey: "triggers.soundFx.ambientGameshot" },
    { trigger: "ambient_matchshot", descriptionKey: "triggers.soundFx.ambientMatchshot" },
    { trigger: "ambient_busted", descriptionKey: "triggers.soundFx.ambientBusted" },
    { trigger: "ambient_partner_rule", descriptionKey: "triggers.soundFx.ambientPartnerRule" },
    { trigger: "ambient_bull", descriptionKey: "triggers.soundFx.ambientBull" },
    { trigger: "ambient_miss", descriptionKey: "triggers.soundFx.ambientMiss" },
    { trigger: "ambient_outside", descriptionKey: "triggers.soundFx.ambientOutside" },
    { trigger: "ambient_single", descriptionKey: "triggers.soundFx.ambientSingle" },
    { trigger: "ambient_double", descriptionKey: "triggers.soundFx.ambientDouble" },
    { trigger: "ambient_triple", descriptionKey: "triggers.soundFx.ambientTriple" },
    { trigger: "ambient_next_player", descriptionKey: "triggers.soundFx.ambientNextPlayer" },
    { trigger: "ambient_bot", descriptionKey: "triggers.soundFx.ambientBot" },
    { trigger: "ambient_bulloff", descriptionKey: "triggers.soundFx.ambientBulloff", joinedKey: "triggers.joined.bulloff" },
    { trigger: "bot_throw", descriptionKey: "triggers.soundFx.botThrow" },
    { trigger: "opponent_throw", descriptionKey: "triggers.soundFx.opponentThrow" },
    { trigger: "ambient_lobby_in", descriptionKey: "triggers.soundFx.ambientLobbyIn" },
    { trigger: "ambient_lobby_out", descriptionKey: "triggers.soundFx.ambientLobbyOut" },
    { trigger: "ambient_tournament_ready", descriptionKey: "triggers.soundFx.ambientTournamentReady" },
    ...CRICKET,
    ...variants("ambient_"),
    ...board("ambient_"),
  ],
  wled: [
    { trigger: "gameon", descriptionKey: "triggers.wled.gameon", joinedKey: "triggers.joined.gameon" },
    { trigger: "next_player", descriptionKey: "triggers.wled.nextPlayer" },
    { trigger: "gameshot", descriptionKey: "triggers.wled.gameshot" },
    { trigger: "matchshot", descriptionKey: "triggers.wled.matchshot" },
    { trigger: "busted", descriptionKey: "triggers.wled.busted" },
    { trigger: "partner_rule", descriptionKey: "triggers.wled.partnerRule" },
    { trigger: "bulloff", descriptionKey: "triggers.wled.bulloff", joinedKey: "triggers.joined.bulloff" },
    { trigger: "idle", descriptionKey: "triggers.wled.idle" },
    { trigger: "bull", descriptionKey: "triggers.wled.bull" },
    { trigger: "outside", descriptionKey: "triggers.wled.outside" },
    { trigger: "miss", descriptionKey: "triggers.wled.miss" },
    ...CRICKET,
    ...variants(),
    ...board(),
    { trigger: "bot_throw", descriptionKey: "triggers.wled.botThrow" },
    { trigger: "lobby_in", descriptionKey: "triggers.wled.lobbyIn" },
    { trigger: "lobby_out", descriptionKey: "triggers.wled.lobbyOut" },
    { trigger: "tournament_ready", descriptionKey: "triggers.wled.tournamentReady" },
    { trigger: "other", descriptionKey: "triggers.wled.otherBoards" },
  ],
  animations: [
    { trigger: "gameshot", descriptionKey: "triggers.animations.gameshot" },
    { trigger: "matchshot", descriptionKey: "triggers.animations.matchshot", joinedKey: "triggers.joined.matchshot" },
    { trigger: "busted", descriptionKey: "triggers.animations.busted" },
    { trigger: "partner_rule", descriptionKey: "triggers.animations.partnerRule" },
    { trigger: "bull", descriptionKey: "triggers.animations.bull" },
    { trigger: "s25", descriptionKey: "triggers.animations.s25" },
    { trigger: "outside", descriptionKey: "triggers.animations.outside" },
    { trigger: "miss", descriptionKey: "triggers.animations.miss" },
    ...CRICKET,
    ...variants(),
  ],
};
