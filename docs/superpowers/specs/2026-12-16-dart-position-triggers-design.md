# Triggers that know which dart of the visit it is (#226, with #140 and #165)

## Intent

Three requests ask for the same thing from three sides, and are folded into #226:

- **#226**: a Caller sound for a dart in a given place of the visit: `t20_1`, `t20_2`, `t20_3`, `miss_1`, …
- **#140**: a GIF on `s20_s20`, after the second dart. The field takes it, and it never goes off.
- **#165**: a wildcard for the darts that don't matter: `%_%_d1`, `%_16_d8`.

All four features (Caller, Sound FX, WLED, Animations) get all three, since their triggers are derived once
for all of them.

## What was found (the code as of 3.7.0, run headless)

- A combination is only made for a third dart, or for a visit that wins. So `s20_s20` goes off for nobody
  unless it is inside `gameshot+s20_s20`.
- `miss` already stands for any missed dart in its place in a combination. Nothing stands for any dart.
- Nothing in the 23 caller sets Tools offers (10,252 triggers), in the WLED packs or in the code has a dart
  with a place, a combination of two darts, or a `%`. Nobody's library changes by itself, except one that
  already has a two-dart combination: it starts to play, which is what #140 asks for.

## Decided by the maintainer

1. **`t20_1`**, as the issue writes it, for the first to the third dart. It takes the place of `t20` for that
   dart, works as a file name (`miss_3.mp3`), and joins a win as `gameshot+d20_3`.
2. **`%`** is the wildcard, as in #165.
3. **The Caller plays a dart with a place even while *Call Every Dart* is off.** `t20` and `t20+alice` still
   need that option.

## Behaviour

| Trigger | Goes off | Counts as |
|---|---|---|
| `t20_1`, `d16_2`, `bull_3`, `s25_1`, `m7_3` | on that dart, as the first, second or third of the visit | a dart |
| `miss_1`, `miss_2`, `miss_3` | on a missed dart in that place, whatever number it is beside | a dart |
| `s20_s20`, `miss_miss` | on the second dart | a combination |
| `%_%_d1`, `%_s16_d8`, `t20_%_t20`, `%_d20` | on the visit's last named place, with any dart where the `%` is | a combination |

- **The more exactly a trigger names the dart, the more it wins by:** `m7_3` > `m7` > `miss_3` > `miss` >
  `outside`, and `t20_3` > `t20`. In a combination, fewer `%` win first, then fewer `miss`:
  `s20_m5_d20` > `s20_miss_d20` > `s20_%_d20` > `%_%_d20` > `%_%_%`.
- **With `+`** they join as darts and combinations do now: `t20_1+alice`, `miss_3+player2`, `gameshot+d20_3`,
  `busted+t20_2`, `%_%_d1+x01`. `miss_3+alice` goes off for any of Alice's missed third darts.
- **A bust** still has no combination, also after the second dart, and takes the place of the dart and of the
  combination for the Caller and Sound FX, as before.
- **Cricket** is as before: the Caller and Sound FX leave combinations out there, with or without `%`. A dart
  with a place plays, since it is a dart.
- **A correction** calls the corrected dart, with its place (since #130; it was the visit's last dart when this was
  built).

## Approaches

For the spelling, the three shown to the maintainer:

- **A. `t20_1`** (chosen): what the issue asks for, and a valid file name on every system.
- **B. `t20+dart1`**, a place as one more part after `+`: composes with everything, but nobody asked for it,
  and uploads drop what follows a `+` in a file name.
- **C. Both**: two spellings for one thing, to explain and to rank against each other.

For the wildcard, `%` was picked over `*` (not allowed in a Windows file name, so no uploads by name) and
`any` (reads like a name).

For where it is worked out:

- **In `derive.ts`, as triggers of their own** (chosen): every spelling a moment answers to is made there, as
  `miss` in a combination is today. At most 27 for a visit, each looked up in an index. Ranking, `+`, the
  priorities and all four features work without knowing about it.
- **In `match.ts`, by pattern:** an item with a `%` would be matched against the visit's darts. It saves the
  27, but the matcher would need the darts, and every rule about ranking and `+` a second time.

## My calls, to correct if they are wrong

- **No bare number in a combination.** #165's `%_16_d8` is written `%_s16_d8`: `20_25` is a range of totals
  today, and `16` would be a single here and a total everywhere else. The field suggests the right one.
- **`t20_1` beats `%_%_…` on the dart, but the third dart's `t20_3` is below the visit** in WLED and
  Animations, as `t20` is: their order has the total over the dart. It is the user's to drag.
- ***Prefer Combined Throws* keeps the total beside a combination with a `%`.** The option leaves the total
  out because the combination says it. `%_%_d1` doesn't.
- **`*` is understood while typing:** `*_*_d1` leads to `%_%_d1` in the suggestions. It is no second wildcard.

## How

- `derive.ts`: the last dart's triggers get their placed twins (`place`: 1–3), combinations are made from two
  darts on, and every place of a combination has up to three spellings: the dart, `miss`, `%`.
- `types.ts`: `IGameTrigger.place`, and the fallback kind `missWildcard` becomes `wildcard`, for both.
- `processor.ts`: a registration may say which triggers it takes beyond its categories (`also`). The Caller
  uses it for the placed darts.
- `caller.ts`: *Prefer Combined Throws*, as above.
- `patterns.ts` and `validateAnimationTriggers`: both new shapes, so Animations save them and uploads named
  after them get their trigger.
- `library-search.ts`: both count as throws in the library's filter, not as players.
- `trigger-suggestions.ts`: `t20` goes on with `t20_1`–`t20_3`, `t20_` with every second dart as well, `%_`
  with every next dart, and `gameshot+d20` with `gameshot+d20_3`. Each with its line in all three languages.
- README (Triggers, Trigger Priority, the Caller's options), CHANGELOG, and the line under the field.

## Non-goals

`triple_1`, `outside_3`, `20_1` (each has a spelling of its own above), a fourth dart, a combination that
starts in the middle of a visit, and combinations in Cricket for the Caller and Sound FX.

## Checks

- **Headless, in the real code:** every new shape goes off on its dart and on no other, in each feature, with
  its rank. Every suggestion the field makes goes off, more than 45,000 in each feature. Over 2,793 simulated
  updates the triggers are the same as before, but for the new ones. Every example in the README holds.
- **In the dev Chrome:** the field in all four features with real key presses, and an X01 match of 21 darts
  with what the Caller, Sound FX and Animations play recorded for each.
- `yarn compile`, `yarn lint`, `yarn i18n:check`, `yarn build` and `yarn build:firefox`.
- **Not tried:** WLED on a real device, Firefox, Safari.
