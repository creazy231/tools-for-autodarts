# WLED, simpler to set up and use

**Date:** 2026-10-21
**Version:** 3.5.0 (bumped first, `d4487f0`)
**Status:** built without a design review, at the user's request ("das hört sich alles sehr gut an. Baue bitte alles davon ein"). Every call made without the user is listed under *Rulings*.

## The request

Three Discord reports on 2026-10-21 asked for help with WLED:

1. A group of players: "bei jeden hat es nicht geklappt. Nur bei einen Kollegen kamen die Effekte, haben aber nicht mehr aufgehört zu laufen … Es ist schon sehr komplex aufgebaut."
2. PoGo Pingu 23: effects on `gameon` and on a 100+ visit "führt aus, hört aber nicht mehr auf", while the same presets work on another platform.
3. Rumpi: whether a plain USB LED strip could do without a controller.

The user then asked to look at darts-hub and darts-wled and think through how Tools' WLED could be simpler, and approved the four directions below with "baue bitte alles davon ein". The one hard condition:

> Wichtig ist, dass aktuelle configs und setups der User nach wie vor so funktionieren wie zuvor jetzt mit 3.4.0.

**Goal:** someone with a freshly flashed LED ring and no presets has working lights in two minutes, without asking on Discord.

## What darts-wled and darts-hub do

From `Peschi90/darts-wled` (README, CHANGELOG), `lbormann/darts-hub` (README, CHANGELOG, `control/wizard/wled/*`, `NetworkDeviceScanner.cs`, `docs/robbel3d-configuration.md`, the *Enhanced Settings* screenshot):

- **A resting light out of the box.** `-IDE` is the light while nothing happens, `solid|lightgoldenrodyellow` by default. Every effect returns to it when the darts are pulled, or after a duration.
- **Durations.** `-DU` sets one for every effect, and an effect carries its own (`ps|3|5`, `fire|d:5`). After it, the light goes back to `-IDE`.
- **Effects without presets.** An effect is a WLED effect by name or id with colours, palette, speed and intensity (`breathe|yellow1|blue2|s170|i40`). darts-hub reads the device's effects and palettes and offers them in drop-downs with ▶ and ■ and a duration field. Presets are one option among four (Manual, WLED Effects, Presets, Color Effects).
- **Moments, not a list.** darts-hub's settings are sections per moment (connection, idle and player colours, game effects, board status, lobby, scores, score areas), the important ones open. Its wizard asks for the address, brightness and resting light, then board status, scores ("would you like special effects for specific scores?" with popular ones offered), wins, player colours, and shows a summary.
- **Help finding the device.** A scan of the local /24 for `/json/info`, and *Test Connection*, which lights the WLED up briefly.
- **One-click setups.** darts-hub ships presets for a strip (`configs/presets.json`), and the Robbel3D one-click puts a whole configuration, presets and all, on a ring.

## What goes wrong in Tools today

Read from the code of 3.4.0:

- **Effects never end on their own.** An effect plays until the next one is sent (`entrypoints/match.content/wled.ts`). Without an effect on `gameon`, nothing is sent after a special effect, so it stays on. `gameon` is the resting light in all but name; its trigger hint says "At the start of each turn and whenever nothing else matches", and people read it as a start effect (the Caller's `gameon` *is* "at the start of a new game"). There is no duration (#214, open since 2026-04).
- **Every effect needs a preset, a link or raw JSON.** The simplest effect, "make the ring red on a bust", means saving a preset in WLED first.
- **The address is typed per effect.** Each effect holds its own address; the packs dialog has a field of its own. A WLED that gets a new IP from the router breaks every effect at once.
- **Failures are silent.** Effects are sent from the content script with `mode: "no-cors"`, errors swallowed (`send()`). The commonest causes, measured or reported: Chrome's *Local network* permission for play.autodarts.com was declined; a `.local` name an Android tablet can't resolve; the device answers in the browser on another device but not on this one; Safari blocks `http://` from the https page (#218, #231). The play button gives no sign either way.
- **New installs start with three sample effects pointing at made-up addresses** (`defaultConfig.wledFx.effects`), one of them a URL effect whose "URL" is `wled-device.local`, which a fetch resolves against the page.
- **Rings and strips have no ready-made start.** The animation packs are for matrices (WLED 16, ESP32, 2D).

## Design

Six parts. Every new field is optional, and a missing one is 3.4.0's behaviour, so no config migration is needed and none is added.

### 1. Your WLED

A card at the top of the WLED panel, under the intro sentence: the address of the user's WLED, typed once.

- **Stored** as `wledFx.device?: string`, the address as typed (`192.168.0.69`, `http://wled.local`). Absent until the user types one, and stored once the typing stops, or at once when the field is left or Enter is pressed, so that a click elsewhere goes by it (final review). The field shows the address most of the user's effects use while `device` is absent (the packs dialog's `usualAddress()` logic, moved to a shared helper), without saving it.
- **Status line**, read through the background as the previews and packs read the device (`probeDevice`): reading…; `<name> · WLED <version> · <size>` (a strip as its LED count, a matrix as W × H); nothing answered; not a WLED.
- **Test**: a button that sends a short, clearly visible flash through the same path effects take, then puts back what was showing. "What was showing" is `/json/state` read through the background just before: its preset when one was playing (`ps`), else its `on`, `bri` and segments. If that read failed, nothing is put back. The result is said under the card: sent, or not sent with the likely causes.
- **Chrome's permission.** Where `navigator.permissions.query({ name: "local-network" })` (falling back to `"local-network-access"`) answers `denied` for an address on the local network, the card says Chrome blocks it and how to allow it (the icon left of the address bar › *Site settings* › *Local network* › *Allow*, in Chrome's own words per language). `prompt` says Chrome will ask on the first effect, and to allow it. Any other answer, or an error, says nothing.
- **New effects start from it.** The effect dialog fills its address field with `device` for a new effect; the packs dialog prefers `device` to its own guess.
- **A new address can take the effects along.** When `device` changes and effects in any set still point at the previous address, the card offers to move them ("3 effects still go to 192.168.0.12 — move them to 192.168.0.40"). Only the origin of each effect's address changes; a link's path and query stay.

### 2. Resting light and duration

**The resting light is `gameon`**, renamed in the UI only: *Resting light* ("Grundlicht", "Basislicht") with the trigger shown. Its trigger hint says what it is: the light in normal play, at the start of each turn and after every dart without an effect of its own, and what every effect with a duration goes back to. Triggers and runtime semantics of `gameon` don't change.

**An effect can have a duration**, `IWled.duration?: number` in seconds. Absent or 0 is 3.4.0's behaviour: it plays until the next effect.

When the game sets off an effect with a duration (`setEffect` in the match/lobby runtime, never the settings' ▶ and Test), Tools sends the *resting effect* once the duration is over:

1. not in a match (a lobby, a tournament page, a page with no match yet), or in a won match: `idle`;
2. else, somebody outside the room is up and an effect is on `other`: `other`;
3. else, with *Keep the player's effect between darts* on, the effect the turn started with when it is a settled effect and not the one ending;
4. else: `gameon`.

- The resting effect is picked as any effect is (`pickEffect`, random among several), and sent through `setEffect`, so *Don't restart a running effect* applies.
- Nothing is sent when there is no such effect, or when the lights already show it (same request key).
- Any effect sent meanwhile cancels the return. An effect that would be sent again but isn't (*Don't restart a running effect*) starts its duration again.
- Leaving the page cancels it (before `idle` is sent, as today), and so does WLED starting on a page.

**In the dialog** the duration is a number field in seconds (`AppNumberInput`), 0 meaning "until the next effect" (an emptied field goes back to its number when it is left, so 0 is how it is said). When the set has no resting light, the field warns that nothing can be gone back to.

**In the list** an effect's line says its duration (`· 5 s`).

**In a CSV line** a field `d:<seconds>` among the triggers sets it (`180;PRESET;http://192.168.0.69;3;180;d:5`), which is how darts-hub's `ps|3|5` moves over. `d:` can't be a trigger: triggers never hold a colon.

### 3. Colour & effect, without a preset

A fourth effect type in the dialog, first and the default for a new effect: *Colour & effect*.

- **Fields:** the WLED address (as the preset type's), the effect (the device's own list, `/json/eff`, *Solid* first), the colour (a row of swatches and a picker for any other), the palette (`/json/pal`, *Default* first), speed and intensity (0–255, 128; shown when the effect isn't *Solid*). No brightness: WLED's is its master brightness, one for every effect, so a look's would stay for every effect after it; a darker colour dims a look (final review).
- **The device's lists are read through the background** (`wledDevices`, which gains `/json/pal`). A device that can't be read offers *Solid*, *Blink* and *Breathe*, whose ids (0, 1, 2) have never moved.
- **Stored as a JSON API effect.** `type: API`, `url` the device's `/json/state`, `json_api` the state to send, and `look?: IWledLook` (effect id and name, colour, palette, speed, intensity, and a brightness the editor no longer sets but keeps where a look has one) to open it in this editor again. 3.4.0 reads it as the JSON API effect it is and sends the same JSON.
- **The state sent:** `{"on":true,["bri":B,]"seg":{"fx":F,"col":[[r,g,b]],"pal":P,"sx":S,"ix":I,"frz":false}}`. `seg` as an object without `id` applies to the device's selected segments, as WLED's own colour picker does (`json.cpp` `deserializeState`). Setting `fx` ends a running playlist (`deserializeSegment`), so a pack animation in progress gives way.
- **Opening one in the dialog:** a JSON API effect with a `look` opens on *Colour & effect*. Switching it to *JSON API* shows the JSON it sends; saving it from there drops the `look`.
- **In the list** its line shows a dot in its colour and the effect's name.

### 4. The key moments

A section above the effects library, for the set being viewed: *Key moments*. One row each for:

| Moment | Trigger |
|---|---|
| Resting light | `gameon` |
| 180 | `180` |
| Bust | `busted` |
| Leg won | `gameshot` |
| Match won | `matchshot` |
| Takeout | `takeout` |
| After the match | `idle` |

- A row shows the effects whose triggers include exactly that trigger (switched-off ones dimmed), each with ▶ and its duration, and a quiet button: *Set* when there is none, *Edit* for one (opening its dialog), *Add* for another.
- *Set* and *Add* open the effect dialog with that trigger already in, the type *Colour & effect* and the address from *Your WLED*.
- Without a resting light, its row says what that means: every effect stays on until the next one.
- The library below stays as it is, for everything else (scores, ranges, player names, combinations).

### 5. Starter set for rings and strips

One click puts a working set together: *Starter set*, from the *Add* menu, from the empty list, and from the resting light's row while there is none.

- **Needs** *Your WLED* answering; it reads the device's effect names and finds each effect's id by name, as the packs do (`deviceEffects`). A name the device lacks becomes *Solid*. A device whose list of effects didn't come counts as one that didn't answer, and no set is made: it would be six *Solid* effects (final review).
- **Puts nothing on the device**: every effect is a *Colour & effect*, so any WLED version with any LED count works, matrices included.
- **The effects:**

  | Name | Trigger | Look | Duration |
  |---|---|---|---|
  | Resting light | `gameon` | Solid, warm white | — |
  | 180 | `180` | Rainbow | 6 s |
  | Bust | `busted` | Blink, red, fast | 3 s |
  | Leg won | `gameshot` | Chase, gold | 6 s |
  | Match won | `matchshot` | Fireworks | 10 s |
  | After the match | `idle` | Solid, warm white, dimmed (a quarter of the colour; the master brightness is never touched) | — |

  Names in the language the user has at the time. No takeout effect: pulling the darts would cut a win's effect short (darts-wled's users asked for exactly that to stop).
- **A set of its own**, named after it and numbered when taken, added as the packs add theirs (`addLibrarySet`): it plays at once only when the set in use has no effects; otherwise *Use this set* switches to it. The set in use never changes on its own, and neither does WLED's switch: while WLED is switched off on its card, the notification says the set is in place and that WLED has to be switched on there for it to play (final review).

### 6. Sending: feedback, and Safari

- **The settings' ▶ and Test say when an effect didn't arrive.** `tryEffect` returns whether the request went out and something answered (a `no-cors` fetch resolves on any answer and rejects when nothing answers or the browser blocks it). A failure is said in a notification with the likely causes, and Chrome's permission hint when it applies. Success says nothing more: the lights show it.
- **Safari sends `http://` effects through the background.** On Safari (`isSafari()`), an effect whose address starts with `http://` goes to the background (`wled:send`), which fetches it with the same method, body and `no-cors` mode and a 5 s timeout. `https://` effects stay in the content script, so a working https relay (#231's workaround) keeps working. Chrome and Firefox don't change.

### Also

- **New installs start with no WLED effects.** `defaultConfig.wledFx.effects` becomes `[]`. Only a config that doesn't exist yet takes defaults, so no existing setup changes; the empty list then offers the starter set.
- **i18n:** every new text in en, de and nl, Chrome's own words where the card quotes Chrome.
- **README** (WLED section) and **CHANGELOG** (`[Unreleased]`) describe all of it, and the troubleshooting list gains Chrome's permission, `.local` names, and Safari.

## Compatibility

1. A 3.4.0 config plays exactly as before. Every new field (`device`, `duration`, `look`) is optional; absent is the old behaviour. No migration, no `CONFIG_VERSION` change.
2. Effects saved by 3.5.0 still play in 3.4.0: *Colour & effect* is a JSON API effect, and `duration` and `look` are ignored there (the effect then plays until the next one, as 3.4.0 does).
3. Editing an effect keeps its `duration` and `look` (today's `saveEffect` rebuilds the object from known fields and must learn the new ones).
4. Chrome and Firefox send effects exactly as now. Safari changes only for `http://` effects, which don't arrive today.
5. Nothing changes which set plays, or any effect, without the user doing it.
6. No new permission, host permission, match pattern or CSP: the background already fetches LAN devices for previews and packs. Check the built manifests against 3.4.0's.
7. Settings export and import carry the new fields, as they carry all of `wledFx`.

## Non-goals

- **Scanning the network for WLEDs.** A browser can't learn its own subnet, and probing hundreds of addresses would ask Chrome's local-network permission for each page and look like a port scan to store reviewers.
- **A resting light nobody chose.** Tools never plays a default light of its own; the starter set and *Set* create a real `gameon` effect.
- **A wizard dialog.** *Your WLED*, *Key moments* and the starter set are the guided path, inline.
- **Per-seat colours (#270), board stop/start, sleep timers, several WLEDs per effect.** Each is its own request.
- **Changing how Chrome and Firefox send effects**, such as through the background: a service worker can't show Chrome's permission prompt, so working setups could go dark.

## Rulings

Made without the user, for review:

1. `gameon` keeps its name as a trigger; only the UI calls it *Resting light*. Renaming the trigger would break every config.
2. Durations are per effect, with no global default (darts-wled's `-DU`): one number for every effect would cut a match win as short as a bust.
3. The return after a duration follows what a dart without an effect brings (rules 1–4 above). A won match rests on `idle`, even while `other` would apply: the match is over.
4. *Colour & effect* is stored as a JSON API effect plus `look`, not as a new `WledType`, so 3.4.0 (another device, an export, a rollback) sends it unchanged.
5. `seg` without `id`: the device's selected segments, as WLED's own UI; not segment 0 alone, not every segment.
6. *Colour & effect* has no brightness (final review; first a choice of five, *unchanged* first): WLED's brightness is global, so a per-effect choice dims everything after it. A look stored with one keeps it.
7. No animated preview for *Colour & effect*: a dot in its colour and the effect's name.
8. The starter set: the six effects above, no takeout, made from device effect names with *Solid* as fallback, as a set of its own.
9. *Your WLED* doesn't save a guessed address; it saves only what the user types.
10. Moving effects to a new address is offered, never done on its own.
11. Safari's background route is for `http://` only, and isn't verified on a device (no iOS test in this session).
12. New installs start empty instead of with the three sample effects.
13. Key moments: the seven rows above; scores, ranges, names and combinations stay in the library.
