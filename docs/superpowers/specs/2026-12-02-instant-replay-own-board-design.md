# Instant Replay: only legs won at your board (#275)

## Intent

Instant Replay plays your own webcam back whenever a leg is won. That camera
sees your board and nothing else, so a leg won somewhere else, by an online
opponent at their own board or by a bot, replays footage of nobody throwing,
and covers the page (the site's GAME SHOT panel included) for several seconds.
The report in #275: "every time the opponent wins a leg, the instant replay
automatically pops up from my own cam".

## Goals

- A leg won at your board replays as before. A leg won anywhere else does not.
- On for everybody, existing configs included: the user's choice on
  2026-12-02, over keeping the released behaviour. Replaying a leg won
  elsewhere never shows anything worth seeing, and the feature is still BETA.
- A switch, so that anyone the board detection gets wrong can go back to
  replaying every leg.

Non-goals: choosing per player; showing the opponent's own camera, which the
browser cannot reach.

## Who counts as "at your board"

utils/own-board.ts's `isInTheRoom` for the seat that won the leg, the rule WLED,
Sound FX and Quiet Own Darts already share:

- you; a friend with an account of their own on your board; a guest you added,
  with your board or with none: all replay;
- an online opponent (another board, or scoring by hand elsewhere): no replay;
- a bot, yours included: no replay. It is "in the room" by that rule, since you
  added it, but it throws nowhere, so the camera filmed nothing. Quiet Own Darts
  leaves bots out for the same reason;
- a seat that can't be told yet (your account isn't known, because the access
  token hasn't been captured): replays, as before. Better a pointless replay
  than a missing one.

The winning seat is `match.players[match.gameWinner]`. `gameWinner` indexes the
list rotated for the leg, and so does `players`, so the two agree. A frame that
carries only `match.winner` uses that index the same way.

## Approaches

1. **A switch, on by default** (picked). Fixes it for everybody, and the
   switch is the way back if the detection misfires on someone's setup.
2. A switch, off by default: the released behaviour stays and whoever minds
   switches it on. Keeps the released default, but everyone who plays online
   keeps getting pointless replays until they find the switch.
3. No switch, always on: simplest, with no way back if the detection is wrong.

## How

- `instantReplay.onlyOwnBoard: boolean`, default `true`. Every reader already
  passes the section through `normalizeInstantReplay` (the settings page's
  `withDefaults`, an import, the match script), so a saved config gets `true`
  without a migration.
- A pure `replaysLeg(match, me, here)` in utils/instant-replay.ts makes the call,
  so tsx can test it headless.
- The match script decides when the win arrives. `legWon` still follows every
  frame, so the next leg's win is seen, and takes keep rotating, so a later leg
  won at your board still has its run-up. Your account is fetched again at each
  win until it is known, as WLED and Quiet Own Darts do. A win taken back while
  that fetch is pending is not replayed.
- The switch is an `OptionRow` with an `AppToggle` in the panel's *Replay*
  section, worded in en, de and nl.

## Left to the builder

The switch's wording and where in the section it sits, the README and
CHANGELOG text, and the tests.
