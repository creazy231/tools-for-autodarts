# WLED, simpler to set up and use: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Tools' WLED settable in two minutes without presets (Your WLED, resting light and durations, Colour & effect, key moments, starter set, send feedback), while every 3.4.0 config plays exactly as before.

**Architecture:** Pure logic goes into small `utils/wled-*.ts` modules tested headlessly with `node:test` under tsx; the match/lobby runtime (`entrypoints/match.content/wled.ts`) gains durations and a send outcome and is tested through its own game-data watcher with a recorded `fetch`; the settings get three new components (`DeviceCard`, `LookFields`, `KeyMoments`) wired into `components/Settings/Wled.vue`. New config fields are optional; no migration.

**Tech Stack:** Vue 3 SFCs (`<script setup lang="ts">`, WXT auto-imports), TypeScript, TailwindCSS, WXT, Node 22 `node:test` + tsx + linkedom for tests.

**Spec:** `docs/superpowers/specs/2026-10-21-wled-simpler-design.md` (read it before any task).

## Global Constraints

- **Where:** the worktree `WT=/Volumes/WD_BLACK/PROJECTS/Autodarts/autodarts-tools-wxt-wled-simpler`, branch `feat/wled-simpler`. Never edit, build in or run `yarn dev` in the main checkout `/Volumes/WD_BLACK/PROJECTS/Autodarts/autodarts-tools-wxt`: the user's `yarn dev` watches it. Never run `yarn dev` in the worktree either.
- **Tests:** `T=/private/tmp/claude-501/-Volumes-WD-BLACK-PROJECTS-Autodarts-autodarts-tools-wxt/d62b0c09-2005-48fd-85b7-b54ac1bc9cdd/scratchpad/wled-simpler-tests` (outside the repo; not committed). It holds `setup.mts` (stubs WXT's `storage`, `browser`, `Audio` for pure modules), `runtime-setup.mts` (in-memory storage whose watchers fire, linkedom `window`/`document`, `localStorage`, `goTo(url)`, a recorded `fetch` exported as `sent`), `frames.mts` (`frame({...})`, `T20`, `S5`, `S1`, `sleep`, `MATCH_ID`) and a `node_modules` symlink to the worktree's. A test file imports `./setup.mts` or `./runtime-setup.mts` first, then repo modules with `await import("@/…")`. Run one: `cd $WT && perl -e 'alarm 120; exec @ARGV' node --import tsx --test $T/<file>.test.mts`. Run all: `cd $WT && perl -e 'alarm 600; exec @ARGV' node --import tsx --test $T/*.test.mts`.
- **Checks before every commit:** `yarn -s compile` shows at most the 12 errors of `/private/tmp/claude-501/-Volumes-WD-BLACK-PROJECTS-Autodarts-autodarts-tools-wxt/d62b0c09-2005-48fd-85b7-b54ac1bc9cdd/scratchpad/baseline-compile.txt`, none in a file the task touched beyond those lines; `yarn lint` (lints what changed since HEAD, prints only problems the change adds) prints nothing; `yarn i18n:check` prints `i18n: all good.`
- **Compatibility (spec, *Compatibility*):** every new field (`wledFx.device`, `IWled.duration`, `IWled.look`) is optional and absent means 3.4.0's behaviour; no config migration, no `CONFIG_VERSION` change; Chrome and Firefox send effects from the content script exactly as now; nothing changes which set plays or any effect without a user action; no manifest, permission or host-permission change (`wxt.config.ts` stays as it is).
- **Text (CLAUDE.md, *Translations*):** every string a person reads comes from `t()`, in en, de and nl in the same change, in `locales/{en,de,nl}/wled.ts` (or `triggers.ts`); German *du*, Dutch *je*; the site's own words (`yarn i18n:site "<words>"`) and `locales/GLOSSARY.md`; a German or Dutch label that is rightly the English goes in `locales/same-as-english.json`; language-neutral examples (`192.168.0.69`) are hoisted into a named `const`.
- **Chrome's own words** for its permission (read from Chrome 155's locale files): en *Site settings* › *Local network* › *Allow*, prompt line *Access other devices on your local network*; de *Website-Einstellungen* › *Lokales Netzwerk* › *Zulassen*, *Zugriff auf andere Geräte in deinem lokalen Netzwerk*; nl *Site-instellingen* › *Lokaal netwerk* › *Toestaan*, *Toegang tot andere apparaten in je lokale netwerk*.
- **Settings design language** (memory *settings-design-language*, spec `docs/superpowers/specs/2026-09-25-sound-and-light-libraries-redesign-design.md`): build from the existing parts (`OptionRow`, `LibrarySection`, `LibraryItem`, `PlayButton`, `AppInput`, `AppSelect`, `AppNumberInput`, `AppSlider` with `:autofocus="false"`, `AppButton`, `AppAlert`); one blue (`type="primary"`) button per screen, which stays the library's **Add** (the empty list's first button is the exception, as today); colour only for on/playing (a look's colour dot is its content, not status); sections titled with `adt-section-title`; check 390 px width.
- **Vue:** template first, then `<script setup lang="ts">`; inside it imports (external, then internal), constants, refs, computed, lifecycle/watchers, methods. Don't import auto-imported APIs (Vue, VueUse, WXT `browser`/`storage`, composables, `useI18n`).
- **Comments:** match the surrounding code: a JSDoc line or two on each exported function saying what it gives back and why it is shaped so; no comments restating code.
- **Commits:** one per task (or as the task says), message `feat(wled): …` / `docs: …`, ending with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **A 3.4.0 config opened in the 3.5.0 settings writes nothing** until the user types or clicks: *Your WLED* shows a guessed address without saving it, no effect is rewritten, no set changes. (Task 8 pins the save rule in `nextDevice`; Task 13 checks it in a browser.)
2. **Addresses as people type them** (`192.168.0.69`, `192.168.0.69:8080`, `http://WLED.local/`, with spaces) count as the same device wherever origins are compared, and moving effects keeps paths, queries and ports. (Task 6 tests.)
3. **A duration racing the game:** a newer effect cancels the return; the same effect again (not re-sent under *Don't restart a running effect*) restarts it; leaving the page cancels it. (Task 3 runtime tests C, F.)
4. **A WLED that can't be read** (off, wrong address) while editing a *Colour & effect* or making the starter set never yields a broken effect: basic effects only, or a clear message. (Tasks 7, 9, 11.)
5. **Effects made by 3.5.0 played by 3.4.0** send the same request: a *Colour & effect* is a JSON API effect whose `json_api` is the state. (Task 2 test `a look effect is a JSON API effect 3.4.0 sends unchanged`.)

---

### Task 1: Config fields and empty defaults

**Files:**
- Modify: `utils/storage.ts` (`IWled`, `IConfig.wledFx`, `defaultConfig.wledFx.effects`)
- Test: `$T/storage.test.mts`

**Interfaces:**
- Produces:
  ```ts
  export interface IWledLook {
    fx: number;          // the device's effect id for fxName when the look was made
    fxName: string;      // its name in /json/eff: ids move between WLED versions, names don't
    color: [number, number, number];
    palette: number;
    speed: number;       // 0–255
    intensity: number;   // 0–255
    brightness?: number; // 1–255; absent leaves the device's brightness as it is
  }
  // IWled gains:  duration?: number;  look?: IWledLook;
  // IConfig["wledFx"] gains:  device?: string;
  ```

- [ ] **Step 1: Write the failing test** `$T/storage.test.mts`

```ts
import "./setup.mts";
import { test } from "node:test";
import assert from "node:assert/strict";

const { defaultConfig } = await import("@/utils/storage");

test("a new install starts with no WLED effects, its other defaults unchanged", () => {
  assert.deepEqual(defaultConfig.wledFx.effects, []);
  assert.equal(defaultConfig.wledFx.enabled, false);
  assert.equal(defaultConfig.wledFx.onlyOnce, true);
  assert.equal("device" in defaultConfig.wledFx, false);
});
```

- [ ] **Step 2: Run it:** expect FAIL (the three sample effects).
- [ ] **Step 3: Implement:** add `IWledLook`, the two optional `IWled` fields and `wledFx.device?` with JSDoc (duration: "Seconds the effect shows before the resting effect comes back; absent or 0 plays until the next effect, as before 3.5"; device: "The user's WLED as typed in *Your WLED*; absent until typed. Effects keep their own addresses."); set `defaultConfig.wledFx.effects` to `[]`.
- [ ] **Step 4: Run the test:** PASS. Run the checks (compile, lint, i18n).
- [ ] **Step 5: Commit** `feat(wled): optional device, duration and look fields; new installs start without sample effects`

---

### Task 2: Looks (Colour & effect as a JSON API effect)

**Files:**
- Create: `utils/wled-look.ts`
- Test: `$T/look.test.mts`

**Interfaces:**
- Consumes: `IWled`, `IWledLook`, `WledType` (Task 1); `deviceOrigin` and `type Rgb` from `utils/wled-preview.ts`.
- Produces:
  ```ts
  export const WARM_WHITE: Rgb;                       // [255, 172, 89]
  export const LOOK_SWATCHES: readonly { id: SwatchId; rgb: Rgb }[];
  export type SwatchId = "warmWhite" | "white" | "red" | "orange" | "yellow" | "green" | "cyan" | "blue" | "purple" | "pink";
  export const BASIC_EFFECTS: readonly { id: number; name: string }[];   // Solid 0, Blink 1, Breathe 2
  export const BRIGHTNESS_CHOICES: readonly (number | undefined)[];      // [undefined, 64, 128, 191, 255]
  export const DEFAULT_LOOK: IWledLook;   // { fx: 0, fxName: "Solid", color: WARM_WHITE, palette: 0, speed: 128, intensity: 128 }
  export function lookState(look: IWledLook): string;
  export function lookEffect(look: IWledLook, address: string, base: { name: string; triggers: string[]; enabled?: boolean; duration?: number }): IWled;
  export function lookOf(effect: IWled): IWledLook | undefined;
  export function effectIdByName(names: readonly string[], name: string): number | undefined;
  ```
  Swatch colours: warmWhite `[255,172,89]`, white `[255,255,255]`, red `[255,0,0]`, orange `[255,96,0]`, yellow `[255,200,0]`, green `[0,255,0]`, cyan `[0,255,255]`, blue `[0,0,255]`, purple `[128,0,255]`, pink `[255,0,128]`.

- [ ] **Step 1: Write the failing tests** `$T/look.test.mts`

```ts
import "./setup.mts";
import { test } from "node:test";
import assert from "node:assert/strict";

const look = await import("@/utils/wled-look");
const { WledType } = await import("@/utils/storage");
const { wledRequest } = await import("@/utils/wled-request");

test("lookState: the default look, brightness left alone", () => {
  assert.equal(look.lookState(look.DEFAULT_LOOK), '{"on":true,"seg":{"fx":0,"col":[[255,172,89]],"pal":0,"sx":128,"ix":128,"frz":false}}');
});

test("lookState: brightness goes first, then the segment", () => {
  const red = { fx: 1, fxName: "Blink", color: [ 255, 0, 0 ] as [number, number, number], palette: 0, speed: 230, intensity: 128, brightness: 128 };
  assert.equal(look.lookState(red), '{"on":true,"bri":128,"seg":{"fx":1,"col":[[255,0,0]],"pal":0,"sx":230,"ix":128,"frz":false}}');
});

test("lookEffect: a JSON API effect on the device's /json/state", () => {
  const effect = look.lookEffect(look.DEFAULT_LOOK, " 192.168.0.69 ", { name: "Rest", triggers: [ "gameon" ] });
  assert.equal(effect.type, WledType.API);
  assert.equal(effect.url, "http://192.168.0.69/json/state");
  assert.equal(effect.json_api, look.lookState(look.DEFAULT_LOOK));
  assert.equal(effect.preset, "0");
  assert.equal(effect.enabled, true);
  assert.deepEqual(effect.look, look.DEFAULT_LOOK);
  assert.equal("duration" in effect, false);
  assert.equal(look.lookEffect(look.DEFAULT_LOOK, "http://wled.local/", { name: "x", triggers: [], duration: 5 }).url, "http://wled.local/json/state");
  assert.equal(look.lookEffect(look.DEFAULT_LOOK, "wled.local", { name: "x", triggers: [], duration: 5 }).duration, 5);
  assert.equal("duration" in look.lookEffect(look.DEFAULT_LOOK, "wled.local", { name: "x", triggers: [], duration: 0 }), false);
});

test("a look effect is a JSON API effect 3.4.0 sends unchanged", () => {
  const effect = look.lookEffect(look.DEFAULT_LOOK, "192.168.0.69", { name: "Rest", triggers: [ "gameon" ] });
  const request = wledRequest(effect, "");
  assert.equal(request.url, "http://192.168.0.69/json/state");
  assert.equal(request.init.method, "POST");
  assert.equal(request.init.body, look.lookState(look.DEFAULT_LOOK));
});

test("lookOf: only a JSON API effect whose JSON is still its look's", () => {
  const effect = look.lookEffect(look.DEFAULT_LOOK, "192.168.0.69", { name: "Rest", triggers: [ "gameon" ] });
  assert.deepEqual(look.lookOf(effect), look.DEFAULT_LOOK);
  assert.equal(look.lookOf({ ...effect, json_api: '{"on":false}' }), undefined);
  assert.equal(look.lookOf({ ...effect, type: WledType.URL }), undefined);
  const { look: _, ...plain } = effect;
  assert.equal(look.lookOf(plain), undefined);
  assert.equal(look.lookOf({ ...effect, look: { ...look.DEFAULT_LOOK, color: [ 1, 2 ] as any } }), undefined);
});

test("effectIdByName: by the device's own names", () => {
  assert.equal(look.effectIdByName([ "Solid", "Blink", "Rainbow" ], "Rainbow"), 2);
  assert.equal(look.effectIdByName([ "Solid" ], "Fireworks"), undefined);
});

test("the basic effects and brightness choices", () => {
  assert.deepEqual(look.BASIC_EFFECTS.map(e => [ e.id, e.name ]), [ [ 0, "Solid" ], [ 1, "Blink" ], [ 2, "Breathe" ] ]);
  assert.deepEqual(look.BRIGHTNESS_CHOICES, [ undefined, 64, 128, 191, 255 ]);
  assert.equal(look.LOOK_SWATCHES.length, 10);
  assert.deepEqual(look.LOOK_SWATCHES[0], { id: "warmWhite", rgb: [ 255, 172, 89 ] });
});
```

- [ ] **Step 2: Run:** FAIL (module missing).
- [ ] **Step 3: Implement `utils/wled-look.ts`.** `lookState` writes the keys in exactly the tested order (`on`, `bri` when set, `seg`: `fx`, `col`, `pal`, `sx`, `ix`, `frz`). `lookEffect` builds the url from `deviceOrigin(address) + "/json/state"`, copies `look`, omits `duration` unless it is > 0. `lookOf` validates the look's shape (integers in range, a 3-number colour) and that `json_api === lookState(look)`. JSDoc on `lookState` names why `seg` is an object without `id` (selected segments, as WLED's own colour picker; `json.cpp`) and that setting `fx` ends a running playlist.
- [ ] **Step 4: Run:** PASS; checks.
- [ ] **Step 5: Commit** `feat(wled): looks, a colour and a WLED effect sent as a JSON API effect`

---

### Task 3: Durations in the runtime

**Files:**
- Create: `utils/wled-duration.ts`
- Modify: `entrypoints/match.content/wled.ts` (`setEffect`, `processGameData`, `wledFx`, `wledFxOnRemove`; new `returnToRest`)
- Test: `$T/duration.test.mts`, `$T/runtime-durations.test.mts`

**Interfaces:**
- Consumes: `IWled.duration` (Task 1).
- Produces:
  ```ts
  export const MAX_DURATION_S = 600;
  export function durationMs(effect: Pick<IWled, "duration">): number;   // 0 when absent, not finite or ≤ 0; else min(duration, 600) * 1000
  export interface RestContext { inMatch: boolean; matchWon: boolean; playerUpHere: boolean; otherPresent: boolean; keepTurnEffect: boolean; turnEffectSettled: boolean }
  export type RestTarget = "idle" | "other" | "turn" | "gameon";
  export function restTarget(context: RestContext): RestTarget;
  ```
  Rules, in order (spec §2): `!inMatch || matchWon` → `"idle"`; `!playerUpHere && otherPresent` → `"other"`; `keepTurnEffect && turnEffectSettled` → `"turn"`; else `"gameon"`.

- [ ] **Step 1: Write the characterization test first** `$T/runtime-durations.test.mts`, scenario A only, and run it against the unchanged runtime: it must PASS before anything changes (it guards 3.4.0's behaviour).

```ts
import { sent } from "./runtime-setup.mts";
import { frame, S5, T20, sleep } from "./frames.mts";
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";

const runtime = await import("@/entrypoints/match.content/wled");
const { AutodartsToolsConfig, WledType } = await import("@/utils/storage");
const { AutodartsToolsGameData } = await import("@/utils/game-data-storage");

const fx = (name: string, preset: string, triggers: string[], duration?: number) =>
  ({ name, type: WledType.PRESET, url: "192.168.0.69", preset, json_api: "", enabled: true, triggers, ...(duration ? { duration } : {}) });
const PL = (url: string) => url.replace("http://192.168.0.69/win/PL=", "PL");
const urls = () => sent.map(s => PL(s.url));

async function start(effects: any[], extra: Record<string, unknown> = {}) {
  const config = await AutodartsToolsConfig.getValue();
  config.wledFx = { enabled: true, onlyOnce: true, effects, ...extra };
  await AutodartsToolsConfig.setValue(config);
  await AutodartsToolsGameData.setValue(frame({ who: 0, darts: [] }));
  await runtime.wledFx();
  await sleep(350);
}
async function play(...frames: any[]) {
  for (const next of frames) { await AutodartsToolsGameData.setValue(next); await sleep(350); }
}
beforeEach(() => { sent.length = 0; });
afterEach(async () => { runtime.wledFxOnRemove(); await sleep(50); });

test("A: without durations, 3.4.0's sequence", async () => {
  await start([ fx("rest", "1", [ "gameon" ]), fx("max", "2", [ "180" ]) ]);
  await play(frame({ who: 0, darts: [ T20 ], points: 60 }), frame({ who: 0, darts: [ T20, T20 ], points: 120 }),
    frame({ who: 0, darts: [ T20, T20, T20 ], points: 180 }), frame({ who: 1, darts: [] }), frame({ who: 1, darts: [ S5 ], points: 5 }));
  assert.deepEqual(urls(), [ "PL1", "PL2", "PL1" ]);
});
```

- [ ] **Step 2: Add the failing scenarios** (same file), each with the helpers above:
  - **B** `a 180 with a duration goes back to the resting light`: effects `rest` PL1 `gameon`, `max` PL2 `180` duration `0.4`. Play the three T20 frames (points 60/120/180), then `sleep(700)` without a new frame. Expect `urls()` `["PL1","PL2","PL1"]`, and the third request's `at` minus the second's between 300 and 800.
  - **C** `a newer effect cancels the return; the same effect again restarts it`: `rest` PL1 `gameon`, `t20` PL3 `t20` duration `0.5`, `max` PL2 `180`. Play T20 (60), T20 (120), T20 (180) 350 ms apart, then `sleep(900)`. Expect `["PL1","PL3","PL2"]` and nothing after the 180.
  - **D** `no resting effect, nothing to go back to`: only `max` PL2 `180` duration `0.3`. Play the three T20 frames, `sleep(600)`. Expect `["PL2"]`.
  - **E** `a won match rests on idle`: `rest` PL1 `gameon`, `win` PL4 `matchshot` duration `0.3`, `after` PL5 `idle`. Play `frame({ who: 0, darts: [ T20 ], points: 60, gameWinner: 0, winner: 0 })`, `sleep(600)`. Expect the last two `["PL4","PL5"]`.
  - **F** `leaving the page cancels the return`: `rest` PL1 `gameon`, `max` PL2 `180` duration `0.5`, `after` PL5 `idle`. Play the three T20 frames, call `runtime.wledFxOnRemove()` right after the 180 frame's `sleep(350)`, then `sleep(800)`. Expect `["PL1","PL2","PL5"]` (afterEach's second teardown sends nothing new: PL5 is showing).
  - **G** `with Keep the player's effect between darts, the turn's effect comes back`: `rest` PL1 `gameon`, `anna` PL6 `anna`, `t20` PL3 `t20` duration `0.3`; extra `{ keepTurnEffect: true }`. Play `frame({ who: 0, darts: [ T20 ], points: 60 })`, `sleep(600)`. Expect `["PL6","PL3","PL6"]`.
- [ ] **Step 3: Run:** A passes, B–G fail.
- [ ] **Step 4: Write the failing unit tests** `$T/duration.test.mts`

```ts
import "./setup.mts";
import { test } from "node:test";
import assert from "node:assert/strict";

const { durationMs, restTarget, MAX_DURATION_S } = await import("@/utils/wled-duration");

test("durationMs", () => {
  assert.equal(durationMs({}), 0);
  assert.equal(durationMs({ duration: 0 }), 0);
  assert.equal(durationMs({ duration: -3 }), 0);
  assert.equal(durationMs({ duration: Number.NaN }), 0);
  assert.equal(durationMs({ duration: 2.5 }), 2500);
  assert.equal(durationMs({ duration: 10_000 }), MAX_DURATION_S * 1000);
});

const base = { inMatch: true, matchWon: false, playerUpHere: true, otherPresent: false, keepTurnEffect: false, turnEffectSettled: false };
test("restTarget, in order", () => {
  assert.equal(restTarget({ ...base, inMatch: false, playerUpHere: false, otherPresent: true }), "idle");
  assert.equal(restTarget({ ...base, matchWon: true, playerUpHere: false, otherPresent: true }), "idle");
  assert.equal(restTarget({ ...base, playerUpHere: false, otherPresent: true, keepTurnEffect: true, turnEffectSettled: true }), "other");
  assert.equal(restTarget({ ...base, playerUpHere: false, otherPresent: false }), "gameon");
  assert.equal(restTarget({ ...base, keepTurnEffect: true, turnEffectSettled: true }), "turn");
  assert.equal(restTarget({ ...base, keepTurnEffect: true, turnEffectSettled: false }), "gameon");
  assert.equal(restTarget(base), "gameon");
});
```

- [ ] **Step 5: Implement `utils/wled-duration.ts`**, run `duration.test.mts`: PASS.
- [ ] **Step 6: Implement the runtime part** in `entrypoints/match.content/wled.ts`:
  - module state `returnTimer` (a timeout handle), `restInMatch` (a match frame was acted on, on this page), `lastMatchWon`;
  - `processGameData` sets `restInMatch = true` and `lastMatchWon = (match.winner ?? -1) >= 0` for every match frame it acts on (after the no-match/no-turn return);
  - `setEffect(effect, wait)`: clear `returnTimer` first; when *Don't restart a running effect* skips the send, still start the effect's duration again; after sending, start it when `durationMs(effect) > 0`, calling `returnToRest()` when it ends;
  - `returnToRest()`: does nothing when WLED is off; builds the `RestContext` (`inMatch` is `restInMatch` and not a lobby or tournament page; `otherPresent` is `isTriggerPresent("other")`; `turnEffectSettled` is a settled turn effect (`turnEffect?.effect` not a string) whose request key isn't `lastRequest`); for `"turn"` sends that effect, otherwise `pickEffect(target)`; sends nothing when there is none or its request key equals `lastRequest`; sends through `setEffect`;
  - `wledFx()` and `wledFxOnRemove()` clear `returnTimer` (the latter before sending `idle`) and reset `restInMatch`/`lastMatchWon`.
  - The settings' `tryEffect` never starts a duration.
- [ ] **Step 7: Run both files:** all PASS. Checks.
- [ ] **Step 8: Commit** `feat(wled): an effect's duration, after which the resting effect comes back`

---

### Task 4: Send outcome, and Safari's `http://` through the background

**Files:**
- Create: `utils/wled-send.ts`
- Modify: `entrypoints/match.content/wled.ts` (`send`, `tryEffect`; new export `sendWledRequest`), `entrypoints/background.ts` (`wled:send`)
- Test: `$T/send.test.mts`, `$T/runtime-send.test.mts`

**Interfaces:**
- Consumes: `WledRequest` (`utils/wled-request.ts`), `isSafari` (`utils/helpers.ts`).
- Produces:
  ```ts
  // utils/wled-send.ts
  export type SendOutcome = { ok: true } | { ok: false; error: "timeout" | "network" };
  export const SEND_TIMEOUT_MS = 5000;
  export interface WledSendMessage { type: "wled:send"; url: string; method: string; body?: string; contentType?: string }
  export function viaBackground(url: string, safari: boolean): boolean;   // safari && url starts with "http://" (any case)
  export function sendMessageFor(request: WledRequest): WledSendMessage;
  export async function sendFromBackground(message: WledSendMessage, fetchImpl?: typeof fetch, timeoutMs?: number): Promise<SendOutcome>;
  // entrypoints/match.content/wled.ts
  export async function sendWledRequest(request: WledRequest): Promise<SendOutcome>;
  export async function tryEffect(effect: IWled, player: string): Promise<SendOutcome>;   // was Promise<void>
  ```
  `sendFromBackground` fetches `message.url` with `{ method, body, mode: "no-cors", cache: "no-cache", credentials: "omit", headers: contentType ? { "Content-Type": contentType } : undefined, signal }`; an abort after `timeoutMs` is `"timeout"`, any other rejection `"network"`, any answer `{ ok: true }`. `sendWledRequest` goes to the background (`browser.runtime.sendMessage(sendMessageFor(request))`, a missing/odd answer counts as `"network"`) when `viaBackground(request.url, isSafari())`, else fetches in the content script with the same timeout. The game path (`send`) stays fire-and-forget with the outcome ignored.

- [ ] **Step 1: Write the failing unit tests** `$T/send.test.mts`: `viaBackground` (`("http://192.168.0.69/x", true)` true; `("HTTP://a", true)` true; `("https://relay:3000/t", true)` false; `("http://a", false)` false); `sendMessageFor` of a JSON API request carries `method: "POST"`, the body and `contentType: "application/json"`, of a URL effect `method: "GET"` and no body; `sendFromBackground` with a fetch stub that resolves → `{ ok: true }` and saw `mode: "no-cors"`, `credentials: "omit"`, `cache: "no-cache"`; one that rejects `new TypeError("Failed to fetch")` → `{ ok: false, error: "network" }`; one that never settles but rejects on `signal` abort, with `timeoutMs` 50 → `{ ok: false, error: "timeout" }`.
- [ ] **Step 2: Write the failing runtime tests** `$T/runtime-send.test.mts` (import `./runtime-setup.mts`): `tryEffect` resolves `{ ok: true }` and records one request when the recorded `fetch` answers; with `globalThis.fetch` replaced by one that rejects, `{ ok: false, error: "network" }`; with `navigator` redefined to a Safari user agent (`Object.defineProperty(globalThis, "navigator", { value: { userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15", platform: "MacIntel" }, configurable: true })`) and `browser.runtime.sendMessage` stubbed to record and answer `{ ok: true }`: an `http://` effect goes to `sendMessage` with `type: "wled:send"` and `fetch` records nothing; an `https://` effect is fetched and `sendMessage` isn't called. Restore `navigator` and `fetch` after each test.
- [ ] **Step 3: Run:** FAIL.
- [ ] **Step 4: Implement** `utils/wled-send.ts`, the runtime changes, and `if (message.type === "wled:send") return sendFromBackground(message);` in `entrypoints/background.ts` beside `wled:upload`, with a one-line comment (Safari blocks `http://` from the https page; the background isn't a page).
- [ ] **Step 5: Run** `send.test.mts`, `runtime-send.test.mts`, `runtime-durations.test.mts`: PASS. `yarn build` succeeds (the background bundle stays free of DOM code). Checks.
- [ ] **Step 6: Commit** `feat(wled): say whether a tried effect arrived; Safari sends http:// effects from the background`

---

### Task 5: CSV import out of the panel, with durations

**Files:**
- Create: `utils/wled-csv.ts`
- Modify: `components/Settings/Wled.vue` (`parseCSV`/`processCSV`/`csvImportPlaceholder` use the module), `locales/{en,de,nl}/wled.ts` (`csv.errors.duration` new; `csv.errors.type` lists PRESET)
- Test: `$T/csv.test.mts`

**Interfaces:**
- Produces:
  ```ts
  export type CsvError = "wled.csv.errors.fields" | "wled.csv.errors.type" | "wled.csv.errors.url" | "wled.csv.errors.duration";
  export type CsvResult = { ok: true; effects: IWled[] } | { ok: false; key: CsvError; line: string };
  export function parseWledCsv(text: string): CsvResult;
  ```
  As today's `parseCSV` (`components/Settings/Wled.vue:553`): blank lines skipped, fields split on `;` and trimmed, empty fields dropped, `[name];TYPE;url[;preset|json];triggers…`. New: a field matching `/^d:/i` is a duration, not a trigger: a number > 0 sets `duration`, `0` sets none, anything else is `wled.csv.errors.duration`. Triggers are lower-cased, as the dialog stores them. Effects come back in the text's order (the panel goes on putting each on top, as now).

- [ ] **Step 1: Write the failing tests** `$T/csv.test.mts`:
  - the README's five example lines (`README.md`, *CSV Import Format*) give five effects: names, types, urls, presets (`"0"` for URL/API), `json_api` (`{"on":true,"bri":40}` for the API line), `enabled: true`, triggers (`["takeout","busted"]` for the third), and none has `duration`;
  - `180;PRESET;http://192.168.0.69;3;180;d:5` → `duration: 5`, triggers `["180"]`; `D:2.5` → `2.5`; `d:0` → no `duration` key;
  - `Bust;URL;http://x/win&PL=7;BUSTED;Gameon` → triggers `["busted","gameon"]`;
  - `x;PRESET;http://x;3;180;d:abc` → `{ ok: false, key: "wled.csv.errors.duration", line: "x;PRESET;http://x;3;180;d:abc" }`;
  - `x;FOO;http://x;180` → type; `x;URL;wled.local;180` → url; `x;URL` → fields.
- [ ] **Step 2: Run:** FAIL.
- [ ] **Step 3: Implement** the module; `Wled.vue` imports it and keeps its notification and unshift; the format block gains `[;d:[seconds]]` on each line. Text: en `csv.errors.duration` "Line “{line}”: a duration is written d: and a number of seconds, such as d:5", `csv.errors.type` "Line “{line}”: Invalid type. Use “URL”, “PRESET” or “API”"; de/nl alike (keep each file's quote marks).
- [ ] **Step 4: Run:** PASS. Checks.
- [ ] **Step 5: Commit** `feat(wled): CSV lines take a duration (d:5), and their triggers are stored lower case`

---

### Task 6: Addresses: the usual one, and moving effects to a new one

**Files:**
- Create: `utils/wled-address.ts`
- Modify: `components/Settings/Wled/PacksDialog.vue` (its `usualAddress` goes; it uses `config.wledFx.device` first, then `usualAddress(toRaw(fx))`)
- Test: `$T/address.test.mts`

**Interfaces:**
- Consumes: `deviceOrigin` (`utils/wled-preview.ts`), `listLibrarySets` (`utils/library-sets.ts`), `lookOf` (Task 2).
- Produces (`type WledFx = IConfig["wledFx"]`):
  ```ts
  export function hostOf(origin: string): string;                 // "http://192.168.0.69:8080" → "192.168.0.69:8080"
  export function usualAddress(section: WledFx): string;          // the origin most PRESET and look effects of all sets use, as a host; "" for none
  export function effectsAt(section: WledFx, address: string): number;     // effects of all sets whose deviceOrigin(url) is deviceOrigin(address)
  export function moveEffects(section: WledFx, from: string, to: string): WledFx;
  ```
  `moveEffects` changes only effects whose `deviceOrigin(url)` is `deviceOrigin(from)`, in `effects` and in every set's `effects`, and returns a new section (the input is untouched). A url with a scheme gets `deviceOrigin(to)` in place of its origin; a bare one (`192.168.0.69`) gets `hostOf(deviceOrigin(to))` in place of its host; the rest of the url stays character for character.

- [ ] **Step 1: Write the failing tests** `$T/address.test.mts`, on a section `{ enabled: true, onlyOnce: true, effects: [A, B, C], sets: [{ id: "default", name: "" }, { id: "s2", name: "Halloween", effects: [D] }], activeSet: "default" }` with A PRESET `192.168.0.12` preset 3, B URL `http://192.168.0.12/win&PL=4`, C API `http://ha.local:8123/api/webhook/x`, D look effect from `lookEffect(DEFAULT_LOOK, "192.168.0.12", …)`:
  - `usualAddress` → `"192.168.0.12"` (A and D count; B is a URL effect and C another origin);
  - `effectsAt(section, "http://192.168.0.12/")` → 3; `effectsAt(section, " 192.168.0.12 ")` → 3; `effectsAt(section, "ha.local:8123")` → 1;
  - `moveEffects(section, "192.168.0.12", "http://192.168.0.40")`: A.url `"192.168.0.40"`, B.url `"http://192.168.0.40/win&PL=4"`, C unchanged, D.url `"http://192.168.0.40/json/state"` in set `s2`, D's `json_api` and `look` unchanged; `structuredClone` of the input before equals the input after;
  - ports: an effect `http://192.168.0.12:8080/json` isn't moved from `192.168.0.12` (another origin), and moving `192.168.0.12:8080` → `192.168.0.40:81` makes it `http://192.168.0.40:81/json`;
  - `hostOf("http://wled.local")` → `"wled.local"`.
- [ ] **Step 2: Run:** FAIL.
- [ ] **Step 3: Implement**, then switch `PacksDialog.vue`'s prefill to `config.value?.wledFx.device?.trim() || usualAddress(toRaw(fx))`.
- [ ] **Step 4: Run:** PASS. Checks.
- [ ] **Step 5: Commit** `feat(wled): find the user's usual WLED, and move effects to a new address`

---

### Task 7: Reading the device: palettes, state, Chrome's permission, the test flash

**Files:**
- Modify: `utils/wled-device.ts` (`WledDevice.palettes`; `readState`)
- Create: `utils/local-network.ts`, `utils/wled-flash.ts`
- Test: `$T/device.test.mts`, `$T/local-network.test.mts`, `$T/flash.test.mts`

**Interfaces:**
- Consumes: `createDeviceReader` (existing), `wledRequest` and `WledRequest`, `SendOutcome` (Task 4), `WledType`.
- Produces:
  ```ts
  // utils/wled-device.ts
  // WledDevice gains: palettes: string[];   // /json/pal, [] when it didn't come
  // createDeviceReader(...) returns also: readState(address: string): Promise<Record<string, unknown> | undefined>  — /json/state, never remembered, the info timeout
  // utils/local-network.ts
  export type LocalNetworkState = "granted" | "denied" | "prompt" | "unknown";
  export async function localNetworkPermission(permissions?: Pick<Permissions, "query"> | undefined): Promise<LocalNetworkState>;   // default navigator.permissions; "local-network", then "local-network-access"
  export function isLocalAddress(address: string): boolean;
  // utils/wled-flash.ts
  export const FLASH_MS = 1500;
  export const FLASH_STATE = '{"on":true,"bri":255,"transition":0,"seg":{"fx":1,"sx":200,"col":[[255,255,255],[0,0,0]],"frz":false}}';
  export type FlashResult = { ok: true; restored: boolean } | { ok: false; error: "timeout" | "network" };
  export interface FlashDeps { readState(origin: string): Promise<Record<string, unknown> | undefined>; send(request: WledRequest): Promise<SendOutcome>; wait(ms: number): Promise<void> }
  export function restoreState(before: Record<string, unknown>): string | undefined;   // '{"ps":N}' for ps > 0; else {"on","bri","seg"} of what's there; undefined when none of them is
  export async function flashDevice(origin: string, deps: FlashDeps): Promise<FlashResult>;
  ```
  Both requests are `wledRequest` of a JSON API effect on `origin + "/json/state"`, so they travel as effects do. `flashDevice`: read the state, send `FLASH_STATE` (a failure ends it there, `{ ok: false, error }`), wait `FLASH_MS`, send `restoreState(before)` when there is one; `restored` says whether it was sent.

- [ ] **Step 1: Write the failing tests.**
  - `device.test.mts`: a reader from `createDeviceReader(read)` with `read` answering data URLs (`"data:application/json;base64," + Buffer.from(JSON.stringify(x)).toString("base64")`) for `/json/info` (`{ leds: { count: 60 } }`), `/presets.json` (`{}`), `/json/eff` (`["Solid","Blink"]`), `/json/pal` (`["Default","Party"]`): `loadDevice` gives `palettes: ["Default","Party"]`; with `/json/pal` answering `undefined` it gives `[]`; `readState("http://x")` gives the parsed `/json/state` and asks again on a second call (count the reads).
  - `local-network.test.mts`: query stub answering `{ state: "denied" }` for `local-network` → `"denied"`; throwing for `local-network` and answering `prompt` for `local-network-access` → `"prompt"`; both throwing → `"unknown"`; `undefined` permissions → `"unknown"`. `isLocalAddress`: true for `192.168.0.69`, `10.0.0.5`, `172.20.1.1`, `169.254.1.2`, `wled.local`, `http://wled-abc.local/`, `localhost`, `127.0.0.1`, `192.168.0.69:8080`; false for `172.32.0.1`, `example.com`, `https://8.8.8.8`, `""`.
  - `flash.test.mts`: with `deps` recording requests and waits: state `{ ps: 7, on: true, bri: 100 }` → requests' bodies `[FLASH_STATE, '{"ps":7}']`, both to `http://192.168.0.69/json/state`, one wait of 1500, result `{ ok: true, restored: true }`; state `{ ps: -1, on: false, bri: 80, seg: [{ id: 0, fx: 9 }] }` → second body `{"on":false,"bri":80,"seg":[{"id":0,"fx":9}]}`; state `undefined` → only the flash, `{ ok: true, restored: false }`; a send answering `{ ok: false, error: "network" }` → that result, one request, no wait; `restoreState({})` → `undefined`.
- [ ] **Step 2: Run:** FAIL.
- [ ] **Step 3: Implement** the three files (the default reader `wledDevices` gets `readState` from the same factory).
- [ ] **Step 4: Run:** PASS. Checks.
- [ ] **Step 5: Commit** `feat(wled): read a device's palettes and state, Chrome's local-network permission, and a test flash`

---

### Task 8: Your WLED (the card)

**Files:**
- Create: `components/Settings/Wled/DeviceCard.vue`, `utils/wled-device-card.ts`
- Modify: `components/Settings/Wled.vue` (mount the card under the intro sentence), `locales/{en,de,nl}/wled.ts` (`device.*`)
- Test: `$T/device-card.test.mts`

**Interfaces:**
- Consumes: `probeDevice` (`utils/wled-pack-catalog.ts`), `deviceSummary`'s `DeviceSummary`, `usualAddress`, `effectsAt`, `moveEffects`, `hostOf`, `deviceOrigin` (Task 6), `localNetworkPermission`, `isLocalAddress`, `flashDevice`, `wledDevices.readState` (Task 7), `sendWledRequest` (Task 4), `useConfig()`.
- Produces:
  ```ts
  // utils/wled-device-card.ts
  /** What to store after the field was edited to `typed`: the trimmed text, `undefined` to remove the field, `null` to leave the config as it is. */
  export function nextDevice(stored: string | undefined, typed: string): string | undefined | null;
  // DeviceCard.vue: no props, no emits; reads and writes config.wledFx.device through useConfig()
  ```
  `nextDevice`: `typed.trim()` equal to `stored` → `null`; empty with `stored` absent → `null`; empty with `stored` set → `undefined`; otherwise the trimmed text.

- [ ] **Step 1: Write the failing test** `$T/device-card.test.mts` for `nextDevice`: `(undefined, "")` null; `(undefined, "  ")` null; `("192.168.0.69", " 192.168.0.69 ")` null; `("192.168.0.69", "")` undefined; `(undefined, " 192.168.0.40 ")` `"192.168.0.40"`; `("a", "b")` `"b"`.
- [ ] **Step 2: Run:** FAIL. **Step 3:** implement `nextDevice`; PASS.
- [ ] **Step 4: Build the card.** A section with an `adt-section-title` *Your WLED* and one line saying what it is for; an `AppInput` (router icon, placeholder the const `ADDRESS_EXAMPLE = "192.168.0.69"`) showing `config.wledFx.device ?? usualAddress(…)`; a **Test** `AppButton` (default type, spinner while sending) beside it; under it an `aria-live` status line as `PackAddress.vue`'s (reading…, `{name} · WLED {version} · {size}` with a strip as `{count} LEDs` and a matrix as `W × H` via `sizeLabel`, nothing answered, not a WLED), then:
  - the result of the last Test (sent; or not sent, with the likely causes);
  - Chrome's permission line when `isLocalAddress` and `localNetworkPermission()` says `denied` (how to allow it, Chrome's words) or `prompt` (allow it when asked);
  - after the stored address changed from an address with `effectsAt > 0`: "{count} effects still go to {from}" and a button *Move them to {to}* that sets `config.wledFx = moveEffects(toRaw(config.wledFx), from, to)` and says so in a notification.
  The field saves with `nextDevice` from its own input handler, debounced 600 ms; nothing is written on mount or by a watcher. The probe runs 400 ms after typing stops, as the packs dialog's; an older probe's answer is dropped.
- [ ] **Step 5: Text** (en; de and nl alike): `device.title` "Your WLED"; `device.intro` "Type its address once: new effects, the starter set and the animation packs use it."; `device.label` "Address"; `device.test` "Test"; `device.reading` "Looking for your WLED …"; `device.found` "{name} · WLED {version} · {size}"; `device.leds` one "{count} LED" other "{count} LEDs"; `device.unreachable` "Nothing answered at {address}. Is your WLED switched on and on the same network as this device?"; `device.notWled` "{address} answered, but not as a WLED."; `device.sent` "Sent: your lights should flash for a moment."; `device.notSent` "It didn't arrive. Check the address, and that this device is on the same network as your WLED."; `device.permissionDenied` "Chrome keeps this page away from devices on your local network. Allow it: the icon left of the address › Site settings › Local network › Allow, then reload the page."; `device.permissionPrompt` "Chrome will ask whether play.autodarts.com may “Access other devices on your local network”. Allow it, or your lights stay dark."; `device.move` one "{count} effect still goes to {from}." other "{count} effects still go to {from}."; `device.moveButton` "Move them to {to}"; `device.moved` one "{count} effect now goes to {to}." other "{count} effects now go to {to}.".
- [ ] **Step 6: Checks**, all tests (`$T/*.test.mts`) PASS, `yarn build` succeeds.
- [ ] **Step 7: Commit** `feat(wled): Your WLED, typed once, with its status, a test and Chrome's permission`

---

### Task 9: The effect dialog: Colour & effect, duration, feedback

**Files:**
- Create: `components/Settings/Wled/LookFields.vue`
- Modify: `components/Settings/Wled.vue` (type picker, address prefill, duration field, save/edit keep `duration` and `look`, ▶/Test notification, list line), `locales/{en,de,nl}/wled.ts` (`type.options.look`, `type.hints.look`, `look.*`, `dialog.duration*`, `list.duration`, `notifications.notSent`)

**Interfaces:**
- Consumes: `DEFAULT_LOOK`, `LOOK_SWATCHES`, `BASIC_EFFECTS`, `BRIGHTNESS_CHOICES`, `lookEffect`, `lookOf` (Task 2); `wledDevices.loadDevice` with `effects` and `palettes` (Task 7); `tryEffect` returning `SendOutcome` (Task 4); `deviceOrigin`; `config.wledFx.device`.
- Produces:
  ```ts
  // LookFields.vue
  // props: { address: string }  (an origin, or "" when none is typed)
  // v-model: IWledLook
  ```
  The dialog's type is `"look" | WledType`; `"look"` is the first option and the default for a new effect. A JSON API effect for which `lookOf` gives a look opens as `"look"`.

- [ ] **Step 1: `LookFields.vue`.** Reads `wledDevices.loadDevice(address)` when the address is set (and again when it changes); offers the device's effects (`effects`, skipping empty names and `"RSVD"`, *Solid* first) or, when it can't be read, `BASIC_EFFECTS` with the line `look.fallback`; the colour as ten round swatch buttons (`aria-label` from `look.swatches.<id>`, `aria-pressed` on the chosen one) plus a native colour input (*Other colour*); the palette (`palettes`, or just *Default* = 0 when unread) and speed and intensity `AppSlider`s (`:autofocus="false"`, 0–255) when the effect isn't *Solid* (id 0); brightness as an `AppSelect` over `BRIGHTNESS_CHOICES` (*Unchanged*, 25 %, 50 %, 75 %, 100 %). Choosing an effect sets both `fx` and `fxName`.
- [ ] **Step 2: The dialog in `Wled.vue`.**
  - Type picker: `look`, `PRESET`, `URL`, `API` with `type.options.look` and `type.hints.look`.
  - The address field shows for `look` and `PRESET`; a new effect's address starts as `config.wledFx.device`.
  - Under the triggers: *Duration* (`AppNumberInput`, min 0, max 600, step 1, unit "s"), with `dialog.durationHint`, and `dialog.durationNoRest` as a warning when no effect in the viewed set has the trigger `gameon`.
  - Save: `look` → `lookEffect(look, url, { name, triggers, enabled, duration })`; other types as now plus `duration` only when > 0; an edited effect keeps its `enabled`; a type other than `look` drops `look`.
  - Edit: opens `look` with `lookOf(effect)` when it gives one, and the stored `duration`.
  - Switching the type from `look` to `API` fills the endpoint with `deviceOrigin(url) + "/json/state"` and the JSON with `lookState(look)`, so the user sees what it sends.
  - ▶ in a row and **Test**: `await tryEffect(…)`; on `{ ok: false }` `showNotification(t("wled.notifications.notSent"), "error")`.
  - The row's line: a look effect shows a 10 px dot in its colour and its `fxName`; any effect with a duration ends with ` · {n} s` (`list.duration`).
- [ ] **Step 3: Text** (en; de, nl alike): `type.options.look` "Colour & effect"; `type.hints.look` "Lights your WLED in a colour, with any of its own effects. No preset needed."; `look.effect` "Effect"; `look.color` "Colour"; `look.otherColor` "Other colour"; `look.palette` "Palette"; `look.speed` "Speed"; `look.intensity` "Intensity"; `look.brightness` "Brightness"; `look.unchanged` "Unchanged"; `look.fallback` "Your WLED couldn't be read, so only its basic effects are offered."; `look.swatches.{warmWhite,white,red,orange,yellow,green,cyan,blue,purple,pink}`; `dialog.duration` "Duration"; `dialog.durationHint` "0 plays until the next effect. Otherwise the resting light comes back after it."; `dialog.durationNoRest` "This set has no resting light (gameon), so there's nothing to come back to."; `list.duration` "{n} s"; `notifications.notSent` "The effect didn't arrive. Check the address in Your WLED, and Chrome's permission for your local network."
- [ ] **Step 4: Checks**, all tests PASS, `yarn build` succeeds.
- [ ] **Step 5: Commit** `feat(wled): Colour & effect without a preset, an effect's duration in the dialog, and a word when it didn't arrive`

---

### Task 10: Key moments

**Files:**
- Create: `utils/wled-moments.ts`, `components/Settings/Wled/KeyMoments.vue`
- Modify: `components/Settings/Wled.vue` (mount it between the set pills and the library; its local `triggerList` moves to the module; `openAddEffectModal` takes an optional trigger), `locales/{en,de,nl}/wled.ts` (`moments.*`), `locales/{en,de,nl}/triggers.ts` (`wled.gameon`)
- Test: `$T/moments.test.mts`

**Interfaces:**
- Produces:
  ```ts
  // utils/wled-moments.ts
  export type MomentId = "rest" | "max" | "bust" | "leg" | "match" | "takeout" | "after";
  export const MOMENTS: readonly { id: MomentId; trigger: string }[];   // rest gameon, max 180, bust busted, leg gameshot, match matchshot, takeout takeout, after idle
  export function triggerList(triggers: string | string[]): string[];  // moved from Wled.vue, unchanged
  export function momentEffects(effects: readonly IWled[], trigger: string): number[];   // indexes of effects whose triggers include exactly `trigger`
  // KeyMoments.vue
  // props: { effects: IWled[] }
  // emits: add [trigger: string], edit [index: number], play [index: number]
  ```

- [ ] **Step 1: Write the failing test** `$T/moments.test.mts`: `MOMENTS` order and triggers exactly as above; `momentEffects` on `[ {triggers:["gameon","takeout"]}, {triggers:"180\nbusted"}, {triggers:["range_100_180"]}, {triggers:["gameon"], enabled:false} ]` → gameon `[0,3]`, `180` `[1]`, `busted` `[1]`, `takeout` `[0]`, `gameshot` `[]` (a range never counts as `180`); `triggerList(" a \n\nb")` → `["a","b"]`.
- [ ] **Step 2: Run:** FAIL. **Step 3:** implement the module; PASS.
- [ ] **Step 4: `KeyMoments.vue`:** an `adt-section-title` *Key moments* and one line; a row per moment (title and description left as `OptionRow` does; right: the effects' names, switched-off ones at 45 %, each with a `PlayButton` and its duration, then one quiet `AppButton` size `sm`: *Set* with none, *Edit* with one (emits `edit` with its index), *Add another* with several). The resting light's row, while it has no effect, adds `moments.noRest` as a warning line. `Wled.vue`: `@add` opens the effect dialog new, type `look`, triggers `[trigger]`; `@edit` its `editEffect`; `@play` its `sendEffect`.
- [ ] **Step 5: Text** (en; de, nl alike): `moments.title` "Key moments"; `moments.intro` "The moments most lights are set up for. Everything else is in the list below."; `moments.rest.title` "Resting light"; `moments.rest.description` "In normal play: at the start of each turn and after every dart without an effect of its own. Effects with a duration come back to it."; `moments.max.title` "180"; `moments.bust.title` "Bust"; `moments.leg.title` "Leg won"; `moments.match.title` "Match won"; `moments.takeout.title` "Takeout"; `moments.takeout.description` "While the darts are pulled. It cuts a win's effect short."; `moments.after.title` "After the match"; `moments.after.description` "When you leave the match."; `moments.set` "Set"; `moments.edit` "Edit"; `moments.add` "Add another"; `moments.noRest` "Without a resting light, every effect stays on until the next one."; `triggers.wled.gameon` "The resting light: at the start of each turn, and whenever nothing else matches". `180` goes in `locales/same-as-english.json` for de and nl.
- [ ] **Step 6: Checks**, all tests PASS.
- [ ] **Step 7: Commit** `feat(wled): the key moments, with the resting light first`

---

### Task 11: Starter set for rings and strips

**Files:**
- Create: `utils/wled-starter.ts`
- Modify: `components/Settings/Wled.vue` (*Add* menu item after the packs, first button of the empty list, and the resting light's row while it has none, via a `KeyMoments` emit `starter`), `components/Settings/Wled/KeyMoments.vue` (that button), `locales/{en,de,nl}/wled.ts` (`starter.*`)
- Test: `$T/starter.test.mts`

**Interfaces:**
- Consumes: `lookEffect`, `effectIdByName`, `WARM_WHITE` (Task 2); `addLibrarySet`, `activateLibrarySet`, `listLibrarySets`, `librarySetNameTaken` (`utils/library-sets.ts`); `wledDevices.loadDevice` (Task 7); `config.wledFx.device` / `usualAddress`.
- Produces:
  ```ts
  export interface StarterNames { rest: string; max: string; bust: string; leg: string; match: string; after: string }
  export function starterEffects(address: string, deviceEffects: readonly string[], names: StarterNames): IWled[];
  export function addStarterSet(section: IConfig["wledFx"], name: string, effects: IWled[], defaultName: string): { section: IConfig["wledFx"]; id: string; inUse: boolean };
  ```
  `starterEffects` gives, in this order (name, trigger, look, duration):
  | name | trigger | effect by name | colour | speed | brightness | duration |
  |---|---|---|---|---|---|---|
  | rest | `gameon` | Solid | `WARM_WHITE` | 128 | — | — |
  | max | `180` | Rainbow | `[255,255,255]` | 128 | — | 6 |
  | bust | `busted` | Blink | `[255,0,0]` | 230 | — | 3 |
  | leg | `gameshot` | Chase | `[255,170,0]` | 200 | — | 6 |
  | match | `matchshot` | Fireworks | `[255,255,255]` | 128 | — | 10 |
  | after | `idle` | Solid | `WARM_WHITE` | 128 | 64 | — |

  An effect name the device lacks becomes Solid (`fx` 0, `fxName` "Solid"); palette 0 and intensity 128 throughout. `addStarterSet` names the set `name`, then `name 2`, `name 3` … while taken (`librarySetNameTaken`), adds it as the packs add theirs, and makes it the set in use only when the set in use has no effects; the input isn't changed.

- [ ] **Step 1: Write the failing tests** `$T/starter.test.mts`: with device effects `["Solid","Blink","Breathe","Rainbow","Chase","Fireworks"]` the six effects as tabled (names from a `StarterNames` of `"R","M","B","L","W","A"`, `fx` ids 0, 3, 1, 4, 5, 0, `duration` keys only on max/bust/leg/match, urls `http://192.168.0.69/json/state`); with `[]` every `fx` is 0 and every `fxName` "Solid", the colours unchanged; `addStarterSet` on a section whose set in use has effects → `inUse: false`, `activeSet` unchanged, the new set holds the six; on one whose set in use is empty → `inUse: true` and `activeSet` the new id; with a set already named "Starter" the new one is "Starter 2"; the input section deep-equals its clone from before.
- [ ] **Step 2: Run:** FAIL. **Step 3:** implement; PASS.
- [ ] **Step 4: The action in `Wled.vue`:** `createStarterSet()` takes `config.wledFx.device || usualAddress(…)`; none → notification `starter.needsDevice`; `wledDevices.loadDevice(origin)` not ok → `starter.unreachable` (with the address); else `config.wledFx = addStarterSet(toRaw(config.wledFx), t("wled.starter.setName"), starterEffects(origin, device.effects, names), t("library.sets.defaultName")).section`, the view goes to the new set, and the notification says `starter.addedPlaying` or `starter.addedWaiting`. The empty list's first button (blue) is *Starter set*; *New effect*, *Import CSV* and *Animation packs* follow as today.
- [ ] **Step 5: Text** (en; de, nl alike): `starter.label` "Starter set"; `starter.hint` "A ready set for rings and strips: resting light, 180, bust and wins"; `starter.setName` "Starter set"; `starter.names.{rest,max,bust,leg,match,after}` "Resting light", "180", "Bust", "Leg won", "Match won", "After the match"; `starter.needsDevice` "Type your WLED's address under Your WLED first."; `starter.unreachable` "Nothing answered at {address}, so the starter set couldn't be made."; `starter.addedPlaying` "The starter set is in place and plays now."; `starter.addedWaiting` "The starter set is in place. Press Use this set to play it."
- [ ] **Step 6: Checks**, all tests PASS, `yarn build` succeeds.
- [ ] **Step 7: Commit** `feat(wled): a starter set for rings and strips in one click`

---

### Task 12: README and CHANGELOG

**Files:**
- Modify: `README.md` (*WLED Integration*), `CHANGELOG.md` (`[Unreleased]`)

- [ ] **Step 1: README.** In *Configuration Options*: *Your WLED*, *Key moments*, *Starter set*, *Colour & effect*, *Duration*. A short "Getting started" list at the top of the section (address, starter set or key moments, Test). *Supported Triggers* › `gameon`: call it the resting light. *CSV Import Format*: the `d:<seconds>` field, with the darts-hub `ps|3|5` example. *Technical Implementation*: drop "HTTPS Only" (it is wrong since 2.1.24) and say Safari sends `http://` effects from the background. *Troubleshooting*: Chrome's *Local network* permission (Chrome's words), `.local` names on Android, effects that never end (resting light, duration), Safari.
- [ ] **Step 2: CHANGELOG** `[Unreleased]` › Added: Your WLED; resting light and duration; Colour & effect; key moments; starter set; a failed ▶/Test says so; CSV `d:`. Changed: Safari sends `http://` effects from the background; CSV triggers are stored lower case; new installs start without sample effects. Use the style of the 3.4.0 entries.
- [ ] **Step 3: Commit** `docs: WLED's starter set, resting light, durations and Your WLED in the README and changelog`

---

### Task 13: Whole-branch verification

- [ ] **Step 1:** all tests: `cd $WT && perl -e 'alarm 600; exec @ARGV' node --import tsx --test $T/*.test.mts` → no failures.
- [ ] **Step 2:** `yarn -s compile` (≤ the 12 baseline errors, same files), `yarn lint --base main` (nothing the branch adds), `yarn i18n:check` (all good).
- [ ] **Step 3:** `yarn build`, `yarn build:firefox`, `yarn build -b safari` succeed; each built `manifest.json`'s `permissions`, `host_permissions`/`optional_*`, `content_scripts[].matches` and CSP equal the 3.4.0 release's (download the 3.4.0 zips from the GitHub release with `gh release download 3.4.0`).
- [ ] **Step 4:** a browser walkthrough of the settings against a WLED stand-in (a node HTTP server on the Mac's LAN IP answering `/json/info`, `/json/eff`, `/json/pal`, `/presets.json`, `/json/state` and recording POSTs), in a separate dev build of the worktree with a copied profile (memory *worktree-dev-build-needs-a-profile-copy*), never the user's tab: a 3.4.0 config opens without any storage write; *Your WLED* finds the stand-in; Test flashes and restores; the starter set appears and plays; a *Colour & effect* effect saves, reopens and sends its JSON; *Key moments* add and edit; 390 px width; en/de/nl.
