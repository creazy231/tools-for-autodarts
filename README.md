<p align="center">
  <img src="assets/autodarts-tools-logo.png" alt="Tools for Autodarts Logo" width="200">
</p>

<h1 align="center">
Tools for Autodarts
</h1>

<p align="center"><img src="https://img.shields.io/github/actions/workflow/status/creazy231/tools-for-autodarts/release.yml" alt="GitHub Actions Workflow Status">&nbsp;<img src="https://img.shields.io/github/package-json/v/creazy231/tools-for-autodarts" alt="GitHub package.json version">&nbsp;<a href="https://github.com/creazy231/tools-for-autodarts/releases"><img src="https://img.shields.io/github/v/release/creazy231/tools-for-autodarts" alt="GitHub Release"></a></p>

<p align="center"><a href="https://chromewebstore.google.com/detail/tools-for-autodarts/oolfddhehmbpdnlmoljmllcdggmkgihh"><img src="https://img.shields.io/chrome-web-store/v/oolfddhehmbpdnlmoljmllcdggmkgihh?logo=google-chrome&logoColor=%23FFFFFF&label=Chrome" alt="Chrome Web Store Version"></a>&nbsp;<a href="https://addons.mozilla.org/de/firefox/addon/tools-for-autodarts"><img src="https://img.shields.io/amo/v/tools-for-autodarts?logo=firefox&logoColor=%23FFFFFF&label=Firefox" alt="Mozilla Add-on Version"></a>&nbsp;<a href="https://apps.apple.com/de/app/tools-for-autodarts/id6479754594"><img src="https://img.shields.io/itunes/v/6479754594?logo=apple&logoColor=%23FFFFFF&label=MacOS%20%26%20iOS" alt="App Store Version"></a>&nbsp;<a href="https://intradeus.github.io/http-protocol-redirector?r=altstore://source?url=https://raw.githubusercontent.com/creazy231/tools-for-autodarts/refs/heads/main/Autodarts_Tools_Source.json"><img src="https://img.shields.io/github/v/release/creazy231/tools-for-autodarts?logo=apple&logoColor=%23FFFFFF&label=AltStore%20iOS&color=007AFF" alt="AltStore iOS Version"></a></p>

<p align="center"><a href="https://chromewebstore.google.com/detail/tools-for-autodarts/oolfddhehmbpdnlmoljmllcdggmkgihh"><img src="https://img.shields.io/chrome-web-store/users/oolfddhehmbpdnlmoljmllcdggmkgihh?logo=google-chrome&logoColor=%23FFFFFF&label=Chrome%20Users" alt="Chrome Web Store Users"></a>&nbsp;<a href="https://addons.mozilla.org/de/firefox/addon/tools-for-autodarts"><img src="https://img.shields.io/amo/users/tools-for-autodarts?logo=firefox&logoColor=%23FFFFFF&label=Firefox%20Users&color=4c1" alt="Mozilla Add-on Users"></a>&nbsp;<a href="https://ko-fi.com/creazy231"><img src="https://img.shields.io/badge/Ko--fi-Support%20me%20on%20Ko--fi-FF5E5B?logo=ko-fi&logoColor=white" alt="Support me on Ko-fi"></a></p>

<hr>

> [!CAUTION]
> **Tools for Autodarts** is developed by the community and is not an integral part of the official Autodarts platform.

## 📋 Overview

Tools for Autodarts is a browser extension that enhances your gaming experience on [autodarts.com](https://autodarts.com). It adds numerous quality-of-life features, customization options, and advanced functionality to make your Autodarts experience more enjoyable and personalized.

## 💾 Installation

### 🌐 Browser Extensions
- [Chrome Web Store](https://chromewebstore.google.com/detail/tools-for-autodarts/oolfddhehmbpdnlmoljmllcdggmkgihh)
- [Firefox Add-ons](https://addons.mozilla.org/de/firefox/addon/tools-for-autodarts)
- [MacOS & iOS App Store](https://apps.apple.com/de/app/tools-for-autodarts/id6479754594)
- [iOS sideload via AltStore](https://intradeus.github.io/http-protocol-redirector?r=altstore://install?url=https://github.com/creazy231/tools-for-autodarts/releases/latest/download/autodarts-tools-ios.ipa)

### 📱 AltStore Installation Guides (iPhone/iPad)
- [Windows Installation Guide](https://faq.altstore.io/altstore-classic/how-to-install-altstore-windows)
- [macOS Installation Guide](https://faq.altstore.io/altstore-classic/how-to-install-altstore-macos)

### 🌐 AltStore Source
- [View in Browser](https://therealfoxster.github.io/altsource-viewer/view/?source=https://raw.githubusercontent.com/creazy231/tools-for-autodarts/refs/heads/main/Autodarts_Tools_Source.json)
- [Add to AltStore](https://intradeus.github.io/http-protocol-redirector?r=altstore://source?url=https://raw.githubusercontent.com/creazy231/tools-for-autodarts/refs/heads/main/Autodarts_Tools_Source.json)

## 🌐 Languages

Tools for Autodarts speaks **English**, **German** and **Dutch**, in whichever language autodarts is set to. It has no language setting of its own, so the extension and the site never disagree on one screen.

- Pick the language on autodarts, in **Settings → General → Language** or in the user menu, and Tools follows it
- `/settings/general` says so under the Language setting, in the language that is picked: *Also changes the language of Tools for Autodarts and its features*
- *System* follows your browser's first language, if that is English, German or Dutch
- Any language Tools has no text for shows English, so a browser set to French under *System* gets English
- A switch takes effect at once on the page you made it on. A tab that is already open follows when it next loads, as autodarts' own text does

**What is translated**
- Every feature's name and settings, and the notifications
- Everything Tools draws on autodarts' own pages: lobbies, matches, boards and the settings pages
- The Discord announcement, which is written in the host's language

**What is not**
- What you type or import, such as the names of sounds, players and teams, or the text of a text-to-speech sound
- Trigger tokens like `t20` or `gameshot`, since those are what you type
- The voices of the **Caller** and of text-to-speech sounds, which you pick in their own settings
- Brand names, such as *Tools for Autodarts*, *Discord* and *WLED*
- This README and the changelog, which stay in English and use the English names of the features

### 📝 Translations are welcome

The texts are in [`locales/`](locales): English in `locales/en`, German in `locales/de` and Dutch in `locales/nl`. [`locales/GLOSSARY.md`](locales/GLOSSARY.md) lists the words that are settled, among them autodarts' own for its buttons and darts terms. **The Dutch has not been checked by a native speaker yet**, so a Dutch speaker's review is the most welcome help of all. A pull request or an issue is fine.

- `yarn i18n:check` checks the catalogs and the code: a text missing in one language, an untranslated sentence, and literal text left in a template
- `yarn i18n:site "next leg"` prints autodarts' own English, German and Dutch for a word, so a button never has two names
- Every new or changed text ships in all three languages in the same change. The rules are in the Translations section of [CLAUDE.md](CLAUDE.md#translations-english-german-dutch)

# 📑 Table of Contents

- [Overview](#-overview)
- [Installation](#-installation)
- [Languages](#-languages)
- [Features](#-features)
  - [Lobby Enhancements](#-lobby-enhancements)
  - [Match Customization](#-match-customization)
  - [Gameplay Features](#-gameplay-features)
  - [Audio Features](#-audio-features)
  - [Triggers](#-triggers)
  - [Trigger Priority](#️-trigger-priority)
  - [WLED Integration](#-wled-integration)
  - [Animations](#-animations)
  - [Utility Features](#-utility-features)
- [Online Teams and your data](#-online-teams-and-your-data)
- [Configuration](#️-configuration)
- [Development](#-development)
- [Contributing](#-contributing)
- [Show your support](#️-show-your-support)
- [Credits](#-credits)
- [License](#-license)

## ✨ Features

### 🚪 Lobby Enhancements
- **Auto-Start**: Adds an **Autostart On / Autostart Off** toggle beside the lobby's *Start Game* button. While it is on, the game starts 3 seconds after another player joins
  - Those 3 seconds are a grace period: someone who joins the wrong lobby and leaves again cancels the start instead of triggering it
  - Every lobby opens with it off — it presses a button that starts a real game, so the choice is never carried over from an earlier lobby
  - The toggle is there from the moment the lobby opens, whatever the button beside it currently says, and in every language the site offers
- **Discord Webhook Integration**: Sends invitation links for private lobbies to your Discord server
  - **Send manually**: Adds a **Discord** button to the lobby's *Players* header, next to Shuffle, so you choose when to announce. With this off, the webhook fires as soon as the lobby opens
  - **Auto-Start Timer**: Automatically starts the game after a configurable time delay once the webhook is sent
  - The announcement is edited in place once the game starts, so the channel does not fill up with lobbies nobody can join
- **Extended Recent Players List**: Autodarts remembers your last **6** local players and drops the rest for good. This keeps every name you have entered
  - A **Saved players** strip appears under the lobby's player list — one click adds a player, however long ago you last used them
  - The full list is also written back into the site's own *Add Player* dialog, so it offers everything rather than the last six
  - The number of names kept is configurable, and individual names can be removed from the settings page, which takes them out of autodarts' own *Add Player* list as well, a lobby open under the settings included
- **Local Lobby**: Sets a private lobby up for everyone to play at your dartboard
  - Your own entry is removed, so the players are the guests you add rather than the account that opened the lobby
  - Anyone who joins on their own board is moved onto yours
  - Only runs in **private lobbies that you host**
- **Teams**: Play in teams, on a shared score or each on their own
  - **Add Team**, beside *Add Player* and *Add Bot*, opens a drawer like the site's own: the team's name, its colour and its players in throwing order. Pick saved players or type new names, and drag them into order. Teams you have added before are one tap away under **Saved teams**, at the top of the drawer
  - A team can be a **single player**, for 2 vs 1. With a shared score, the player on their own throws every visit of their team's turn; with own scores, the bigger team throws more often each round, which the lobby says under its players
  - In the drawer, the **✕** on a name deletes it from your recent players, from Saved players and from the site's own list alike, with a second click to confirm. A name that belongs to a saved team stays until the team goes, and the bin beside a saved team deletes the team
  - **Two formats**, chosen in the drawer: *Shared score* makes the team one player on your board, and its players take turns on that score. *Own scores* keeps everyone on their own score, and a leg counts for the team of whoever checks out: the first team to the lobby's "First to N legs" wins the match. The first team in a lobby sets its format
  - With own scores, a team can mix guests, people playing on their own board and bots (bots in X01 and Cricket). Pick seats already in the lobby, type new names, or add a bot at its level under **Bots** in the drawer: pick the level and press *Add bot*, and it joins with the team. A bot added with the site's own *Add Bot* is tapped under *In this lobby*. With **Online Teams**, a player on their own board who has Tools joins a team themselves (below). The seats are kept in turn order so the teams alternate. Own scores play legs, not sets. Without **Online Teams**, only the browser that added a team shows it
  - When an own-score team wins, the pill says so and Next Leg is held back. The site still counts the match per player, so it's only saved to your history when the winning leg also took one player to the target
  - **Partner rule** (own scores, X01, two teams): a switch on the lobby page, under *Autoscoring* and the Online Teams card. Each lobby keeps its own, and the next lobby starts from the last one you set. Nobody may check out while their partner has more left than both opponents together. A checkout that breaks it counts as a bust, and the pill warns before the visit. The site shows it as a bust too, without its GAME SHOT animation or its caller's "game shot", while the darts are taken back and the turn passes. The Caller, Sound FX, WLED and Animations play their `partner_rule` trigger for it (`ambient_partner_rule` in Sound FX), or `busted` when they have none, and never a game shot
  - The colours are the card colours from **Colors**: raspberry, its nine pairs, or a pair of your own. A colour another team in the lobby already has is greyed out, and a saved team whose colour is taken joins in the next free one
  - In the lobby, a team's row wears its colour and lists its players in order, and the pencil beside it edits the team
  - In the match, the card of the team that's up is filled with the team's colour instead of raspberry, and a waiting team's name tag carries its colour. Each card lists the team's players, the one throwing filled white. A pill under the turn bar says who's up ("TOM to throw"), and fades to the next team's colour at each handover. After a checkout it says who won the leg ("TEAM RED wins the leg"). It's one line that never wraps, so the board keeps its size: with own scores the teams' legs sit either side of it, and the partner rule's warning and bust take the pill itself. On a phone and in portrait, where the cards sit above the board, the top bar's cells get no extra rows, and own-score cards there leave out the team chip that the pill's legs already give
  - Every new leg starts with each team's next player. The order is worked out from the site's own set, leg and round, so a reload or an undo doesn't throw it off. **Tap a name** in a team's card to make that player the one who's up (or next), and the order carries on from them
  - The **Caller**, **Sound FX** and **WLED** call the player whose turn it is by their name, by their team's name when they have nothing for the player, and with their own fallback after that (`next_player`, `ambient_next_player`), with a shared score and with own scores alike. A leg or match won goes to whoever checked out, by their name or their team's (`gameshot+<name>`, `matchshot+<name>`)
  - Teams are remembered by name: any guest of yours with a saved team's name plays as that team, in any lobby
  - With a shared score, each team is a guest on its captain's board. With **Online Teams**, below, every screen in the lobby shows every team; without it, only the browser that added a team shows it. Bots can play against a team but not in one, since the server throws every visit of a bot's seat: use own scores to put a bot on a team
  - Switching Teams off in the settings takes it off an open lobby or match straight away
  - **Online Teams**: two teams can play X01 or Cricket (Tactics included) from two boards in different places, in one autodarts online lobby. Autodarts runs the match: each team's darts come from its own board, and the site hands the turn between the boards. Tools shows both teams the Teams way on both screens
    - The host adds their team and copies **Invite a team**, beside *Shuffle* in the Players card. The other captain opens the link, and Tools offers to join with one of their saved teams, seated on their own board
    - Each captain edits and corrects only their own team. With own scores, the host's Tools alternates everyone's seats, and the partner rule is the host's
    - **Players on their own board** join a team themselves, with own scores: the captains add their teams, and each player taps **Play for TEAM RED** in the invitation above the Players card. Tools seats them on their own board first if they came in through *Invite a team*'s link. The **Leave team** button on their own row, a person with a minus beside its ✕, takes them off it again, and only they can. So four players on four boards can play two against two
    - Every Tools in the lobby needs this version or newer. While one is older, the invitation names its account and **Play for** waits, and once a player has joined, the chip beside the player count names that account too: its screen would show the player without a team
    - A chip beside the player count shows the connection: connecting, ready, in sync with whom, not connected, or offline. Tap it to see the server, who is connected and what is shared. In the match, *Teams offline* in the pill says the other team's players may be out of date
    - Both captains need Tools with Teams on. Without it, the other team shows as plain seats, and the match plays as normal
    - Switch it on or off in its card on the lobby page, under *Autoscoring*, or under Teams → **Online Teams**. It's one switch, for every lobby and match. What it shares is under [Online Teams and your data](#-online-teams-and-your-data)
- **QR Code**: Pins the lobby's join code to the top right corner, so anyone walking up to the board can scan it without the host opening anything
  - It is the same code Autodarts' own button shows: scanning it adds you to the lobby as a player on the board of the account showing the code
  - Autodarts' own QR button occupies the same corner, so it is hidden while the pinned code is up and comes back the moment you close it
  - The ✕ underneath hides the code for the rest of that lobby; from then on the site's own button is there if you want it
  - On a tournament page the code goes into the **Invite** dialog instead, under its title, so the tournament's link can be scanned rather than sent

### 🎨 Match Customization
- **Colors**: Recolours the match screen. Everything starts at autodarts' own colours, so switching it on changes nothing until you pick something
  - **Player card**: the card of the player whose turn it is, in autodarts' own raspberry, one of nine colour pairs (*Blueberry*, *Ocean*, *Lime*, *Petrol*, *Orange*, *Crimson*, *Gold*, *Slate* and *qwellcode*), or two colours of your own. *qwellcode* goes with the qwellcode board in Board Skins: its dark green ring into its lime. It follows that player in every layout the match screen has, the 3+ player top bar included. A bust and a won leg keep autodarts' own colours, and so does the winner's pattern
  - **Background**: the page behind the match, in autodarts' own midnight, one of eight dark pairs (*Royal*, *Forest*, *Petrol*, *Wine*, *Plum*, *Ember*, *Graphite* and *qwellcode*, in the qwellcode board's dark green), or two colours of your own. The bottom bar and its buttons follow it: the bar a shade lighter than the page, and undo, *Next*, the input picker and the camera button beside the board in the page's colour, their labels as readable as on autodarts' own blue. Once a leg is won, the border that spins round the bar turns in lighter shades of it. autodarts' mark stays on it, tinted to go with the colours
    - **On every autodarts page**: puts the background on every page, the lobby, the home page and the settings included, rather than on the match screen alone. The settings page shows a change at once
  - **More colours**: the other players' cards and the throw bar, the text on the cards and in the throw bar, and the bottom bar that holds undo and Next, each with a button back to autodarts' own. A bottom bar colour picked here wins over the background, and the bar's buttons then follow it instead
  - A preview of the match screen in the settings, drawn from autodarts' own card, shows every change as you make it, on your **Board Skins** board when that is on
  - Editing either colour of a preset turns it into a pair of your own, starting from the preset's colours
- **Streaming Mode**: Replaces the whole match screen with a broadcast overlay — a chroma key background, the dartboard, and a scoreboard you place where you want it
  - Switched on and off from the **stream icon in the match header**, next to the site's own icons. While the overlay is up it covers that header, so the overlay itself carries the way back out: the **✕** in its footer, or a click anywhere on the background
  - **Design**: two scoreboards to choose from, switchable mid-match
    - **Classic** (default): white rows on a black grid, cyan for whatever is live
    - **Autodarts**: follows autodarts' own design language — flat surfaces with no borders or shadows, condensed uppercase names, and one blue for the player at the oche. A bust shows as a red badge rather than a word in the score cell
  - **Background**: either a chroma key colour of your choice (green by default) or an image you upload
  - **Board**: your choice of the live camera picture, or autodarts' own drawn board — the drawn one is a live copy, hit highlight and all, so it stays sharp at any size and works with no board attached. The camera option falls back to the drawn board whenever no camera is running
    - While **Board Skins** or **Board View** is on, that feature chooses what the board shows and Streaming Mode leaves it alone. The drawn board wears the skin Board Skins is drawing
  - **Scoreboard**: one row per player with legs, sets and remaining score, the player at the oche marked with a dart in the Classic design and a blue bar in the Autodarts one
    - Rows stay in seating order for the whole match. Autodarts re-orders its player list every leg so whoever throws first comes first, which used to make the rows swap places mid-match
    - It scales itself down to fit the window — narrow or short, and whichever design and however many players — on top of whatever the *Score Scale* slider asks for. With the layout locked, it keeps the size it had when you locked it
  - **Throws** (optional): the three darts of the visit in progress plus the turn total, or **Bust**. Darts of the previous player's visit are not shown once the throw has passed on
  - **Checkout suggestions** (optional): the remaining route for the player at the oche, shifted along as each dart lands
  - **Averages** (optional): leg / set / match average beside each name; the Autodarts design shows the narrowest one the match has reached
  - **Footer text**: your own line along the bottom, or *Game provided by Autodarts.com*
  - Drag the board and the scoreboard anywhere, with the mouse or a finger; scale each with the sliders behind the gear in the footer. A drag can start anywhere on the scoreboard, the gear and the ✕ included, and only a click opens the settings or leaves the overlay. *Reset positions* on the settings page puts them back, and takes effect on an overlay that is already up
  - **Lock layout**, on the settings page under *Layout* and behind the gear: keeps the board and the scoreboard exactly where they are and at their size, so a crop in OBS or other streaming software stays right from match to match, after a restart too. While it is on, nothing can be dragged or scaled, and the window no longer changes them: the scoreboard stops shrinking to fit a smaller window, and the board keeps the width it had instead of following the window's. A scoreboard still grows upwards for a third player and more, with its bottom edge where it was
    - Locking a scoreboard still in its first corner fixes it where it is drawn, so it no longer moves with the window's corner
    - *Reset positions* and the sliders wait until it is unlocked. If the window ever gets too small to reach the gear, unlock it on the settings page
  - Nothing else the extension draws appears over the overlay — takeout notices, replays and corrections all stay behind it, so they cannot darken the chroma key mid-stream
  - Everything on the settings page applies to a match already in progress — no need to leave and come back
- **Virtual Board Surround**: Adds a customizable surround to the dartboard
- **Darts Zoom**: A close-up of where each dart of the current visit landed, one tile per dart
  - Three positions. **Bottom** (default) gives each dart a third of the window along the foot of the screen, and moves autodarts' undo and next buttons up to the free space in the top right so they are not covered; **Top** leaves those buttons alone and puts the same strip under the throw display, as wide as it is — and it follows the throw display when the site changes layout
    - In the **Bottom** position that bar can be dragged anywhere in the window — the top right is only where it starts, and what is free space on one screen is the scoreboard on another. Grab it anywhere, buttons included: it stays a normal press until you actually move, so undo and Next go on working. Where you leave it is remembered, and it is always kept fully on screen, so a spot chosen on a large monitor is pulled back into view on a smaller one rather than lost off the edge. *Reset bar position* in the settings puts it back in the corner
  - **On Board** adds nothing to the screen at all: autodarts' own board — the camera view, or the vector board when no camera is running — zooms in on each dart as it lands and pulls back out again
    - Configurable hold time, one second by default; it also pulls back out the moment the visit ends or passes to another player
    - Only a dart that has just been thrown moves the board — one your board or Lens detected, or a bot's. Correcting one, with autodarts' own correction or **Quick Correction**, taking one back, or entering one by hand — clicked onto the board or typed in on the keypad, as when the board missed it — leaves it where it is: a zoom is how you know a dart landed, so it should not go off while you are fixing the score
  - View mode: camera 1, 2, 3, or autodarts' own dartboard — the same choice **Board View** offers. A camera's close-ups are that camera's own picture; the drawn board's are a copy of the board, which is vector art, so they stay sharp at any zoom and show the site's hit highlight. It puts the board itself on your choice when a game starts and back again whenever the site changes it on its own, unless **Board Skins** or **Board View** is on — then that feature decides. The drawn board's close-ups wear the skin Board Skins is drawing
    - A camera's close-up is always the picture taken after its own dart landed. autodarts shows that picture a moment after the dart is scored, usually a fifth of a second later, so that is when the close-up appears. If no picture comes within the *Picture wait*, a second and a half unless you change it, it shows the board as it is until the picture does come. A longer wait suits a slow connection, a shorter one a quick thrower
    - **Keep the board drawn** (off by default) keeps autodarts' board on the drawn board while the close-ups still show the camera you chose, as they could before autodarts' rebuild. autodarts only sends a camera's pictures while its board shows that camera, so Darts Zoom then fetches them itself, over a connection of its own, for the board of whoever is throwing, an online opponent's included. Each picture still goes to the dart it was taken after, and the *Picture wait* applies as before. With **Board Skins** or **Board View** on, the close-ups show the camera whatever those keep the board on. A bot's darts and darts entered by hand have no picture, and show the drawn board
  - Adjustable zoom level, scaled to the position: the bottom strip is a third of the window wide, so the same level there magnifies far more than a narrower tile would, and it is eased off to suit; the top strip, a third of the throw display wide, takes the level as it is
  - New darts fade in as they land, or as their camera picture comes in (rising from the foot of the screen in the bottom strip); darts already on screen are left alone
  - The board shrinks to make room, so the close-ups never cover it — at any window size, including tablets
  - Autodarts' own sheets, dialogs and chat messages open in front of the close-ups, as they do over the rest of the match, so the match chat's message field is never hidden behind the bottom strip
  - An optional centre dot marks the exact point
  - Can be limited to your opponents' darts, or to visits where a checkout is on
  - Clears when the visit is handed over; a busted visit stays up, since the darts are still in the board
  - Stands down entirely during the bull-off, taking up no room at all until the match proper begins
- **Board View**: Start every game — bull-off included — showing the camera, or the drawn board, you actually want
  - Autodarts has one button for this and it only cycles (camera 1, 2, 3, drawn board, round again); this presses it for you until your choice comes up
  - It waits for a button that can actually be pressed. While a bot, or a seat scored by hand, is at the oche the button is disabled and blank — and blank is not the drawn board, however much it looks like it
  - It presses again whenever the site forgets the view: the screen being rebuilt after the bull-off, or the turn passing to a board the site has not been told about yet, both of which put camera 1 back on their own
  - Cycling the view yourself — the button, or autodarts' own `1` / `2` / `3` keys — hands it over to you until the next leg begins
  - Boards with fewer cameras have a shorter cycle, so asking for one that is not there leaves the view alone rather than pressing forever
  - While it is on, it is the one in charge: Darts Zoom's *View Mode* stops switching the board and only decides where its close-ups come from
  - **Board Skins** outranks it: while that is on, the board is kept on the drawn one and Board View stands aside
- **Board Skins**: Play on autodarts' drawn dartboard in another design
  - Six to choose from, each previewed in the settings — three to a row, two on a phone: **Default**, the board autodarts draws today, left exactly as it is; **Classic**, the board autodarts drew before its rebuild; **qwellcode**, black and white segments ringed in dark green and lime; **Opal**, mother-of-pearl segments on plum in a copper ring; **Marble**, black and white marble veined with gold in a gilded rim; and **Sorbet**, lemon, coral and mint pastels on a lavender ring
  - A skin can be a drawing (SVG) or a picture (JPEG, PNG). A picture is put up only once it has loaded, so the board is never shown empty, and if it cannot be loaded autodarts' own board stays
  - Every board the match draws wears it — for your own visits, guests' and bots', the bull-off included — and so does the magnified board autodarts opens while you aim by touch
  - The darts and the yellow of a hit stay on top of it, and aiming by hand lands exactly where it would on autodarts' own board: the skin is drawn to the same grid
  - Games played at particular numbers, such as Around the Clock, dim every segment but the target; they dim on the skin too, with the numbers kept bright as autodarts keeps its own
  - Darts Zoom's close-ups and Streaming Mode's board wear it as well. For camera close-ups under a skinned board, switch on Darts Zoom's *Keep the board drawn*
  - A camera's picture has no board to redraw, so it also keeps the drawn board up while a game is on, pressing autodarts' camera button until it shows, the way Board View does. Cycling the view yourself — the button, or autodarts' own `1` / `2` / `3` keys — hands it over to you until the next leg begins
  - While it is on, it is the one in charge of the view: Board View stands aside, and Darts Zoom and Streaming Mode no longer switch the board
  - **Only visits at your board** (off by default) keeps the skin, and the drawn board, to the visits thrown at your board: yours, your guests' and your bots'. A visit at another board, an online opponent's at their own for instance, is left as autodarts shows it: on that board's camera, without the skin, so you see their live board. Nothing presses the camera button while their board is up
  - The skin is only ever drawn in your own browser. Your opponent sees the board their own settings give them, never your skin
- **Automatic Fullscreen**: Adds a fullscreen toggle to the match header, alongside the site's own icons
  - It also goes fullscreen by itself on entering a match, but only when the browser allows it. Fullscreen may only be entered straight off a click, and arriving from the lobby's *Start Game* is usually too long ago to count — so most of the time the header button is the way in
- **Adjustable UI Elements**: Modify the size of legs, sets, and match information — the "Leg / Match" averages row wraps onto a second line rather than being cut short when it no longer fits the card
- **Larger Player Names**: Increase the font size of player names for better visibility during matches
  - Both sizes are given in rem — 1 is the browser's base size, 16 pixels by default — and both work in every layout of the match screen, the sidebar of a narrower window included

### 🎮 Gameplay Features
- **Takeout Visualization**: Visual notification while the board is waiting for the darts to be pulled
  - A **Removing Darts…** panel in the middle of the screen, in the site's own warning colour and display face
  - Click it to put it away; it stays away for that takeout and returns on the next one
  - Clicking it also resets the board, for a takeout the board never sees finish — through the match screen's own `R` shortcut, so it works whatever language the site is shown in
  - Only ever shown for a takeout happening right now, on a board this page is about — the board you are watching when you follow one, otherwise a board playing in this match. A board elsewhere no longer puts it on your screen, and neither does one left mid-takeout by an earlier game
- **Automatic Next Player**: Presses *Next* for you when a takeout never finishes
  - A countdown appears on the site's own *Next* button as soon as takeout starts — configurable, 10 seconds by default and at least one: a 0 saved by an older version counts one second
  - Clicking anywhere calls it off; so does the board coming back before it runs out
  - Skipped during the bull-off, which has no next player to move to
- **Automatic Next Leg/Set**: Starts the next leg once the darts are out of the board
  - Counts down on the site's own *Next Leg* button — configurable, 5 seconds by default — and presses it
  - Waits for the board to report the takeout finished, not just for the leg to be won, so the countdown does not run while you are still pulling darts
  - Someone at the board again pauses the countdown, and it starts again from the top once they are done, however that takeout ends. Anything else the boards report, such as a reset or the other board in an online match, leaves it running
  - The countdown is at least a second: one saved as 0 by an older version counts one second, as it did in 2.x
  - The time counts from the takeout, even when the darts are out before autodarts has finished its GAME SHOT animation and drawn *Next Leg*: the countdown appears on the button with what is left, and a button drawn after the time is up is pressed straight away
  - Works in games played without legs or sets, such as Count Up, where *Next Leg* starts the next game. Once a match played to legs or sets is won, there is no next leg and nothing is pressed
- **Smaller Font for Inactive Players**: Reduces the font size of scores for players not currently throwing
- **External Boards Support**: Follow a board that is not your own — save any board by name and open its live view in one click
  - Adds an **External Boards** section to the *My Devices* page
  - Paste either the board's ID or a link containing it; the ID is picked out for you
  - Autodarts removed the per-board stats page in the site rebuild, so **Follow** is the only action left
- **Features While Following a Board**: Everything that describes a match also works while you watch one at `/boards/<id>/follow`
  - Colours, smaller inactive scores, larger names, legs/sets and match data, Gotcha Helper, Enhanced Scoring Display, Gameshot Animation, Darts Zoom, Board View, Board Skins, Instant Replay, Animations, Caller, Sound FX, WLED and Takeout Visualization all run there
  - **Automatic Next Player**, **Automatic Next Leg/Set** and **Quick Correction** stay off: they press the site's own controls, which belong to whoever is throwing rather than to whoever is watching
  - Nothing starts until the board is actually in a match, and it starts by itself when one begins — you can sit on the page and wait
- **Fancy Gameshot Animation**: Celebratory animation when a player wins
  - An animated border around the winning card, with the number of darts it took above it
  - Works with any number of players, and on every screen size
  - The darts count needs clear space above the card, so it is left off rather than laid over something else — on a tablet, a phone or a short window, and on a card with another player stacked directly above it. The border is drawn either way, just inside the card's edge where there is no room around it
- **Enhanced Scoring Display**: Improves dart throw visuals with larger numbers and scoring notation
  - Shows dart notation (S/D/T, BULL) beneath point values, with the whole cell scaled up so a thrown dart reads from the oche
  - Only touches darts you have actually thrown — autodarts' checkout suggestion for the darts still to come is left at its own size
  - **Size**: 100 % to 220 % for the points, the notation and the visit's total (100 % is the standard size); the score bar grows taller with them, and Darts Zoom's close-ups move down with it
  - Where the score bar has no room for the size, in a smaller window or with Darts Zoom's close-ups on the screen, it draws the largest size that keeps a word's space between the values, and 100 % where none does; making the window larger gives the size back
  - Works in windows at least 1280 px wide, where autodarts draws its wide match screen; in a narrower one, on a phone or on most tablets, the score bar stays as autodarts draws it. At 1280 px wide the bar has no room for more than 100 %, and even at 100 % the values sit close together
- **Animations**: Display custom animations for special events like 180s, bulls, busts, and leg and match wins during gameplay, and a GIF of each player's own for their wins (`gameshot+<name>`)
- **Quick Correction**: Easily fix misrecognized dart throws with an intuitive interface
  - Grid-based correction panel showing all board segments
  - Numpad keyboard shortcuts for fast corrections
  - Color-coded buttons matching dart board segments
  - Keyboard shortcuts for accessing throws (/, *, -) and making corrections
- **Instant Replay**: Plays the winning dart back from your own webcam whenever a leg is won
  - Point any webcam at your board and pick it in the settings; a rolling recording is kept while you are in a match, and the seconds around the winning dart are played over the screen once the leg ends
  - This is your webcam, not the board's camera — the browser cannot reach that one. Nothing is uploaded and nothing is written to disk; the recording lives in memory and is dropped when the match does
  - **Before the gameshot** sets how many seconds leading up to the winning dart to play (1–30), and **After the gameshot** how many of what follows it (0–10). Both are counted from the moment autodarts reports the dart
  - **Start delay** sets how long to wait after the leg is won before the replay appears (0–10 seconds), leaving room for autodarts' own celebration. The seconds after the gameshot have to be filmed first, so the replay never appears sooner than those
  - Shows over the whole page or over the board alone, with adjustable zoom and framing for the picture
  - Click the replay to dismiss it early; correcting the winning throw takes it away by itself
  - **Only legs won at your board** (on by default): your webcam sees only your board, so a leg won anywhere else is not replayed — not an online opponent's, won at their own board, and not a bot's. Legs won by you, by a guest you added or by a friend playing at your board with an account of their own are, and so is a leg whose winner can't be told yet, while your account isn't known in the first moments of a match. Switch it off to replay every leg
  - Skipped for the bull-off
- **Gotcha Helper**: Shows how far ahead the other players are in the Gotcha game variant
  - Marks every player ahead of whoever is throwing with the single dart that lands exactly on their score and resets them — `T20`, `D11`, `BULL`
  - A gap no single dart can cover is shown as the gap itself, e.g. `+37`
  - Sits beside the score, in the spot the site keeps for checkout suggestions

### 🔊 Audio Features
- **Caller**: Voice announcements for scores, checkouts, and each dart thrown during gameplay
- **Sound FX**: Ambient sound effects for different game events
- **Sound Upload**: Add your own custom sounds for personalized feedback
- **Text-to-Speech (TTS)**: Generate custom caller and sound FX audio directly from text using your device's built-in voices
- **WLED Integration**: Trigger lighting effects and HTTP requests synchronized with game events. Type your WLED's address and get a starter set of colours and effects in one click, with a resting light that effects come back to after a duration; or build your own, from sets of effects you switch between, such as one for Halloween, and ready-made animation packs for LED matrices that go on your WLED whole or one animation at a time
- **Quiet Own Darts**: Silences autodarts' own *Dart landed* sound for the darts thrown at your board, which you can already hear

### 🎯 Triggers
The Caller, Sound FX, WLED and Animations share one set of triggers: a sound, an effect or a GIF goes off for the triggers you give it. They are worked out once for all four, from autodarts' own game events together with the match state they come with, so a trigger means the same thing everywhere. The columns say which feature takes it: **C** Caller, **S** Sound FX, **W** WLED, **A** Animations.

- Triggers are not case-sensitive. A name may be typed with its spaces (`john doe`) or with underscores (`john_doe`)
- **The trigger field suggests triggers as you type**, each with when it goes off, and only those that can go off in that feature: the named ones, every dart, also as the first, second or third of the visit, every total, range, combination and checkout call the text can still become, and after a `+` what can be joined to it. The words of those lines find them too
  - A seat, a game or a name leads to the triggers it can be joined to: `player1` to `next_player+player1`, `gameon+player1`, `gameshot+player1` and so on
  - The names are your own, the last match's, your recent local players' and your saved teams' with their players, then the bots'. Any other name can be typed
- **Sound FX** looks every trigger up with `ambient_` in front first (`ambient_t20`), then without it (`t20`), so its sounds can stay apart from the Caller's. A `+` trigger may have it too: `ambient_gameshot+alice`
- When a moment fits several triggers, the feature's [Trigger Priority](#️-trigger-priority) decides which counts most
- Several items on the same trigger take turns at random
- **A file name never makes a `+` trigger.** An upload to the Caller or Sound FX drops what follows a `+` (`t20+2.mp3` is one more sound for `t20`), and one to Animations reads it as two triggers (`180+t20_t20_t20.gif`). Type a trigger like `gameshot+alice` into the sound's or the GIF's triggers instead. After a dart, `_1`, `_2` or `_3` is its place in the visit, so `t20_2.mp3` is for a treble 20 as the second dart

#### Darts

| Trigger                                | When                                                                                                                                                                                                   |   C   |   S   |   W   |   A   |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :---: | :---: | :---: | :---: |
| `s1`–`s20`, `d1`–`d20`, `t1`–`t20`     | A dart in that single, double or triple. The Caller only calls every dart with **Call Every Dart** on                                                                                                  |   ✓   |   ✓   |   ✓   |   ✓   |
| `s25`                                  | The single bull                                                                                                                                                                                        |   ✓   |   ✓   |   ✓   |   ✓   |
| `bull`                                 | The bullseye                                                                                                                                                                                           |   ✓   |   ✓   |   ✓   |   ✓   |
| `m1`–`m20`                             | A dart outside the double ring beside that number                                                                                                                                                      |   ✓   |   ✓   |   ✓   |   ✓   |
| `miss`                                 | A dart entered with the keypad's Miss button, or corrected to a bouncer                                                                                                                                |   ✓   |   ✓   |   ✓   |   ✓   |
| `t20_1`, `bull_2`, `m7_3`, `miss_3`, … | That dart as the first, second or third of the visit. It counts a little more than the dart without its place: `t20_1` plays instead of `t20`. The Caller calls these with **Call Every Dart** off too |   ✓   |   ✓   |   ✓   |   ✓   |

When there is nothing for the dart itself, something else stands in for it, and counts a little less:

| Stand-in                                               | For                                                                                                                                                          |   C   |   S   |   W   |   A   |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | :---: | :---: | :---: | :---: |
| `single`, `double` or `triple`, followed by the number | `s20`, `d20`, `t20`; the word alone when there is nothing for the number                                                                                     |   ✓   |   ✓   |       |       |
| the number alone (`20`)                                | `s20` only: a double's or a triple's number is only said after its word                                                                                      |   ✓   |   ✓   |       |       |
| `25`                                                   | `s25`, the single bull, which setups made before `s25` have on `25`, as every predefined caller set does                                                     |   ✓   |   ✓   |       |   ✓   |
| `miss_1`, `miss_2`, `miss_3`                           | any missed first, second or third dart. They count more than `miss`, and less than the dart's own `m7_3` and `m7`                                            |   ✓   |   ✓   |   ✓   |   ✓   |
| `miss`                                                 | `m1`–`m20`                                                                                                                                                   |   ✓   |   ✓   |   ✓   |   ✓   |
| `outside`                                              | any missed dart                                                                                                                                              |   ✓   |   ✓   |   ✓   |   ✓   |
| `miss` in a combination                                | any missed dart in its place: `s20_miss_d20` for `s20_m5_d20`, `miss_miss_d20` for two. The exact combination wins                                           |   ✓   |   ✓   |   ✓   |   ✓   |
| `%` in a combination                                   | any dart in its place, hit or missed. The more of the darts a combination names, the more it counts: `s20_m5_d20` > `s20_miss_d20` > `s20_%_d20` > `%_%_d20` |   ✓   |   ✓   |   ✓   |   ✓   |

The bullseye has none. On WLED the single bull has none either, as it never had: there an effect on `25` is a visit's total. In a combination the single bull is always `s25`: combinations set up with `25`, such as `t20_25_bull`, are changed over to it.

#### Visits

| Trigger                    | When                                                                                                                                                                           |   C   |   S   |   W   |   A   |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :---: | :---: | :---: | :---: |
| `0`–`180`                  | A visit's total, after its last dart                                                                                                                                           |   ✓   |   ✓   |   ✓   |   ✓   |
| `100-180`, `range_100_180` | A visit's total within the range                                                                                                                                               |   ✓   |   ✓   |   ✓   |   ✓   |
| `t20_t20_t20`              | A visit's three darts in that order, with `s25` for the single bull, never `25`, and `bull` for the bullseye (`s25_s25_bull`)                                                  |   ✓   |   ✓   |   ✓   |   ✓   |
| `s20_s20`                  | A visit's first two darts in that order, as soon as the second one lands                                                                                                       |   ✓   |   ✓   |   ✓   |   ✓   |
| `%_%_d1`, `%_d20`          | The same with any dart where a `%` is: a visit that ends on double 1, a second dart in double 20. The other darts are written as always, so it is `%_s16_d8` and not `%_16_d8` |   ✓   |   ✓   |   ✓   |   ✓   |
| `luckynumber`              | A visit that scored at least one point leaves a lucky number, one digit repeated (`11`, `22`, `111`, `333`). In X01 and Random Checkout, the games that count down             |   ✓   |   ✓   |   ✓   |   ✓   |

- A bust or a win is called instead of the visit's total and its darts by the Caller and Sound FX
- With **Prefer Combined Throws**, the Caller calls a combination instead of the total when it has a sound for it. One with a `%` doesn't say what the visit scored, so the total is called as well
- **Cricket** counts points only on numbers already closed, so nearly every visit there totals 0: there are no totals or ranges in Cricket. The Caller calls the running score instead, when it moved during the visit and two or more are playing, and the Caller and Sound FX leave out the combinations. A dart in its place (`t20_1`) they play there too

#### Game events

| Trigger                                                                                | When                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |   C   |   S   |   W   |   A   |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---: | :---: | :---: | :---: |
| `gameon`                                                                               | At the start of each leg. On WLED it is the resting light: it also plays when nothing else fits, and comes back after an effect's **Duration**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |   ✓   |   ✓   |   ✓   |       |
| `bulloff`                                                                              | Once when the bull-off begins, not again as the throw passes between players, and only if the first player has no `bulloff+<name>` of their own. WLED keeps it lit while the bull-off lasts                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |   ✓   |   ✓   |   ✓   |       |
| `bulloff+<name>`, `bulloff+player2`                                                    | Calls that player to the oche in the bull-off: when it is their turn and the board is clear, before they throw — for the first player when the bull-off begins, in place of the plain `bulloff`, which then does not play at all                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |   ✓   |   ✓   |   ✓   |       |
| `gameshot`                                                                             | A player wins a leg                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |   ✓   |   ✓   |   ✓   |   ✓   |
| `matchshot`                                                                            | A player wins the match; `gameshot` goes off when there is nothing for it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |   ✓   |   ✓   |   ✓   |   ✓   |
| `busted`                                                                               | A player busts                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |   ✓   |   ✓   |   ✓   |   ✓   |
| `partner_rule`                                                                         | Teams' partner rule takes a checkout back; `busted` goes off when there is nothing for it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |   ✓   |   ✓   |   ✓   |   ✓   |
| `matchshot+t20`, `gameshot+d10`, …                                                     | Triggers joined with `+` go off when all their parts do, and rank just above their strongest part: `matchshot+bull` > `matchshot` > `gameshot+bull` > `gameshot`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |   ✓   |   ✓   |   ✓   |   ✓   |
| `t20+alice`, `t20+player1`, `t20+x01`, `t20+alice+cricket`, `gameshot+max_mustermann`  | A part of a `+` trigger may also be whoever is up (with Teams the player or the team), their seat in the match (`player1`, `player2`, …, the same in every leg), or the game, as autodarts names it: `x01`, `cricket`, `countup`, `atc`, `random_checkout`, `rtw`, `segment_training`, `bob's_27`, `121`, `shanghai`, `gotcha`, `bermuda`, `killer` or `bull-off`. Each such part counts a little, so the more a trigger names, the more it wins by. They only narrow a trigger of the moment down, so a seat or a game never goes off on its own (`player2+x01`). A name is a trigger itself when its player comes up: `alice+x01` calls Alice up in X01 only. A name keeps its underscores, since `+` is what joins |   ✓   |   ✓   |   ✓   |   ✓   |
| `gameshot+d20`, `gameshot+d20_3`, `gameshot+t20_t15_d20`, `matchshot+player2+s25_bull` | A win with that winning dart, with it as the third dart of the visit, or with that winning visit, of two or three darts. A win for one player or team is `gameshot+<name>` and `matchshot+<name>`; `gameshot_<name>` and `matchshot_<name>` set up before are changed over to it. With Teams a leg goes by the player before the team (`gameshot+<player>` beats `gameshot+<team>`), and a match by the team before the player                                                                                                                                                                                                                                                                                        |   ✓   |   ✓   |   ✓   |   ✓   |

A win goes off once: autodarts goes on reporting a won leg after the dart that won it, and Finish sends the whole match once more.

Correcting a dart stops what is playing. Then the corrected dart goes off and, once all three are thrown, the visit's new total: with `T20 S20 S5` thrown and the second dart corrected to a single 1, the Caller calls "1" and "66", or only "66" with **Call Every Dart** off. Of several darts corrected in one go, the Caller and Sound FX play each, in the order they were thrown, and WLED and Animations show the last. A correction that makes the visit a bust or a win plays that instead.

- A part of a `+` trigger may be one the feature doesn't take on its own, as long as another part is one it does: a Caller without **Call Every Dart** still calls `gameshot+d20`, but never `t20+alice` (`t20_1+alice` it does)
- Ranges, the stand-ins and `you_require` don't join: `100-140+alice`, `outside+alice` and `triple+alice` never go off, and `25+alice` goes off for a visit of 25 but not for the single bull. `miss` joins in a combination (`s20_miss_d20+alice`) and with its place (`miss_3+alice`), and on its own only for a dart entered with the keypad's Miss button
- A bot counts in a `+` trigger by its name too, as in `gameshot+bot_level_3`. Its turn on its own is `bot` (WLED: `bot_throw`), not its name

#### Examples of `+` triggers
A feature takes a `+` trigger when it takes the trigger of the moment in it, such as `180` in `180+alice`, so the columns above say which.

| Trigger                      | Goes off when                                                                |
| ---------------------------- | ---------------------------------------------------------------------------- |
| `180+alice`                  | Alice scores 180                                                             |
| `t20_t20_t20+player2`        | Whoever sits in the second seat throws three treble 20s                      |
| `t20+cricket`                | A treble 20 in Cricket, and in no other game                                 |
| `miss_3+alice`               | Alice's third dart misses                                                    |
| `%_%_d1+player2`             | The second seat's visit ends on double 1                                     |
| `busted+alice`               | Alice busts                                                                  |
| `luckynumber+alice`          | Alice leaves a lucky number                                                  |
| `cricket_hit+bob`            | Bob hits a Cricket number that is still open                                 |
| `gameshot+alice`             | Alice wins a leg                                                             |
| `matchshot+team_red`         | Team Red wins the match                                                      |
| `gameshot+d20`               | A leg is won on double 20                                                    |
| `gameshot+d20_3`             | A leg is won on double 20 with the third dart of the visit                   |
| `gameshot+t20_t15_d20`       | A leg is won with those three darts                                          |
| `matchshot+player2+s25_bull` | The second seat wins the match with the single bull and then the bullseye    |
| `alice+x01`                  | Alice comes up in X01, and in no other game                                  |
| `next_player+player2`        | The second seat comes up, when there is nothing for their name               |
| `gameon+player1`             | A leg starts that the first seat opens                                       |
| `bulloff+alice`              | Alice is called to the oche in the bull-off                                  |
| `ambient_gameshot+alice`     | Alice wins a leg, in Sound FX, kept apart from the Caller's `gameshot+alice` |

#### Players

| Trigger                        | When                                                                                                                                                                                                                                                                                                                                                        |   C   |   S   |   W   |   A   |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---: | :---: | :---: | :---: |
| a player's name (`creazy.eth`) | It is their turn, and at the start of each leg. A solo game names its player once a leg. In a **Teams** match the player's name, or their team's when there is nothing for the player, with a shared score and with own scores alike                                                                                                                        |   ✓   |   ✓   |   ✓   |       |
| `next_player`                  | It is somebody else's turn and there is nothing for their name. Not at the start of a leg, which `gameon` opens. On WLED, with `{player}` in an effect, it shows whose turn it is                                                                                                                                                                           |   ✓   |   ✓   |   ✓   |       |
| `bot`                          | Instead of the name when a bot is up (WLED: `bot_throw`)                                                                                                                                                                                                                                                                                                    |   ✓   |   ✓   |   ✓   |       |
| the winner's name              | After a `matchshot`: with Teams the team's name, or the player's who checked out when there is nothing for the team; `bot` for a bot on no team                                                                                                                                                                                                             |   ✓   |       |       |       |
| `bot_throw`                    | A bot throws a dart                                                                                                                                                                                                                                                                                                                                         |       |   ✓   |       |       |
| `opponent_throw`               | Somebody outside your room throws a dart, an online opponent or a guest of theirs, as throw feedback when playing online without looking at the screen. Your own darts, those of a guest or a bot you added and of anyone at your board are left out, since your board already makes the noise; see [Your board and the others](#your-board-and-the-others) |       |   ✓   |       |       |

#### Checkout
With **Call Checkout** on, the Caller says what is left at the start of a visit on a checkout, Gotcha's distance to its target score included:

| Trigger           | When                                                  |   C   |   S   |   W   |   A   |
| ----------------- | ----------------------------------------------------- | :---: | :---: | :---: | :---: |
| `yr_170`          | What is left, in one sound                            |   ✓   |       |       |       |
| `you_require_170` | The same, when there is no `yr_` sound                |   ✓   |       |       |       |
| `you_require`     | Followed by the number (`170`), when there is neither |   ✓   |       |       |       |

#### Other games

| Trigger                                 | When                                                                                                                                                                                                                                                                                                                                      |   C   |   S   |   W   |   A   |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---: | :---: | :---: | :---: |
| `cricket_hit`                           | A Cricket dart on one of the game's numbers still open: 15–20 and Bull, 10–20 and Bull in Tactics, and in Hidden Cricket its hidden numbers, the dart that reveals one included                                                                                                                                                           |   ✓   |   ✓   |   ✓   |   ✓   |
| `cricket_miss`                          | Any other Cricket dart: another number, the board missed, or a number everybody has closed                                                                                                                                                                                                                                                |   ✓   |   ✓   |   ✓   |   ✓   |
| `target7`, `targetbull`                 | The number a player is on in Around The Clock, Round The World, Shanghai and Bob's 27, at the start of their visit and after every dart: `target1`–`target20`, and `target25` for the bull. A Double or Triple Around The Clock, which asks for the bullseye, has `targetbull` for it. Bob's 27 goes by its round: `target1` in the first |       |       |   ✓   |       |
| `gotcha`                                | In Gotcha, a dart sends another player's score back to zero                                                                                                                                                                                                                                                                               |   ✓   |   ✓   |   ✓   |   ✓   |
| `killer_became_killer`, `killer_killed` | In Killer, a player becomes a killer, and a player is out                                                                                                                                                                                                                                                                                 |   ✓   |   ✓   |   ✓   |   ✓   |

#### Board status
During a game they follow **Game modes**. Sound FX and WLED, which run in lobbies and on tournament pages as well, play them there too.

| Trigger                | When                                              |   C   |   S   |   W   |   A   |
| ---------------------- | ------------------------------------------------- | :---: | :---: | :---: | :---: |
| `board_starting`       | The board is about to start                       |   ✓   |   ✓   |   ✓   |       |
| `board_started`        | The board has started                             |   ✓   |   ✓   |   ✓   |       |
| `board_stopping`       | The board is about to stop                        |   ✓   |   ✓   |   ✓   |       |
| `board_stopped`        | The board has stopped or disconnected             |   ✓   |   ✓   |   ✓   |       |
| `manual_reset_done`    | After a manual reset, and when a new round starts |   ✓   |   ✓   |   ✓   |       |
| `throw`                | A dart is detected                                |   ✓   |   ✓   |   ✓   |       |
| `last_throw`           | The last dart of a visit is detected              |   ✓   |   ✓   |   ✓   |       |
| `takeout`              | While takeout is in progress                      |   ✓   |   ✓   |   ✓   |       |
| `takeout_finished`     | Takeout has finished                              |   ✓   |   ✓   |   ✓   |       |
| `calibration_started`  | Calibration has started                           |   ✓   |   ✓   |   ✓   |       |
| `calibration_finished` | Calibration has finished                          |   ✓   |   ✓   |   ✓   |       |

#### Lobby and tournament
These go off in any game, whatever **Game modes** says.

| Trigger            | When                                                                                                                                                                                                                                                                                                      |   C   |   S   |   W   |   A   |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---: | :---: | :---: | :---: |
| `lobby_in`         | A player joins the lobby, from the second player on, so opening a lobby and adding yourself does not set it off                                                                                                                                                                                           |       |   ✓   |   ✓   |       |
| `lobby_out`        | A player leaves the lobby, as long as somebody is still in it                                                                                                                                                                                                                                             |       |   ✓   |   ✓   |       |
| `tournament_ready` | A tournament match of yours is ready and autodarts asks you to *Mark Ready*. Keep the tournament's page open while you wait, whichever of *Information*, *Bracket* or *Rankings* is showing. It goes off once each time you are called, not again as the countdown runs, in any language autodarts speaks |       |   ✓   |   ✓   |       |

#### WLED only

| Trigger | When                                                                                                                                                            |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `idle`  | Leaving the match, *After the match* under **Key moments**. Outside a match and once it is won, an effect's **Duration** comes back to it                       |
| `other` | Plays instead of every other effect while somebody outside your room is up, an online opponent say; see [Your board and the others](#your-board-and-the-others) |

### 🎚️ Trigger Priority
The Caller, Sound FX, WLED and Animations hear about the game from one place, which reads autodarts' own game events (a dart landing, a visit starting and ending, a leg starting, a game shot) together with the match state they come with. A moment usually fits several triggers at once: the last dart of a visit is a dart (`t20`, and `t20_3` for its place), the visit's total (`180`) and its three darts together (`t20_t20_t20`), and a checkout is a dart and a `gameshot` as well.

**Priority** under each feature's Options says which of them counts most. It is a list of kinds of trigger, most important first, that you can drag into another order (or move with the arrows beside each row):

| Kind                     | Triggers                                                                                                        |
| ------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Match shot               | `matchshot`                                                                                                     |
| Game shot                | `gameshot`                                                                                                      |
| Bust                     | `busted`, `partner_rule`                                                                                        |
| Player's name            | a player's or team's name, `bot`                                                                                |
| Next player              | `next_player`                                                                                                   |
| Start of a leg           | `gameon`, `bulloff`                                                                                             |
| Darts of the visit       | combinations like `t20_t20_t20`, `s20_s20` and `%_%_d1`                                                         |
| Visit total              | `0`–`180` and ranges                                                                                            |
| Checkout call            | `yr_<n>`, `you_require_<n>`                                                                                     |
| Checkout call in parts   | `you_require` followed by the number                                                                            |
| Game-specific            | `luckynumber`, `cricket_hit`, `cricket_miss`, `target<N>`, `gotcha`, `killer_became_killer`, `killer_killed`    |
| Single dart              | `s20`, `t19`, `bull`, `m17`, `miss`, `t20_1`, `miss_3`, and the stand-ins for a dart without a sound of its own |
| Bot's or opponent's dart | `bot_throw`, `opponent_throw`                                                                                   |

Each feature lists the kinds it takes, and starts from an order of its own:

| #   | Caller                 | Sound FX                 | WLED               | Animations         |
| --- | ---------------------- | ------------------------ | ------------------ | ------------------ |
| 1   | Match shot             | Game-specific            | Match shot         | Match shot         |
| 2   | Game shot              | Match shot               | Game shot          | Game shot          |
| 3   | Bust                   | Game shot                | Bust               | Bust               |
| 4   | Player's name          | Bust                     | Game-specific      | Game-specific      |
| 5   | Next player            | Player's name            | Darts of the visit | Darts of the visit |
| 6   | Start of a leg         | Next player              | Visit total        | Visit total        |
| 7   | Checkout call          | Start of a leg           | Single dart        | Single dart        |
| 8   | Checkout call in parts | Single dart              | Player's name      |                    |
| 9   | Game-specific          | Visit total              | Start of a leg     |                    |
| 10  | Single dart            | Darts of the visit       |                    |                    |
| 11  | Visit total            | Bot's or opponent's dart |                    |                    |
| 12  | Darts of the visit     |                          |                    |                    |

WLED's list leaves out `next_player`, which ranks below everything on it: it is part of the effect a turn starts with, see [Smart Effect Selection](#smart-effect-selection).

- **Caller and Sound FX** play one sound for each part of a moment, from the top of the list down: one win or bust, one name or `next_player`, one start of a leg, one checkout call, one game-specific sound, one dart, one total and one combination. The Caller adds the winner's name after a match shot, and Sound FX a bot's or an opponent's dart (`bot_throw`, `opponent_throw`) on its second channel. Their order is the order of the calls. By default the Caller names whoever is up before the checkout, and calls a dart before the visit's total and the total before its combination. Sound FX plays a game's own sound first: the dart that wins a Cricket leg plays its hit and then the win. A win or a bust takes the place of the dart that made it, the visit's total and its combination, even when there is no sound for the win or the bust.
- **WLED and Animations** show one effect or GIF: the one on the highest trigger there is one for. By default a win or a bust beats everything, and the darts of a visit together beat its total, also with a `%` among them.
- **A sound for a combined trigger** like `matchshot+t20` ranks just above its strongest part, so it beats a plain `matchshot`, while `gameshot+t20` stays below `matchshot`.
- **Stand-ins** count less than the trigger they stand in for, see [Darts](#darts).
- **Reset to default** puts a feature's own order back. Nothing is stored while the order is the default, so a better default in a later version reaches you.

### 🤫 Quiet Own Darts
Autodarts plays a thud whenever a dart lands, wherever in the world it was thrown. For a remote opponent that is the only sign anything happened; for the board in front of you it arrives a moment after the real one and tells you nothing you did not just hear.

This turns the sound off for the darts within earshot and leaves it for everybody else.

Its switch is not on this extension's settings page — it sits in autodarts' own sound settings, directly under the *Dart landed* setting it qualifies, labelled **Only on others' turns** (the label follows the language autodarts is set to). Both places autodarts keeps those settings have it:

- **In Game Settings**, behind the gear in the match header, for changing your mind mid-leg
- **Settings → Sound Effects** (`/settings/sound-effects`), for setting it up outside a game

It is **off by default**, so the site sounds exactly as autodarts built it until you ask for otherwise. Either switch sets the other, and the choice is remembered between matches.

**What counts as within earshot**
- Your own throws
- A guest player typed into the lobby, playing on your board
- A friend with an account of their own, throwing at your board

Everyone else — a remote opponent, a bot — keeps the sound. When you are only watching a board rather than playing, that board's darts count as within earshot too. With more than one board on one account, the board autodarts autoscores with in this browser is the one within earshot. WLED's `other` and Sound FX's `opponent_throw` go by the same rule, except that a bot you added counts as in your room for them.

> [!NOTE]  
> This only affects autodarts' own dart-landed sound. The extension's Sound FX and Caller are configured separately, and its `opponent_throw` trigger already covers the same ground for anyone who prefers a sound of their own.

### 🗣️ Caller Feature
The Caller feature provides voice announcements during your darts gameplay, similar to professional darts tournaments:

#### Configuration Options
- **Game modes**: The games the Caller calls in, from **Game modes** under Options: X01, Cricket, the practice games (Count Up, Around The Clock, Random Checkout, Round the World, Segment Training, Bob's 27, 121), the party games (Shanghai, Gotcha, Bermuda, Killer) and the bull-off. Every game is on until you switch one off
- **Call Every Dart**: Announces each dart as it's thrown, rather than waiting for the end of a turn. A sound for a dart in its place, such as `t20_1` or `miss_3`, plays with it off too. After a correction it announces the corrected dart, then the visit's new total
- **Call Checkout**: Says what a player requires when they are on a finish, at the start of their visit: `yr_170`, else `you_require_170`, else `you_require` and then `170`. See [Checkout](#checkout)
  - Covers **Gotcha** too, which autodarts works out no route for: the number left to reach the target score is announced the same way
- **Prefer Combined Throws**: When enabled and a sound for the exact dart combination (e.g. `s20_s5_s1`) exists, the generic points sound (e.g. `26`) is skipped for that throw. It stays with a combination that has a `%` in it
- **Priority**: Which call wins when several fit a moment, and the order they are called in — see [Trigger Priority](#️-trigger-priority)
- **Custom Sound Library**: Add, edit, and organize voice clips for different game events. Everything that adds sounds is under **Add**: a predefined caller set, uploaded files, text-to-speech, or a link. Sorting by trigger and deleting everything are under **⋯**
- **Sound sets**: Keep more than one list of sounds, such as a second voice or one for Halloween, and choose which one plays. See [Sound sets (Caller)](#sound-sets-caller)
- **Search and Filters**: Find a sound by its name or trigger with the search above the list. A number also finds the ranges that cover it, so `150` finds a sound on `100-180`. The pills narrow the list to scores, throws, events, board status, player names, or the sounds you have switched off. Drag a sound by its handle to reorder the list, while no search or filter narrows it
- **Text-to-Speech (TTS) Generation**: Generate caller sounds directly from text under **Add › Generate a sound**, with no external files needed. Select from any voice installed on your device, adjust speed and pitch, and preview before saving. Your last-used voice, speed, and pitch settings are remembered across sessions.
- **Volume per Sound**: Each sound's editor has a volume from 0 to 200%. 100% plays the file as it is, so a quiet recording can be turned up and a loud one down, and the list shows any sound that is set to something else. Text-to-speech sounds go up to 100%, since a voice can't be made louder than it speaks. A sound on a link can only be turned up when its site lets the extension read the file; the editor says when it can't, and uploading the file works instead
- **Bulk Upload with Trigger Assignment**: When uploading multiple files, each file shows the trigger its name gives before anything is saved, or choose **The same for all** to give every file the same triggers. That makes it easy to set up larger sound sets without assigning triggers to each file individually
- **Triggers as chips**: Type a trigger and press Enter, or pick one of those suggested as you type, by clicking it or with the arrow keys and Enter: see [Triggers](#-triggers). A pasted list becomes one trigger per line

#### Sound sets (Caller)
The Caller's sounds come in sets, and one set plays at a time. Your sounds are the set *Default*, and **New set**, under *Sound sets*, starts another as a copy of the set you're looking at, or with no sounds. **Add › Import a caller set** fills the set you're looking at, so a new empty set and an import make a second voice to switch to. The pills, **Use this set**, renaming and deleting work as WLED's do: see [Effect sets](#effect-sets).
- A copied set shares its recordings with the set it came from. Deleting a sound, **Delete all** or a whole set keeps a recording another set still plays, and a recording changed in one set stays as it was in the others
- The options above the sounds and the switch on the card are the same for every set. With two or more sets, the card names the set that plays
- A page that is already open keeps the sounds it started with until it loads again

#### Triggers
The Caller takes the triggers in [Triggers](#-triggers) marked **C**. Its own are the checkout calls and the winner's name after a match shot.

#### Audio Interaction Requirements
Due to browser security policies, especially on Safari and mobile browsers, audio can only be played after user interaction (click, tap, or keypress). The extension will:
- Automatically detect when audio can't be played
- Show a notification prompting the user to interact with the page
- Automatically unlock audio playback once interaction occurs
- Queue up sounds to ensure nothing is missed during this process

#### Predefined Caller Sets
The extension comes with ready-to-use caller sets that you can easily import:

##### Dutch (nl-NL)
- **NL - Laura (Female)**: Dutch female voice caller

##### French (fr-FR) 
- **FR - Remi (Male)**: French male voice caller
- **FR - Lea (Female)**: French female voice caller

##### Spanish (es-ES)
- **ES - Lucia (Female)**: Spanish female voice caller
- **ES - Sergio (Male)**: Spanish male voice caller  

##### German & Austrian
- **AT - Hannah (Female)**: Austrian German female voice caller
- **DE - Vicki (Female)**: German female voice caller
- **DE - Daniel (Male)**: German male voice caller

##### British English (en-GB)
- **GB - Amy (Female)**: British female voice caller
- **GB - Arthur (Male)**: British male voice caller

##### American English (en-US)
- **US - Ivy (Female)**: American female voice caller
- **US - Joey (Male)**: American male voice caller
- **US - Joanna (Female)**: American female voice caller
- **US - Matthew (Male)**: American male voice caller
- **US - Danielle (Female)**: American female voice caller
- **US - Kimberly (Female)**: American female voice caller
- **US - Ruth (Female)**: American female voice caller
- **US - Salli (Female)**: American female voice caller
- **US - Kevin (Male)**: American male voice caller
- **US - Justin (Male)**: American male voice caller
- **US - Stephen (Male)**: American male voice caller
- **US - Kendra (Female)**: American female voice caller
- **US - Gregory (Male)**: American male voice caller

Import one under **Add › Import a caller set** in the Caller settings.

> [!NOTE]
> Some predefined caller sets may not work in Safari due to browser restrictions. Tools for Autodarts is not responsible for the content of these caller sets.

#### Intelligent Fallback System
The caller covers a whole game even with limited sound files. A dart it has no sound for is called with its word and its number: `single`, `double` or `triple`, then `20`, or the word alone when there is no sound for the number. A single is called with the number alone (`20`) when there is no `single` either; a double or a triple never is, since `20` is a visit's total as well, so a caller set with numbers but no `double` and `triple` stays quiet on those darts. The single bull is called with `25` when there is no `s25`, which is how every predefined caller set has it. A missed dart is called with `miss` or `outside`, and a match shot with `gameshot` when there is no `matchshot`. See the stand-ins under [Darts](#darts).

#### Cross-Browser Audio Support
- Compatible with all major browsers including Safari on iOS/MacOS
- Automatic audio unlocking for mobile browsers that require user interaction
- Queued sound playback to ensure all announcements are heard in the correct order

### 🔊 Sound FX Feature
The Sound FX feature adds ambient sound effects to your gameplay experience:

#### Game Modes
**Game modes** under Options keeps Sound FX to the games you choose: X01, Cricket, the practice games (Count Up, Around The Clock, Random Checkout, Round the World, Segment Training, Bob's 27, 121), the party games (Shanghai, Gotcha, Bermuda, Killer) and the bull-off. Every game is on until you switch one off. Lobby and tournament sounds play in any game.

#### Priority
**Priority** under Options says which sound wins when several fit a moment, and the order they play in — see [Trigger Priority](#️-trigger-priority). By default a game's own sound plays first, such as Cricket's `cricket_hit` or `cricket_miss`: before the dart, and before the win when the dart wins the leg.

#### Triggers
Sound FX takes the triggers in [Triggers](#-triggers) marked **S**, each with or without `ambient_` in front. Its own are `bot_throw` and `opponent_throw`, which play on the second channel beside the board and lobby sounds.

#### Volume per Sound
Every sound has a volume from 0 to 200% in its editor, so each can be tuned on its own. The default Bull, for one, is much quieter than the triples; at 200% it is about as loud as T18. 100% plays the file as it is, 0% silences a sound without taking it out of the list, and the list shows any sound that isn't at 100%. Text-to-speech sounds go up to 100%. A sound on a link can only be turned up when its site lets the extension read the file, which the default *busted* and *gameshot* on myinstants.com do not; the editor says so, and uploading the file works instead

#### Ambient Sound Prefix
- Use the `ambient_` prefix (e.g., `ambient_180`, `ambient_t20`) to keep ambient sounds apart from the Caller's. Every trigger is looked up with the prefix first, then without it, a `+` trigger too (`ambient_gameshot+alice`)
- This allows you to have professional voice announcements via the Caller while also having fun sound effects via Sound FX

#### Dual Audio Channels
- Two channels play side by side: the game's sounds on one, and on the other the board's (`takeout`, `board_started` …), the lobby's (`lobby_in`, `lobby_out`) and other players' darts (`bot_throw`, `opponent_throw`)
- Each channel plays its sounds one after another, the game's in Sound FX's [Trigger Priority](#️-trigger-priority)

#### Text-to-Speech (TTS) Generation
Generate sound effects directly from text without needing external audio files:
- **Add › Generate a sound**: In the Sound FX settings, beside uploading files and adding a sound from a link
- **Voice Selection**: Choose from any voice installed on your operating system (varies by platform)
- **Speed & Pitch Control**: Adjust speech rate (0.5x–2x) and pitch (0–2) with sliders
- **Listen**: Hear the generated speech before saving it
- **Persistent Settings**: Your last-used voice, speed, and pitch are remembered across sessions
- **Cross-Platform**: Works on Desktop (Chrome, Firefox, Edge, Safari), iOS Safari, and Android Chrome using the Web Speech API
- **Trigger Assignment**: Assign triggers to TTS sounds just like any other sound

> [!NOTE]
> TTS sounds use your device's built-in speech synthesis and are generated live during playback. Voice availability and quality depend on your operating system. Short phrases work best for dart calling use cases.

#### Bulk Upload with Trigger Assignment
- **Multi-File Upload**: Upload multiple sound files at once for faster setup
- **Bulk Trigger Assignment**: Each file shows the trigger its name gives before it is added; choose **The same for all** instead of **From file names** to give every uploaded file the same triggers
- **Efficient Setup**: Makes it easy to set up larger sound sets without manually assigning triggers to each file individually

#### Search and Filters
- **Search**: Find a sound by its name or trigger. The `ambient_` prefix counts as part of the trigger, so `ambient` lists every ambient sound, and a number also finds the ranges that cover it
- **Filters**: The pills narrow the list to scores, throws, events, board status, player names, or the sounds you have switched off
- **Reorder**: Drag a sound by its handle, while no search or filter narrows the list

#### Sound sets (Sound FX)
Sound FX's sounds come in sets too, and one set plays at a time: keep more than one list, such as one for Halloween or a birthday, and choose which one plays. Your sounds are the set *Default*, and **New set**, under *Sound sets*, starts another as a copy of the set you're looking at, or with no sounds. The pills, **Use this set**, renaming and deleting work as WLED's do: see [Effect sets](#effect-sets).
- A copied set shares its recordings with the set it came from. Deleting a sound, **Delete all** or a whole set keeps a recording another set still plays
- **Game modes** and the switch on the card are the same for every set. With two or more sets, the card names the set that plays
- A page that is already open keeps the sounds it started with until it loads again

#### Technical Features
- **Queue Management**: Enhanced sound queue management to prevent overlapping and ensure proper playback order (improved in v2.0.3)
- **Format Support**: Plays both URL-based sounds, base64-encoded audio, and TTS (text-to-speech) sounds
- **IndexedDB Storage**: Efficiently stores sound files in browser database to improve performance
- **Error Handling**: Automatically falls back to alternative sources if a sound fails to play
- **Safari Compatible**: Works with all major browsers including Safari's strict audio policies

### 💡 WLED Integration
The WLED feature allows you to trigger lighting effects and other HTTP requests based on game events, creating an immersive visual experience synchronized with your darts gameplay.

#### Getting started
1. Switch WLED on, on its card in the settings. It is off on a new install, and Tools never switches it on by itself: until it is on, no effect plays in your games
2. On the **Your WLED** tab of the WLED settings, type your WLED's address, such as `192.168.0.69`. The line under it says what answered there: its name, its WLED version and how many LEDs it drives. With no address and no effects yet, the settings open on this tab
3. Fill the list on the **Effects** tab: **Add › Starter set** makes a ready set for a ring or strip in one click, with a resting light, a 180, a bust and the wins. Or give each moment its own effect under **Key moments**, with a tile's **Set**
4. Press **Test**, beside the address, to flash your lights, and the play button on an effect to play it. Both work while WLED is switched off. If one doesn't arrive, the settings say so, and [Troubleshooting](#troubleshooting) lists the usual reasons

#### What is WLED?
WLED is a popular open-source firmware for controlling addressable LED strips (WS2812B, SK6812, etc.) with ESP8266/ESP32 microcontrollers. It provides a web interface and HTTP API for controlling lighting effects, making it perfect for integrating with Tools for Autodarts.

#### Configuration Options
- **Four tabs**: The WLED settings are **Effects**, **Animation packs**, **Your WLED** and **Options**. They open on **Effects**, where the work is done: the key moments, the effect sets and the list. With no address and no effects yet, they open on **Your WLED** instead. The tab bar stays in view while a tab scrolls, each tab keeps its place while the settings are open, and on a phone the bar scrolls sideways
  - **Animation packs** has the ready-made animations, **Your WLED** the address, and **Options** the settings that are the same for every set
  - On a first run, while there is no address and the set you're looking at has no effects, **Effects** says that your WLED has no address yet, with **Set up** to take you to **Your WLED**. **Your WLED** points on to **Effects** until some set has an effect
  - While a pack, or one of its animations, is going onto your WLED, the other tabs can't be picked
- **Your WLED**: On its own tab, type your WLED's address once, such as `192.168.0.69`: new effects, the starter set and the animation packs start from it. It is one address for every set, and it is stored only when you type one. Until you do, the field shows the address most of your preset and **Colour & effect** effects go to, and nothing is saved
  - A dot after the tab's name says how it is going: green while your WLED answers, amber when nothing answers, when something that isn't a WLED does, or when Chrome keeps the page away from it. There is none while there is no address
  - The line under the field says what answered there: the WLED's name, its WLED version and its LEDs (a matrix as width × height), that nothing answered, or that something did, but not as a WLED
  - **Test** flashes your lights white for about a second and a half, sent the way effects are, then puts back what was showing: a playlist that was running, else the preset, else the lights as they were (on or off, brightness and segments). It never changes the WLED's own transition time
  - **Segments**: When your WLED has more than one segment, they are listed here by name, read from the WLED as the tab opens. Check the ones the effects may play on, such as the wall but not the white ring around the board: Colour & effect and JSON API effects then change only those, colour, effect and brightness alike, whichever are checked in WLED itself (loading a preset can change that). With none checked, WLED's own selection counts, as before. **Test** flashes only the checked ones too
    - Not held to it: a preset effect, which brings its own segments, a URL effect, JSON that names segments itself, and an effect sent to another WLED or to the same one under another address
  - **Chrome's permission**: For a device on your local network, the tab says when Chrome keeps the page away from it, and where to allow that: the icon at the left of the address bar › **Site settings** › **Local network** › **Allow**, then reload the page. While Chrome has yet to ask, the tab says that it will, and what its prompt reads: "Access other devices on your local network"
  - **Move to**: When you change the address and effects still go to the old one, the tab offers **Move to** the new address. It changes only the address part of each effect, in every set: a link's path and query stay, and an effect moved to an `https://` address gets `https://`. It is offered, never done on its own
- **Key moments**: A tile each for the moments most lights are set up for, at the top of the **Effects** tab, above the effect sets and the list, for the set you're looking at: *Resting light* (`gameon`), *180* (`180`), *Bust* (`busted`), *Leg won* (`gameshot`), *Match won* (`matchshot`), *Takeout* (`takeout`) and *After the match* (`idle`)
  - A tile shows the first switched-on effect on exactly that trigger, or the first of them when none is on, with its play button, which plays that effect. A moment with one effect shows its duration too, where it has one. With several, the tile says `+2` for two more instead, and the list shows the durations. A tile whose effects are all switched off is dimmed
  - A click on a tile does what comes next. With no effect, **Set** opens a new effect with that trigger already in, **Colour & effect** picked and the address from *Your WLED*; nothing is saved until **Add effect**. With one effect, it opens that effect. With several, it shows them in the list: the list's filter goes back to **All**, its search is set to the trigger, and the list scrolls into view with its heading in focus
  - Hover a tile for the effect's full name. *Resting light*, *Takeout* and *After the match* tell what the moment is there too
  - A set that has effects, but none switched on on `gameon`, has no resting light. Its tile turns amber, and a warning under the tiles says that every effect stays on until the next one, and offers the **Starter set**
  - Everything else, such as scores, ranges, player names and combinations, stays in the list below
- **Starter set**: Six effects for a ring or strip, made in one click as a set of their own. It is under **Add › Starter set**, as the empty list's first button, which is where a new install starts, and under the tiles while the set has no resting light. It reads your WLED's effect names, so *Your WLED* has to answer, list of effects and all. It puts nothing on the WLED: any WLED version and any number of LEDs plays it, matrices too. The effects are named in your language:
  - *Resting light* (`gameon`): solid warm white
  - *180* (`180`): Rainbow for 6 seconds
  - *Bust* (`busted`): Blink in red, fast, for 3 seconds
  - *Leg won* (`gameshot`): Chase in gold for 6 seconds
  - *Match won* (`matchshot`): Fireworks for 10 seconds
  - *After the match* (`idle`): solid warm white, dimmed to a quarter of the colour. The master brightness is never touched
  - An effect your WLED doesn't have, which is found by its name, plays as Solid. There is no takeout effect: pulling the darts would cut a win's effect short
  - The set is named *Starter set*, numbered when a set has that name already. It plays at once when the set in use has no effects. Otherwise **Use this set** switches to it, and the set in use never changes on its own
  - While WLED is switched off on its card, as on a new install, the message says to switch it on there for the set to play: the starter set never switches it on
- **Colour & effect**: A kind of effect that needs no preset on your WLED. It is first in the type picker and what a new effect starts as. Pick one of the effects your WLED lists (Solid first), a colour (ten swatches, or any other), and a palette, speed and intensity, which Solid doesn't offer. A WLED that can't be read offers Solid, Blink and Breathe
  - Its row shows a dot in its colour and the effect's name, in place of a preview
  - It is stored as an ordinary JSON API effect, sent to `<address>/json/state`, so an older version of Tools sends the same request. Switch it to **JSON API** to see the JSON. It applies to the segments your WLED has selected, as WLED's own colour picker does, and it ends a playlist that is running
  - It sends no brightness unless you give the effect one, or switch on *Brightness in the game*: see **Brightness**
- **Brightness in the game**: The brightness of every effect that has none of its own, in percent, switched on under **Options** beside *Keep the player's effect between darts*. It goes with every JSON API, Colour & effect and preset effect (as `A=` on a preset's link), and with the play button and **Test**; a URL effect is sent as typed. A change of light on the board can read to its cameras as a takeout, so a constant brightness keeps the board from seeing one
  - A JSON API or Colour & effect sets the brightness of the segments it plays on, the ones selected in your WLED unless its JSON names others. The master brightness stays as it is, so a segment you keep out of the effects, such as a white ring of light around the board, keeps its own. A preset effect's `A=` is the master brightness and dims everything
- **Brightness**: An effect's own brightness, in percent, in its dialog, in place of *Brightness in the game*: 100 for a win, say, while the light during the game stays at 40. 0, the default, takes *Brightness in the game*. A URL effect has none
  - WLED keeps a brightness until another one is sent. With *Brightness in the game* off, an effect with none of its own shows as bright as the one before it, so switch it on when you give some effects their own
  - A row in the list ends with it, as in `· Brightness 100 %`. An update of an animation pack keeps it
- **Duration**: How long an effect shows, in seconds, set in the field under its triggers in the effect's dialog. 0 plays until the next effect, as before, and 600 seconds is the most. Afterwards the resting effect comes back:
  - outside a match, as in a lobby or on a tournament page, and once the match is won: `idle`
  - otherwise, while somebody outside your room is up and an effect is on `other`: `other`
  - otherwise, with *Keep the player's effect between darts* on: the effect the turn started with
  - otherwise: `gameon`, the resting light
  - Nothing is sent when there is no such effect, or when the lights show it already
  - A newer effect cancels the return, and so does leaving the page. The same effect set off again shows for its whole duration again, also where *Don't restart a running effect* doesn't send it again
  - The play button and **Test** in the settings never start a duration. The dialog warns while the set has no resting light, since there is nothing to come back to, and a row in the list ends with its duration, as in `· 5 s`
  - A duration counts from when its effect goes out, which is later than the moment it was set while an effect with **Plays at least** holds the lights
- **Plays at least**: How long one run of an effect's animation takes, in seconds and tenths, 60 at most, in the field beside **Duration**. Once the effect is out, the effects the game sets wait until it has played that long, so the next trigger no longer cuts an animation short: a 180 isn't cut by the next player's turn, nor a player's name by the first dart. 0, the default, lets the next effect start at once, as before
  - What is set meanwhile goes out in the order it was set, each once the one before has played its length, and holds the lights for its own. At most two effects wait: a third pushes out the oldest, so the lights never fall far behind a fast game. An effect that holds nothing lets what waits behind it go right after it
  - What a moment without an effect of its own brings, `gameon` after a dart, the turn's effect with *Keep the player's effect between darts*, or the resting effect after a **Duration**, is the background. It never takes the place of a real event: only the latest one waits, always last, and an event that comes after it drops it. And it never holds the lights, whatever its length, so the next event goes out at once: the player's effect coming back after a dart never makes the next dart's animation wait. The player's effect at the start of their turn does hold
  - When a run is over and nothing waits, nothing is sent: an animation that loops on your WLED goes on looping until the next effect
  - With *Don't restart a running effect* on, an effect the lights show already isn't sent again, and holds the lights for its length again from then, unless it is one of the background effects above, which never hold
  - A **Duration** shorter than the length ends with the length
  - The play button and **Test** never wait and never hold the lights. Leaving the page drops what waits, and `idle` goes out at once
  - A row in the list ends with it, as in `· at least 3.1 s`. In a CSV line it is `l:<seconds>`, see [CSV Import Format](#csv-import-format), and an animation pack brings it where its animations have one
- **Effect Management**: Add, edit, enable/disable, and reorder lighting effects. **Add** holds the animation packs, the starter set, a new effect and the CSV import, **⋯** sorting by trigger and deleting every effect, and each effect has a play button to send it, as its editor has **Test**. With more than one set, all of it works on the set you're looking at
- **Search and Filters**: Find an effect by its name, trigger or address, and narrow the list with the pills to scores, throws, events, board status, player names, or the effects you have switched off
- **Your board and the others**: WLED tells for itself who throws in your room, with nothing to enter. An effect on `other` plays while anybody else is up, such as an online opponent. See [Your board and the others](#your-board-and-the-others)
- **Don't restart a running effect**: On the **Options** tab. An effect isn't sent again while the lights show it, so they don't start over. What counts is what is sent: the same effect with another player's name in it is sent again. The play button and **Test** always send
- **Keep the player's effect between darts**: On the **Options** tab. A dart that sets off no effect of its own brings back the effect the turn started with, instead of `gameon`: the player's own, their team's, `next_player` or `bot_throw`. A player with an effect on their name keeps it for their whole turn, with their darts' own effects in between, and where there are several to pick from, the one their turn started with. Playing alone, the effect stays the same for the whole leg. Off by default
- **Game modes**: The games WLED lights up in, from **Game modes** on the **Options** tab. Every game is on until you switch one off. Lobby and tournament effects (`lobby_in`, `lobby_out`, `tournament_ready`) play in any game
- **Priority**: On the **Options** tab. Which effect wins when several fit a moment — see [Trigger Priority](#️-trigger-priority). By default a practice game's `target<N>` beats the dart that hit it, and a visit's three darts beat its total
- **Effect sets**: Keep more than one list of effects, such as one for Halloween or a birthday, and choose which one plays. See [Effect sets](#effect-sets)
- **Animation packs**: Ready-made animations for LED matrices, put on your WLED as presets: a whole pack as an effect set of its own, or single animations into the set you're editing. They have a tab of their own, **Animation packs**. See [Animation packs](#animation-packs)
- **Previews**: Each effect that plays a preset shows it the way your lights do, drawn from your own WLED. See [Previews](#previews)
- **CSV Import**: Bulk import effects using CSV format: `[name];[type];[url];[trigger1];[trigger2]...`, with `d:[seconds]` among the triggers for a duration, `l:[seconds]` for how long it plays at least and `b:[percent]` for its brightness, see [CSV Import Format](#csv-import-format)
- **Drag & Drop**: Reorder effects by dragging them by their handle, while no search or filter narrows the list
- **URL Validation**: A URL must start with `http://` or `https://`. Plain `http://` is what a WLED device on your own network speaks, and it is accepted — the settings page only warns that a browser may treat it as mixed content

#### Effect sets
Effects come in sets, and one set plays at a time. Your effects are the set *Default*, and a set of your own for Halloween, Christmas or a birthday is a click away. The sets sit on the **Effects** tab, under the key moments and right above the list:
- **New set**, under *Effect sets*, starts a set as a copy of the set you're looking at, or with no effects. Every set needs a name of its own
- Each set has a pill with its number of effects. Picking a pill shows that set's effects, in the key moments and the list, and adding, editing, importing, sorting and deleting effects work on that set. The lights don't change while you do: a set plays once you press **Use this set**, and the set that plays carries a dot. The line on the pills' row says whether the set you're looking at is the one that plays, and has **Use this set** for when it isn't. The play button and **Test** send an effect from any set, so you can try a set out first
- **⋯** beside **New set** renames the set you're looking at, or deletes it along with its effects. The set that plays can't be deleted: use another one first
- **Don't restart a running effect**, **Keep the player's effect between darts**, **Game modes**, all on the **Options** tab, and the switch on the card are the same for every set
- With two or more sets, the card names the set that plays
- A match, lobby or board page that is already open keeps the effects it started with until it loads again
- A settings export carries every set. A version of Tools from before effect sets plays the set in use
- Animations, the Caller and Sound FX keep sets the same way: see [Animation sets](#animation-sets), [Sound sets (Caller)](#sound-sets-caller) and [Sound sets (Sound FX)](#sound-sets-sound-fx)

#### Animation packs
Ready-made animations for LED matrices: Tools puts them on your WLED as presets and adds their effects, triggers and all: a whole pack as an effect set of its own, or single animations into the effect set you're editing. The packs have a tab of their own in the WLED settings, **Animation packs**, marked with a star and the number of packs, with a card for each pack. **Add › Animation packs**, and the empty list's **Animation packs**, open it at the list of packs.

- **The packs**:
  - *Standard*: 180s, bull, busts, leg and match wins, Shanghai to Nelson, the lobby and your board, many of them in two looks picked at random. In 48 × 16, one look each, and every animation loops until the next moment, its effects carrying **Plays at least**.
  - *Halloween*: plays the Standard animations for the moments it has none of its own.
  - *Christmas*: snow, fairy lights, presents and Santa. Every animation fills the whole matrix and loops until the next moment, and its effects carry **Plays at least**. Moments without a Christmas animation of their own play standard ones of the same size.
  - *New Year's Eve*: fireworks, champagne and a countdown. Every animation fills the whole matrix and loops until the next moment, and its effects carry **Plays at least**. Moments without a New Year's Eve animation of their own play standard ones of the same size.
  - The sizes: 32 × 8 (one panel), 64 × 8 (two panels side by side, with animations across both, drawn for panels edge to edge) and 48 × 16 (three 16 × 16 panels side by side, every animation drawn for 16 rows across all three). *Standard*, *Christmas* and *New Year's Eve* come in all three, *Halloween* in 32 × 8 and 64 × 8. Sizes are width × height, as WLED's 2D settings put them
- **Where they go**: A line at the top of the tab, and of a pack's page, says which WLED the packs go to and what answered there: its address, its name, its WLED version, its matrix and its free space, or that nothing answered, that something did but not as a WLED, or that it drives a strip, which the packs aren't for. It starts from the address of *Your WLED* and follows it, until you type one of your own here
  - **Change** opens the address field, labelled *WLED address*, for a WLED other than *Your WLED*, such as a matrix beside the strip your effects go to. This address is the packs' own: it is never stored, and it never changes *Your WLED*
  - With no address to use, the field is already open, with a hint to type one
- **The cards**: A card for each pack shows a preview of it and picks your matrix's size. **Show animations** opens the pack's page, and **All packs** comes back to the list
- **A pack's page**: Every animation of the pack in the size picked, with its preview and triggers, searchable by name or trigger.
  - **+** puts just that animation on your WLED: its preset, the presets it plays and ends on (the hold, and the loop or afterglow it returns to) and the GIFs they show. Its effect goes at the top of the effect set the WLED settings show; one of the same name there is brought up to date where it is, keeping its on/off.
  - It goes behind a short dialog with the animation's name, which can't be closed and closes by itself once the animation is on your WLED, or isn't. The row then says what happened.
  - A row says when the set has the effect already. Its **+** then puts the animation on your WLED again and brings the effect up to date.
  - One install runs at a time. A later **Add all** keeps the animation's presets where they are
- **Add all**: Puts the pack's GIFs and presets on your WLED, then adds its effects as a new effect set named after the pack.
  - A dialog says what it will do. **Put it on my WLED** starts it, and from then on the dialog can't be closed until the pack is on your WLED or the install has failed. **Done** closes it and shows the **Effects** tab, on the new set
  - The set plays at once when the set in use has no effects; otherwise **Use this set** switches to it.
  - Keep the tab open while it runs: an ESP32 takes a while for the files, and leaving the page asks first
- **Your presets stay**: Tools reads your WLED's presets first and never overwrites or deletes one of yours.
  - A pack's presets take their own numbers when those are free, and free numbers counted down from 249 when they aren't. Preset 250 stays free: WLED's *Autosave* usermod saves there.
  - Presets already on your WLED under the same name, from an earlier install, are brought up to date where they are.
  - A preset you save on the WLED while the animations go up is kept: the presets are read again just before they are written.
  - If the WLED doesn't keep the new presets, the old ones are put back. If even that fails, **Save your old presets** hands them to you as a file named after that WLED, to restore in WLED under *Security & Updates*. The button is at the top of the tab, and in the dialog, until the WLED settings close, also after *Try again* and after a later install that succeeds
- **Update**: A pack you added before shows **Update**, which opens the same dialog. It puts the pack on your WLED again and brings its set up to date: each effect keeps its on/off, and effects you added to the set stay. A newer version of a pack is pointed out on its card
- **Plays at least**: Where a pack's animations come with their length, its effects carry it as **Plays at least**, so the next effect waits until an animation has run once, and a **Duration** where the pack gives one. A pack without them adds its effects without them, as before
- **What it needs**:
  - WLED 16 or newer on an ESP32, set up as a 2D matrix: the *Image* effect plays the GIFs, and a 64 × 8 pack uses *Copy Segment*. WLED 0.15 has neither. Three 16 × 16 panels side by side are one matrix of 48 × 16 in WLED's 2D settings: three panels across, one down.
  - Room on its file system: about 120 to 255 kB of GIFs, and room for presets.json to grow.
  - A settings PIN has to be unlocked first.
  - A size other than your matrix's can be added, with a warning
- **Other sizes**: Need a pack for a 64 × 64 matrix, or another size? Ask on [Discord](https://discord.gg/autodarts), on [GitHub](https://github.com/creazy231/tools-for-autodarts/issues/new) or by [email](mailto:info@tobias-thiele.de)

#### Previews
Each effect that plays a preset shows that preset in its row the way your matrix or strip shows it: round LEDs on a dark panel, moving as the preset moves. The effect's dialog shows it larger, with the preset's name on the device. Nothing changes on your lights. The previews are drawn from what the device holds: its `presets.json`, its LED layout and the GIFs its presets play.

- **No address to enter**: A preview uses the address the effect already holds. A preset effect's preset counts, and so do a link's `PL=5` and a JSON API effect's `"ps": 5`
- **What is drawn**: GIFs on WLED's *Image* effect, scaled to their segment and played at its speed; *Copy Segment*; and *Solid* colours. Any other effect, such as *Fire 2012*, is computed by WLED as it plays, so the row names it instead, and it shows only on the lights. Effects are told apart by their names on the device, so an older WLED, whose effect numbers differ, isn't drawn wrong
- **When there is none**: The row says so when the device has no such preset, and shows a crossed-out Wi-Fi icon when the device didn't answer, for instance because it is switched off
- **When they are read**: While the WLED settings are open, never during a match. A device is read once a page, and an ESP32 can take a few seconds for its presets. A preset you change on the device shows the next time you open the settings
- **Only what you look at**: A row's preview is read and drawn once the list stops with the row in view, or just below it. Scrolling through a long list reads nothing on the way, and the rows in view come first, so an older tablet or laptop only does the work for what it shows
- **Panels**: A matrix of several panels shows them apart, as WLED's 2D settings place them, with two LEDs' room where two panels meet. WLED doesn't know how far apart your panels hang, so panels mounted edge to edge get that room too, and panels WLED already places apart keep the gap it leaves. Where the room would leave out LEDs, as for stacked panels in a row's few pixels, the matrix shows as one panel
- **Taller matrices**: A row's preview grows by a few pixels for a matrix of 14 to 16 rows, such as 16 × 16 or three 16 × 16 panels side by side (48 × 16), wherever that shows every LED instead of every second one. A matrix of up to 13 rows keeps its rows as they were
- On a narrow screen the previews are smaller. With your system's *reduce motion* setting, and for an effect that is switched off, they stand still

#### Triggers
WLED takes the triggers in [Triggers](#-triggers) marked **W**. Its own are `target<N>` for the practice games, `idle` and `other`, see [Your board and the others](#your-board-and-the-others). A bot coming up lights `bot_throw`, and the practice games fall back to the dart, total and win triggers when no `target` effect fits. `next_player` and a JSON API effect with `{player}` in it show whose turn it is: see [The player's name in an effect](#the-players-name-in-an-effect)
- **`gameon`** is the resting light, *Resting light* under **Key moments**: the light in normal play. It plays at the start of a leg unless the player who opens it has an effect, at the start of every other turn when there is neither an effect for the player nor a `next_player` effect, and whenever nothing else matches. With *Keep the player's effect between darts* on, a dart that matches nothing brings back the effect the turn started with instead. It is also what an effect with a **Duration** comes back to
- **`idle`** plays when you leave the match, *After the match* under **Key moments**. It is also what an effect with a **Duration** comes back to in a lobby, on a tournament page and once a match is won

#### Smart Effect Selection
- **Multiple Effects**: If multiple effects share the same trigger, one is randomly selected
- **Priority System**: The effect on the highest trigger in WLED's [Trigger Priority](#️-trigger-priority) wins, and a combined trigger like `matchshot+t20` ranks just above its strongest part, so it beats a plain `matchshot`, while `gameshot+t20` stays below `matchshot`
- **A turn's first effect**: A bot's turn starts with `bot_throw`, anyone else's with their own effect, then their team's, then `next_player` (`gameon` on a leg's first visit), then `gameon`. Each of them may name the seat or the game as well, and then wins over the plain one: `alice+x01`, `next_player+player2`, `gameon+player1`. A solo game shows it at every visit
- **Fallback Logic**: Falls back to `gameon` effect if no specific trigger matches, or, with *Keep the player's effect between darts* on, to the effect the turn started with; during the bull-off the `bulloff` effect stays on
- **A win stays lit**: A won leg reported again (Finish sends the match once more) leaves the lights as they are
- **Playing through**: While an effect with **Plays at least** has yet to play its run, the next effects wait for it in line, at most two. A fallback never takes an event's place there, and never holds the lights itself. See **Plays at least** under [Configuration Options](#configuration-options-1)

#### Technical Implementation
- **HTTP Requests**: Effects trigger HTTP GET requests to the specified URLs
- **JSON API**: Effects trigger HTTP POST requests to the specified URLs with the specified JSON body. Browsers send the body as `text/plain`, which WLED reads as JSON all the same; another server may need to accept that type too. A **Colour & effect** is one of these, sent to `<address>/json/state`
- **Safari**: A WLED speaks plain `http://`, which Safari blocks from an `https://` page as mixed content. On iPhone, iPad and Mac, Tools sends `http://` effects from the extension's background instead, which that block shouldn't hold. This hasn't been checked on a device yet: see [Troubleshooting](#troubleshooting). An `https://` address is still sent from the page, as is everything on Chrome and Firefox
- **No waiting**: An update that comes with autodarts' game events lights its effect as it arrives. One without them, after a page load or a correction, waits 200 ms to settle first, so a dart reported more than once lights once
- **Error Handling**: During a game, failed requests are silently ignored to prevent interrupting gameplay. The play button and **Test** in the settings say when an effect didn't arrive: nothing answered within 5 seconds, or the browser refused the request

#### Example WLED URLs
```
http://wled-device.local/win/PL=1    # Play preset 1
http://wled-device.local/win/A=128   # Set brightness to 128
http://wled-device.local/win/FX=54   # Set effect to 54
http://wled-device.local/win/R=255&G=0&B=0  # Set color to red
```

#### Example WLED JSON API call

WLED API Endpoint: http://wled-device.local/json
```json
{"on":true,"bri":255,"transition":1,"bs":0,"mainseg":0,"seg":[{"id":0,"start":0,"stop":135,"grp":1,"spc":0,"of":0,"on":true,"frz":false,"bri":255,"cct":127,"set":0,"lc":1,"n":"1_0","col":[[0,255,0],[255,0,0],[0,0,255]],"fx":179,"sx":128,"ix":128,"pal":11,"c1":128,"c2":128,"c3":16,"sel":true,"rev":false,"mi":false,"o1":false,"o2":false,"o3":false,"si":0,"m12":0,"bm":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0},{"stop":0}]}
```

The current state of the WLED leds can be fetched at http://wled-device.local/json/state. Refer to
https://kno.wled.ge/interfaces/json-api/ for further informations about the json API.

#### The player's name in an effect
A JSON API effect can carry the name of the player whose turn it is. In its JSON:
- **`{player}`** becomes the name as autodarts shows it. In a **Teams** match it is the player's own name, not the team's
- **`{player_ascii}`** becomes the same name in plain letters, for a matrix: WLED's fonts draw only ASCII. Umlauts and ß are spelled out (Jürgen becomes Juergen), other accents are dropped (José becomes Jose), emoji are left out, and the name is cut at 32 characters

Put them inside a JSON string, as in `"n":"{player_ascii}"`: the name is escaped for it, so a quote in a name can't break the JSON. A URL effect takes them in its link too, encoded for a link. In a lobby, on a board page and once the match is left there is nobody's turn, and they are empty. The play button and **Test** fill in the name of the account you're signed in with.

The `next_player` trigger is made for this. It plays at the start of the turn of every player who has no effect of their own, except the turn that opens a leg, which `gameon` lights, and the name stays up until the first dart's effect, or `gameon`, takes over. With *Keep the player's effect between darts* on, it comes back after every dart that has no effect of its own, for the rest of the turn. On a matrix, WLED's **Scrolling Text** effect (122) shows a segment's name: a name that fits stands still, and a longer one scrolls. This effect, for a 32×8 matrix, imports as it is:

```csv
Player name;API;http://wled-device.local/json/state;{"on":true,"transition":0,"seg":[{"id":0,"on":true,"frz":false,"fx":122,"n":"{player_ascii}","sx":170,"ix":128,"c1":0,"c2":64,"c3":16,"o1":false,"o2":false,"o3":false,"pal":0,"col":[[255,160,0],[0,0,0],[0,0,0]]}]};next_player
```

- `fx` 122 is *Scrolling Text*, and `n` is its text
- `sx` 170 scrolls at about 8–9 pixels a second
- `ix` 128 centres the text, which stands still when it fits
- `c1` 0 draws no trail, `c2` 64 picks an 8-pixel proportional font that fits about seven letters into 32 pixels, and `c3` 16 doesn't rotate it
- `o1`, `o2` and `o3` (gradient, custom font and reverse) are off
- `frz` false unfreezes the segment, and the first colour in `col` is the text's

#### CSV Import Format
Import multiple effects at once, one per line. The second field is the effect's type: `URL`, `PRESET` (followed by the preset's number) or `API` (followed by the JSON to send, which can't hold a `;`, since that separates the fields). The address always starts with `http://` or `https://`:
```csv
Effect Name;URL;http://wled-device.local/win/PL=1;gameon
180 Effect;URL;http://wled-device.local/win/PL=2;180
Takeout;URL;http://wled-device.local/win/PL=3;takeout;busted
Bust preset;PRESET;http://wled-device.local;7;busted
Dim when idle;API;http://wled-device.local/json/state;{"on":true,"bri":40};idle
```

A field `d:<seconds>` among the triggers sets the effect's **Duration**: `d:5`, or `d:2.5` with a dot, and `d:0` sets none. darts-hub writes the same as `ps|3|5`, preset 3 for 5 seconds, so its effect for a 180 comes over as:
```csv
180 for 5 s;PRESET;http://192.168.0.69;3;180;d:5
```

A field `l:<seconds>` sets how long the effect **Plays at least**, one run of its animation, before the next effect may take over: `l:3.1`, and `l:0` sets none. Like `d:`, it may stand anywhere after the address, and it is never read as a preset or a trigger. A 180 whose animation takes 3.1 seconds a run:
```csv
AD W XMAS 180;PRESET;http://192.168.0.69;6;180;t20_t20_t20;l:3.1
```

A field `b:<percent>` sets the effect's own **Brightness**, a whole number up to 100: `b:40`, and `b:0` sets none, so *Brightness in the game* counts. A `URL` effect is sent as typed and ignores it.

Triggers are stored in lower case, as the effect dialog stores them, so a line typed with `Gameon` plays. A `PRESET` or `API` line that ends before its preset or JSON, and a duration, a length or a brightness that isn't such a number, or comes twice, are refused.

#### Your board and the others
In an online match both screens show every throw, so your lights would celebrate your opponent's 180 as well. Give an effect the trigger `other`, and it plays instead while anybody outside your room is up; your own throws keep their effects. There is nothing to enter: WLED works out who throws in your room the way **Quiet Own Darts** and Sound FX's `opponent_throw` do.

- **In your room**: your own throws, a guest or a bot you added to the lobby, and anyone throwing at your board, such as a friend with an account of their own
- **Your board**: the board a board page names (`/boards/<id>`), otherwise the board autodarts autoscores with in this browser, otherwise the board of your seat in the match. With more than one board on one account, each browser counts the board it autoscores with
- **Board events** (`throw`, `takeout`, `board_started` …) belong to whoever is up: while somebody outside your room is up, `other` stays on through their takeout. In a lobby they are always yours
- **Unchanged**: `bulloff`, the lobby and tournament triggers and `idle` play whoever is up

#### Best Practices
1. **Test Effects**: Use the play button in settings to test effects before games
2. **Descriptive Names**: Use clear names for easy effect management
3. **Logical Grouping**: Group related effects together using drag & drop
4. **Backup Settings**: Export your configuration regularly

#### Troubleshooting
- **Effect Not Triggering**: Check that the trigger spelling matches exactly
- **Nothing Arrives in Chrome**: Chrome asks whether play.autodarts.com may "Access other devices on your local network", and until you allow it your lights stay dark. Click the icon at the left of the address bar › **Site settings** › **Local network** › **Allow**, then reload the page. *Your WLED* says so when Chrome keeps the page away, and so does a play button or **Test** whose effect doesn't arrive
- **A `.local` Address Doesn't Answer**: Android can't resolve `.local` names such as `wled-device.local`, so a tablet or phone can't find your WLED by one. Type its IP address, such as `192.168.0.69`, under *Your WLED* instead. If your router gives the WLED a new address, change it there, and **Move to** takes the effects along
- **Effects Never End**: An effect plays until the next one is sent, so without a resting light a bust or a 180 stays on. Give the set one, an effect on `gameon`: **Set** on the *Resting light* tile of **Key moments**, or the **Starter set**. Then give the effects a **Duration**, after which the resting light comes back
- **Effects Come Late**: An effect with **Plays at least** holds the lights for that long, and what the game sets meanwhile waits for it. Set it to one run of the animation, not more, and to 0 for an effect that may be cut short at once, such as a resting light that loops
- **Animations Are Cut Short**: Give the effect **Plays at least**, one run of its animation, in its dialog or as `l:<seconds>` in a CSV line
- **Nothing Arrives on Safari**: Safari blocks `http://` requests from the `https://` page, so on iPhone, iPad and Mac Tools sends them from the extension's background. This hasn't been checked on a device yet. If your effects still don't arrive there, tell us on [Discord](https://discord.gg/autodarts) or [GitHub](https://github.com/creazy231/tools-for-autodarts/issues/new)
- **No Previews**: The settings read the device from the extension's background. Check that `http://<address>/json/info` opens in the browser, and that the effect's address is the device's
- **`other` Plays on Your Own Throws**: Check the board autodarts autoscores with in this browser. A board page always counts its own board as yours
- **URL Format**: Confirm WLED URLs follow the correct API format

### 🎬 Animations

The Animations feature allows you to display custom GIF animations for special events during gameplay:

#### Configuration
- **Start delay**: Set how long to wait before showing the animation (in seconds)
- **Show for**: Set how long the animation should display (in seconds)
- **A length for one animation**: An animation's editor has its own **Show for**, which overrides the option for that GIF; leave it empty to use the option. **Use the GIF's length** fills in how long one run of the GIF takes, read from the file, so it plays exactly once. An animation with a length of its own shows it on its picture
- **Fit**: Choose between **Cover** (fill the space, cropping the GIF if needed) or **Contain** (show all of it)
- **Covers**: Choose between **Board only** (the animation covers the dartboard) or **Full page** (it covers the whole page, over a blurred background)
- **Game modes**: The games animations show in, such as everything but Round the World, where a visit scores little and an animation on low scores would go off all the time. Every game is on until you switch one off
- **Priority**: Which GIF shows when several fit a moment — see [Trigger Priority](#️-trigger-priority). By default a win or a bust beats the dart, a game's own moment like `luckynumber` beats the visit, and a visit's three darts beat its total
- **Add**: Upload GIFs, or add one from a link, whose editor previews it. Sorting by trigger and deleting everything are under **⋯**
- **Animation sets**: Keep more than one list of animations, such as one for Halloween, and choose which one plays. See [Animation sets](#animation-sets)
- **Search and Filters**: Find an animation by its trigger or link, and narrow the grid with the pills to scores, throws, events, other triggers, or the animations you have switched off. Drag an animation by its handle to reorder the grid, while no search or filter narrows it
- **Bulk Upload with Trigger Assignment**: When uploading multiple GIF files, each file shows the triggers its name gives before anything is saved, or choose **The same for all** to give every file the same triggers, making it easy to set up larger animation sets
- **Trigger checking**: A trigger animations don't know is marked as soon as it is added, rather than when saving

Clicking an animation dismisses it early, so a long GIF never has to be waited out mid-leg. A GIF loads during the start delay and its time on screen starts once it has, so a slow download doesn't cut its end off, and a GIF that can't be loaded isn't shown.

#### Animation sets
Animations come in sets, and one set shows at a time. Your animations are the set *Default*, and **New set**, under *Animation sets*, starts another as a copy of the set you're looking at, or with no animations. The pills, **Use this set**, renaming and deleting work as WLED's do: see [Effect sets](#effect-sets).
- A copied set shares its uploaded GIFs with the set it came from. Deleting an animation, **Delete all** or a whole set keeps a GIF another set still shows
- **Start delay**, **Show for**, **Fit**, **Covers**, **Game modes** and the switch on the card are the same for every set. With two or more sets, the card names the set in use
- A match page that is already open keeps the animations it started with until it loads again

#### Triggers
Animations take the triggers in [Triggers](#-triggers) marked **A**: the darts, the visits and their combinations, the wins and busts, and the games' own moments such as `luckynumber`. A GIF for one player's win is `gameshot+<name>` or `matchshot+<name>`, and any of them can be kept to a player, a seat or a game with `+`: see [Examples of `+` triggers](#examples-of--triggers). One animation shows for each moment, the one on its highest trigger in Animations' [Trigger Priority](#️-trigger-priority). An animation's triggers are chips: type one and press Enter, or pick one that is suggested as you type.

> [!NOTE]  
> If you assign the same trigger to multiple animations, the system will randomly select one of the matching animations to play each time the trigger occurs. This allows for variety in your gameplay experience.

### 🔄 Utility Features
- **Settings Import/Export**: Transfer your configuration between devices or create backups, as a file or through the clipboard, from the **Export** and **Import** menus at the top of the settings page
- **Support**: The coffee cup beside the gear opens the project's Ko-fi page in a new tab
- **What's New**: A summary of what changed, shown once the first time you open the settings page on a new release — what needs your attention, and what is worth switching on. Re-open it any time from **Release Notes** in the advanced panel behind the gear

## 🔒 Online Teams and your data

With Teams on, and Online Teams with it, Tools connects to its own server (`adt-socket.tobias-thiele.de`) in every autodarts lobby, and in the matches you play in, with your autodarts user id and name. That is how the lobby can show whether teams can play online. Once you have a team in play, or another account is in the lobby, Tools joins that lobby on the server and shares with the other Tools in it:

- your autodarts user id and name, to show who is connected
- the lobby's id
- each of your teams' name, players in order, colour and format, and their seats
- which team each of your seats joined, when you play for another account's team
- tap-to-corrections
- the host's partner rule
- when a checkout breaks the partner rule, which screen takes it back, named by the match's and the darts' ids

Your autodarts login never leaves your browser, and no darts or scores are sent. The server keeps all of this in memory only, and drops it half an hour after the last screen has left the lobby and its match, or after 12 hours at the latest. Like any website, it sees the IP address you connect from, and it doesn't record it. Switch Online Teams off under Teams, and Tools never connects. Its card on the lobby page is the same switch, but by the time you see it, Tools has already connected for that lobby: switched off there, it disconnects at once and stays off.

The server has no logins of its own, so it can't check that an account is who it says it is. Someone with a lobby's link and a program of their own could pose as one of its accounts in that lobby's room, and show wrong teams on the other screens, put a player on a team, or switch the partner rule on, so that they take back checkouts that break it. Nothing on the server can act on your autodarts account.

## ⚙️ Configuration

The extension provides a comprehensive settings panel where you can configure all features according to your preferences:

- Enable/disable individual features
- Customize colors and appearance
- Set timing for automatic actions
- Configure Discord webhook integration
- Adjust sound settings and upload custom sounds
- Customize streaming mode settings

### 📤 Settings Import/Export

The **Export** and **Import** menus at the top of the settings page let you transfer your settings between devices or create backups:

- **Export**
  - **Download file**: Save your current configuration as a file
  - **Copy to clipboard**: Copy your settings to the clipboard for easy sharing
- **Import** (either one replaces all your current settings and reloads the page)
  - **Upload file**: Load settings from a previously exported file
  - **Paste from clipboard**: Apply settings that were copied from another installation
- **Reset Settings**: Restore all settings to their default values through the Danger Zone section

This makes it simple to:
- Back up your perfect configuration
- Share your setup with friends
- Transfer settings between browsers or devices
- Restore settings after reinstalling the extension
- Start fresh with default settings when needed

## 👨‍💻 Development

This project is built using:
- Vue.js 3
- TypeScript
- Tailwind CSS
- WXT (Web Extension Toolbox)

### 🚀 Getting Started

```bash
# Install dependencies
yarn install

# Start development server
yarn dev

# Build for production
yarn build

# Build for Firefox
yarn build:firefox

# Create distribution zip
yarn zip
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request or create an issue if you have ideas for improvements or have found a bug.

Feel free to fork and make a Pull Request to this plugin project. All the input is warmly welcome!

## ⭐️ Show your support
Give a star if this project helped you.

<a href="https://ko-fi.com/creazy231">
  <img width="270px" src="https://storage.ko-fi.com/cdn/brandasset/kofi_button_stroke.png" alt="Support me on Ko-fi">
</a>

## 👏 Credits

🎯 [Autodarts](https://autodarts.com) - The original platform this extension enhances<br>
🎨 Benjamin Zehentner (Discord: ben_1987) - Creator of the Tools for Autodarts logo

## 📄 License

This project is licensed under the [Creative Commons Attribution-NonCommercial 4.0 International License (CC BY-NC 4.0)](LICENSE) - see the [LICENSE](LICENSE) file for details.

Under this license:
- **Attribution** — You must give appropriate credit, provide a link to this project, and indicate if changes were made.
- **NonCommercial** — You may not use this project for commercial purposes or monetary compensation.
