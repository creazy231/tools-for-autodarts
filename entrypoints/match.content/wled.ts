import type { TriggerUpdate } from "@/utils/game-events/processor";
import type { MatchOptions } from "@/utils/game-events/match";
import type { IRankedTrigger } from "@/utils/game-events/types";
import type { IMatch } from "@/utils/websocket-helpers";

import { AutodartsToolsGameData } from "@/utils/game-data-storage";
import { GameMode, pageVariant } from "@/utils/game-modes";
import { selectedBoard } from "@/utils/lobby-guests";
import { isPlayerUpInTheRoom } from "@/utils/own-board";
import { AutodartsToolsConfig, type IConfig, type IWled } from "@/utils/storage";
import { getUserIdFromToken, isSafari } from "@/utils/helpers";
import { isOnALobbyPage } from "@/utils/game-events/board";
import { spellings } from "@/utils/game-events/derive";
import { itemsOn, oneOn, pickBest } from "@/utils/game-events/match";
import { registerTriggers } from "@/utils/game-events/processor";
import { TriggerCategory } from "@/utils/game-events/types";
import { loadTeamCalls, turnNames } from "@/utils/team-calls";
import { isTournamentPage, watchTournamentReady } from "@/utils/tournament-ready";
import { durationMs, restTarget } from "@/utils/wled-duration";
import { createLightsHold, lengthMs } from "@/utils/wled-hold";
import { type WledDefaults, type WledRequest, wledRequest } from "@/utils/wled-request";
import { type SendOutcome, fetchWithin, sendMessageFor, viaBackground } from "@/utils/wled-send";

let unregisterTriggers: (() => void) | null = null;
let tournamentReadyUnwatch: (() => void) | null = null;
let config: IConfig;

/**
 * Whether the player up throws in this room (utils/own-board.ts): you, a guest
 * or a bot you added, anyone at your board. While somebody elsewhere is up, an
 * online opponent say, an effect on `other` stands in for every effect, board
 * events included.
 *
 * Settled by every game update, and from the stored match as the page opens,
 * since board events can come first. True until a match says otherwise.
 */
let playerUpHere = true;

/** Your account, which tells your guests and bots: asked for until the access token has landed. */
let localUserId: string | null = null;

/**
 * Whose name `{player}` and `{player_ascii}` stand for: the player up in the
 * last update acted on, so an effect a board event sets between two updates
 * gets it too. Empty where there is no match (a lobby, a board page), and once
 * the match is left.
 */
let turnPlayer = "";

/**
 * What was sent last, for *Don't restart a running effect* (`WledRequest.key`).
 * Forgotten whenever WLED starts on a page: the lights may have changed since,
 * from the lobby, another tab or the settings, so a page's first effect goes
 * out even when it is the one this script sent last.
 */
let lastRequest: string | undefined;

/**
 * The effect the turn up started with, and the turn it was chosen for, for
 * *Keep the player's effect between darts* (`wledFx.keepTurnEffect`). Chosen
 * once a turn, as the player comes up, and settled on one effect, so a player
 * with more than one, or more than one `next_player` effect, keeps the one
 * their turn started with for all its darts. A player alone keeps it for the
 * leg. Forgotten whenever WLED starts on a page, as the effects may have changed.
 */
let turnEffect: { turn: string; effect: string | IWled } | undefined;

/**
 * Whether WLED is started on this page (wledFx) and not torn down since
 * (wledFxOnRemove). Only then does a duration start or a return fire, and only
 * then does an effect hold the lights or wait for them: the lobby's and the
 * match's scripts each bundle a copy of this module, and the lobby's is torn
 * down as a match opens, not started there, so a return it left counting, or
 * an effect it left waiting, would light up in the match.
 */
let running = false;

/**
 * The resting effect's return once the effect out last has shown for its
 * duration (returnToRest). Any effect set after it cancels it, also one that
 * waits for the lights, and so do leaving the page and WLED starting on one.
 */
let returnTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * An effect on its way to the lights: its request is made as it is set, so
 * that one which waits for the lights shows the `{player}` who was up then.
 */
interface Pending {
  effect: IWled;
  request: WledRequest;
}

/**
 * Play-through (utils/wled-hold.ts): an event's effect with a length holds the
 * lights for that long once it is out, and what the game sets meanwhile waits
 * for it; a fallback never holds them. Cleared, with whatever waits, when WLED
 * starts on a page and when it is torn down. The settings' play button and
 * Test (tryEffect) never go through it.
 */
const hold = createLightsHold<Pending>({
  deliver: goOut,
  showing: pending => isShowing(pending.request),
  lengthOf: pending => lengthMs(pending.effect),
  now: () => performance.now(),
  setTimer: (run, ms) => setTimeout(run, ms),
  clearTimer: timer => clearTimeout(timer as ReturnType<typeof setTimeout>),
});

/**
 * Whether a match update was acted on, on this page. Until one is, and on a
 * lobby or tournament page, the resting effect is `idle`.
 */
let restInMatch = false;

/** Whether the last match update acted on was of a won match, which rests on `idle` too. */
let lastMatchWon = false;

/** What WLED lights for a game's triggers (utils/game-events/derive.ts); a practice game's target is its own. */
const CATEGORIES: readonly TriggerCategory[] = [
  TriggerCategory.OUTCOME,
  TriggerCategory.PLAYER,
  TriggerCategory.START,
  TriggerCategory.THROW,
  TriggerCategory.TOTAL,
  TriggerCategory.COMBO,
  TriggerCategory.VARIANT,
  TriggerCategory.TARGET,
];

/** A bot coming up has always lit `bot_throw`, the effect for its darts. */
const MATCH_OPTIONS: MatchOptions = {
  forms: trigger => (trigger === "bot" ? [ "bot_throw" ] : [ trigger ]),
};

/**
 * Whether the player up in `match` throws in this room. One who can't be told
 * yet, a guest with no board before the access token has landed, counts as
 * here: `other` is for somebody known to be elsewhere.
 */
function isPlayerUpHere(match: IMatch | undefined): boolean {
  if (!localUserId) getUserIdFromToken().then(id => (localUserId = id)).catch(() => undefined);
  return isPlayerUpInTheRoom(match, localUserId, { url: window.location.href, selected: selectedBoard() }) !== false;
}

/** Whether a switched-on effect is on `trigger`; a number also finds the ranges that take it in. */
function isTriggerPresent(trigger: string): boolean {
  return itemsOn(config?.wledFx?.effects, trigger).length > 0;
}

/**
 * A board event's effect. Board frames don't say which board sent them, so an
 * event belongs to whoever is up: while that is somebody elsewhere, `other` is
 * showing, and their takeout leaves it there. A lobby or a tournament page has
 * nobody up, whatever the last match left behind, so its events are yours.
 */
function boardEffect(trigger: string): void {
  if (!isTriggerPresent(trigger)) return;
  if (!playerUpHere && isTriggerPresent("other") && !isOnALobbyPage(window.location.href) && !isTournamentPage()) return;
  setEffectByTrigger(trigger);
}

export async function wledFx() {
  console.log("Autodarts Tools: WLED: WLED FX");

  try {
    // Before anything is awaited: WLED runs on this page from here, and a
    // return set off on the page before can't land on it. Nothing holds the
    // lights here yet, and nothing set before waits for them.
    running = true;
    cancelReturn();
    hold.clear();
    restInMatch = false;
    lastMatchWon = false;
    config = await AutodartsToolsConfig.getValue();
    lastRequest = undefined;
    turnEffect = undefined;
    await loadTeamCalls();
    localUserId = await getUserIdFromToken();
    const gameData = await AutodartsToolsGameData.getValue();
    console.log(`Autodarts Tools: WLED: Config loaded, ${config.wledFx?.effects?.length || 0} effects available`);

    // Board events can arrive before the first game update, so who is up is
    // settled up front: from the stored match on its own page, and nobody
    // elsewhere anywhere else. A lobby's stored match is the last one played.
    playerUpHere = pageVariant(gameData.match, window.location.href) === undefined
      || isPlayerUpHere(gameData.match);

    // What happens in the game comes as triggers, worked out once for every
    // feature (utils/game-events/processor.ts). A won leg reported again never
    // gets here, so the lights stay on its effect.
    unregisterTriggers ??= registerTriggers({
      feature: "wledFx",
      settings: () => config?.wledFx,
      categories: () => CATEGORIES,
      // Not `25` for the single bull ("bullNumber"): WLED has lit `s25` for it
      // since 2.2.3, and an effect on `25` is a visit's.
      fallbacks: [ "outside", "wildcard" ],
      // Cricket counts points only on numbers already closed, so nearly every
      // visit totals 0 however many marks it took, and an effect on `0` lit up
      // after almost all of them. Like Sound FX, leave Cricket's visit totals out.
      filter: trigger => trigger.tag !== "cricketScore",
      onTriggers: showEffect,
      onBoard: boardEffect,
      onLobby: trigger => setEffectByTrigger(trigger),
      // A dart being corrected sets no effect, but it is a match frame acted
      // on: the resting effect is the match's from now on.
      onEdit: () => {
        restInMatch = true;
      },
    });

    // A tournament match of yours waiting for you to mark ready, the same
    // moment Sound FX plays `ambient_tournament_ready` on — see
    // utils/tournament-ready.ts. This used to be the tournament's `start`
    // event, which comes once, before the first round, and never for the
    // matches after it. Only a tournament's page draws the card, and the lobby
    // entrypoint starts this on lobbies as well, without a teardown in between,
    // so the watch follows the page it is on.
    if (isTournamentPage()) {
      if (!tournamentReadyUnwatch) {
        tournamentReadyUnwatch = watchTournamentReady(() => {
          if (!config.wledFx?.enabled) return;
          console.log("Autodarts Tools: WLED: Tournament match ready, triggering tournament_ready effect");
          setEffectByTrigger("tournament_ready");
        });
      }
    } else if (tournamentReadyUnwatch) {
      tournamentReadyUnwatch();
      tournamentReadyUnwatch = null;
    }
  } catch (error) {
    console.error("Autodarts Tools: WLED: wledFx initialization error", error);
  }
}

export function wledFxOnRemove() {
  console.log("Autodarts Tools: WLED: wledFx on remove");

  // Stopped before the idle effect below, so no update still settling sets its
  // effect over it — which is how the lights stayed on the matchshot once
  // Finish had left the match.
  unregisterTriggers?.();
  unregisterTriggers = null;

  if (tournamentReadyUnwatch) {
    tournamentReadyUnwatch();
    tournamentReadyUnwatch = null;
  }

  // A return to the resting effect is dropped the same way, and none starts
  // from here on, not even for the idle effect's own duration (see `running`).
  // So are the effects waiting for the lights: the idle effect goes out at
  // once, whatever held them.
  running = false;
  cancelReturn();
  hold.clear();
  turnPlayer = "";
  turnEffect = undefined;
  playerUpHere = true;
  restInMatch = false;
  lastMatchWon = false;

  setEffectByTrigger("idle");
}

/**
 * What the turn up started with (see {@link turnEffect}): `bot_throw` for a
 * bot; else the effect on the first of `names` that has one (the player's,
 * then their team's, each as typed and with underscores for its spaces, and in
 * a `+` item with the context, `alice+x01`); then `next_player` — `gameon` on
 * the leg's first visit —, which can show whoever is up, also as
 * `next_player+player2`; and `gameon` when there is none of those. A trigger is
 * settled on one of its effects here. With Teams, a change of who throws is a
 * change of `names`, and chooses again.
 */
function effectOfTheTurn(match: IMatch, names: readonly string[], context: string[]): string | IWled {
  // Alone it is the same player's turn the whole leg, so their effect is kept for the leg.
  const solo = (match.players?.length ?? 0) === 1;
  const visit = solo ? [] : [ match.round, match.player, match.turns?.[0]?.id ];
  const turn = [ match.id, match.set, match.leg, ...visit, ...names ].join("\n");
  if (turnEffect?.turn === turn) return turnEffect.effect;

  let effect: string | IWled;
  if (match.players?.[match.player]?.cpuPPR) {
    effect = "bot_throw";
  } else {
    const nameTriggers: IRankedTrigger[] = names.flatMap((name, index) => spellings(name).map(spelling => ({
      trigger: spelling,
      category: TriggerCategory.PLAYER,
      level: "PLAYER_NAME" as const,
      bonus: -0.1 * index,
      priority: 10 - 0.1 * index,
    })));
    // `next_player` and `gameon` are ranked with the names, so that their `+`
    // items find the seat's effect (`next_player+player2`, `gameon+player1`).
    // The leg's first visit is the gameon's, as it is in derive.ts.
    const legStart = match.round === 1 && match.player === 0;
    const turnTriggers: IRankedTrigger[] = [
      ...nameTriggers,
      legStart
        ? { trigger: "gameon", category: TriggerCategory.START, level: "GAMEON", bonus: 0, priority: 5 }
        : { trigger: "next_player", category: TriggerCategory.PLAYER, level: "PLAYER_NAME_COMMON", bonus: 0, priority: 5 },
      { trigger: "gameon", category: TriggerCategory.START, level: "GAMEON", bonus: 0, priority: 0 },
    ];
    effect = pickBest(config.wledFx.effects, turnTriggers, { context })?.items[0] ?? "gameon";
  }
  turnEffect = { turn, effect: typeof effect === "string" ? pickEffect(effect) ?? effect : effect };
  return turnEffect.effect;
}

/**
 * The effect for an update: the one on its highest trigger in WLED's order
 * (utils/game-events/priorities.ts). Without one, a visit that has just
 * started shows its turn's effect, the player's say, and so does a dart with
 * *Keep the player's effect between darts*; else `gameon`. A win reported
 * again never gets here, so the lights stay on it.
 *
 * An effect is an event or a fallback (utils/wled-hold.ts): a turn's start and
 * a trigger's own effect are events; `gameon` after a dart and the turn's kept
 * effect between darts are what a moment without an effect of its own brings,
 * and never hold the lights.
 */
function showEffect({ triggers, context, match }: TriggerUpdate): void {
  // What the resting effect goes by: every match update counts.
  restInMatch = true;
  lastMatchWon = (match.winner ?? -1) >= 0;

  const names = turnNames(match);
  turnPlayer = names[0] ?? "";
  playerUpHere = isPlayerUpHere(match);

  const found = pickBest(config.wledFx.effects, triggers, { ...MATCH_OPTIONS, context });

  // The bull-off is announced once, but stays lit while it lasts; a player
  // called up to the oche lights theirs (`bulloff+alice`).
  if (match.variant === GameMode.BULL_OFF && (found || isTriggerPresent("bulloff"))) {
    if (found) {
      console.log(`Autodarts Tools: WLED: "${found.matched}" lights ${found.items[0].name}`);
      setEffect(found.items[0]);
    } else {
      setEffectByTrigger("bulloff");
    }
    return;
  }

  const visitStarted = !match.turns?.[0]?.throws?.length;

  // The turn's effect is settled as the visit starts, and with *Keep the
  // player's effect between darts* looked at again on every dart, whatever
  // the update lights itself: an effect whose duration ends goes back to it
  // (returnToRest), so it has to be this turn's, not the one before it.
  if (match.variant !== GameMode.BULL_OFF && (visitStarted || config.wledFx.keepTurnEffect)) {
    effectOfTheTurn(match, names, context);
  }

  // Somebody elsewhere is up, an online opponent say: an effect on `other`
  // stands in for theirs. Without one, everybody's effects play. It stands in
  // for a fallback as a fallback, and for an event as an event.
  if (!playerUpHere && isTriggerPresent("other")) {
    setEffectByTrigger("other", { fallback: !found && !visitStarted });
    return;
  }

  // Whoever comes up gets the effect their turn settles on, not one picked
  // afresh, so their darts with no effect of their own bring the same one back.
  if (found?.category === TriggerCategory.PLAYER) {
    const kept = effectOfTheTurn(match, names, context);
    const effect = typeof kept === "string" ? found.items[0] : kept;
    console.log(`Autodarts Tools: WLED: "${found.matched}" lights ${effect.name}`);
    setEffect(effect);
    return;
  }
  if (found) {
    console.log(`Autodarts Tools: WLED: "${found.matched}" lights ${found.items[0].name}`);
    setEffect(found.items[0]);
    return;
  }

  // A visit that has just started: the player's own effect, or the one that
  // shows whoever is up. With *Keep the player's effect between darts* it also
  // stands in for gameon after a dart with no effect of its own, as long as it
  // is an effect: a bot's turn starts with `bot_throw` whether or not an
  // effect has that trigger.
  if (match.variant !== GameMode.BULL_OFF && (visitStarted || config.wledFx.keepTurnEffect)) {
    const kept = effectOfTheTurn(match, names, context);
    if (typeof kept !== "string") {
      setEffect(kept, { fallback: !visitStarted });
      return;
    }
    if (visitStarted) {
      setEffectByTrigger(kept);
      return;
    }
  }

  // gameon is the default effect to play when no other event happened
  setEffectByTrigger("gameon", { fallback: true });
}

/** One of the switched-on effects on `trigger`, picked at random when there are more; a number also finds the ranges that take it in. */
function pickEffect(trigger: string): IWled | undefined {
  return oneOn(config.wledFx.effects, trigger);
}

/** How the game sets an effect (utils/wled-hold.ts, LightsHold.set). */
export interface SetOptions {
  /**
   * It is what a moment without an effect of its own brings: `gameon` after a
   * dart, the turn's kept effect between darts, or the resting effect after a
   * duration. Missing, it is an event: a turn's start, a dart's own effect,
   * the board's, the lobby's and a tournament's.
   */
  fallback?: boolean;
}

/**
 * Set an effect based on the trigger
 */
export async function setEffectByTrigger(trigger: string, options: SetOptions = {}): Promise<void> {
  if (!config) {
    config = await AutodartsToolsConfig.getValue();
    if (!config.wledFx.effects.length) {
      console.log("Autodarts Tools: WLED: No effects configured");
      return;
    }
  }

  // A trigger lights nothing while WLED is switched off. The lobby and match
  // scripts tear WLED down on every page they leave, whether it ever started or
  // not, and that teardown sends `idle`: it lit the lights with WLED off. The
  // settings' send and Test buttons go to tryEffect, so they still work.
  if (!config.wledFx?.enabled) return;

  const nextEffect = pickEffect(trigger);
  if (!nextEffect) {
    console.log(`Autodarts Tools: WLED: No effect found for trigger "${trigger}"`);
    return;
  }

  console.log(`Autodarts Tools: WLED: Found matching effect ${nextEffect.name}`);
  await setEffect(nextEffect, options);
}

/**
 * An effect the game sets. It goes out at once while nothing holds the lights,
 * and otherwise waits for them (utils/wled-hold.ts), as a fallback where
 * `options` says it is one. Until WLED runs on the page, and once it is torn
 * down, nothing holds them and nothing waits: the teardown's `idle` goes out
 * at once.
 */
export async function setEffect(effect: IWled, options: SetOptions = {}): Promise<void> {
  // Whatever the game sets now takes over from an effect with a duration, also
  // when it waits for the lights: the one ending would come back after it.
  cancelReturn();
  if (!config)
    config = await AutodartsToolsConfig.getValue();

  if (!effect.url) {
    console.info("Autodarts Tools: WLED: effect", effect.name, "doesn't have an url");
    return;
  }
  const pending: Pending = { effect, request: wledRequest(effect, turnPlayer, config?.wledFx) };
  if (running) hold.set(pending, options.fallback ?? false);
  else goOut(pending);
}

/** Whether the lights show what `request` sends already, so that *Don't restart a running effect* leaves them be. */
function isShowing(request: WledRequest): boolean {
  return Boolean(config?.wledFx?.onlyOnce) && request.key === lastRequest;
}

/**
 * An effect's turn has come, at once or once the lights were free: it is sent,
 * or left be where *Don't restart a running effect* finds the lights showing
 * it already. Either way its duration starts now, as it is out from now.
 */
function goOut({ effect, request }: Pending): void {
  if (isShowing(request)) {
    console.info("Autodarts Tools: WLED: didn't fetch", request.url, "because the effect is already active");
    // Set off again, it shows for its whole duration again.
    startDuration(effect);
    return;
  }
  lastRequest = request.key;
  startDuration(effect);
  send(request);
}

function cancelReturn(): void {
  if (returnTimer) clearTimeout(returnTimer);
  returnTimer = undefined;
}

/** The resting effect's return once `effect` has shown for its duration, in place of any before it; none once the page is left. */
function startDuration(effect: IWled): void {
  cancelReturn();
  const ms = durationMs(effect);
  if (!running || !ms) return;
  returnTimer = setTimeout(() => {
    returnTimer = undefined;
    returnToRest();
  }, ms);
}

/**
 * Once an effect has shown for its duration: the resting effect
 * (utils/wled-duration.ts `restTarget`), picked as any effect is and set
 * through setEffect as a fallback, so *Don't restart a running effect*
 * applies, its own duration counts, and it waits while the effect ending
 * still holds the lights (a duration shorter than the length). Nothing when
 * there is none, when the lights show it already, when an event waits for the
 * lights, which takes over from the effect ending as soon as they are free, or
 * once the page is left.
 */
function returnToRest(): void {
  if (!running || !config?.wledFx?.enabled) return;
  if (hold.waiting() > 0) return;

  const kept = typeof turnEffect?.effect === "string" ? undefined : turnEffect?.effect;
  const target = restTarget({
    inMatch: restInMatch && !isOnALobbyPage(window.location.href) && !isTournamentPage(),
    matchWon: lastMatchWon,
    playerUpHere,
    otherPresent: isTriggerPresent("other"),
    keepTurnEffect: Boolean(config.wledFx.keepTurnEffect),
    turnEffectSettled: !!kept && wledRequest(kept, turnPlayer, config.wledFx).key !== lastRequest,
  });
  const rest = target === "turn" ? kept : pickEffect(target);
  if (!rest || wledRequest(rest, turnPlayer, config.wledFx).key === lastRequest) return;

  console.log(`Autodarts Tools: WLED: Duration over, back to ${target}`);
  setEffect(rest, { fallback: true });
}

/**
 * An effect tried in the settings, with its play button or Test: whether it
 * arrived, so the settings can say when it didn't (an effect with no address
 * never does). There is no turn there, so `player` stands in for the
 * placeholders, and it is sent on every press: *Don't restart a running
 * effect* is about the effects a game sets off. No duration starts from here,
 * and it neither waits for the lights nor holds them (play-through).
 */
export async function tryEffect(effect: IWled, player: string, defaults?: WledDefaults): Promise<SendOutcome> {
  if (!effect.url) return { ok: false, error: "network" };
  return sendWledRequest(wledRequest(effect, player, defaults));
}

/**
 * `request`, sent, and whether it arrived (see {@link SendOutcome}); it never
 * rejects. Chrome and Firefox send from this script. Safari blocks an `http://`
 * request from the https page, so there those go through the background
 * (utils/wled-send.ts), whose answer is the outcome; an answer that is missing
 * or isn't one counts as the network.
 */
export async function sendWledRequest(request: WledRequest): Promise<SendOutcome> {
  console.info("Autodarts Tools: WLED: fetching", request.url);
  const outcome = viaBackground(request.url, isSafari())
    ? await sendViaBackground(request)
    : await fetchWithin(request.url, request.init);
  if (!outcome.ok) console.log(`Autodarts Tools: WLED: Request failed (non-critical): ${outcome.error}`, request.url);
  return outcome;
}

/** `request` sent by the background (`wled:send`), and what it answers. */
async function sendViaBackground(request: WledRequest): Promise<SendOutcome> {
  try {
    const answer: unknown = await browser.runtime.sendMessage(sendMessageFor(request));
    const { ok, error } = ((typeof answer === "object" && answer) || {}) as { ok?: unknown; error?: unknown };
    if (ok === true) return { ok: true };
    return { ok: false, error: error === "timeout" ? "timeout" : "network" };
  } catch {
    // A background that can't be reached, or an extension updated under this page.
    return { ok: false, error: "network" };
  }
}

/**
 * A game's effect: sent without the game waiting for it, and never failing it,
 * so the outcome goes unread. Only the settings' play button and Test learn
 * whether an effect arrived (tryEffect).
 */
function send(request: WledRequest): void {
  // Use setTimeout to ensure the fetch doesn't block or interfere with page state
  // This makes it truly fire-and-forget
  setTimeout(() => {
    void sendWledRequest(request);
  }, 0);
}
