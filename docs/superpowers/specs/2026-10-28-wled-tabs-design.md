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
  - Below `sm` the four tabs don't fit, and the bar scrolls sideways. Its scrollbar is hidden (a classic one, on Windows and Linux, grew the bar from 35 to 50 px, and the bar's height is the offset the list's heading sticks at), and its right edge fades out to say there is more to swipe: a mask on the `nav`, over a spacer after the last tab, with a `scroll-padding` as wide as the spacer, so that a tab scrolled into view by focus stops short of the fade (ruling 15).
- Labels, left to right:
  1. **Effects**
  2. **Animation packs** with a small star before it (`icon-[material-symbols--star-shine-rounded]`, filled with `--ad-gradient-brand` instead of `currentColor`) and the number of packs in the catalog after it, muted. The star is what is left of the packs' "highlighted, at the top" (3.4.0); it is not a button colour.
  3. **Your WLED** with a status dot after it (§4).
  4. **Options**
- The four panels are `role="tabpanel"` with matching ids (both derived from the tab's place in `WLED_TABS`, ruling 18), and all four are mounted at once and shown with `v-show`, as the one-page panel mounted everything: Your WLED reads the device on open as before, the catalog loads once, and nothing loses its state when another tab is picked.
- Each tab keeps its own scroll position while the dialog is open; a tab shown for the first time starts at the top, and so does the Effects tab when the set it shows was changed from another tab, as a whole pack's **Done** does (ruling 31). The old tab's position is recorded before the render that hides it, and the new one's is set by the panel's `updated` hook once `v-show` has shown the new panel (ruling 16).
- A tab shown from a button inside a panel (**Set up**, the next step's link, **Add › Animation packs**, a whole pack's **Done**) goes through `showTab(id)`, which also moves the keyboard focus to the new tab's button once the DOM is updated: the button that was pressed goes away with the panel it was in, and focus on an element that is gone is lost to the page (ruling 17). While an install runs on the packs tab, the bar and `showTab` ignore a change of tab (§3).

### 2. The Effects tab

Top to bottom: the set-up banner (only on a first run), Key moments, Effect sets, the list.

**Set-up banner.** While there is no address (no *Your WLED* stored and no usual address, `usualAddress()`) and the set being viewed has no effects: a warning `AppAlert` with the title "Your WLED has no address yet." and the line "New effects, the starter set and the animation packs use it.", and an action button **Set up** that opens the Your WLED tab. It never shows to someone who already has effects, such as the user's own 13 URL effects without a stored address.

**Key moments as tiles** (`Wled/KeyMoments.vue`, rebuilt; same props plus `set`, the viewed set's label for the heading, given only while there are several sets; same events plus `show`):

- Heading "Key moments in {set}" while there are two or more sets, "Key moments" with one, as the list's own title does. On the right, muted: "{set} of {total} set", the moments that have at least one effect.
- A grid of seven tiles, in `MOMENTS` order: 2 columns, 4 from `md`, 7 from `xl` (ruling 20).
- A tile: the moment's name (uppercase, 10 px, bold, muted, cut short with an ellipsis), and under it:
  - with effects: the small play button (`PlayButton`'s `small` size, 24 px) and the shown effect's name (ellipsis), then either its duration where it has one ("3 s", `wled.list.duration`), when it is the trigger's only effect, or "+N" for the others, when there are several. A tile with "+N" has no duration: at seven columns it has no room for both, and the list shows it (ruling 21);
  - with none: a plus and **Set** (dashed border, no fill).
- The shown effect is the first *switched-on* effect on the trigger, else the first. A tile whose effects are all switched off has its content dimmed to 45 %, as rows are, one element at a time and not the tile itself: its border, which turns amber for a missing resting light, and its focus ring keep their strength (ruling 22).
- The whole tile is one button (a stretched button whose `::after` covers the tile), and the play button sits above it (`relative z-10`):
  - no effect → a new effect on the moment's trigger (`add`, as **Set** did);
  - one effect → its dialog (`edit`);
  - several → **shown in the list** (new event `show`, with the trigger): the list's pill goes back to *All* and its search is set to the trigger (a pill left on *Off*, or on another kind of trigger, would hide some or all of the effects the tile names), the list scrolls into view under the tab bar (smoothly, unless the person has asked for less motion), and the keyboard focus moves to the list's heading: left on the tile, it would be off screen, and a screen reader would say nothing (ruling 19).
  - Accessible names say which: "{moment}: set an effect", "{moment}: edit {name}", "{moment}: show its {count} effects in the list". The tile is a `role="group"` named by the moment.
- The stretched button's `title` is the tile's tooltip: the shown effect's full name (a tile cuts it short) and, for the three moments with a description (resting light, takeout, after the match), the description on a line of its own. A tile with no effect and no description has no tooltip. The three also carry the description through `aria-describedby`, from a `hidden` span rather than an `sr-only` one, which a screen reader's browse mode would read a second time. The old intro sentence ("The moments most lights are set up for…") goes.
- **No resting light:** while the set has effects but none switched on on `gameon` (`hasRestingLight` false), the resting light's tile has an amber dashed border and amber name, and under the grid a compact warning `AppAlert` says `wled.moments.noRest` with the action **Starter set** (busy while it is made, its hint as tooltip). An empty set shows neither: its empty list offers the starter set first.
- Hover and keyboard focus, on either button, lighten the tile. The focus ring is drawn by the stretched button's `::after`, which has the tile's corners itself.

**Effect sets** (`Library/LibrarySets.vue`, new prop `compact?: boolean`, default false; only WLED passes it):

- With two or more sets: heading row as before (title and count, **⋯**, **New set**), then the pills, and on the same row after them the status: "This is the set that plays." or "Not in use. The set that plays is {set}." with **Use this set**. No intro sentence. On a narrow screen the status wraps under the pills.
- With one set: unchanged (heading, *introSingle*, **New set**).

**The list** (`Library/LibrarySection.vue`, optional additions only):

- Its sticky heading's top offset is `calc(var(--adt-sticky-top, 0px) - 1px)` instead of `-1px`, so in WLED it sticks under the tab bar (the panel sets `--adt-sticky-top` to the tab bar's measured height) and everywhere else exactly where it did.
- Its search text is a `v-model:query` (`defineModel`, default ""): unbound it is the internal text it was. WLED binds it, empties it when another set is viewed (the section remounts per set and should open unsearched, as now), and fills it from a several-tile.
- Its picked pill is a `v-model:filter` the same way (`defineModel`, default "all"). WLED binds it, and puts it back on *All* when another set is viewed and for a several-tile (ruling 19).
- It exposes `focusHeading()`: the heading is focusable by script only (`tabindex="-1"`, no outline, as it is not a control), and the panel calls it once it has scrolled the list into view. It focuses with `preventScroll`: the scroll is the panel's own.
- The list section scrolls into view with `scroll-margin-top: var(--adt-sticky-top)`.
- Unchanged otherwise: heading, count, actions, search, pills, rows, empty state, drag.

**Ways into other tabs:** **Add › Animation packs** and the empty list's **Animation packs** open the Animation packs tab, at its list of packs.

### 3. The Animation packs tab

`Wled/PacksDialog.vue` becomes `Wled/PacksTab.vue`: what the dialog browsed now sits in the tab, and only putting a whole pack on the WLED stays a dialog.

- **In the tab:** the intro ("Ready-made animations for LED matrices…", the old overview's sentence), the device line, the pack cards (`PackCard`, two columns from `lg`, one below), and the line about other sizes. **Show animations** opens the pack's page in the tab with **All packs** to go back; single animations are added from there as now (row states, one install at a time).
- **The device line** takes the place of the always-shown address field:
  - Where the packs go: the dialog's address logic as it was. It starts from *Your WLED* (or the usual address) and follows it while the user hasn't typed an address of their own here; it is never stored. It holds still while an install's dialog is open or one runs, and catches up once that is over: the WLED an install names is the one it goes to.
  - What answered there, with the existing texts: a spinner while reading; a green dot for a matrix, now led by the address ("192.168.0.227 · {name} · WLED 16.0.1 · 64 × 8 · {free} kB free"); amber for a strip, nothing, or not a WLED. The strip's text names the address too ("{address} drives a strip of {count} LEDs. The packs are for LED matrices.", where 3.4.0 said "This WLED"): *Your WLED* may itself be a strip, and the line is about the packs' WLED (ruling 29).
  - **Change** opens the address field in place (`PackAddress`, as in the dialog), for a WLED other than *Your WLED*, such as a matrix beside the strip the effects go to. Its label is "WLED address" (`wled.address.label`, the effect dialog's own): the field is the packs' own, not *Your WLED* (ruling 29). Once open, the field stays open while the panel is.
  - With no usable address (nothing stored, no usual address, which `usualAddress()` finds only among preset and *Colour & effect* effects, so a list of URL effects has none, or one that doesn't parse) and none typed here, the field is open, empty, with its hint "Type your WLED's address to add animations.", as the 3.4.0 dialog opened. That holds from the start and whenever it comes about later, such as *Your WLED* emptied with no usual address to fall back on: the line would ask for an address with no field to type it in (ruling 28). Nothing sends the user to *Your WLED*: an address typed here is the packs' own, as before.
  - The pack page shows the same line (or the open field) in `PackPage`'s slot.
- **Add all / Update** opens an `AppModal` (title `wled.packs.dialog.title`) with `PackInstall` and the footer the dialog had per phase: confirm (Cancel, *Put it on my WLED*), running (no close, backdrop off), done (*Use this set* when it doesn't play, **Done**), failed (back, *Try again*), and *Save your old presets* where it was. **Done** closes it and shows the Effects tab on the new set, through `showTab("effects")`, which also puts the focus on that tab's button: the **Done** that was pressed goes with its dialog (ruling 23). `start()` catches a throw (a relay that broke off, the extension reloaded) and fails with the *unreachable* message, as a single animation's install does, so a dialog that can't be closed never stays running for good (ruling 25).
- **A single animation (+ on a pack's page) is put on the WLED behind a blocking progress dialog**: a small `AppModal` with the animation's name, a spinner and "Putting it on your WLED…" (`wled.packs.page.adding`) and "Keep this tab open until it's done." (`wled.packs.install.keepOpen`), no close button and no backdrop close (the dialogs have no Escape handling), which closes by itself when the install ends, however it ends. Its footer holds the keep-open line rather than a button: an empty footer would get `AppModal`'s own **Cancel**, which would close nothing here. The row then says what happened, as before (*Added to …*, *Already in …*, or the failure). In 3.4.0 the whole packs dialog stayed open and covered the panel while anything installed; in the tab, without this, the settings could be closed or reopened mid-install (a second install starting while the first still writes `presets.json`, the old presets' copy lost unseen), or an effect edited while the install's new effect shifts the list under the open effect dialog.
- **One install at a time** and the same locks as the dialog: while busy, **Change**, the sizes, **All packs**, **Add all** and **+** are disabled. **Change**, and the address field once it is open, are disabled while a whole pack's dialog is open too, not only while it runs (ruling 32). Since every install runs behind a dialog that can't be closed, nothing can unmount the panel while one runs.
- **No other tab while an install runs**: `PacksTab` exposes `busy`, and the panel's tab setter and `showTab` refuse a change while it is true. `AppModal` doesn't trap the keyboard focus, so the focus could leave the dialog for the tab bar, and a tab picked from behind it would hide the dialog with the packs' panel (`v-show`), uncovering the settings' close: the guarantee above would go (ruling 24).
- **Leaving the page while an install runs asks first**, with the `beforeunload` listener the dialog had, now in `PacksTab`.
- **The old presets.** While a copy is held (an install that couldn't put them back), the tab shows it at the top as an error `AppAlert` with `wled.packs.errors.notRestored` and **Save your old presets**, and the install modal's footer offers it as before. It stays on offer until the WLED settings close. The alert's button sits under its sentence, not in its action slot: beside the button a phone left the sentence a column of six to nine lines, as in *Your WLED*'s **Move to** (ruling 30). The copy remembers the host of the WLED it came from, and the file is named after it (`presets-<host>-<date>.json`; ruling 26). An unreadable `presets.json` reads as "may be damaged", with the held copy on offer, only on that WLED; on another it is just unreadable (ruling 27).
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

- **Effects**, except on a first run: no address (no *Your WLED*, no usual address) and no effects in any set, where it opens on **Your WLED**. Decided once, when the config has loaded, by a pure `firstTab({ address, hasEffects })`: `address` is the one *Your WLED* shows (the stored one, else the usual one), `hasEffects` whether any set has an effect.
- The settings dialog remounts the panel each time it opens, so it always starts this way.

### 7. Texts (en, de, nl)

Added (German *du*, Dutch *je*; the existing translations of the same words reused):

- `wled.tabs.effects` Effects / Effekte / Effecten; `wled.tabs.packs` Animation packs (moved from `packs.section.title`); `wled.tabs.device` Your WLED (moved from `device.title`); `wled.tabs.options` Options (moved from `sections.options`); `wled.tabs.deviceOk` "answers"; `wled.tabs.deviceWarn` "check it".
- `wled.setup.title`, `wled.setup.body`, `wled.setup.button` (the banner).
- `wled.device.next` with `{effects}` (the next-step hint).
- `wled.moments.titleIn` "Key moments in {set}", `wled.moments.count` "{set} of {total} set", `wled.moments.more` "+{count}" (the same in all three, and not listed in `locales/same-as-english.json`: `i18n:check` refuses a key there whose text has no letters), `wled.moments.tile.set|edit|show` (accessible names; `show` with plural forms).
- `wled.packs.intro` (moved from `packs.section.intro`), `wled.packs.device.change` "Change".

Changed: `wled.packs.device.found` and `foundNoRoom` lead with `{address} · `, and `wled.packs.device.strip` names the address ("{address} drives a strip of {count} LEDs. The packs are for LED matrices."); `wled.notifications.notSentBlocked` and the comments that say *Your WLED* is "at the top" now name the Your WLED tab ("The Your WLED tab says how to allow it.").

Removed with what used them: `wled.intro`, `wled.sections`, `wled.device.title`, `wled.moments.intro`, `wled.moments.edit`, `wled.moments.add`, `wled.packs.section`, `wled.packs.dialog.intro`, `wled.packs.device.label` (the packs' address field is labelled `wled.address.label`, "WLED address", which the effect dialog already had).

### 8. Docs

- `README.md`, WLED: Getting started and *Configuration Options* describe the tabs (which one opens first, where *Your WLED* and its dot, the options, the key moments as tiles, the first run's **Set up** banner and next-step hint, the starter set's places, *Game modes* "on the Options tab"); *Animation packs* describes the tab, the device line with **Change** (and the field open when there is no address), the install dialog, single animations behind a short progress dialog, and the old presets on offer until the WLED settings close; nothing says "at the top of the WLED settings" or "the packs come first" any more.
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
9. Tiles: click opens the effect (none: adds one on the trigger; several: filters the list to the trigger), ▶ plays. Two columns on a phone, four from `md`, seven from `lg` (`xl` as built: ruling 20).
10. *Changed from the prototype:* the "no resting light" warning with **Starter set** sits under the tile grid, not inside the tile: at seven columns a tile is ~110 px wide and can't hold both.
11. *New:* each tab keeps its scroll position while the dialog is open.
12. *New:* after a whole pack is put on the WLED, **Done** shows the Effects tab with the new set.
13. *New, raised by the builder check:* a single animation installs behind a short blocking progress dialog that closes itself, so, as in 3.4.0, nothing can close the settings, start a second install or edit an effect while one runs. The alternatives were to block `SettingsModal`'s close through `PageConfig` (which also leaves tab switching and the effect dialog open mid-install) or to keep the install state at module level for a reopened panel (more state, more ways to go wrong); the dialog is the smallest change that keeps every guarantee.
14. Only WLED gets the compact sets row (`compact`); the other three panels are unchanged.

Calls made while building (Tasks 3 to 5 of the plan) and in the review of the whole branch (31 to 34), each without the user, after what the build or the review of it showed. Where one differs from a section above, the section has been aligned and names the ruling:

15. *New:* the tab bar hides its horizontal scrollbar and, below `sm`, fades its right edge over a spacer after the last tab (the prototype's phone variant): a classic scrollbar (Windows, Linux) under the tabs grew the bar from 35 to 50 px, and the bar's height is where the list's heading sticks. The cost is a quieter hint that there are more tabs, and tabs that overflow from 640 px up (large text, a long translation) have neither scrollbar nor fade.
16. *New:* each tab's scroll position is recorded by a watcher that runs before the render that hides the tab, and set by the panel's `updated` hook once `v-show` has shown the new one: a `flush: "post"` watcher runs before the directives' hooks, when the old panel still shows and a position on a taller tab would be cut to its height, and a restore after `await nextTick()` would overwrite the scroll of a caller that shows a tab and then scrolls (`showList()`, a pack page's scroll to the top).
17. *New:* `showTab(id)` switches the tab and moves the focus to the new tab's button, for every button inside a panel that shows another tab (**Set up**, the next step's link, the Add menu's and the empty list's **Animation packs**, a whole pack's **Done**): the button that was pressed goes away with its panel, and focus on an element that is gone is lost to the page.
18. *New:* the panels' ids and `aria-labelledby` are derived from the tab's place in `WLED_TABS`, not written as 0 to 3, so that a reordering of the tabs moves a tab and its panel together.
19. *New:* `LibrarySection` gains an optional `v-model:filter` (default "all", like `query`) and an exposed `focusHeading()`, and a several-tile puts the pill back on *All*, sets the search, scrolls, and then focuses the list's heading: a pill left on *Off* or on another kind of trigger hid some or all of the effects the tile names, and the keyboard focus stayed on the tile, off screen, with nothing for a screen reader to say. The cost is a small addition to a shared component, which the panels that don't bind it never notice.
20. *Changed:* the tile grid is 2 columns, 4 from `md` and 7 from `xl`, not `lg` (ruling 9 and §2 first said `lg`): at 1024–1279 px a tile with "+N" left 15 to 41 px for the effect's name. The cost is two rows of tiles at those widths.
21. *New:* a tile with "+N" shows no duration, and the stretched button's `title` carries the shown effect's full name, with the moment's description on a second line where it has one: a tile has no room for the name, "+N" and a duration at once, and it cuts a name short that nothing else showed in full. The cost is a duration the list shows but a tile with several effects does not.
22. *New:* tile details that the review of the tiles found, all cheap: a tile whose effects are all switched off dims its content and not itself, so its focus ring and its amber border keep their strength; keyboard focus on either button lightens the fill as hover does; `PlayButton` gets a `small` prop in place of `!important` overrides; and the description `aria-describedby` points at is a `hidden` span, not an `sr-only` one that browse mode reads twice.
23. *New:* a whole pack's **Done** shows the Effects tab through `showTab("effects")`, which moves the focus to that tab's button, and does not just assign the tab: the **Done** that was pressed goes with its dialog, and the focus would fall to the page.
24. *New:* no other tab can be picked while an install runs (`PacksTab` exposes `busy`; the tab setter and `showTab` refuse): `AppModal` traps no focus, so the keyboard could reach the tab bar behind the install's dialog, and a tab picked there would hide the dialog with its `v-show` panel and uncover the settings' close, which is ruling 13's guarantee. The cost is a tab bar that doesn't react mid-install.
25. *New:* `start()` catches a throw and fails with *unreachable*, as a single animation's install does: a whole pack's dialog can't be closed while it runs, so one left running by a relay that broke off (the extension reloaded, say) could never be closed. The gap is 3.4.0's.
26. *New:* the old presets' copy remembers the host of the WLED it came from and names its file after it: the packs' address can move on once the hold ends, and the file would then name a WLED it didn't come from.
27. *New:* an unreadable `presets.json` reads as "may be damaged" (the not-restored failure, with the held copy on offer) only on the WLED the copy came from: elsewhere, another WLED's error offered the first WLED's file to restore.
28. *New:* the packs' address field opens whenever there is no usable address and nothing typed there, not only at mount: *Your WLED* can be emptied, with no usual address to fall back on, while the tab is open, and the line would then ask for an address with no field to type it in.
29. *Changed:* the packs' field is labelled `wled.address.label` ("WLED address") instead of "Your WLED" (`packs.device.label` goes), and `packs.device.strip` names the address instead of "This WLED": the field is not *Your WLED* (ruling 6), whose own address may be a strip, and the line is about the packs' WLED.
30. *New:* the old presets' alert has **Save your old presets** under its sentence, not in the alert's action slot: beside the button the sentence got a column of six to nine lines at phone width, as in *Your WLED*'s **Move to**.
31. *New:* a set changed while another tab shows (a whole pack's, brought in by `added`, which **Done** then shows) opens the Effects tab at its top, not at the place it was left at: §1's per-tab place yields to ruling 12's "**Done** shows the new set", because that place belongs to the old set's list, and the new set's key moments and **Use this set** would be out of view. The cost is a place lost after a set change made from another tab.
32. *New:* the packs' address line and field are disabled while a whole pack's dialog is open (`holding`), not only while an install runs (`busy`): the pack goes to the address as it is when **Put it on my WLED** or **Try again** is pressed, and `AppModal` traps no focus, so the keyboard could change it behind the dialog that names the WLED it goes to.
33. *New:* the packs tab's number is hidden from screen readers (`aria-hidden`, as the star is): a tab's name is its label, and a screen reader heard "Animation packs 2".
34. *New:* the CHANGELOG's test claim no longer covers *Key moments*: the headless run through the real config store with every write recorded was of the key moments as rows, and this change rebuilt them as tiles without running it again.

## Left to the builder

- Exact spacing, tile height and the tab bar's padding, within the prototype's look and the design tokens.
- How `PacksTab` is split internally (a composable for the install state, or one component), as long as the dialog's behaviour carries over.
- The helpers' file (`utils/wled-panel.ts`, or added to `utils/wled-moments.ts`).
