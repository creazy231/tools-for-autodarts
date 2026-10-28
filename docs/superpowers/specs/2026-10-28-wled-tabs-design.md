# WLED settings in four tabs

**Date:** 2026-10-28
**Version:** part of the unreleased 3.5.0 (main is 29 commits ahead of origin, not pushed)
**Status:** designed with the user in the brainstorm companion, then approved as shown: "das sieht gut aus, setze das bitte genau so um … stell mir aber keine Rückfragen mehr und entscheide selbst basierend auf deinen Empfehlungen". Every call made without the user is listed under *Rulings*.

## The request

> In unserem WLED feature von Tools for Autodarts sieht ALLES was über dem im screenshot gezeigten Bereich sehr chaotisch aus. bitte find eine Lösung dafür …

The screenshot showed the effects list ("EFFECTS IN DEFAULT · 13", the search, the filter pills, two rows). Everything above it was the problem.

## What is above the list today

Measured in the dev Chrome at 1440 × 1100 (the dialog shows ~830 px at once), from the top of the panel:

| Block | Height | Component |
|---|---|---|
| Animation packs (brand-gradient frame, blue *Browse packs*, a tile per pack) | ≈ 170 px | `Wled/PacksOverview.vue`, `Wled/PackTile.vue` |
| The feature's intro sentence | ≈ 50 px | `Wled.vue` (`wled.intro`) |
| Your WLED (heading, intro, address field, Test, status) | ≈ 180 px | `Wled/DeviceCard.vue` |
| Options (three settings rows) | ≈ 310 px | `Wled.vue` |
| Key moments (heading, intro, seven settings rows) | ≈ 630 px | `Wled/KeyMoments.vue` |
| Effect sets (heading, intro, pills, status line) | ≈ 210 px | `Library/LibrarySets.vue` |

The list starts ≈ 1,550 px down, nearly two dialog heights. What makes it read as chaotic:

1. Six blocks, all equally loud: the same Bebas heading, each with its own explanatory sentence. Nothing says where the work happens.
2. The list, where most of the work is done, comes last.
3. Two blue buttons (*Browse packs* and *Add*), against the settings design language's "one primary action".
4. Set-once things (the address, three options) take full-size rows.

## What the user decided

In the companion (`.superpowers/brainstorm/67114-1793180991/content/`, git-ignored; `richtungen.html` the three directions, `reiter-verfeinert.html` the approved clickable prototype):

- **Direction B, tabs**: *Effects*, *Animation packs*, *Your WLED*, *Options*, chosen over a condensed single page (A) and two columns (C): "B sieht meiner Meinung nach am besten aus".
- **Effect sets below the key moments**: "Die Sektion "Effect sets" sollte unter den Key Moments sein." The Effects tab reads Key moments → Effect sets → the list.
- The refined prototype, with the decisions listed on it, approved "genau so".

## Design

Only the WLED settings panel changes. The other library panels (Caller, Sound FX, Animations) and the settings page's own tabs look and behave exactly as before; the shared components below gain optional, backwards-compatible props only.

### 1. The tab bar

- `components/AppTabs.vue` (the design system's NavTabs: underline, the active tab bold and white with a 2 px rule) gets three optional additions, none of which changes its use in `PageConfig.vue`:
  - `size?: "md" | "sm"`, default `"md"`. `"sm"` is the prototype's: 14 px text (`--ad-text-base`), 24 px between tabs. A modifier class on `.adt-tabs`; grep `assets/tailwind.css` first, class names there are global.
  - `idPrefix?: string`. With it, each button gets `id="<prefix>-tab-<index>"` and `aria-controls="<prefix>-panel-<index>"`.
  - A scoped slot `tab` with `{ tab, index, active }`, defaulting to the label text, so a tab can carry an icon, a count or a dot.
  - The `<nav>` gets `role="tablist"` (its buttons already have `role="tab"` and `aria-selected`).
- The WLED panel's tab bar is the first thing in the panel and **sticks to the top of the dialog's scroller** (`sticky`, one pixel above the edge as `LibrarySection`'s heading does, `z-30`, on `--ad-surface-overlay`).
- Labels, left to right:
  1. **Effects**
  2. **Animation packs** with a small star before it (`icon-[material-symbols--star-shine-rounded]`, filled with `--ad-gradient-brand` instead of `currentColor`) and the number of packs in the catalog after it, muted. The star is what is left of the packs' "highlighted, at the top" (3.4.0); it is not a button colour.
  3. **Your WLED** with a status dot after it (§4).
  4. **Options**
- The four panels are `role="tabpanel"` with matching ids, and all four are mounted at once and shown with `v-show`, as the one-page panel mounted everything: Your WLED reads the device on open as before, the catalog loads once, and nothing loses its state when another tab is picked.
- Each tab keeps its own scroll position while the dialog is open; a tab shown for the first time starts at the top.

### 2. The Effects tab

Top to bottom: the set-up banner (only on a first run), Key moments, Effect sets, the list.

**Set-up banner.** While there is no address (no *Your WLED* stored and no usual address, `usualAddress()`) and the set being viewed has no effects: a warning `AppAlert` with the title "Your WLED has no address yet." and the line "New effects, the starter set and the animation packs use it.", and an action button **Set up** that opens the Your WLED tab. It never shows to someone who already has effects, such as the user's own 13 URL effects without a stored address.

**Key moments as tiles** (`Wled/KeyMoments.vue`, rebuilt; same props and events plus one new event):

- Heading "Key moments in {set}" while there are two or more sets, "Key moments" with one, as the list's own title does. On the right, muted: "{set} of {total} set", the moments that have at least one effect.
- A grid of seven tiles, in `MOMENTS` order: 2 columns, 4 from `md`, 7 from `lg`.
- A tile: the moment's name (uppercase, 10 px, bold, muted, cut short with an ellipsis), and under it:
  - with effects: the small play button, the shown effect's name (ellipsis), its duration where it has one ("3 s", `wled.list.duration`), and "+N" for the others on that trigger;
  - with none: a plus and **Set** (dashed border, no fill).
- The shown effect is the first *switched-on* effect on the trigger, else the first. A tile whose effects are all switched off is dimmed to 45 %, as rows are.
- The whole tile is one button (a stretched button whose `::after` covers the tile), and the play button sits above it (`relative z-10`):
  - no effect → a new effect on the moment's trigger (`add`, as **Set** did);
  - one effect → its dialog (`edit`);
  - several → **shown in the list**: the list's search is set to the trigger and the list scrolls into view under the tab bar (new event `show`, with the trigger).
  - Accessible names say which: "{moment}: set an effect", "{moment}: edit {name}", "{moment}: show its {count} effects in the list". The tile is a `role="group"` named by the moment.
- The three moments with a description (resting light, takeout, after the match) carry it as the tile's tooltip (`title`) and through `aria-describedby`; the old intro sentence ("The moments most lights are set up for…") goes.
- **No resting light:** while the set has effects but none switched on on `gameon` (`hasRestingLight` false), the resting light's tile has an amber dashed border and amber name, and under the grid a compact warning `AppAlert` says `wled.moments.noRest` with the action **Starter set** (busy while it is made, its hint as tooltip). An empty set shows neither: its empty list offers the starter set first.
- Hover and keyboard focus lighten the tile (focus ring on the stretched button).

**Effect sets** (`Library/LibrarySets.vue`, new prop `compact?: boolean`, default false; only WLED passes it):

- With two or more sets: heading row as before (title and count, **⋯**, **New set**), then the pills, and on the same row after them the status: "This is the set that plays." or "Not in use. The set that plays is {set}." with **Use this set**. No intro sentence. On a narrow screen the status wraps under the pills.
- With one set: unchanged (heading, *introSingle*, **New set**).

**The list** (`Library/LibrarySection.vue`, two optional additions):

- Its sticky heading's top offset is `calc(var(--adt-sticky-top, 0px) - 1px)` instead of `-1px`, so in WLED it sticks under the tab bar (the panel sets `--adt-sticky-top` to the tab bar's measured height) and everywhere else exactly where it did.
- Its search text is a `v-model:query` (`defineModel`, default ""): unbound it is the internal text it was. WLED binds it, empties it when another set is viewed (the section remounts per set and should open unsearched, as now), and fills it from a several-tile.
- The list section scrolls into view with `scroll-margin-top: var(--adt-sticky-top)`.
- Unchanged otherwise: heading, count, actions, search, pills, rows, empty state, drag.

**Ways into other tabs:** **Add › Animation packs** and the empty list's **Animation packs** open the Animation packs tab, at its list of packs.

### 3. The Animation packs tab

`Wled/PacksDialog.vue` becomes `Wled/PacksTab.vue`: what the dialog browsed now sits in the tab, and only putting a whole pack on the WLED stays a dialog.

- **In the tab:** the intro ("Ready-made animations for LED matrices…", the old overview's sentence), the device line, the pack cards (`PackCard`, two columns from `lg`, one below), and the line about other sizes. **Show animations** opens the pack's page in the tab with **All packs** to go back; single animations are added from there as now (row states, one install at a time).
- **The device line** takes the place of the always-shown address field:
  - Where the packs go: the dialog's address logic as it was. It starts from *Your WLED* (or the usual address) and follows it while the user hasn't typed an address of their own here; it is never stored.
  - What answered there, with the existing texts: a spinner while reading; a green dot for a matrix, now led by the address ("192.168.0.227 · {name} · WLED 16.0.1 · 64 × 8 · {free} kB free"); amber for a strip, nothing, or not a WLED.
  - **Change** opens the address field in place (`PackAddress`, as in the dialog), for a WLED other than *Your WLED*, such as a matrix beside the strip the effects go to. Once open, the field stays open while the panel is.
  - With no address at all (nothing stored, no usual address, which `usualAddress()` finds only among preset and *Colour & effect* effects, so a list of URL effects has none): the field is open from the start, empty, with its hint "Type your WLED's address to add animations.", as the 3.4.0 dialog opened. Nothing sends the user to *Your WLED*: an address typed here is the packs' own, as before.
  - The pack page shows the same line (or the open field) in `PackPage`'s slot.
- **Add all / Update** opens an `AppModal` (title `wled.packs.dialog.title`) with `PackInstall` and the footer the dialog had per phase: confirm (Cancel, *Put it on my WLED*), running (no close, backdrop off), done (*Use this set* when it doesn't play, **Done**), failed (back, *Try again*), and *Save your old presets* where it was. **Done** closes it and shows the Effects tab on the new set.
- **A single animation (+ on a pack's page) is put on the WLED behind a blocking progress dialog**: a small `AppModal` with the animation's name, a spinner and "Putting it on your WLED…" (`wled.packs.page.adding`) and "Keep this tab open until it's done." (`wled.packs.install.keepOpen`), no close button and no backdrop close (the dialogs have no Escape handling), which closes by itself when the install ends. The row then says what happened, as before (*Added to …*, *Already in …*, or the failure). In 3.4.0 the whole packs dialog stayed open and covered the panel while anything installed; in the tab, without this, the settings could be closed or reopened mid-install (a second install starting while the first still writes `presets.json`, the old presets' copy lost unseen), or an effect edited while the install's new effect shifts the list under the open effect dialog.
- **One install at a time** and the same locks as the dialog: while busy, **Change**, the sizes, **All packs**, **Add all** and **+** are disabled. Since every install runs behind a dialog that can't be closed, nothing can unmount the panel while one runs.
- **Leaving the page while an install runs asks first**, with the `beforeunload` listener the dialog had, now in `PacksTab`.
- **The old presets.** While a copy is held (an install that couldn't put them back), the tab shows it at the top as an error `AppAlert` with `wled.packs.errors.notRestored` and **Save your old presets**, and the install modal's footer offers it as before. It stays on offer until the WLED settings close.
- **Removed:** `PacksOverview.vue`, `PackTile.vue`, the `start` prop (a tile opened a pack's page), and `PackPreview`'s `"tile"` size with `TILE_BOX` if nothing else uses them.

### 4. The Your WLED tab

- `Wled/DeviceCard.vue` without its heading (the tab names it) and without its section margin: the intro, the address field with **Test**, the line on what answered, and its alerts (sent / not sent, Chrome's permission, **Move to**), all as before.
- It emits its state for the tab's dot (`status`, after every change), computed by a pure `deviceDot(probe, permission)`:
  - `"ok"`, green: a WLED answered and Chrome doesn't block the page;
  - `"warn"`, amber: nothing answered, something that isn't a WLED did, or Chrome blocks the page (`denied`);
  - `"none"`, no dot: no address, or still reading.
  - The dot is `aria-hidden`; a screen reader hears "answers" or "check it" after the label (sr-only), nothing for `"none"`.
- **Next step:** while no set has any effect, an info `AppAlert` under the card: "Then pick your effects under {Effects}: the starter set makes six in one click, or add an animation pack for a matrix.", *Effects* a link-styled button to the Effects tab.

### 5. The Options tab

The three settings rows as they were under *Options* (*Don't restart a running effect*, *Keep the player's effect between darts*, *Game modes*), without the section heading.

### 6. Which tab opens

- **Effects**, except on a first run: no address (no *Your WLED*, no usual address) and no effects in any set, where it opens on **Your WLED**. Decided once, when the config has loaded, by a pure `firstTab(section)`.
- The settings dialog remounts the panel each time it opens, so it always starts this way.

### 7. Texts (en, de, nl)

Added (German *du*, Dutch *je*; the existing translations of the same words reused):

- `wled.tabs.effects` Effects / Effekte / Effecten; `wled.tabs.packs` Animation packs (moved from `packs.section.title`); `wled.tabs.device` Your WLED (moved from `device.title`); `wled.tabs.options` Options (moved from `sections.options`); `wled.tabs.deviceOk` "answers"; `wled.tabs.deviceWarn` "check it".
- `wled.setup.title`, `wled.setup.body`, `wled.setup.button` (the banner).
- `wled.device.next` with `{effects}` (the next-step hint).
- `wled.moments.titleIn` "Key moments in {set}", `wled.moments.count` "{set} of {total} set", `wled.moments.more` "+{count}" (the same in all three, listed in `locales/same-as-english.json`), `wled.moments.tile.set|edit|show` (accessible names; `show` with plural forms).
- `wled.packs.intro` (moved from `packs.section.intro`), `wled.packs.device.change` "Change".

Changed: `wled.packs.device.found` and `foundNoRoom` lead with `{address} · `; `wled.notifications.notSentBlocked` and the comments that say *Your WLED* is "at the top" now name the Your WLED tab ("The Your WLED tab says how to allow it.").

Removed with what used them: `wled.intro`, `wled.sections`, `wled.device.title`, `wled.moments.intro`, `wled.moments.edit`, `wled.moments.add`, `wled.packs.section`, `wled.packs.dialog.intro`.

### 8. Docs

- `README.md`, WLED: Getting started and *Configuration Options* describe the tabs (where *Your WLED*, the options, the key moments as tiles, the starter set's places, *Game modes* "on the Options tab"); *Animation packs* describes the tab, the device line with **Change** (and the field open when there is no address), the install dialog, single animations behind a short progress dialog, and the old presets on offer until the WLED settings close; nothing says "at the top of the WLED settings" or "the packs come first" any more.
- `CHANGELOG.md`: the `[Unreleased]` WLED entry is rewritten where it describes the layout (*Your WLED* "a card at the top", key moments as rows, the starter set "in the resting light's row", "*Your WLED*, at the top, tells how"), since no release ever had that layout; and a **Changed** entry against 3.4.0: the WLED settings are four tabs, the packs moved from the top of the panel (tiles, *Browse packs*) into their own tab, the packs dialog's browsing into the tab.

## Compatibility

- Nothing stored changes: no config key, no migration, no default. Nothing in `entrypoints/match.content/wled.ts` or any runtime changes.
- No permission and no manifest change.
- `AppTabs`, `LibrarySection` and `LibrarySets` additions are optional; the settings page's tabs and the Caller, Sound FX and Animations panels must render exactly as before (checked by screenshot).

## Non-goals

- Tabs for the Caller, Sound FX or Animations panels.
- Any change to what an effect is, how it plays, the effect dialog, the CSV import or the list's rows.
- Keyboard arrow navigation between tabs (the tabs are buttons in the tab order, as the settings page's are).
- Remembering the last tab across openings.

## Testing

- **Pure helpers, headless** (node:test under tsx, in the session scratchpad as before; the repo has no test framework): `momentTile()` (shown effect, count, off), `restingLightMissing()`, `firstTab()`, `deviceDot()`.
- `yarn compile` (12 errors at the base, none of them in files this touches), `yarn lint --base main` (no new problems), `yarn i18n:check`, `yarn build` and `yarn build:firefox` (tree-shaking).
- **In the dev Chrome**, after landing on main, from a tab of my own: each tab at 1440 and 440 px; a several-tile filtering the list; set pills; the packs' **Change**; opening and cancelling the install dialog; the settings page's tabs and the Caller, Sound FX and Animations panels unchanged. Nothing is sent to a real WLED (no **Test**, play button or install) and no setting is written.

## Rulings

Calls made without the user, each on the recommendation shown in the companion unless marked new:

1. Key moments' heading names the set being viewed ("Key moments in Default"), because the tiles follow the set picked below them.
2. The tab bar and the list's heading stick while scrolling.
3. Effects opens first; Your WLED only on a first run (no address and no effects anywhere). *New:* the prototype said "while no address is stored"; that would open the user's own panel, 13 URL effects and no stored address, on Your WLED every time.
4. The set-up banner only while there is no address *and* the set viewed is empty (*new*, same reason).
5. The packs keep a gradient star in their tab. Browsing moved into the tab; only a whole pack's install stays a dialog.
6. *Changed from the prototype:* the packs tab has **Change** instead of "Change in Your WLED", and with no address at all it shows the field open rather than "Type your WLED's address under Your WLED first". The user's own setup sends effects to three addresses and the matrix isn't the strip, and a list of URL effects has no usual address; sending people to change *Your WLED* to install a pack would move where all new effects go. The dialog's old field, in place, keeps another WLED for the packs possible, as in 3.4.0. (Raised by the builder check.)
7. Status dot: green answers, amber not answering or Chrome blocking, none without an address or while reading.
8. Less text: the feature's intro sentence, the key moments' intro and the sets' intro (with several sets) go; moment descriptions become tooltips.
9. Tiles: click opens the effect (none: adds one on the trigger; several: filters the list to the trigger), ▶ plays. Two columns on a phone, four from `md`, seven from `lg`.
10. *Changed from the prototype:* the "no resting light" warning with **Starter set** sits under the tile grid, not inside the tile: at seven columns a tile is ~110 px wide and can't hold both.
11. *New:* each tab keeps its scroll position while the dialog is open.
12. *New:* after a whole pack is put on the WLED, **Done** shows the Effects tab with the new set.
13. *New, raised by the builder check:* a single animation installs behind a short blocking progress dialog that closes itself, so, as in 3.4.0, nothing can close the settings, start a second install or edit an effect while one runs. The alternatives were to block `SettingsModal`'s close through `PageConfig` (which also leaves tab switching and the effect dialog open mid-install) or to keep the install state at module level for a reopened panel (more state, more ways to go wrong); the dialog is the smallest change that keeps every guarantee.
14. Only WLED gets the compact sets row (`compact`); the other three panels are unchanged.

## Left to the builder

- Exact spacing, tile height and the tab bar's padding, within the prototype's look and the design tokens.
- How `PacksTab` is split internally (a composable for the install state, or one component), as long as the dialog's behaviour carries over.
- The helpers' file (`utils/wled-panel.ts`, or added to `utils/wled-moments.ts`).
