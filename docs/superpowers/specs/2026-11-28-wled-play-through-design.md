# WLED plays an animation through

**Date:** 2026-11-28
**Version:** part of the unreleased 3.5.0, on the branch `feat/wled-play-through` (not merged, not pushed, no version bump, the packs' catalog not rebuilt)
**Status:** built without a design review, while the user was away, from a brief that asked for no questions, then changed once on review: fallbacks never hold the lights (ruling 5). Every call made without the user is listed under *Rulings*.

## The request

> Außerdem sollen die Animationen nicht unterbrochen werden, wenn ein neuer Trigger kommt, sondern mindestens einmal durchlaufen.

It came with wled-project's v6 (`docs/superpowers/specs/2026-11-28-darts-animations-v6-wide-christmas-design.md` there, §4, §9, D65, D69). Every animation of its wide layout loops on the device until the next effect comes, so nothing has to be sent when a run ends. Each line of its import ends with `l:<seconds>`, one run of the animation rounded up to 0.1 s, such as `AD W XMAS 180;PRESET;http://192.168.0.227;6;180;t20_t20_t20;l:3.1`. The ambient loops (`gameon`, `idle`, `bot_throw`, `board_starting`, `board_stopping`, `calibration_started`, `other`) have none: they may be replaced at once.

## What goes wrong today

- WLED applies a preset at once. Tools sends one effect per game update (`processGameData`, `setEffectByTrigger`, `setEffect` in `entrypoints/match.content/wled.ts`), so the next trigger cuts short the animation that is running: a 180 by the next player's turn effect, a player's name by the first dart.
- Only the sender can wait. WLED keeps no line of effects of its own, and wled-project turned down a proxy between Tools and WLED, and changing the firmware (its spec, §4).
- `l:3.1` is read as a trigger today, by the CSV import and by the packs' builder (`scripts/lib/wled-packs.ts` splits its CSV lines itself). The trigger never matches, so it is harmless, but it is wrong.

## Design

Every new field is optional, and a missing one is today's behaviour. No config migration, no `CONFIG_VERSION` change.

### 1. A length per effect

`IWled.length?: number`, in seconds: one run of the effect's animation. Absent or 0 holds nothing, as before. It is read through `lengthMs` (`utils/wled-hold.ts`), as the duration is read through `durationMs`: a positive finite number, capped at `MAX_LENGTH_S` (60 s), and anything else is 0, so a hand-edited config can't hold the lights for good. It is stored as given.

### 2. Where a length comes from

- **CSV import** (`utils/wled-csv.ts`): a field `l:<seconds>`, read exactly as `d:` is. It may stand anywhere after the address, is taken out before the preset or JSON is read, so it is never taken for a preset or a trigger, and `l:0` sets none. Two of them, or a value that isn't a plain number of seconds (`5`, `2.5`, `.5`), refuse the paste with `wled.csv.errors.length`, in all three languages. The dialog's form of a line shows `[;l:[seconds]]`.
- **Animation packs**: the builder takes `l:` and `d:` out of the fields after the address before it reads the preset and the triggers, and carries them as `length` and `duration` into the catalog's effect (`CatalogEffect`). Two of a kind, or a value that isn't a number of seconds, is a `PackError` naming the line. A line without them builds byte for byte what it built before, so a variant's `version` changes only where a line gained one, and then an installed pack is offered its update. The install (`packEffects` in `utils/wled-packs.ts`) copies a length and a duration that are numbers of seconds above 0 into the effect; `packSubset` and `mergePackEffects` carry them along. A catalog without them installs as before, and `isPackVariant` doesn't look at them.
- **Effect dialog** (`utils/wled-dialog.ts`, `components/Settings/Wled.vue`): saving rebuilds an effect from the dialog's fields, so the length is a field of the draft. *Plays at least* (*Läuft mindestens*, *Speelt minstens*) sits beside *Duration*, side by side from `sm` and one under the other on a phone: an `AppNumberInput` in tenths of a second, 0 to 60, followed by "s". Its hint: "0 lets the next effect start at once. Otherwise the next one waits until this one has played this long, such as one run of its animation." A stored length past 60 opens as it is and stays until the field is edited, as a duration does. A *Colour & effect* keeps it (`lookEffect`), and switching the type keeps it.
- **The list**: a row's line ends with it, after the duration where there is one: `Preset 6 · http://192.168.0.227 · at least 3.1 s`.

### 3. The hold and the line

The decisions live in a pure module, `utils/wled-hold.ts` (`createLightsHold`), which the runtime gives how an effect goes out (`deliver`, `showing`), its length, a clock (`performance.now`) and timers. Tests give it a clock of their own.

1. **Held.** When an event with a length goes out, sent or left be by *Don't restart a running effect* because the lights show it already, the lights are held for its length from that moment. A fallback never holds them (rule 4).
2. **Waiting.** An effect the game sets while the lights are held waits. When the hold ends, the first effect waiting goes out the normal way: *Don't restart a running effect*, its duration, its own hold. Waiting effects go out in the order they were set. One that holds nothing, an effect without a length or any fallback, lets the next one go right after it.
3. **Two at most.** At most two events wait; a third pushes out the oldest, so a fast game is never far ahead of the lights.
4. **Fallbacks are the background.** A fallback is what a moment without an effect of its own brings: `gameon` after a dart (`processGameData`'s default), the turn's kept effect between darts (*Keep the player's effect between darts*), and the resting effect `returnToRest` sends after a duration. It never takes an event's place: only the latest fallback waits, always last, it replaces a fallback waiting before it, isn't counted among the two, and is dropped when an event is set after it. And it never holds the lights, sent or left be, whatever its length: it gives way at once (ruling 5). Everything else is an event: a turn's start (the player's effect, `next_player`, `bot_throw`, or `gameon` at a turn's start), a dart's own effect, a won leg or match, the board's, the lobby's and a tournament's. The flag is passed explicitly (`setEffect(effect, { fallback: true })`), never guessed from the trigger. `other`, which stands in for every effect while somebody elsewhere is up, keeps the kind of what it stands in for.
5. **Nothing waits, nothing is sent.** A hold that ends with nothing waiting sends nothing: the animation loops on.
6. **Durations** start when their effect goes out, not when it was set. Setting an effect cancels the return of the one showing, as before, also when the new one waits. While an event waits, a return that falls due does nothing: the event takes over as soon as the lights are free. A duration shorter than the length ends with the hold: the resting effect waits for it like any fallback.
7. **Already showing.** With *Don't restart a running effect*, an event the lights show already holds again, as its duration starts again; a fallback holds nothing either way (rule 4). An effect the lights show already, set while they are held and first in line, is left be at once, as without a hold, rather than waiting to be left be when the hold ends.
8. **Where it doesn't apply.** Leaving the page (`wledFxOnRemove`) clears what waits and the timer, and its `idle` goes out at once. WLED starting on a page (`wledFx`) starts with no hold. Before WLED runs on a page, and once it is torn down (`running`), nothing holds or waits, so the lobby's copy of the module, torn down as a match opens, can't light up the match. The settings' play button and **Test** (`tryEffect`), and the Your WLED tab's test flash, never wait and never hold.
9. **Late timers.** A hidden tab's timers fire late. An effect set meanwhile first sends what waited, in order, so the order holds whatever the timer does.

The brief's examples, and the review's (f), as the module runs them (times in seconds):

| | Set | Out |
|---|---|---|
| a | name (L 6) at 0; A (L 2) at 3.5; B (L 2) at 5.5 | name 0, A 6, B 8 |
| b | name (L 6) at 0; A at 3; B at 4; C at 5 (L 2 each) | name 0, B 6, C 8; A pushed out |
| c | 180 (L 3.6) at 0; fallback `gameon` at 1; event X at 2 | 180 0, X 3.6; `gameon` dropped |
| d | 180 (L 3.6) at 0; X (L 1) at 1; fallback `gameon` at 2 | 180 0, X 3.6, `gameon` 4.6 |
| d′ | the same with X without a length | 180 0, X 3.6, `gameon` 3.6, right after X |
| e | nothing held; effects without a length | each at once, as today |
| f | T20 (L 3.4) at 0; the kept name (L 5.3), a fallback, sent at 3.4 after T20's hold; bull at 4 | T20 0, name 3.4, bull 4, not 8.7 (the review's case) |

### 4. Texts (en, de, nl)

| Key | English | Deutsch | Nederlands |
|---|---|---|---|
| `wled.dialog.length` | Plays at least | Läuft mindestens | Speelt minstens |
| `wled.dialog.lengthHint` | 0 lets the next effect start at once. Otherwise the next one waits until this one has played this long, such as one run of its animation. | Bei 0 startet der nächste Effekt sofort. Sonst wartet er, bis dieser so lange gelaufen ist, etwa einen Durchlauf seiner Animation. | Bij 0 start het volgende effect meteen. Anders wacht het tot dit effect zo lang heeft gespeeld, bijvoorbeeld één doorloop van zijn animatie. |
| `wled.list.length` | at least {n} s | mindestens {n} s | minstens {n} s |
| `wled.csv.errors.length` | Line "{line}": a length is written l: and a number of seconds, such as l:3.1 | Zeile „{line}“: Eine Länge schreibst du als l: gefolgt von den Sekunden, zum Beispiel l:3.1 | Regel '{line}': een lengte schrijf je als l: gevolgd door het aantal seconden, bijvoorbeeld l:3.1 |

The glossary's WLED table gains *Plays at least* and *a run*.

## Compatibility

1. A config without lengths plays exactly as before: the runtime, driven headless with no length set, sent the same requests at the same times as `main`'s, with and without *Don't restart a running effect* and *Keep the player's effect between darts*.
2. An effect saved with a length still plays in an older Tools, which ignores the field. A CSV line with `l:` imported into an older Tools gets a trigger `l:3.1` that never matches, as wled-project's spec says: update the extension first.
3. Settings export and import carry the field, as they carry all of `wledFx`.
4. A packs catalog without lengths installs as before. One with lengths, read by an older Tools, installs its effects without them.
5. The catalog in `public/wled-packs/` isn't rebuilt here, and `scripts/wled-packs.json` doesn't change: today's sources build the same catalog with the new builder as with `main`'s.

## Non-goals

- **A hold per WLED.** One hold covers every effect, as *Don't restart a running effect* compares one last request: one trigger plays one effect, whatever device it goes to.
- **Sending when a run ends.** The animations loop on the device (wled-project, D65), and nothing is sent when a hold ends with nothing waiting.
- **Reading a GIF's length in Tools.** The length comes with the import line or the pack: only the animation project knows one run of a playlist.
- **Ranking events.** Every event is equal in the line; the oldest gives way.

## Rulings

Made without the user, for review:

1. The field is `length`, in seconds, as wled-project's `IWled.length` and `l:` name it. It is capped at 60 s where it is read, and stored as given, as the duration is.
2. At most two events wait, and a third pushes out the oldest (the brief).
3. A fallback is passed as a flag, `{ fallback: true }`, from the three places that set one; `other` keeps the kind of what it stands in for. `bulloff` and a turn's start are events.
4. A fallback waiting behind an event without a length goes out right after that event (the brief left it open and suggested this). An effect without a length "may be replaced at once" (wled-project, D69), and the line catches up with the game through it instead of keeping a lag it doesn't need. The same goes for an event without a length with another one waiting behind it. It is still sent rather than skipped, so a URL effect that calls something other than a WLED still makes its call.
5. **Fallbacks never hold the lights**, sent or left be, whatever their length: they are the background and give way at once. This departs from the brief, which had every effect with a length hold. The first build excepted only a fallback left be because the lights showed it already, as the kept turn effect would otherwise hold back the next player's name for a run that never restarted. The review made every fallback the exception: wled-project gives the players' turn loops a length (one pass, about 3 to 6 s), and with *Keep the player's effect between darts* the kept name goes out as a fallback after every dart without an effect of its own, so holding for it would make the next dart's animation wait for a whole name loop, every dart. The turn's start, an event, keeps its hold, and an event left be holds again, as the brief says, as its duration starts again.
6. An effect the lights show already, set while they are held and first in line, is left be at once and holds from then, rather than waiting to be left be when the hold ends and then holding for a whole run more: a repeated frame would otherwise double a run. With *Don't restart a running effect* off it waits and plays again once the run is over, since restarting is what that setting leaves on.
7. An effect's request, and so its `{player}`, is made when the effect is set, not when it goes out: an effect that waits shows the player who was up when it was set.
8. A return to the resting effect that falls due while an event waits does nothing, and a duration shorter than the length ends with the hold.
9. An effect set while the lights are held cancels the return of the effect showing, as any effect set did: otherwise the effect ending would come back between the two.
10. The hold works only while WLED runs on the page, so the teardown's `idle`, and whatever a torn-down copy of the module is still asked to send, go out at once and hold nothing.
11. The clock is `performance.now`, which never goes back. A timer that fires late is caught up the next time an effect is set.
12. The packs carry `d:` as well as `l:` (beyond the brief): a pack's line then means what the CSV import makes of it. Today's packs have neither.
13. A row in the list ends with the length (`· at least 3.1 s`), so an imported length can be seen without opening the effect.
14. The unused `wait` parameter of `setEffect`, `setEffectByTrigger` and `send` went: no caller passed it, and with a line "the send is over when this resolves" no longer holds for an effect that waits.
15. *Plays at least* takes tenths, as wled-project writes the lengths, and 0 to 60.
16. No version bump and no catalog rebuild. The branch is neither merged nor pushed.

## Testing

The extension has no test framework, so the checks ran headless from scratch scripts that aren't committed:

- **The hold module**, with a fake clock and timers, under tsx: the brief's examples (a) to (e), (d′), the review's (f) and the rules above, 28 checks. Eight broken copies of the module (no push-out, no drop of a fallback, fallback first, fallbacks holding, no showing shortcut, no catch-up of a late timer, a hold cut short, a timer armed for nothing) each failed a check, and the module as first built, whose sent fallbacks held, failed the three checks of ruling 5.
- **CSV import, dialog and packs**, under tsx with WXT's `storage` stubbed: 15 checks, among them the animation project's own line, `l:` before the preset, every kind of bad number, a 3.4.0 effect opened and saved unchanged, a length past 60 kept, and an install, a single animation and an update carrying it.
- **The pack builder**: today's sources (`scripts/wled-packs.json` over wled-project's animations folder) build the same four variants as `main`'s builder, versions and all, and nothing is written to `public/wled-packs/`. A small source of its own shows `l:` and `d:` carried, a version that changes with them, and two of a kind or a bad number refused.
- **The runtime**: the real `entrypoints/match.content/wled.ts`, bundled with esbuild, driven through its own game-data, board and lobby watchers with WXT's storage in memory, a fake clock and every request recorded. 19 scenarios: the brief's examples as game frames, a duration starting when its effect goes out, a duration shorter than the length, no return while an event waits, a takeout waiting, leaving the page, WLED starting again, the play button, the kept turn effect left be and sent again, the review's (f) as game frames, a bot's turn, a won leg, a lobby and an online opponent with `other`. They fail on `main`'s runtime, all but the two that say what stays the same. With no lengths, four combinations of the two options sent the same requests at the same times as `main`'s runtime. Three broken copies of the runtime (the fallback flag ignored, the return not held back, fallbacks holding) each failed a scenario.
- `yarn compile` (the 12 errors `main` has, no new one), `yarn lint --base main` (nothing new) and `yarn i18n:check`.
- **Not checked**: on play.autodarts.com in a browser, or with a WLED. The settings' new field wasn't seen rendered either.
