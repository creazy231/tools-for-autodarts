/**
 * What the trigger field suggests as it is typed into: utils/trigger-catalog.ts
 * and utils/trigger-suggestions.ts, shown by
 * components/Settings/Library/TriggerField.vue and UploadDialog.vue.
 * Each line says when its trigger goes off. The trigger names themselves
 * (`gameshot`, `ambient_busted`) are what is typed, so they are never
 * translated, and they stay as they are inside a sentence.
 */
export default {
  /** The link over the field to the README's full list. */
  allTriggers: "All triggers",
  /**
   * The lines under the field for the pattern-shaped triggers, and for the `+`
   * triggers (utils/game-events/match.ts). Their tokens (`s20_s5_s1`,
   * `range_100_180`, `target7`, `ambient_`, `player1`, `x01`, `cricket`,
   * `gameshot+alice`) and number ranges stay as they are.
   */
  patterns: {
    caller: "Also scores 0–180, ranges like 100-180, s1–s20, d1–d20, t1–t20, the first, second or third dart like miss_3, combinations like s20_s5_s1 with % for any dart (%_%_d1), and a player's or team's name. With +, a trigger goes off only for one player, seat (player1, player2, …) or game mode (x01, cricket, …), or for the winning dart: gameshot+alice, 180+player2, gameshot+d20.",
    soundFx: "Also scores 0–180, ranges like 100-180, s/d/t1–20, the first, second or third dart like miss_3, combinations like s20_t19_d12 with % for any dart (%_%_d1), and a player's or team's name. With +, a trigger goes off only for one player, seat (player1, player2, …) or game mode (x01, cricket, …), or for the winning dart: gameshot+alice, 180+player2, gameshot+d20. Each with or without ambient_.",
    wled: "Also scores 0–180, range_100_180, s/d/t1–20, m1–m20, the first, second or third dart like miss_3, combinations like t20_t20_t20 with % for any dart (%_%_d1), target7, and a player's or team's name. With +, a trigger goes off only for one player, seat (player1, player2, …) or game mode (x01, cricket, …), or for the winning dart: gameshot+alice, next_player+player2, gameshot+d20.",
    animations: "Also scores 0–180, ranges like 100-180, s0–s20, d1–d20, t1–t20, the first, second or third dart like miss_3, and combinations like s20_s5_d20 with % for any dart (%_%_d1). With +, a trigger goes off only for one player, seat (player1, player2, …) or game mode (x01, cricket, …), or for the winning dart: gameshot+alice, 180+player2, gameshot+d20.",
  },
  /**
   * The triggers that follow a pattern, one line for all of a kind. `{dart}` and `{darts}` are darts as
   * the site writes them: `T20, 25, Bull`. "Single", "Double" and "Triple" are the site's own words.
   */
  shapes: {
    single: "Single {number}",
    double: "Double {number}",
    triple: "Triple {number}",
    singleBull: "Single bull",
    bullseye: "Bullseye",
    /** m20: outside the double ring. */
    missBeside: "A miss beside {number}",
    /** t20_1, miss_2, m7_3: a dart in its place of the visit. `{dart}` is one of the lines above, or aMiss. */
    firstDart: "{dart} as the first dart",
    secondDart: "{dart} as the second dart",
    thirdDart: "{dart} as the third dart",
    aMiss: "A miss",
    /** `miss` among a visit's darts: "S20, any miss, D20". */
    anyMiss: "any miss",
    /** `%` among them, which any dart fits: "any dart, any dart, D1". */
    anyDart: "any dart",
    total: { one: "A visit of {count} point", other: "A visit of {count} points" },
    range: "A visit of {from} to {to} points",
    visit: "A visit of {darts}, in that order",
    /** s20_s20, which goes off on the second dart. */
    visitStart: "A visit starts with {darts}",
    /** yr_170, one of the Caller's checkout calls (caller.callCheckout): what is left when the visit starts. */
    checkout: "The checkout call with {points} left",
    /** you_require_170. `{trigger}` is yr_170. */
    checkoutLong: "The same as {trigger}, when there is no sound for it",
    /** target20, WLED's: the number a practice game is on. The game's name is gameModes.modes.atc. */
    target: "{number} is the target, in Around The Clock for example",
    targetBull: "The bull is the target, in Around The Clock for example",
    /** An Around The Clock set to doubles or triples asks for the bullseye. */
    targetBullseye: "The bullseye is the target: Around The Clock on doubles or triples",
    /** A name, of a player or a team. */
    name: "{name} is up",
    /** The same for a name Tools hasn't seen, so that a mistyped trigger shows as what it would be. */
    unknownName: "A player or team called {name} is up",
  },
  /** What triggers joined with `+` say where their own line doesn't fit: see `only`, which follows it. */
  joined: {
    gameon: "At the start of each leg",
    matchshot: "A player wins the match",
    bulloff: "It is a player's turn in the bull-off",
  },
  /**
   * What each further part of a `+` trigger keeps it to, after the first one's line and a dot:
   * "A player wins the leg · only for Alice · only in X01".
   */
  only: {
    /** player1, player2, …: the order in which the players sit, the same in every leg. */
    seat: "only for the player in seat {number}",
    name: "only for {name}",
    /** `{game}` is one of gameModes.modes. */
    game: "only in {game}",
    /** The winning dart, or the one that busts: "with Double 20 as the last dart". */
    lastDart: "with {dart} as the last dart",
    /** gameshot+d20_3: the same for a dart in its place of the visit. */
    firstDart: "with {dart} as the first dart",
    secondDart: "with {dart} as the second dart",
    thirdDart: "with {dart} as the third dart",
    /** The dart of a Cricket hit: "a hit on a target that is still open · with Double 20". */
    dart: "with {dart}",
    /** The winning visit. */
    visit: "with {darts}, in that order",
  },
  /** The board's events, one set for every feature: Sound FX offers them with `ambient_` in front. */
  board: {
    boardStarting: "The board is about to start",
    boardStarted: "The board has started",
    boardStopping: "The board is about to stop",
    boardStopped: "The board has stopped or disconnected",
    manualResetDone: "After a manual reset, and when a new round starts",
    throw: "A dart is detected",
    lastThrow: "The last dart of a visit is detected",
    takeout: "While takeout is in progress",
    takeoutFinished: "Takeout has finished",
    calibrationStarted: "Calibration has started",
    calibrationFinished: "Calibration has finished",
  },
  /** Cricket's two triggers, offered by the Caller and Sound FX. */
  cricket: {
    hit: "Cricket: a hit on a target that is still open",
    miss: "Cricket: any other number, or a target everyone has closed",
  },
  /** The other games' triggers, offered by the Caller, Sound FX (with `ambient_` in front) and WLED. */
  variants: {
    luckynumber: "A visit that scored leaves a number of one repeated digit, such as 111",
    gotcha: "Gotcha: a dart sends another player's score back to zero",
    killerBecameKiller: "Killer: a player becomes a killer",
    killerKilled: "Killer: a player is out",
    /** Inside a `+` trigger, where the player named is the one who threw. */
    killerKilledBy: "Killer: a player knocks another one out",
  },
  caller: {
    gameon: "At the start of each leg",
    gameshot: "A player wins the leg",
    matchshot: "A player wins the match (gameshot when there is no sound for it)",
    busted: "A player busts",
    /** `busted` is a trigger name: it stays as it is. */
    partnerRule: "Teams' partner rule takes a checkout back (busted when there is no sound for it)",
    youRequire: "Before a checkout is called",
    nextPlayer: "The next player is up and has no sound of their own",
    bot: "Instead of the name when a bot is up",
    bulloff: "Once, when the bull-off begins",
    bull: "A bullseye",
    /** `outside` is a trigger name: it stays as it is. */
    miss: "A missed dart (outside when there is no sound for it)",
    outside: "A dart outside the scoring area",
    single: "Said before a single",
    double: "Said before a double",
    triple: "Said before a triple",
  },
  soundFx: {
    ambientGameon: "At the start of each leg",
    ambientGameshot: "A player wins the leg",
    ambientMatchshot: "A player wins the match",
    ambientBusted: "A player busts",
    /** `ambient_busted` is a trigger name: it stays as it is. */
    ambientPartnerRule: "Teams' partner rule takes a checkout back (ambient_busted when there is no sound for it)",
    ambientBull: "A bullseye",
    ambientMiss: "A missed dart",
    /** `ambient_miss` is a trigger name: it stays as it is. */
    ambientOutside: "A missed dart, when there is no ambient_miss",
    ambientSingle: "A single without a sound of its own",
    ambientDouble: "A double without a sound of its own",
    ambientTriple: "A triple without a sound of its own",
    ambientNextPlayer: "The next player is up and has no sound of their own",
    ambientBot: "A bot is up",
    ambientBulloff: "Once, when the bull-off begins",
    botThrow: "A bot throws a dart",
    opponentThrow: "An opponent on another board throws a dart",
    ambientLobbyIn: "A player joins the lobby",
    ambientLobbyOut: "A player leaves the lobby",
    /** "Mark ready" is the tournament page's own button. */
    ambientTournamentReady: "A tournament match of yours is ready to mark ready",
  },
  wled: {
    /** The resting light is the effect on gameon, which an effect with a duration comes back to (wled.moments.rest). */
    gameon: "The resting light: at the start of each turn, and whenever nothing else matches",
    nextPlayer: "The next player is up and has no effect of their own",
    gameshot: "A player wins the leg",
    matchshot: "A player wins the match",
    busted: "A player busts",
    /** `busted` is a trigger name: it stays as it is. */
    partnerRule: "Teams' partner rule takes a checkout back (busted when there is no effect for it)",
    bulloff: "Once, when the bull-off begins",
    idle: "Leaving the match",
    bull: "A bullseye",
    outside: "Any missed dart, when there is no effect on the miss itself",
    /** "Miss" is the site's keypad button, "bouncer" its correction. */
    miss: "A dart entered with Miss, or corrected to a bouncer",
    botThrow: "A bot throws a dart",
    lobbyIn: "A player joins the lobby",
    lobbyOut: "A player leaves the lobby",
    /** "Mark ready" is the tournament page's own button. */
    tournamentReady: "A tournament match of yours is ready to mark ready",
    /**
     * The trigger is `other`, but a key called `other` would make this whole group look like a
     * plural. "Another board" takes in an online opponent's guests too: they throw at their host's.
     */
    otherBoards: "Instead of every other effect while someone at another board is up, such as an online opponent",
  },
  animations: {
    gameshot: "A player wins the leg",
    matchshot: "A player wins the match (gameshot when there is no animation for it)",
    busted: "A player busts",
    partnerRule: "Teams' partner rule takes a checkout back (busted when there is no animation for it)",
    bull: "A bullseye",
    s25: "The single bull (25 when there is no animation for it)",
    outside: "A dart outside the scoring area",
    miss: "A missed dart, when there is no animation on the miss itself (m20)",
  },
};
