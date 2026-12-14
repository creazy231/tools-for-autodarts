# Streaming Mode: Lock layout, and a scoreboard that stays where it is put (#278)

## Intent

A streamer places Streaming Mode's scoreboard (and board) once, crops it in OBS, and lines it up with their
own overlay. The issue says it "doesn't consistently stay where I've positioned it", so the OBS capture has
to be moved or resized again from game to game. They ask for a *Lock position and size* switch: no accidental
dragging, the same place and size across games and sessions, and no automatic fit to the window.

## What was found (measured in the dev Chrome, 2026-12-14)

1. **The drag never really ends when the config is large.** Every mouse move during a drag wrote the whole
   config to storage, and every write came back through the overlay's storage watcher. When writes are
   slow (the config holds the background image, 3 MB on the maintainer's profile), the echoes still arrive
   after the mouse is released, each one put the scoreboard back to an older spot, and the watcher that
   saves on every change wrote that spot again. One fast drag in an X01 bot match started a loop that wrote
   the 3 MB config 316 times in 15 s, cycling the scoreboard through 14 old positions until the tab left
   the match. Whatever was written last is where it appeared next time. With a small config the same drag
   landed exactly.
2. **The first drag throws the scoreboard to the top-left corner.** A scoreboard that has never been moved
   sits in the bottom-right corner (`x = y = 0` is that default), and a drag started from `0, 0` rather
   than from where it was: a 200 × 100 px drag put it at −200, −100, mostly off screen.
3. **At any scale but 100 % the scoreboard slides out from under the pointer**: the drag divides the
   movement by the scale, while `left`/`top` are not scaled. At 1.5, a 200 px drag moved it 133 px.
4. **The window decides three things**: the scoreboard shrinks to fit below about 840 px of width
   (1050 px in a sets match) or when it is taller than the window; the default corner follows the window;
   the board is 35 % of the window's width.
5. **Rows**: the scoreboard grows upwards as players are added, by a row height per player that was a
   guess: the Classic rows are 66 px, not 68, so its bottom edge crept up 2 px per extra player (Autodarts:
   72.3, not 72).
6. Smaller: grabbing the scoreboard by its gear or ✕ and moving it pressed them when the drag ended.

## Goals

- The scoreboard and board stay exactly where they were dropped, for good.
- A **Lock layout** switch that freezes position and size against dragging, scaling and the window.
- Locking changes nothing on screen at the moment it is switched on.

Non-goals: a scoreboard whose height does not change with the number of players (it has a row per
player; it keeps growing upwards from a fixed bottom edge, as it always has), and a choice of anchor corner.

Anti-goals: moving anyone's saved layout on update.

## Approaches considered

- **A. Lock as a pure switch** (no dragging, no fit) — simplest, but in a small window the scoreboard
  jumps bigger the moment it is locked, and can only be shrunk again by unlocking, which shrinks it
  once more: a loop.
- **B. Lock that freezes what the window decided** (chosen) — on locking, the overlay keeps the fit the
  scoreboard has at that moment and the board's size in pixels, and turns a scoreboard still in its
  default corner into coordinates. Nothing moves when locking, and from then on nothing depends on the
  window. Unlocking drops the frozen values.
- **C. Always size everything in pixels** — no switch needed, but it changes every released layout.

The drag fixes ship with or without the lock: they are the main cause of the report.

## Design

- `streamingMode.locked?: boolean` and `streamingMode.lockedFit?: { scoreBoard: number; boardPx: number }`,
  both optional: a missing `locked` is unlocked, so no migration.
- Locked: no dragging (default cursor), the scale sliders and *Reset* in the overlay's dialog are disabled,
  the scoreboard is drawn at `scale × lockedFit.scoreBoard` instead of `scale × fitScale`, the board at
  `lockedFit.boardPx` instead of `35vw`.
- The overlay freezes when it is up, locked, and has no `lockedFit` (locked from its own dialog, or from
  the settings page, which clears `lockedFit` so the next overlay freezes what it shows). Unlocking from
  either place clears `lockedFit`.
- The switch is in the overlay's gear dialog (where the layout is arranged) and in the settings' Layout
  section, where *Reset positions* is disabled while locked.
- Dragging: pointer events, a 4 px threshold before a press becomes a drag (as Darts Zoom's bar), 1:1 with
  the pointer, starting from where the scoreboard is, and the click that ends a drag is swallowed. One
  write when the drag ends, one when a slider is released.
- Writes are read-modify-writes of the placement fields only, one at a time, and a write's own echo is
  recognised and not adopted. Only someone else's change (Reset positions, the lock from the settings) is.
- Row heights: Classic 66 px, Autodarts 72.3 px (42 px × 1.15 + 24 px), so the bottom edge stays put.
  A one-player scoreboard keeps its released placement.

## Left to the builder

Wording (en/de/nl), and where exactly the switch sits in each dialog.

## Verified (Chrome, 2026-12-14)

In the yarn dev Chrome, on a match of our own (a guest and a bot), in both designs, with the user's
3 MB background image. A viewport was held with device emulation, not by resizing a window:
- One quick 300 px drag: it lands where it is let go, one write 75 ms after release, none in the 8 s
  after. The released code ended 245 px short and wrote 316 times in 15 s.
- Drags from the corner, at scale 1.5, from the gear and the ✕, by touch (pointerType `touch`, no
  `pointercancel`), and of the board: all 1:1, one write each. A plain click on the gear opens the
  dialog, and a plain click on the ✕ still leaves the overlay.
- Slider: one write per arrow-key step, one per pointer drag.
- Locked: the same pixels at 1600 × 900, 900 × 600 and 700 × 413 and after a reload. Dragging, the
  sliders, the arrow keys and *Reset* do nothing and write nothing. Locked from the corner, the spot
  becomes coordinates where it was drawn.
- Settings page: unlocking there is adopted by an open overlay. Locking there makes the overlay write
  `lockedFit` once, 124 ms later, and with no overlay open, the next one does when it comes up. Later
  writes from the settings page keep `lockedFit`.
- 1–6 players: the bottom edge stays on the same pixel from two players on (Classic 688, Autodarts 742.6).

## Known limits

- A window smaller than the locked layout can put the gear off screen. Unlock on the settings page,
  or leave the overlay with a click on its background. This follows from the lock: nothing on the
  overlay moves for the window.
- Switching the design while locked keeps the fit frozen for the design that was shown when the
  layout was locked. It only matters if the window had shrunk the scoreboard then.
- A scoreboard of fixed height for any number of players (rows shrinking as players are added) was
  not built. If streamers want it, it can be a follow-up.
- Not yet tried in Firefox, Safari or OBS itself.
