# Dart Position Triggers Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `t20_1` and `miss_3`, combinations of two darts, and `%` for any dart, in the Caller, Sound FX, WLED and Animations (#226, with #140 and #165).

**Architecture:** `derive.ts` makes every new spelling as a trigger of its own, so the matcher, `+` and the priorities need no new rules. The Caller takes the placed darts through a new `also` on its registration. The settings (validation, filter, suggestions, texts) learn the two new shapes.

**Tech Stack:** TypeScript, Vue 3, WXT. Tests run headless with `node --import tsx` against the real modules.

**Spec:** `docs/superpowers/specs/2026-12-16-dart-position-triggers-design.md`

## Global Constraints

- `%` stands for any dart, only inside a combination. Places are `_1`, `_2`, `_3`.
- Rank of a dart: `m7_3` > `m7` > `miss_3` > `miss` > `outside`. In a combination fewer `%` win first, then fewer `miss`.
- Nothing that goes off today stops going off, and nothing in a library without the new triggers changes.
- Every text in en, de and nl. `yarn i18n:check` passes. German says *du*, *der Dart*, *Aufnahme*, *Fehlwurf*. Dutch says *beurt*, *misser*.
- The repo has no test framework: tests live outside it. Nothing is committed or pushed without being asked.
- Built in a copy outside the repo and landed in one batch, while no tab of the dev Chrome is on a match.

## Review Focus

1. A dart corrected after two have landed: `s20_s20` goes off for the visit as it now stands. (Task 1)
2. A bust with the second dart: no combination, and `busted+t20_2` still goes off. (Task 1)
3. The Caller with *Call Every Dart* off and both `t20` and `t20_1` in the library: only `t20_1` plays, and `t20+alice` stays silent. (Task 2)
4. An imported `%_25_d8`, with the old name of the single bull: carried over as `%_s25_d8`. (Task 3)
5. A GIF called `miss_3.gif` or `t20_1.gif`: gets its trigger on upload. (Task 3)

---

### Task 1: The triggers themselves

**Files:** `utils/game-events/patterns.ts`, `types.ts`, `derive.ts`, `match.ts`. Test: `places.test.mts`.

**Produces:** `ANY_DART = "%"` in `patterns.ts`. `IGameTrigger.place?: number`. `FallbackKind` with `"wildcard"` in place of `"missWildcard"`. `comboTriggers(throws)` as before in its signature.

- [x] Failing tests, each visit played dart by dart through `deriveTriggers` and `rankItems`:
  - `t20_1`/`t20_2`/`t20_3` on T20 T20 T20 go off on dart 1/2/3 only; `miss_3` on S20 S20 M7 and S20 S20 Miss on dart 3 only; `s25_1`, `bull_2`.
  - `s20_s20` on S20 S20 S5 on dart 2 only, and not on S5 S20 S20.
  - `%_%_d1` on S20 S5 D1, `%_s16_d8`, `t20_%_t20`, `%_d20` on dart 2, `%_%_%` on dart 3, `%_miss_d20`.
  - The rank, with all spellings in one library: the orders under Global Constraints.
  - `t20_1+alice`, `miss_3+alice` for an M7, `gameshot+d20_3`, `busted+t20_2`, `%_%_d1+x01`. Not: `gameshot+d20_2` on a three-dart win.
  - Review Focus 1 and 2.
  - The triggers of every visit from a fixed list are, without the new spellings, exactly those of the old `derive.ts`.
- [x] Run: they fail. Implement. Run: they pass, and so do the three older suites.

### Task 2: The features

**Files:** `utils/game-events/processor.ts`, `entrypoints/match.content/{caller,sound-fx,wled}.ts`, `Animations.vue`. Test: `features.mjs`, the real `caller.ts` and `sound-fx.ts` bundled with esbuild.

**Consumes:** `place`, `ANY_DART`, `"wildcard"`.
**Produces:** `TriggerRegistration.also?: (trigger: IGameTrigger) => boolean`: single triggers a feature takes besides its categories.

- [x] Failing tests, on the sounds that play:
  - Caller, *Call Every Dart* off: T20 T20 T20 with `t20`, `t20_1`, `180` plays `t20_1` on dart 1, nothing on dart 2, `180` on dart 3. `t20+alice` never plays. On: `t20_1`, `t20`, then `t20` and `180`.
  - Caller, *Prefer Combined Throws* on: `s20_s5_s1` without `26`, `%_%_s1` with it.
  - Cricket: `t20_1` plays and `t20_t20` does not, in the Caller and Sound FX.
  - Sound FX: `ambient_miss_3` plays for an M7.
- [x] Implement, run.

### Task 3: What the settings accept

**Files:** `utils/game-events/patterns.ts`, `utils/helpers.ts`, `utils/library-search.ts`, `scripts/replay-game-events.ts`. Test: `settings.test.mts`.

**Produces:** `triggerPatterns.placed`, and `%` in `triggerPatterns.dartPattern`.

- [x] Failing tests: `validateAnimationTriggers` keeps `t20_1`, `miss_3`, `s25_2`, `%_%_d1`, `s20_s20`, `gameshot+d20_3`, and refuses `t20_4`, `t20_0`, `%`, `%_1`, `*_*_d1`, `%_16_d8`. `triggerCategory` says `throws` for all of the kept ones but the win. `renameTrigger("%_25_d8")` is `%_s25_d8`. Review Focus 4 and 5.
- [x] Implement, run. Placed darts get a bucket of their own in the replay script.

### Task 4: The suggestions

**Files:** `utils/trigger-suggestions.ts`, `locales/{en,de,nl}/triggers.ts`, `locales/{en,de,nl}/triggerPriorities.ts`. Test: `suggest.test.mts`, `fires.test.mts`, `more.test.mts`, extended.

**Produces:** message keys `triggers.shapes.{firstDart,secondDart,thirdDart,aMiss,anyDart,visitStart}` and `triggers.only.{firstDart,secondDart,thirdDart}`.

- [x] Failing tests:
  - `t20` offers `t20`, its `+` triggers, then `t20_1`, `t20_2`, `t20_3`. `miss` likewise. `t20_` also offers `t20_t20`, `t20_miss`, `t20_%`.
  - `%` offers `%_%_…`, `%_%_` every third dart, and `*_*_d1` leads to `%_%_d1`.
  - `gameshot+` has no placed dart, `gameshot+d20` has `gameshot+d20_3`, which in Cricket stays for the Caller. No placed miss in a win.
  - Words find them: "dritter Dart", "third dart", "derde dart".
  - The lines: "Triple 20 als dritter Dart", "Ein Fehlwurf als dritter Dart", "Eine Aufnahme beginnt mit S20, S20", "… · mit Double 20 als drittem Dart".
  - Everything offered goes off, for all four features, and Animations refuse none of it.
- [x] Implement, run. The slowest key press stays under 10 ms.

### Task 5: The documents

**Files:** `README.md` (Triggers, Trigger Priority, the Caller's options), `CHANGELOG.md` (`[Unreleased]`, crediting #226, #140 and #165).

- [x] Write them, and check every example in them with the harness of Task 4.

### Task 6: Landing and checking

- [x] In the copy: `yarn compile` (10 known errors, none new), `yarn lint`, `yarn i18n:check`, `yarn build`, `yarn build:firefox`.
- [x] Land all files in one batch, with no tab on a match. Check that the dev build took them.
- [x] In the dev Chrome, in a tab of my own: each feature's trigger field with real key presses, and a match with the Caller's sounds recorded. Put back whatever was changed.
- [x] Report, with what was not tried.
