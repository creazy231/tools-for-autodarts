# Enhanced Scoring Display: a size setting (#272)

## Intent

Enhanced Scoring Display draws each dart's points large over its notation, and
the visit's total large beside them. Its sizes are fixed. The report in #272:
"Aging eyes are having a difficult time reading the font on a 21" screen from
the oche", so the reporter asks for a way to make the text bigger.

## Goals

- One **Size** setting that makes the whole display bigger: the points, the
  notation under them and the visit total, together, so they keep their
  proportions.
- 100 % is today's size, the default, and what saved configs start at. Nothing
  changes for anyone who leaves it alone.
- As large as the bar has room for. The limit comes from measuring the bar, not
  from a guess.

Non-goals: separate sizes for the points and the total (one control is what was
asked for, and the user agreed to one); text smaller than today; the layouts
below 1280 px, where the feature's selectors find nothing today (a separate
gap, not this request).

## Approaches

1. **One size in percent for the whole display** (picked, agreed with the user
   on 2026-12-02). One control, and the parts stay in proportion.
2. Two sizes, one for the dart values and one for the total. More to set for no
   reported need.
3. A size in rem, like Larger Player Names. The display mixes three type sizes
   and a transform, so no single rem value would describe it.

## How

- `enhancedScoringDisplay.size: number`, a percentage. Default 100. Config
  migration 19 fills it into saved configs: `withDefaults` only fills in whole
  sections, not fields inside one. The content script falls back to 100 for
  anything that isn't a usable number.
- The settings panel gets an `OptionRow` with `AppNumberInput` (unit `%`), in
  the library design language, with its text in en, de and nl. The panel's
  out-of-date description is corrected while it's open: there are no
  animations.
- The stylesheet the content script writes scales its type sizes, and the
  scaled cells, by `size / 100`.

## Left to the builder

The upper limit and the step, both read off the live bar, and whether a cell
grows by its fonts or by its transform. Whichever it is, at the limit the darts
must neither overlap each other nor run off the bar.
