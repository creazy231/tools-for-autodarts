# Store listing images

Screenshots and promo tiles for the Chrome Web Store and Firefox Add-ons (AMO), taken on the
rebuilt autodarts site with 3.0.8. Every file is already at the size its store asks for, as a
PNG with no transparency, so it can be uploaded as it is.

They show the features people use every day rather than the newest ones: the match screens are
on autodarts' own board and in its own colours.

The screenshots for the App Store (the iPhone and Mac Safari apps) are in `app-store/`; see
[App Store](#app-store-iphone-and-mac) below. Pictures announcing Teams, 3.4's WLED changes, 3.5,
3.6 and 3.7 on Discord are in `discord/`; see [Discord: Teams](#discord-teams), [Discord: WLED](#discord-wled),
[Discord: WLED made simple](#discord-wled-made-simple), [Discord: Make it personal](#discord-make-it-personal)
and [Discord: Every dart counts](#discord-every-dart-counts).

## What goes where

| File | Size | Chrome Web Store | Firefox Add-ons |
|---|---|---|---|
| `screenshots/01-match-screen.png` | 1280×800 | Screenshot 1 | Screenshot 1 |
| `screenshots/02-caller.png` | 1280×800 | Screenshot 2 | Screenshot 2 |
| `screenshots/03-streaming-mode.png` | 1280×800 | Screenshot 3 | Screenshot 3 |
| `screenshots/04-lobby.png` | 1280×800 | Screenshot 4 | Screenshot 4 |
| `screenshots/05-settings.png` | 1280×800 | Screenshot 5 | Screenshot 5 |
| `screenshots/06-quick-correction.png` | 1280×800 | — (5 is the limit) | Screenshot 6 |
| `screenshots/07-leg-won.png` | 1280×800 | — | Screenshot 7 |
| `screenshots/08-takeout.png` | 1280×800 | — | Screenshot 8 |
| `promo-tiles/small-promo-tile-440x280.png` | 440×280 | Small promo tile | — |
| `promo-tiles/marquee-promo-tile-1400x560.png` | 1400×560 | Marquee promo tile | — |

The store icon is unchanged: `public/icon/128.png`.

## Captions for Firefox

AMO shows a caption under each screenshot, and asks for the explanation to go there rather than
onto the image.

1. Darts Zoom shows a close-up of every dart, and the Enhanced Scoring Display puts the points above each throw
2. The Caller: voice lines for scores, checkouts and game events, from your own files, predefined sets or text-to-speech
3. Streaming Mode: the board and a scoreboard on a chroma-key background, ready for OBS
4. The lobby with Discord announcements, saved players, a pinned QR code and Auto Start
5. Every feature on one settings page, each switched on or off in one click
6. Quick Correction: fix a wrongly detected dart in two clicks
7. Winner Animation and the Automatic Next Leg countdown after a won leg
8. Takeout Notification: a clear sign while the darts are being pulled

## Requirements (checked 2026-09-24)

**Chrome Web Store** ([images](https://developer.chrome.com/docs/webstore/images),
[store listing](https://developer.chrome.com/docs/webstore/cws-dashboard-listing))
- Screenshots: 1 to 5, 1280×800 (preferred) or 640×400, full bleed with square corners and no
  padding. Shown at 640×400. Google advises against text on them and for saturated colours.
- Small promo tile: 440×280 PNG or JPEG. Listed as required; listings without one are shown
  after those with one.
- Marquee promo tile: 1400×560 PNG or JPEG, optional, only used if the listing is featured.
- Store icon: 128×128 PNG, artwork 96×96 with 16 px of transparent padding.

**Firefox Add-ons** ([create an appealing listing](https://extensionworkshop.com/documentation/develop/create-an-appealing-listing/))
- Screenshots: 1280×800 (the largest size shown), or any size at 1.6:1. No fixed limit on how
  many, but each should show a key feature. Explain in the caption, not on the image.
- One set of screenshots for every language; only the captions can be translated.

## How they were made

Taken in the `yarn dev` Chrome with guest players (Anna and Tom), so no account shows on the
match screens, and with only the features named below switched on. The match shots were laid out
at 1600×1000 and scaled down to 1280×800, which gives the board room between the two 400 px
player columns; at a true 1280 px the site leaves it 352 px.

- 01: Darts Zoom (under the throw display) and Enhanced Scoring Display, during a 180
- 02: the Caller's settings, with voice lines written in for the picture
- 03: Streaming Mode alone, v2 design
- 04: Auto Start (armed, one player seated so it waits), QR Code, Discord (manual), Recent Local Players
- 05: the settings page's Matches tab, with Takeout Notification, Automatic Next Leg and Smaller Scores on
- 06: Quick Correction alone, opened on the third dart
- 07: Enhanced Scoring Display, Winner Animation and Automatic Next Leg
- 08: Takeout Notification alone

The promo tiles were drawn as HTML on the site, in its own Bebas Neue and Manrope. Their
dartboard is drawn from scratch, with no maker's name on it; the marquee's screenshot is 01.

Two things of the account still show: its avatar in the site header on 05, and "Playing with
CREAZY" under the guest on 04.

## App Store (iPhone and Mac)

`app-store/` holds the screenshots for the Safari apps, taken with 3.0.9: six for iPhone, in two
sizes, and seven for Mac. The App Store has no caption field, so each image carries its own headline, drawn
in the promo tiles' Bebas Neue and Manrope on the marquee tile's blue. The iPhone shots sit in an
iPhone 17 Pro Max with Safari's status and address bars; the Mac shots sit in a Safari window.
Quick Correction is left out, because Safari doesn't have it.

Every file is a PNG at the size App Store Connect asks for, with no transparency and an sRGB
profile. `asc screenshots validate` passes all three sets (`--device-type IPHONE_69`,
`IPHONE_65` and `DESKTOP`).

### iPhone

The same six shots come in two sizes, one for each iPhone slot App Store Connect accepts as the
main one:
- `app-store/iphone-6.9/`: 1320×2868, for the 6.9" Display slot.
- `app-store/iphone-6.5/`: 1284×2778, for the 6.5" Display slot. It is the same page rendered at
  1284/1320 scale, so the text is drawn at that size rather than resampled.

| File | Headline | Subline |
|---|---|---|
| `01-match-screen.png` | Every dart up close | Darts Zoom shows where each dart landed, right under the score |
| `02-caller.png` | Your own caller | Scores, checkouts and game events, called out loud |
| `03-lobby.png` | Start games faster | Your saved players, one tap away |
| `04-settings.png` | Everything in one place | Switch any feature on or off with one tap |
| `05-leg-won.png` | Celebrate every leg | A winner animation, then the next leg starts itself |
| `06-takeout.png` | Takeout at a glance | A clear sign while the darts are being pulled |

### Mac (2880×1800)

| File | Headline | Subline |
|---|---|---|
| `app-store/mac/01-match-screen.png` | Every dart up close | Darts Zoom and the points above every throw |
| `app-store/mac/02-caller.png` | Your own caller | Scores, checkouts and game events, called out loud |
| `app-store/mac/03-streaming-mode.png` | Ready to stream | The board and a scoreboard on a green screen |
| `app-store/mac/04-lobby.png` | Start games faster | Saved players, a QR code to join and Auto Start |
| `app-store/mac/05-settings.png` | Everything in one place | Switch any feature on or off with one click |
| `app-store/mac/06-leg-won.png` | Celebrate every leg | A winner animation, then the next leg starts itself |
| `app-store/mac/07-takeout.png` | Takeout at a glance | A clear sign while the darts are being pulled |

### Uploading

- Screenshots can't be changed while a version is in review, and both 3.0.8 versions were
  Waiting for Review on 2026-09-26. So these go on the next version of each app.
- **iPhone:** App Store Connect checks every file against the slot it is dropped into, and turns
  the wrong size away ("Mindestens ein Screenshot weist falsche Maße auf", with that slot's sizes).
  - The 6.5" Display slot, which holds the listing's three v1-site screenshots, takes
    `iphone-6.5/`. Delete the three old ones, then drop in the six in order.
  - The 6.9" Display slot takes `iphone-6.9/`.
  - Either set on its own is enough: Apple asks for 6.9" or 6.5" and fills the smaller iPhones
    from what is there. Filling both gives the largest phones a sharper picture.
  - The 5.5" set in Media Manager is v1-site screenshots too. Delete it, or those phones keep
    showing the old site.
- **iPad:** the 13", 12.9" and 11" sets are v1-site screenshots too. Nothing here replaces them.
- **Mac:** replace the three v1-site screenshots with the seven.

### Requirements (checked 2026-09-26)

From Apple's [screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/):
- iPhone 6.9": 1260×2736, 1290×2796 or 1320×2868 portrait. iPhone 6.5": 1242×2688 or 1284×2778
  portrait. One of the two is required. Smaller iPhones show scaled screenshots when they have
  none of their own.
- Mac: 1280×800, 1440×900, 2560×1600 or 2880×1800 (16:10). Required for a Mac app.
- 1 to 10 per set, PNG or JPEG, no alpha.

### How they were made

**iPhone.** Taken in a background tab of the `yarn dev` Chrome, emulating an iPhone 17 Pro Max:
440×796 CSS px at 3×, with touch and an iOS Safari user agent. 796 px is the height iOS 26 Safari
gives a page while its toolbar shows, measured with a test page in the iOS 26.5 simulator. The
status bar (62 pt) and Safari's bottom bar (98 pt) were drawn from that simulator's screenshots.

The match shots replay one leg between the guests Anna and Tom. Anna scores 100 and 140, Tom 85
and 41, then Anna's 180 leaves 81. Tom scores 60, and Anna checks out with T19 and D12.

- 01: Darts Zoom alone, top position. Enhanced Scoring Display doesn't draw below 1280 px, so it
  isn't on this one.
- 02: the Caller's library, with twelve text-to-speech lines written in for the picture.
- 03: Recent Local Players and Discord (manual). QR Code and Auto Start stay off here: at phone
  width the pinned QR card covers the Players card's buttons, and the Autostart On/Off pair makes
  the bottom bar wider than the screen.
- 04: the settings page's Matches tab, with Takeout Notification, Automatic Next Leg and Smaller
  Scores on. It is scrolled so that the site's bottom navigation covers a gap between two cards;
  the Tools overlay draws over that navigation.
- 05: Winner Animation and Automatic Next Leg, its countdown set to 30 s for the picture. On narrow
  layouts Winner Animation leaves out its "N DARTS" caption, by design.
- 06: Takeout Notification alone.

**Mac.** 1600×1000 at 2×. 01, 03, 04, 06 and 07 are the raw captures behind the Chrome set above
(3.0.8, and nothing on them has changed since). 02, the Caller's new library, and 05, the settings
page with the Export and Import menus, were taken again with 3.0.9.

**Layout.** The captures come out of the dev Chrome in Display P3, with the profile embedded.
`source/build.py` converts them to sRGB, fills `source/template-iphone.html` or
`source/template-mac.html` for each shot, and `source/render.mjs` renders the pages in a headless
Chromium of Playwright's at the exact size. The headlines are in `source/shots.json`.

```bash
python3 marketing/app-store/source/build.py prepare <captures-dir> <work-dir>
node marketing/app-store/source/render.mjs <work-dir> marketing/app-store
python3 marketing/app-store/source/build.py finish marketing/app-store
```

`<captures-dir>` holds the raw captures under the names in `shots.json`, and `<work-dir>` can be
any empty folder outside the repo. The raw captures aren't kept in the repo (about 30 MB), so
changing a headline means taking them again as described above.

Traces of the account: its avatar in the site header on iPhone 04 and Mac 05, "CREAZY" on the
settings cards' pictures, and "Playing with CREAZY" under the guest on both lobby shots.

## Discord: Teams

`discord/` holds one picture announcing Teams, made for a Discord post, in English and German, and
in two versions of each: one for before the release and one for when it is out. Each is a
1920×1080 PNG with no transparency and an sRGB profile, under 1 MB, so Discord takes it as it is.

| File | Kicker | Headline |
|---|---|---|
| `discord/teams-en-soon.png` | Sneak peek | Teams are coming |
| `discord/teams-en-new.png` | New · Beta | Teams are here |
| `discord/teams-de-soon.png` | Vorschau | Teams kommen bald |
| `discord/teams-de-new.png` | Neu · Beta | Teams sind da |

The rest is the same in every version: "Play autodarts as a team: 2 vs 2, 2 vs 1, with friends or
bots" ("Spiel autodarts im Team: 2 gegen 2, 2 gegen 1, mit Freunden oder Bots"), then four points:
shared score or own scores, team colours and turn order, the partner rule, bots on your team.

### How they were made

The picture is a 2 vs 2 own-score match between the guests Anna and Tom (TEAM RED) and Ben and Mia
(TEAM BLUE): 501, double out, first to 3 legs, with Teams the only feature on and autodarts' own
board. Anna took leg 1 and Ben leg 2. In leg 3 Tom is up and has thrown T20 T20, so his card is in
TEAM RED's colour and the pill reads "TOM to throw", with each team's 1 leg either side. The
German version is the same moment with the site in German, so the pill reads "TOM ist dran". The
pill's "first to 3" is not translated yet, and the callout stops before it in both languages.

The callout is the capture's pill row at 1.5× its size on the page, laid over the site's action
bar, which it hides. At Discord's preview width the screenshot itself is too small to read, and
the pill is what Teams adds.

Both captures are kept in `discord/source/` (1600×1000 at 2×, about 1 MB each). They are untagged
sRGB: the team gradient reads back as its hex values. So changing the text needs no new capture:

```bash
python3 marketing/discord/source/make.py prepare <work-dir>
node marketing/discord/source/render.mjs <work-dir> marketing/discord
python3 marketing/discord/source/make.py finish marketing/discord
```

The text is in `discord/source/copy.json`, the layout in `discord/source/template.html`. The
colour conversion and the headless Chromium are the App Store set's. The page loads Bebas Neue
and Manrope from Google Fonts, so rendering needs a network connection.

## Discord: WLED

`discord/` also holds one picture announcing the WLED changes of 3.4, in English and German. Like
the Teams pictures, each is a 1920×1080 PNG with no transparency and an sRGB profile, about 1.2 MB.

| File | Kicker | Headline |
|---|---|---|
| `discord/wled-en.png` | New in 3.4 | WLED levels up |
| `discord/wled-de.png` | Neu in 3.4 | WLED dreht auf |

Under the headline: "Ready-made animations for your LED matrix, from the 180 to the bust"
("Fertige Animationen für deine LED-Matrix, vom 180er bis zum Bust"), then five points: the
animation packs, the previews, the player's name on the matrix, a player's own colour for the
whole visit (*Keep the player's effect between darts*), and effect sets.

### How they were made

There is no screenshot in this one. The right side is four 64 × 8 matrices, drawn the way the WLED
settings draw a preview (`utils/led-canvas.ts`): an LED is a circle of 0.42 pitches on an
`rgb(10 10 12)` plate, and one that is off is `rgb(30 30 34)`. The picture adds a lighter centre to
each lit LED and a glow. Above each matrix are the trigger it plays on and where it comes from:

- `next_player`: the name Anna, as WLED 16 draws it with the README's player-name effect.
  *Scrolling Text* with `c2` 64 picks the font TinyUnicode 8px, and a name that fits stands still,
  centred. The font is `discord/source/wled/font_TinyUnicode_8px.wbf`, copied from
  `wled00/src/font` of WLED v16.0.1; TinyUnicode itself is public domain. The name is cyan rather
  than the README's amber, so that it stands apart from the 180.
- `180`: frame 48 of the Standard pack's `ad_w_180.gif`.
- `busted`: frame 36 of the Halloween pack's `ad_w_hw_bust.gif`.
- `idle`: frame 60 of the Halloween pack's `ad_w_hw_idle.gif`.

The frames come from `public/wled-packs/gifs`, composited by Pillow, which the settings' own GIF
decoder matches. So new text, or another frame or pack, needs no capture:

```bash
python3 marketing/discord/source/wled/make.py prepare <work-dir>
node marketing/discord/source/render.mjs <work-dir> marketing/discord
python3 marketing/discord/source/wled/make.py finish marketing/discord
```

The text and the plates are in `discord/source/wled/copy.json`, the layout in
`discord/source/wled/template.html`. `render.mjs` renders every page in `<work-dir>`, so the Teams
and WLED sets each need a work-dir of their own. Rendering needs a network connection for the fonts,
as it does for Teams.

## Discord: WLED made simple

`discord/` also holds one picture announcing 3.5, in English and German. Like the others, each is a
1920×1080 PNG with no transparency and an sRGB profile, about 1.3 MB.

| File | Kicker | Headline |
|---|---|---|
| `discord/wled-simple-en.png` | New in 3.5 | WLED made simple |
| `discord/wled-simple-de.png` | Neu in 3.5 | WLED ganz einfach |

Under the headline: "One address, one click, and your lights play along" ("Eine Adresse, ein Klick
und deine Lichter leuchten mit"), then five points: *Your WLED*, the starter set, *Colour & effect*
without a preset, animations that play to the end (*Plays at least*), and the Christmas pack in
48 × 16 too. The German uses the settings' own names: *Dein WLED*, *Starter-Set*, *Farbe & Effekt*.

### How they were made

As for 3.4's WLED picture, there is no screenshot. The right side is three matrices of the Christmas
pack at one LED pitch, stacked into a tree, each under the trigger it plays on, the pack's name in
the picture's language (from `public/wled-packs/index.json`) and its size:

- `miss`: frame 24 of `ad_xm_miss.gif` (32 × 8), the snowman and MISS.
- `idle`: frame 9 of `ad_xl_xm_idle.gif` (48 × 16), Santa's sleigh over the village.
- `180`: frame 47 of `ad_w_xm_180.gif` (64 × 8), three presents and the 180.

The snow behind them comes from a fixed seed, so the flakes land in the same places on every render.

```bash
python3 marketing/discord/source/wled-simple/make.py prepare <work-dir>
node marketing/discord/source/render.mjs <work-dir> marketing/discord
python3 marketing/discord/source/wled-simple/make.py finish marketing/discord
```

The text and the plates are in `discord/source/wled-simple/copy.json`, the layout in
`discord/source/wled-simple/template.html`. It needs a work-dir of its own and a network connection
for the fonts, as the other two do.

## Discord: Make it personal

`discord/` also holds one picture announcing 3.6, in English and German. Like the others, each is a
1920×1080 PNG with no transparency and an sRGB profile, about 1.1 MB.

| File | Kicker | Headline |
|---|---|---|
| `discord/triggers-en.png` | New in 3.6 | Make it personal |
| `discord/triggers-de.png` | Neu in 3.6 | Ganz persönlich |

Under the headline: "A call, a sound, a light and a GIF of their own for every player" ("Für jeden
Spieler eigene Ansagen, Sounds, Lichteffekte und GIFs"), then five points: `+` triggers for a player,
seat or game, a GIF for every winner, *Priority*, Darts Zoom's *Keep the board drawn* and Streaming
Mode's *Lock layout*. The German uses the settings' own names: *Priorität*, *Board gezeichnet lassen*,
*Layout sperren*.

### How they were made

There is no screenshot in this one either. The right side is one trigger, `gameshot+alice`, as a
chip, and under it what that trigger does in each of the four features that take it, all drawn by
the template:

- Animations: a GIF of a trophy over a burst of red, with Alice's name on a banner, drawn in SVG.
- Caller: the call, "Game shot, Alice!", in a speech bubble.
- Sound FX: a song of hers playing, with the libraries' square blue play button and a waveform.
- WLED: ALICE on a 32 × 8 matrix, the way 3.4's picture draws a name: TinyUnicode 8px
  (`discord/source/wled/font_TinyUnicode_8px.wbf`), centred, with a burst added on either side.

The confetti, the GIF's rays and the waveform come from a fixed seed, so every render is the same.

```bash
python3 marketing/discord/source/triggers/make.py prepare <work-dir>
node marketing/discord/source/render.mjs <work-dir> marketing/discord
python3 marketing/discord/source/triggers/make.py finish marketing/discord
```

The text is in `discord/source/triggers/copy.json`, the layout in
`discord/source/triggers/template.html`. It needs a work-dir of its own and a network connection for
the fonts, as the other three do.

## Discord: Every dart counts

`discord/` also holds one picture announcing 3.7, in English and German. Like the others, each is a
1920×1080 PNG with no transparency and an sRGB profile, about 1.4 MB.

| File | Kicker | Headline |
|---|---|---|
| `discord/every-dart-en.png` | New in 3.7 | Every dart counts |
| `discord/every-dart-de.png` | Neu in 3.7 | Jeder Dart zählt |

Under the headline: "A trigger for every dart of the visit, suggested as you type" ("Ein Trigger für
jeden Dart der Aufnahme, vorgeschlagen beim Tippen"), then five points: a dart's place in the visit,
two darts together, `%` for any dart, the right call after a correction, and the New Year's Eve pack.

### How they were made

There is no screenshot in this one either. The right side is one visit of three treble 20s, in three
parts. The first, second and third dart are pink, cyan and gold throughout, the colours of the rockets
in the pack's 180:

- The board: a close-up drawn in SVG from a real board's measures, with no maker's name on it, and three
  numbered darts in the treble 20.
- The trigger field, drawn as the settings draw it: `t20_` typed, and under it what the field suggests
  for that, word for word and in its order, the same in all four features. The lines are in `copy.json`
  and come from `utils/trigger-suggestions.ts` and `locales/*/triggers.ts`.
- The matrix: frame 54 of the New Year's Eve pack's `ad_xl_ny_180.gif` (48 × 16), which plays on `180` and
  on `t20_t20_t20`, the fourth suggestion. Its label has the pack's name in the picture's language (from
  `public/wled-packs/index.json`) and its size.

The fireworks behind them come from a fixed seed, so every render is the same.

```bash
python3 marketing/discord/source/every-dart/make.py prepare <work-dir>
node marketing/discord/source/render.mjs <work-dir> marketing/discord
python3 marketing/discord/source/every-dart/make.py finish marketing/discord
```

The text is in `discord/source/every-dart/copy.json`, the layout in
`discord/source/every-dart/template.html`. It needs a work-dir of its own and a network connection for
the fonts, as the other four do.
