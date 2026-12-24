# Changelog

All notable changes to this project will be documented in this file.

## [3.7.0] - 2026-12-24

### Added

- **Trigger suggestions** for nearly everything a trigger can be, in the Caller, Sound FX, WLED and Animations. The field knew the named triggers only, such as `gameshot`. Now it also suggests what came with 3.6.0 and the triggers that follow a pattern, each with when it goes off, in English, German and Dutch. See [Triggers](README.md#-triggers)
  - **After a `+`** it suggests what can be joined: a seat, a name, a game, the winning dart or the winning visit. `gameshot+` goes on with `gameshot+player1`, `gameshot+<your name>`, `gameshot+d20`, `gameshot+x01`, `gameshot+t20_t20_bull` and about 160 more, and `gameshot+alice+` goes on from there
  - **A seat, a game or a name** leads to the triggers it can be joined to: `player1` to `next_player+player1`, `gameon+player1`, `gameshot+player1` and so on. The words of the lines find them too, such as "seat 1"
  - **The names** are your own, the last match's, your recent local players' and your saved teams' with their players, then the bots' (`gameshot+bot_level_3`). Any other name is suggested once it is typed
  - **Darts, totals, ranges, combinations, the Caller's checkout calls and WLED's targets** come as they are typed: `t20_t19_` with every third dart, `100-` with every end, `yr_` with every checkout
  - Only what can go off in that feature is suggested, and nothing the field already has. The list scrolls, and the arrow keys and Enter pick from it
  - Checked in Chrome with real key presses, in the dialogs of all four and in all three languages between them, and in German at a phone's size. Checked headless: each of the more than 14,000 triggers the field was brought to suggest for every feature went off in the real trigger code, in a moment made for it. Not yet tried in Firefox or Safari
- **Triggers for a dart's place in the visit**, for two darts together and for any dart, in the Caller, Sound FX, WLED and Animations. See [Triggers](README.md#-triggers)
  - **`t20_1`, `t20_2` and `t20_3`** go off for a treble 20 as the first, second or third dart, and play instead of `t20`. Every dart has the three, and `miss_1`, `miss_2` and `miss_3` are for any missed dart in that place. The Caller plays them with *Call Every Dart* off too, so it can have a word about a missed third dart without calling every other. Thanks to [@maflabocok](https://github.com/maflabocok) for the request ([#226](https://github.com/creazy231/tools-for-autodarts/issues/226))
  - **Two darts together**, such as `s20_s20`, go off as soon as the second one lands. The field took them before, but they never went off unless those two darts won the leg. Thanks to [@princemaxwell](https://github.com/princemaxwell) for the report ([#140](https://github.com/creazy231/tools-for-autodarts/issues/140))
  - **`%` stands for any dart** in a combination: `%_%_d1` for a visit that ends on double 1, or `%_s16_d8`, or `t20_%_t20`. The more of the darts a combination names, the more it counts, so an exact one still comes first. With *Prefer Combined Throws* the Caller calls the total as well as a combination with a `%`, which doesn't say what the visit scored. Thanks to [@yochillum](https://github.com/yochillum) for the idea ([#165](https://github.com/creazy231/tools-for-autodarts/issues/165))
  - They join with `+` as the others do (`t20_1+alice`, `gameshot+d20_3`, `%_%_d1+x01`), the trigger field suggests them, and a file called `miss_3.mp3` or `t20_1.gif` gets its trigger from its name
  - Checked in Chrome: the field with real key presses, in the dialogs of all four, in all three languages between them and in German at a phone's size, and a live X01 match of 21 darts with everything that played recorded. On every dart the Caller, Sound FX and Animations played what they should, and nothing else. Checked headless in the real trigger code: each of the more than 45,000 triggers the field now suggests for every feature goes off in a moment made for it, and all others go off as before. WLED is checked headless only, not on a device. Not yet tried in Firefox or Safari
- **WLED animation packs** have a *New Year's Eve* pack, for a 32 × 8 matrix (one panel), a 64 × 8 one (two panels side by side) and a 48 × 16 one (three 16 × 16 panels side by side): 26 animations for 31 December in each size, every one filling the whole matrix and looping until the next moment. See [Animation packs](README.md#animation-packs) ([#281](https://github.com/creazy231/tools-for-autodarts/issues/281))
  - **Its moments**: champagne bubbles through "GAME ON". Between matches rockets go up over a town while the greeting lights up in the sky, or a butler serves dinner and trips over the tiger rug. Three rockets burst into a 180, two glasses clink for 100 to 139, the clock strikes midnight for the bull, a lucky pig ducks a champagne cork for a miss, a squirrel cracks a nut with a firecracker for 45, a 31 is the calendar's last page, and a bust is a dud. T20 keeps the moaning sound's timing, now with a bottle of champagne. A won leg is counted down from 3, with fireworks until the next one, and a tower of glasses fills up for a won match
  - **Every other moment** plays a standard animation of the same size, looping as well, so nothing goes dark: 43 effects in 64 × 8 and 48 × 16 and 45 in 32 × 8, each with its **Plays at least** except the resting loops
  - Checked in Chromium, with a stand-in for the WLED in each of the three sizes: a single animation and then the whole pack added beside presets of the user's own, which stayed as they were, and the tab in all three languages and in German at a phone's size. Checked headless: all packs of a size added to one WLED in every order, each with all its presets intact. Not yet checked on a WLED, nor in Firefox or Safari

### Fixed

- **Correcting a dart** calls that dart and the visit's new total. With `T20 S20 S5` thrown and the second dart corrected to a single 1, the Caller says "1", "66", after Quick Correction as after autodarts' own correction. Before, it said "5", "66": the visit's last dart again, which nobody had corrected. Sound FX, WLED and Animations go by the corrected dart now as well
  - **Several darts corrected in one go**, as autodarts' own correction can, are each called in the order they were thrown, then the new total
  - **A correction that makes the visit a bust** is called as one. When the bust left fewer darts in the visit, nothing was called at all. A win that came about that way was called, but not with its darts, as in `gameshot+d20`
  - **In Cricket**, `cricket_hit` and `cricket_miss` go by whether the corrected dart counted
  - Checked in Chrome, in X01 matches of our own with everything that played recorded: a dart corrected with Quick Correction, once while the old visit was still being called, with *Call Every Dart* on and off, and with autodarts' own correction two darts in one go, a bust, the bust corrected away and a win. Checked headless in the real trigger code: Cricket, WLED, and that everything but a correction goes off as before. Not yet tried in Firefox or Safari
  - Thanks to [@ByteCraftServices](https://github.com/ByteCraftServices) for the report ([#130](https://github.com/creazy231/tools-for-autodarts/issues/130))
- **Animations** keep `cricket_hit`, `cricket_miss`, `partner_rule`, `killer_became_killer`, `killer_killed` and `range_100_180`, on their own and in a `+` trigger such as `cricket_hit+alice`. 3.6.0 brought most of them to Animations, but the field called them unknown, and saving dropped them. A GIF uploaded under such a name gets its trigger now as well
  - Checked in Chrome: the Animations' field takes them, alone and joined. Checked headless against 3.6.0's own code, which dropped every one of them

## [3.6.0] - 2026-12-15

### Added

- **Priority** for the Caller, Sound FX, WLED and Animations, under each one's Options: the kinds of trigger in the order they count, to drag into another one. The Caller and Sound FX play one sound of each kind in that order, WLED and Animations show the effect or GIF on the highest trigger there is one for. Each keeps its own order until you change it, and *Reset to default* puts it back. See [Trigger Priority](README.md#️-trigger-priority)
  - Contributed by @MeisterBob ([#269](https://github.com/creazy231/tools-for-autodarts/pull/269))
- **More triggers** for the Caller, Sound FX, WLED and Animations, all in one table in the README: see [Triggers](README.md#-triggers)
  - **For one player, seat or game**: a `+` trigger may name whoever is up, their seat and the game besides the moment's triggers, as in `t20+alice`, `180+player2`, `t20+x01`, `t20+alice+cricket` or `gameshot+max_mustermann`. The more it names, the more it wins by. Thanks to [@kobra180](https://github.com/kobra180) for the idea ([#241](https://github.com/creazy231/tools-for-autodarts/pull/241))
  - **A GIF for each winner**: Animations take `gameshot+<name>` and `matchshot+<name>`, so every player can have a GIF of their own for a won leg or match ([#224](https://github.com/creazy231/tools-for-autodarts/issues/224))
  - **`bulloff+<name>`** calls that player to the oche in the bull-off, each time it is their turn to throw. For the first player it is the bull-off's opening call, in place of a plain `bulloff`, which still plays once at the start when the first player has no `bulloff+<name>` of their own
  - **Winning visits**: `gameshot+t20_t15_d20` for a win with those darts, `gameshot+d20` for its winning dart
  - **`luckynumber`** goes off when a visit that scored leaves a lucky number in X01 or Random Checkout, one digit repeated (`22`, `111`, `333`). Animations also take `cricket_hit`, `cricket_miss`, `gotcha` and the Killer triggers now
  - **`miss` in combinations** stands for any missed dart in its place: `s20_miss_d20`
  - **New for some features**: `matchshot` and `partner_rule` for Animations, the whole board set (`board_starting`, `board_stopping`, `throw`, `last_throw`, `takeout`) for the Caller and Sound FX, `cricket_hit` and `cricket_miss` for the Caller and WLED, `gotcha` for the Caller and WLED, and `killer_became_killer` and `killer_killed` for the Caller, Sound FX and WLED
  - **The hint under each trigger field** says how `+` triggers work, with examples, in English, German and Dutch
  - Contributed by @MeisterBob ([#269](https://github.com/creazy231/tools-for-autodarts/pull/269))
- **Lock layout** for Streaming Mode, on the settings page under *Layout* and behind the gear in the overlay: the board and the scoreboard stay exactly where they are and at their size, so a crop in OBS or other streaming software stays right from match to match. While it is on, nothing can be dragged or scaled, and the window no longer changes them: the scoreboard stops shrinking to fit a smaller window, and the board keeps the width it had instead of following the window's. It is off until you switch it on. See [Match Customization](README.md#-match-customization)
  - A scoreboard still grows upwards for a third player and more, with its bottom edge where it was
  - Checked in Chrome, in both designs. Locked, the window at 1600 × 900, 900 × 600 and 700 × 413 and a reload left both on the same pixels. Dragging, the sliders and *Reset* did nothing. Locked from the settings page with no overlay open, the next overlay fixed the window it opened in. Unlocked, both followed the window again. Not yet tried in Firefox or in OBS itself
  - Thanks to Tricky for the request ([#278](https://github.com/creazy231/tools-for-autodarts/issues/278))
- **Only visits at your board** for Board Skins, under its *Options*: the skin, and the drawn board it needs, are kept to the visits thrown at your board, by you, your guests and your bots. A visit at another board, an online opponent's at their own for instance, is left as autodarts shows it, on that board's camera and without the skin, so you see their live board again. It is off until you switch it on. See [Match Customization](README.md#-match-customization)
  - The skin is only ever drawn in your own browser: your opponent sees the board their own settings give them, never your skin
  - Checked in Chrome, with you on your board, a guest seated on another of your account's boards and a bot: your visits and the bot's wore the skin on the drawn board, and the other board's showed autodarts' own view with no skin and no press of the camera button, also when the page was opened during one of them. Pressing the button yourself still left the view to you until the next leg, and Darts Zoom's close-ups wore the skin only for your visits. Switched off, everything was as before. Not yet tried against a real opponent's camera
  - Thanks to [@Fabgsxf](https://github.com/Fabgsxf) for the request ([#256](https://github.com/creazy231/tools-for-autodarts/issues/256))
- **Keep the board drawn** for Darts Zoom, under *Board* when a camera is the view: autodarts' board stays on the drawn board, and the close-ups still show the camera, as they could before autodarts' rebuild. autodarts only sends a camera's pictures while its board shows that camera, so Darts Zoom fetches them itself, for the board of whoever is throwing, an online opponent's included. With Board Skins on, it gives camera close-ups under a skinned board. It is off until you switch it on. See [Match Customization](README.md#-match-customization)
  - Checked in Chrome on two live tournament matches between players at their own boards, the second with Board Skins on: the board stayed drawn, in the skin while Board Skins was on, the close-ups switched boards with every change of turn, and a crop of each picture around its dart put the tip of that dart on the mark. Switched off, the board showed the camera and the close-ups took the site's pictures, as before. Not yet tried in Firefox or Safari, or at a board of your own
  - Thanks to [@Maceschine](https://github.com/Maceschine) for the request ([#265](https://github.com/creazy231/tools-for-autodarts/issues/265))

### Changed

- **The Caller, Sound FX, WLED and Animations** work out what happened in one place, from autodarts' own game events (a dart landing, a visit starting and ending, a leg starting) read together with the match state they come with, instead of each comparing match states on its own. A dart is called as soon as its state arrives, without the wait there was. A state that comes without events (a page load, a correction) is still compared with the one before
  - **`gameon`** plays at the start of every leg, not only when the match page opens on a new match. It takes the place of `next_player` there: a leg starts with the player's name, when there is something for it, and `gameon`. WLED lit `next_player` for a leg's first visit and shows `gameon` now
  - **Combinations name the single bull `s25`** for the Caller, Sound FX and WLED too, as they did for Animations: they had it as `25`, autodarts' own name for it (`t20_25_bull`). Combinations set up that way are changed over, in imported settings too. On its own the single bull plays as before: `s25`, or `25` when there is nothing on `s25`, and on WLED `s25` only
  - **A win for one player or team** is `gameshot+<name>` and `matchshot+<name>` (Sound FX: `ambient_gameshot+<name>`), since a name with underscores made `gameshot_<name>` ambiguous. Triggers set up the old way are changed over, in imported settings too. A Sound FX sound on `gameshot_<name>` played for that player's won match as well, so it gets `matchshot+<name>` beside it and keeps doing that
  - **Animations** show one GIF for each moment, the one its Priority puts first, instead of one after another
  - **WLED**'s *Keep the player's effect between darts* keeps the effect a turn started with for all its darts, and a player alone keeps it for the whole leg
  - **WLED in a bull-off** lights `bulloff` once and keeps it lit, `bulloff+<name>` for the player called up, and shows `gameon` when there is no `bulloff` effect
  - **The Caller's stand-in for a double or a triple** is its word and its number (`triple`, then `20`). The number alone (`20`) stands in for a single only now, since it called the wrong score for a treble. A caller pack with numbers but no `double` and `triple` stays quiet on those darts: add the two words, or a sound for the dart itself (`t20`)
  - Contributed by @MeisterBob ([#269](https://github.com/creazy231/tools-for-autodarts/pull/269))

### Fixed

- **A match opened in a background tab** starts the Caller, Sound FX, Darts Zoom and every other match feature at once, with **Board Skins** on. With any skin but *Default*, they all waited for the skin's picture to be decoded, which Chrome does not do in a tab that has not been shown yet, so none of them started until the tab was brought to the front
  - Checked in Chrome: in a tab opened in the background, decoding the qwellcode board hadn't finished after five seconds, though the picture had long loaded. Board Skins now waits only for it to load there, and in such a tab Board Skins and Darts Zoom started at once
- **Two tabs on two matches**: the Caller, Sound FX, WLED and Animations in a tab follow only the match that tab shows. A second autodarts tab with another match open used to play that match's calls, sounds and effects as well
  - Checked in Chrome with two matches of our own, each in a tab of its own: a whole leg in one tab played nothing in the other, which still called its own next dart
  - Contributed by @MeisterBob ([#269](https://github.com/creazy231/tools-for-autodarts/pull/269))
- **Automatic Next Leg** starts the next leg even when something else happens at the board during its countdown, and when its countdown was saved as 0
  - Anything a board reported after the takeout called the countdown off, and only another finished takeout started it again. A hand near the board that pulled nothing, a reset of the board or the other board in an online match left *Next Leg* for you to press. Now only a new takeout pauses the countdown. Once that takeout is over, however it ends, the countdown starts again from the top. Anything else leaves it running
  - Settings saved before 3.1.0 could hold a countdown of 0, from a field left empty or set to 0. Since 3.0.4 such a countdown never started, which switched the feature off without a word. It now counts one second, as it did in 2.x, and the settings show it as 1. A value that is not a number counts the default 5 seconds. **Auto Next Player on Takeout** had the same problem with its countdown and gets the same fix, with its default of 10 seconds
  - Checked in Chrome, in X01 matches of our own against a bot, with the board's takeout simulated. *Next Leg* was pressed 5.0 seconds after the takeout with a reset of the board 0.3 seconds into the countdown, and a saved 0 pressed it 1.0 second after the takeout. Before the fix, neither ever pressed it. With a hand at the board 1 second in that pulled nothing, *Next Leg* was pressed 5.0 seconds after the hand was gone. The real code also ran headless against simulated board messages, in 20 checks, 8 of which the code before the fix failed
  - Thanks to a user in the community chat for the report ([#276](https://github.com/creazy231/tools-for-autodarts/issues/276))
- **Streaming Mode**'s board and scoreboard stay where you drop them. Every step of a drag was saved, and with a background image of a few megabytes the overlay read those saves back while it was still writing the next ones. So a quick drag could end short of where it was let go, then keep jumping between the spots it had passed and save each one again. One 300-pixel drag ended 245 pixels short and saved 316 times in the next 15 seconds. A drag is now saved once, where it ends
  - The first drag of a scoreboard still in its corner no longer throws it to the top left of the window. A scoreboard scaled up follows the pointer exactly; at 1.5 × it moved two thirds as far. Both can be dragged with a finger too, and a drag may start on the gear or the ✕ without opening the settings or leaving the overlay
  - A scoreboard you placed keeps its bottom edge where it is as players are added. In the Classic design it crept up 2 pixels for each player
  - Checked in Chrome, in both designs, with the same background. The quick drag landed where it was let go and was saved once, and nothing was saved in the 8 seconds after. Drags from the corner, at 1.5 ×, by touch and from the gear or the ✕ moved exactly as far as the pointer. With 1 to 6 players, the bottom edge stayed on the same pixel from the second player on
  - Thanks to Tricky for the report ([#278](https://github.com/creazy231/tools-for-autodarts/issues/278))
- **QR Code** seats whoever scans it again. The pinned code held the lobby's own address, `/lobby/<id>`, which opens the lobby and seats nobody. It now holds the link Autodarts' own QR code holds, `/join/<id>?hostId=<you>`: scanning it adds the scanner to the lobby as a player on your board
  - The longer link makes a denser code, so the pinned code is larger, has a white border around it and uses less error correction. At its old size phones no longer read it
  - Checked in Chrome, in a lobby of our own, with Apple's and ZXing's QR decoders rather than a phone: the pinned code holds the same link as Autodarts' own QR code, and it still read shrunk and blurred to a size at which 3.5.0's code no longer did
  - Contributed by @ThomasMldr ([#280](https://github.com/creazy231/tools-for-autodarts/pull/280))

## [3.5.0] - 2026-12-07

### Added

- **WLED** is simpler to set up: type its address once, make a set of effects in one click, and see when an effect doesn't arrive. Lights no longer need a preset saved on the WLED first, and an effect can end by itself. Nothing changes by itself: a config from 3.4.0 opens without a write, and with no durations it plays as it did
  - **Your WLED**, a tab of the WLED settings, takes the address once, such as `192.168.0.69`. A line under it says what answered there, the WLED's name, its WLED version and its LEDs (a matrix as width × height), or that nothing answered, or that something did, but not as a WLED. A dot after the tab's name says it at a glance: green while your WLED answers, amber when nothing answers as a WLED or Chrome keeps the page away from it. New effects, the starter set and the animation packs start from it. It is stored only when you type one: until then the field shows the address most of your preset and *Colour & effect* effects go to, and nothing is saved
    - **Test** flashes the lights white for about a second and a half, sent the way effects are, then puts back what was showing: a playlist that was running, else the preset with its brightness, else the lights as they were. The flash leaves the WLED's own transition time alone
    - In Chrome, for a device on your local network, the tab says when Chrome keeps the page away from it and where to allow that (the icon at the left of the address bar › **Site settings** › **Local network** › **Allow**, then reload the page), or that Chrome will ask whether play.autodarts.com may "Access other devices on your local network". It uses Chrome's own words, in English, German and Dutch
    - Change the address while effects still go to the old one, and the tab offers **Move to** the new one. It rewrites only the address part of each effect in every set: a link's path and query stay, and an effect moved to an `https://` address gets `https://`. It is offered, never done on its own
  - **Resting light and duration**: `gameon` is called the *Resting light* in the settings, the light in normal play: at the start of each turn, and whenever nothing else matches. The trigger is still `gameon`, so no config or export changes. An effect can have a **Duration**, in seconds up to 600, in its dialog under its triggers. At 0, it plays until the next effect, as before
    - When the duration is over, Tools sends the resting effect: `idle` outside a match (in a lobby or on a tournament page) and once a match is won; otherwise `other`, while somebody outside your room is up and an effect is on `other`; otherwise the effect the turn started with, where *Keep the player's effect between darts* is on; otherwise `gameon`
    - Nothing is sent when there is no such effect or the lights show it already. A newer effect cancels the return, and so does leaving the page. The same effect set off again shows for its whole duration again, also where *Don't restart a running effect* doesn't send it again. The play button and **Test** never start a duration
    - The dialog warns while the set has no resting light, since there is nothing to come back to, and a row in the list ends with its duration, as in `· 5 s`
    - Thanks to [@freezedarter27](https://github.com/freezedarter27) for asking ([#214](https://github.com/creazy231/tools-for-autodarts/issues/214))
  - **Colour & effect**, a new kind of effect, first in the type picker and what a new effect starts as, lights your WLED in a colour with any of its own effects, without a preset saved on it. Pick the effect from your WLED's own list (Solid first), a colour (ten swatches, or any other), and a palette, speed and intensity, which Solid doesn't offer. A WLED that can't be read offers Solid, Blink and Breathe
    - It is stored as an ordinary JSON API effect, sent to `<address>/json/state`, with a note of its settings so that the dialog can open it again, so 3.4.0 sends the same request for it. It applies to the segments the WLED has selected, as WLED's own colour picker does, and it ends a playlist that is running
    - It leaves WLED's brightness as it is, which is one for every effect: a darker colour dims an effect, as the starter set dims *After the match*
    - Its row shows a dot in its colour and the effect's name, and switching it to **JSON API** shows the JSON it sends
  - **Key moments**, tiles at the top of the *Effects* tab, above the effect sets and the list: a tile for each moment most lights are set up for, *Resting light* (`gameon`), *180*, *Bust* (`busted`), *Leg won* (`gameshot`), *Match won* (`matchshot`), *Takeout* and *After the match* (`idle`). A tile names the first switched-on effect on exactly that trigger, with its play button and, to the right, its duration (for a moment's only effect, where it has one) or `+2` (for two more on the trigger), and is dimmed when all its effects are switched off. One click does what comes next: a moment with none opens a new effect with that trigger in, *Colour & effect* picked and the address from *Your WLED*, and nothing is saved until **Add effect**; a moment with one opens it; a moment with several shows them in the list, with its filter back on *All*, its search set to the trigger and the list scrolled into view. A tile's tooltip gives the effect's full name and, for the resting light, takeout and after the match, what the moment is. A set with effects but no resting light turns that tile amber and says so under the tiles, with a button for the starter set. Scores, ranges, player names and combinations stay in the list below
  - **Starter set**, for rings and strips: one click on **Add › Starter set**, on the empty list's first button or under the key moments while the set has no resting light makes six *Colour & effect* effects as a set of their own, from the effect names your WLED reports. Nothing is put on the WLED, so any WLED version and any number of LEDs plays them, matrices too. *Your WLED* has to answer, list of effects and all
    - *Resting light* (`gameon`) is solid warm white. *180* is Rainbow for 6 seconds, *Bust* Blink in red, fast, for 3, *Leg won* Chase in gold for 6 and *Match won* Fireworks for 10. *After the match* (`idle`) is solid warm white, dimmed to a quarter of the colour, as the WLED's master brightness is never touched. The names are in your language, and an effect your WLED doesn't have plays as Solid. There is no takeout effect: pulling the darts would cut a win's effect short
    - The set is named *Starter set*, numbered when a set has that name already. It plays at once when the set in use has no effects, and otherwise **Use this set** switches to it. While WLED is switched off on its card, as on a new install, the message says to switch it on there: the starter set never does
  - **A play button or Test that didn't arrive says so**: "The effect didn't arrive. Check its address, and that this device is on the same network as your WLED." Where Chrome keeps the page away from devices on your local network, it says that, and that the *Your WLED* tab says how to allow it. The button is busy while it sends, for 5 seconds at most
  - **CSV import** takes a duration: a field `d:<seconds>` among the triggers, such as `d:5`, `d:2.5` or `d:0` for none. It is how darts-hub writes `ps|3|5`, so `180;PRESET;http://192.168.0.69;3;180;d:5` moves over as it is
  - Checked headless, with Node and tsx and no browser, in 282 tests over 21 files:
    - the format a *Colour & effect* is stored in, and that 3.4.0's request code sends one unchanged;
    - durations, driven through WLED's real match code with the requests recorded: without a duration it sent 3.4.0's sequence unchanged, and returns, cancels, restarts and leaving the page went as described above, also with the lobby's and the match's scripts each running a copy of the code;
    - how a send's outcome is told, and the route Safari takes;
    - the CSV import, addresses and moving effects between them, reading a device, Chrome's permission and the test flash;
    - *Your WLED*, the effect dialog and the starter set, rendered through the real config store with every write to storage recorded: a 3.4.0 config opened, and a 3.4.0 effect opened and saved as it is, wrote nothing;
    - each module's tests were also run against deliberately broken copies of the module, and caught every one
- **WLED** plays an animation through before the next effect takes over. An effect has a new field, **Plays at least**, beside **Duration**: the seconds one run of its animation takes. Once such an effect is out, the effects the game sets wait until it has played that long, so a 180 is no longer cut short by the next player's turn, nor a player's name by the first dart. An effect without one plays as before, and a set without any sends exactly what it sent
  - What is set meanwhile goes out in the order it was set, each once the one before has played its run, and holds the lights for its own. At most two effects wait, and a third pushes out the oldest, so in a fast game the lights stay a few seconds behind at most. When a run is over and nothing waits, nothing is sent: an animation that loops on the WLED goes on looping
  - What a moment without an effect of its own brings, `gameon` after a dart, the turn's effect kept between darts or the resting effect after a duration, is the background. It never takes the place of a real event: only the latest one waits, always last, and an event after it drops it. One that waits behind an effect without a length goes out right after it. And it never holds the lights, whatever its length, so the player's effect coming back after a dart never makes the next dart's animation wait; at the start of their turn it does hold
  - With *Don't restart a running effect* on, an effect that is showing already holds the lights again for its length, as its duration starts again, unless it is one of the background effects above
  - A duration counts from when its effect goes out, and one shorter than the length ends with the length. The play button and **Test** never wait and never hold the lights, and leaving the page drops what waits, so `idle` goes out at once
  - A CSV line takes it as `l:<seconds>`, read as `d:` is, anywhere after the address: `AD W XMAS 180;PRESET;http://192.168.0.69;6;180;t20_t20_t20;l:3.1`. Two of them, or one that isn't a number of seconds, are refused with a message of their own. A row in the list ends with it, as in `· at least 3.1 s`
  - The animation packs' builder reads `l:` and `d:` from its CSV lines, where it took them for triggers, and a pack's effects carry them when it is put on the WLED. Today's packs have neither, and build as they did
  - Checked headless, with Node and tsx and no browser: the hold and its line with a fake clock, and eight broken copies of it, each caught; the CSV import, the effect dialog and the packs' install; the packs' builder, which builds today's catalog unchanged; and WLED's real match code, driven through game frames, board events and a lobby with every request recorded, in 19 cases, of which the 17 that describe something new fail with the code before this change. With no lengths it sent the same requests at the same times as before, with and without *Don't restart a running effect* and *Keep the player's effect between darts*. Not yet checked in a browser or on a WLED
- **WLED animation packs** have a *Christmas* pack, for a 32 × 8 matrix (one panel), a 64 × 8 one (two panels side by side) and a 48 × 16 one (three 16 × 16 panels side by side): 26 Christmas animations in each size, every one filling the whole matrix and looping until the next moment. Snow falls on a village while Santa's sleigh flies over it, a tree lights up for a won match, three presents pop open for a 180, a snowman ducks a snowball for a miss, coal drops into a stocking for no score, a nutcracker cracks walnuts for 45, the Christmas carp swims by for a fish, and a 24 is Christmas Eve. T20 keeps the moaning sound's timing, now with Santa coming, and T19 lights a fir tree in emerald. Moments without a Christmas animation play standard ones of the same size, looping as well, so nothing goes dark: 43 effects in 64 × 8 and 48 × 16 and 45 in 32 × 8, each with its **Plays at least** except the resting loops
- **WLED animation packs** come for a 48 × 16 matrix, three 16 × 16 panels side by side: *Standard* and *Christmas*, every animation drawn anew for 16 rows rather than scaled up. *Standard* has an animation for each of its moments, 43 and two afterglows: a dartboard on the left with the words beside it, numbers twice as tall, a meteor for 140, a rocket for a ton, a slot machine that stops on 1-1-1, a tournament bracket that runs into a trophy. Every one fills all three panels and loops until the next moment, a won leg and *Board off* ending in an afterglow, and each effect carries its **Plays at least** except the resting loops. Thanks to [@krde-source](https://github.com/krde-source) for asking ([#273](https://github.com/creazy231/tools-for-autodarts/issues/273))
- **Enhanced Scoring Display** has a **Size**, from 100 to 220 %, for the points, the notation and the visit's total in the score bar. The bar grows taller with them, and Darts Zoom's close-ups move down with it. Where the bar has no room for the size, in a smaller window or with Darts Zoom's close-ups on the screen, it draws the largest size that keeps a word's space between the values, or 100 % where none does, and making the window larger gives the size back. Like the display itself, it works in windows at least 1280 px wide, where autodarts draws its wide match screen. 100 % is the standard size, and a config from 3.4.0 starts there, so nothing changes until you raise it. The panel no longer promises animations the display doesn't have. Checked headless, with Node and tsx and no browser: the real match script in 44 cases, of which 29 fail with the script before this change, and the config's migration in 7; and live in Chrome: Darts Zoom's close-ups at the top 8 px under the bar at seven window sizes from 1920 × 1080 to 430 × 932, and at the top or the bottom placed two or three times after each resize and then left alone; with Darts Zoom on, at 1920 × 1080, where it draws 220 % and keeps it through two legs (a bust, a won leg, the next leg), and at 1280 × 800, where the bar has room for nothing above 100 %; and at five sizes from 1366 × 768 to 1680 × 1050, with and without Darts Zoom, as the match loaded and after the window shrank, where one size more than it drew never had room, in 14 tries. Thanks to [@viperman3](https://github.com/viperman3) for asking ([#272](https://github.com/creazy231/tools-for-autodarts/issues/272))

### Changed

- **Instant Replay** replays only legs won at your board. Your webcam sees only your board, so a leg an online opponent won at theirs, or a bot won, was played back as footage of nobody throwing, over the site's own GAME SHOT panel. Legs won by you, by a guest you added or by a friend at your board with an account of their own still replay, and so does a leg whose winner can't be told yet, while your account isn't known in the first moments of a match. It is on for everybody, a config from 3.4.0 included; **Only legs won at your board**, the first switch under *Replay*, brings back a replay of every leg. Checked headless, with Node and tsx and no browser: the rule in 14 cases, how a saved config's switch is read in 9, and the real match script, driven through game frames, in 13, of which the 8 that describe something new fail with the script before this change; and live in Chrome, where a leg won by a guest of yours was replayed with the switch as it starts. A leg won by somebody else's player has not been tried live yet. Thanks to [@cannasandrea1992-dotcom](https://github.com/cannasandrea1992-dotcom) for the report ([#275](https://github.com/creazy231/tools-for-autodarts/issues/275))
- **WLED**'s previews in a row show every LED of a matrix of 14 to 16 rows, such as 16 × 16 or 48 × 16, where they showed every second one: the row grows by a few pixels for it, to 34 at most. Every matrix of up to 13 rows, and every one wider than a row's room, is drawn as before, and so is the dialog's preview. Checked headless: the preview's geometry before and after, for every height up to 70 LEDs and widths up to 320 in rooms from 8 to 200 pixels (274,400 cases), changed only matrices of 14 to 16 rows, and only previews that left out LEDs, to ones that show them all. Not yet checked in a browser
- **WLED animation packs**: in the 64 × 8 *Standard* and *Halloween* packs, the animations across both panels are drawn for two panels side by side, edge to edge. They used to wait out a 40-cm gap in the middle, where whatever crossed it vanished for a moment. Their versions change, so a set added from them offers **Update**
- **WLED** on Safari, on an iPhone, an iPad and a Mac, sends `http://` effects from the extension's background. Safari blocks an `http://` request from the `https://` page as mixed content, and a WLED speaks plain `http://`, so these effects didn't arrive; the background isn't held to that block. An `https://` address is still sent from the page, so a relay that works keeps working, and Chrome and Firefox send exactly as before. The extension asks for no new permission. Checked headless: where each request is sent from, and what the background does with it, with the requests recorded. Not yet checked on a device. Thanks to [@Jakob0598](https://github.com/Jakob0598) and [@cmdk93](https://github.com/cmdk93) for the reports ([#218](https://github.com/creazy231/tools-for-autodarts/issues/218), [#231](https://github.com/creazy231/tools-for-autodarts/issues/231))
- **WLED**'s CSV import stores triggers in lower case, as the effect dialog does, so a line typed with `Gameon` plays. A `PRESET` or `API` line that ends before its preset or JSON is refused, where it used to import one with nothing to send, and the message for a wrong type now names `URL`, `PRESET` and `API`
- **WLED** starts a new install with no effects. The three sample effects it started with pointed at made-up addresses. A list you already have stays as it is, and the empty list offers the starter set first
- **WLED**'s settings are four tabs, *Effects*, *Animation packs*, *Your WLED* and *Options*, where 3.4.0 had one long page. They open on *Effects*, or on *Your WLED* while there is no address and no effects yet. A first run gets a banner on *Effects* (no address yet, with **Set up**) and a hint under *Your WLED* (where to pick effects next). Each tab keeps its place while the settings are open
  - The animation packs moved from the top of the settings page (a tile for each pack, and a blue button to browse them) into a tab of their own, where the packs dialog's browsing now happens: a card for each pack, a page for each pack's animations, and a line that says which WLED the packs go to, which starts from *Your WLED* and follows it. **Change** opens the address field for another WLED, and the field is open from the start while there is no address
  - A whole pack, and a single animation from a pack's page, are put on the WLED behind a dialog that can't be closed while it runs, and no other tab can be picked meanwhile. A single animation's dialog closes by itself. Where the old presets couldn't be put back, their file stays on offer at the top of the tab until the settings close
  - The effect sets sit under the key moments, with *This is the set that plays* or **Use this set** beside the pills, and the list's heading sticks under the tabs

### Fixed

- **Gotcha Helper** puts each hint on the card of the player it is for, in every leg. autodarts puts the players in a new throwing order each leg, and the hints followed that order, while the cards on a wide screen keep the lobby's order. So from the second leg on, each hint sat on another player's card. With three players or more, a screen under 1280 px wide and wider than it is tall showed no hints at all. Each card is now matched to its player by the name it shows, two bots of one level included, and the hints follow when the screen is resized or turned. With four players or more the phone layout's top bar shows none, as before: its cells are too narrow for a hint beside the score. With fewer it shows them, as before, over part of the score. Checked headless, with Node and tsx and no browser, in 31 cases on the real match script, of which 18 fail with the script before this change; and live in Chrome over two legs each, in a match of four, one of three with two guests of one name and one of two, at up to six sizes from 1920 × 1080 to 430 × 932. Thanks to [@ThoWoKi](https://github.com/ThoWoKi) for the report ([#274](https://github.com/creazy231/tools-for-autodarts/issues/274))
- **Teams** shows each player's own team on the small rows of a landscape screen under 1280 px wide, where whoever is up has a full card and everyone else a row. When two players had the same name, such as two bots of one level, and the one seated first was up, the other one's row was shown as theirs: in their team's colours, and as the one throwing. The rows are now matched to their players as Gotcha Helper's are, the one up left out. Checked headless, with Node and tsx: the cards of every layout matched to their players in 7 cases, and this one before and after the change
- **Recent Local Players, Teams, Local Lobby, Quiet Own Darts and Darts Zoom** work for every account. Each needs to know which account is signed in, which Tools reads from the token autodarts signs you in with, and for some accounts it read none: their tokens hold a `-` or `_` where Tools' reading allowed neither. An emoji in the account's name, an *ë* after an *o* or a `?` in its picture's address can put one there, and then every token the account gets has it. For those accounts, Recent Local Players and Teams couldn't add anybody to a lobby, Teams didn't know which guests were yours, Local Lobby did nothing, Quiet Own Darts never quietened a dart, and Darts Zoom, set to your opponents' darts, showed no close-ups. Sound FX, WLED and Instant Replay go by your board first and mostly managed without. The username is read the same way now, so one with an accent or an emoji, which Online Teams shows the other screens and WLED's settings use for a sample player, comes out as written rather than as `ZoÃ«`. Checked headless, with Node and tsx and no browser: the account and the username read from tokens shaped like autodarts' in 11 cases, of which 7 fail with the code before this change, the token's other claims in 3, and six deliberately broken copies of the code, each caught; and live in Chrome, where the signed-in account's own token gives the same account and name as before

## [3.4.0] - 2026-10-20

### Added

- **WLED animation packs**: ready-made animations for LED matrices, put on your WLED and into Tools in one go.
  - The packs come first in the WLED settings, edged in the site's brand colours, with a tile per pack whose preview moves: *Standard* (68 animations for a 32 × 8 matrix, 89 for 64 × 8) and *Halloween* (49 and 63). A tile opens its pack's page; **Browse packs** or **Add › Animation packs** the list.
  - Type your WLED's address and pick a pack. **Add all** puts its GIFs and presets on the WLED, and adds its effects, triggers and all, as an effect set named after the pack. The size your WLED reports is picked for you.
  - Or single animations: a pack's page lists them, searchable by name or trigger, and **+** puts one on the WLED with the presets it plays and ends on and their GIFs, and its effect at the top of the effect set you're editing. One of the same name there is brought up to date, keeping its on/off.
  - Your own presets are never overwritten:
    - the pack's go to free numbers when theirs are taken, counting down from 249, as WLED's Autosave usermod saves to 250;
    - a pack added before is brought up to date where it is;
    - a preset you save while the animations go up is kept;
    - if the WLED doesn't keep the new presets, the old ones are put back, or handed to you as a file, which stays on offer until the dialog closes; leaving the page while an install runs asks first.
  - A pack in another size, such as 64 × 64, can be asked for on Discord, on GitHub or by email.
  - Checked in Chrome against a stand-in that answers the way WLED 16 does:
    - Standard 64 × 8 put 93 GIFs, byte for byte the catalog's, and 94 presets in WLED's own file layout on it. Its 89 effects became a set whose rows' previews were read back from the device.
    - Halloween beside it kept the five presets the two packs share where they were.
    - **Update** left presets.json byte for byte the same, and kept an effect switched off.
    - A preset saved on the device during the uploads was kept, and the pack's Game on moved to 249.
    - A locked WLED, a full one, a strip and an address where nothing answers each stopped before anything was written.
    - A write and a restore that both damaged presets.json left the old presets on offer through *Try again* and *Back*, and the file saved was the original, byte for byte.
    - A single *AD 180 Lightning* put its two GIFs and three presets (it, the hold and Game on) beside the user's own, and its effect topped the list. **Add all** afterwards kept those three where they were. While it ran, every other **+**, **Add all**, Back and the dialog's close waited.
    - The same damage to a single animation's presets.json left the old presets on offer through a later try, and the file saved was the original.
    - At 390 px the packs' tiles stack and a pack's page keeps its **+** buttons in view, in English, German and Dutch.
    - The dialog can't be closed while it runs, fit a 390 px screen, and read in English, German and Dutch.
  - Headless, 72 tests ran the catalog build, the numbering, what a single animation takes along, single animations into a set, the install against a fake device that fails in every way, and the background's upload.
- **Online Teams**: players on their own board join a team themselves. With own scores, the captains add their teams, and each player taps **Play for TEAM RED** in the invitation, which seats them on their own board first if they need a seat. **Leave team**, a person with a minus on their own row, takes them off again. Four players on four boards can now play two against two. Every Tools in the lobby needs this version: the invitation and the chip name any account whose Tools is older. The team server speaks a new protocol for it, and still takes 3.3.0's
- **WLED** shows whose turn it is. A new trigger, `next_player`, plays at the start of a turn for a player who has no effect of their own, ahead of `gameon`, and a JSON API effect can carry that player's name: `{player}` in its JSON becomes the name as autodarts shows it, and `{player_ascii}` the same name in plain letters that a matrix's font can draw, Jürgen as Juergen. A URL effect takes both in its link. With WLED's *Scrolling Text* on a matrix, a name that fits stands still and a longer one scrolls, and the README has an effect for a 32×8 matrix to import as it is. In a Teams match it is the player's own name, not the team's, and the play button and **Test** fill in the name of the account you're signed in with. Checked in Chrome, in a match of two guests against a stand-in that answers the way WLED's own code does: each turn sent its player's name, and the first dart of a turn brought `gameon` back. A 32×8 matrix on WLED 16.0.1 took a JSON body sent the way the browser sends it, as plain text
- **WLED** can keep a player's effect on for their whole turn. With the new option *Keep the player's effect between darts*, a dart that sets off no effect of its own brings back the effect the turn started with, instead of `gameon`: the player's own, their team's, `next_player` or `bot_throw`. Each player can have a colour of their own that stays on while they throw, with their darts' own effects in between. A turn keeps the one effect it started with, also where there are several to pick from, and with *Don't restart a running effect* on, an effect that is still showing isn't sent again. The option is off until you switch it on, so nothing changes by itself. Checked headless, with WLED's match code driven through turns of players with and without effects of their own, a bot, an online opponent, a corrected dart and a won leg: with the option off it sent exactly what it sent before. Checked in Chrome: the switch in WLED's options, in English, German and Dutch, stored on and off
  - Contributed by @vert0r ([#267](https://github.com/creazy231/tools-for-autodarts/pull/267))
- **WLED** shows each effect's preset the way your lights show it, drawn from your own WLED: round LEDs on a dark panel, moving as the preset moves, in the effect's row and larger in its dialog, with the preset's name on the device. Nothing changes on the lights: the previews are drawn from the device's `presets.json`, its LED layout and the GIFs its presets play. There is no address to enter, as the effects hold it already: a preset effect's preset, a link's `PL=` and a JSON API effect's `"ps"` all show
  - GIFs on WLED's *Image* effect play at the segment's speed, *Copy Segment* copies and *Solid* colours fill. An effect WLED computes as it plays, such as *Fire 2012*, is named instead. Effects are told apart by their names on the device, as their numbers differ between WLED versions
  - The row says so when the device has no such preset, and shows an icon when it didn't answer. A device is read once a page, two requests at a time, as an ESP32 serves slowly: presets.json alone took the one tested 3 to 4.5 s
  - A matrix of several panels shows each panel on a plate of its own, as WLED's 2D settings place them (`/json/cfg`), with two LEDs' room where two meet: two 32 × 8 panels hung apart read as two. WLED doesn't know how far apart panels hang, so panels mounted edge to edge get the room too, and panels it already places apart keep its own gap. Where the room would leave out LEDs, as for stacked panels in a row's few pixels, the matrix is one panel
  - Only the rows you look at are read and drawn, which spares an older tablet or laptop, and the ESP32: a row waits until the list stops with it in view, or half a view below, and the rows in view go first. A list flicked through reads nothing on its way. With 169 effects, opening the settings read the GIFs of the 8 rows near the view rather than all 139 of the device, and a flick to the end of the list read none of the 140 rows it passed
  - Checked in Chrome against a WLED 16.0.1 with a 64 × 8 matrix, and against a stand-in for presets with a solid colour and with *Fire 2012*: the copied half of a mirrored preset matched its GIF half LED for LED, solid red was red, a row scrolled out of sight stopped drawing, and the list fit a 390 px screen, in English, German and Dutch. In a headless Firefox 157 on play.autodarts.com, the reader and the background's relay read the same previews. The GIF decoder matched Pillow on all 139 GIFs of that device
  - The panels and the reading on sight were checked in Chrome against a stand-in serving that device's 170 presets, 139 GIFs and its two panels, at 1600 and 390 px: the gap stayed clear, every LED of the copied panel matched the GIF's, the rows in view were read before those below, a search's rows were read where they came up, every preview's first picture fit its row, and with no panels or a refused `/json/cfg` the previews were one panel. Headless, stacked panels, tiles, a panel spanning two and panels WLED already places apart were each laid out as described above
- **WLED, Animations, the Caller and Sound FX** keep more than one set, and you choose which one plays: a set of effects, GIFs or sounds for Halloween, another for a birthday, and *Default* again when the day is over. **New set** starts a set as a copy of the one you're looking at, or empty. Picking a set's pill shows its list to edit without changing what plays, until you press **Use this set**, and the play buttons try an effect or a sound from any set. Each feature's options are the same for all its sets, the card names the set that plays, and the set that plays can't be deleted. Your lists so far are each feature's set *Default*, and nothing about them changes
  - The Caller's sets are sound sets: a new empty set and *Import a caller set* make a second voice to switch to
  - A copied set shares its recordings and uploaded GIFs with the set it came from. Deleting a sound or an animation, *Delete all* or a whole set keeps a file another set still uses, and a recording changed in one set stays as it was in the others
  - Checked in Chrome. In each of the four settings, a set was made as a copy, edited, used, renamed and deleted, with every step read back from storage, and for the sounds and GIFs from the stored files too: a file another set still used stayed, and one only the deleted set kept went with it. In a lobby and a match, WLED lit the set in use's effects on a stand-in for WLED, and Sound FX played the set in use's sound for a player joining the lobby

### Changed

- **WLED** no longer asks for board IDs. The **Boards** list is gone, and WLED tells for itself who throws in your room, the way **Quiet Own Darts** does: you, a guest or a bot you added, and anyone at your board. An effect on `other` plays instead of every other effect while anybody else is up, an online opponent or a guest of theirs, and their board events leave it on; without an effect on `other`, everybody's throws play their own effects, as they did with an empty list. A list you had is removed from your settings
  - Your guests without a board and your bots no longer count as another board, and a lobby's board events no longer go by whoever was up when the last match ended
  - With a list but no effect on `other`, an online opponent's takeouts now light up too. Give an effect the trigger `other` to keep them dark
  - With more than one board on one account, the board autodarts autoscores with in this browser is yours
  - Checked in Chrome, in a local match of a guest and a bot you added, with an effect on `other`, against a stand-in for WLED: neither turn played `other`, and a frame with an online opponent up did. Headless, WLED, Sound FX and Quiet Own Darts went through every kind of player, before and after the change
- **Sound FX**'s `opponent_throw` plays for an online opponent's guests too. It goes by the same rule as WLED and Quiet Own Darts, and plays before your account is known for anybody at another board
- **Quiet Own Darts**, with more than one board on one account: the board autodarts autoscores with in this browser is the one within earshot, and your own darts at your other board keep the sound
- **WLED**'s *Don't restart a running effect* compares what is sent, not which effect sends it. `next_player` is sent again for the next player, where comparing the effect skipped it whenever nothing else had been sent between two turns, and two effects that send the very same request no longer restart the lights

### Fixed

- **Darts Zoom**'s camera close-ups show their own dart in Safari too, on an iPad as on a Mac. A close-up showed the picture from one dart back, with the marker on the right spot and no dart under it. It used to read each picture by its address on the page, which Safari doesn't allow an extension to do, so every attempt failed and the close-up made do with the board as it was when drawn. That is the previous dart's picture. Each close-up now keeps the picture as an image of its own, the way autodarts shows it. How long it waits for that picture is a new setting, *Picture wait*, a second and a half by default as before. Longer suits a slow connection, where the board can still show the previous dart's picture when the wait runs out, and shorter suits a quick thrower. A picture that comes after the wait still replaces the board as soon as it arrives. Checked live on a followed board, with Chrome made to refuse those reads and the pictures held back 1.7 and 3.5 seconds: every close-up ended on its own dart's picture
- **WLED**'s preset list in the effect's dialog reads your WLED's presets in Firefox too. It read them from the page, which Firefox doesn't allow for a device on your own network, so the list said it couldn't read them
- **WLED**'s play button sends its effect on every press. With *Don't restart a running effect* on, a second press of the same effect sent nothing
- **Settings import** no longer swaps a sound's own source for another sound's recording. A Caller or Sound FX sound on a link, on text-to-speech or with its recording kept in the settings took the uploaded recording of any sound with the same name, which with sets is often another set's: the set in use came back speaking in another set's voice

## [3.3.0] - 2026-10-04

### Added

- **Online Teams**: two teams on two boards in different places play one autodarts online match of X01 or Cricket, with both teams shown on both screens: who's up, the order, colours, tap-to-correct, own scores' team legs and the partner rule. A chip in the lobby shows whether the team server is reachable and who is in sync, *Invite a team* copies the lobby's link, and the other captain joins with a saved team in one tap. It comes on with Teams, and its switch is on the lobby page, in a card under *Autoscoring*, as well as under Teams → *Online Teams*. What it shares is in the README, under [Online Teams and your data](README.md#-online-teams-and-your-data)

### Changed

- **Teams**: *Add Team* is in every lobby you're in, not only the ones you host, so each captain adds their own team, on their own board
- **The `socket/` server** is the Online Teams room now: its friends and invitations code is gone

### Fixed

- **Local Lobby** moves everyone who joins onto your board again. On the rebuilt site it pressed the house button, which takes a player you host off your board, so it never moved anyone, and the globe in each new player's row had to be pressed by hand. It presses the globe itself now, three seconds after the player joins. Checked in Chrome, with a second account of ours joining a private lobby on its own. Thanks to [@mulich](https://github.com/mulich) for the report ([#263](https://github.com/creazy231/tools-for-autodarts/issues/263))
- **Teams**: a saved own-score team with two bots of one level keeps both. Reading the settings merged them into one bot
- **Animations** and **WLED** no longer go by a visit's points in Cricket. Cricket counts points only on numbers already closed, so nearly every visit there totals 0, however many marks it took, and an animation or effect on `0`, or on a range from 0, went off after almost every visit. Point totals and their ranges now go off in every game but Cricket, as Sound FX's already did, and the darts, the three-dart combinations and the game events still play in Cricket. Checked against a Cricket match of our own. Thanks to [@andypech06](https://github.com/andypech06) for the report ([#262](https://github.com/creazy231/tools-for-autodarts/issues/262))

## [3.2.0] - 2026-10-03

### Added

- **Teams**: two or more players share one score and take turns at your board. **Add Team**, beside *Add Player* and *Add Bot* in a lobby you host, opens a drawer like the site's own, with the team's name, its colour and its players in throwing order: saved players are a tap away, new names can be typed in, and the order is dragged into place. The team joins the lobby as a guest on your board and is remembered by its name, so next time it is one tap under *Saved teams*, and any guest of yours with that name plays as that team. In the lobby, a team's row wears its colour and lists its players, with a pencil beside it to edit the team. Thanks to Andy Pech's [Teams for Autodarts](https://chromewebstore.google.com/detail/teams-for-autodarts/hdhjfeojcjknkahhngnbklnchiffdiog) and MartinHH's [Autodarts – Team 2vs2](https://greasyfork.org/scripts/575890-autodarts-team-2vs2-4-players) for the idea
  - The colours are **Colors**' card colours: raspberry, the nine pairs, or a pair of your own. A pair another team in the lobby already has is greyed out, and each new team gets the next free one, red against blue first. A saved team whose pair is taken by the time it is added joins in the next free one, and keeps it
  - **Own scores**, the second format, from the drawer's *Shared score* / *Own scores* tabs: everyone keeps their own score, and a team is a group of seats, so it can mix guests, people on their own boards and bots. A leg counts for the team of whoever checks it out, and the first team to the lobby's "First to N legs" wins the match: the cards beside the board show each player's team and its legs, the teams' legs sit either side of the pill, and when a team wins, the pill says so, Next Leg is held back and the Caller calls the team's match shot. The site still counts the match per player and keeps it open, so it's saved to history only when the winning leg also took one player to the target. The seats are kept in turn order, so the teams alternate, and own scores play legs, not sets. The e-darts **partner rule** is a switch on the lobby page, next to *Autoscoring*: nobody may check out while their partner has more left than both opponents together, and a checkout that breaks it counts as a bust. The site shows it as one too, with no GAME SHOT animation and no "game shot" from its caller, while the darts are taken back and the turn passes. Each lobby keeps its own, and the next lobby starts from the last one set
  - A team can be a single player, for 2 vs 1: with a shared score the player on their own throws every visit of their team's turn, with own scores the bigger team throws more often each round
  - Bots join own-score teams from the drawer: under *Bots*, pick a level and press *Add bot*, and the bot is added with the team, at the play speed the site's own Bot Settings last used. A bot already in the lobby is tapped under *In this lobby*
  - The drawer lists saved teams first. A **✕** on a recent name deletes it, from Saved players and the site's own list alike, after a second click, and the bin beside a saved team deletes the team. A saved team whose player is already on another team in the lobby says so, and can't be added until that changes
  - On the match screen, the card of the team that's up is filled with its colour instead of raspberry, and a waiting team's name tag carries its colour. Each card lists the team's players, the one throwing filled white and the waiting team's next one outlined, and a pill under the turn bar says who's up, "TOM to throw", in the site's language, and after a checkout who won the leg. It is one line that never wraps, so the board keeps its size: with own scores the teams' legs sit either side of it, the partner rule's warning and bust take the pill itself, and on a phone or in portrait the top bar's cells get no extra rows, nor do own-score cards above the board. At each handover the pill fades to the next team's colour and the card that's up pulses once, unless reduced motion is on. A bust and a won leg keep the site's grey and green, and a seat that isn't a team keeps its card colour, the pill naming it while it throws
  - Every leg starts with each team's next player, and the order is worked out from the site's own set, leg and round numbers, so a reload or an undo never throws it off. When a visit went to the wrong player, tapping a name in the team's card makes that player the one who's up, or next, and the order carries on from them
  - The **Caller**, **Sound FX** and **WLED** call the player whose turn it is by their name, their team's name when they have nothing for the player, and their own fallback after that, with a shared score and with own scores alike. A leg won goes to the player who checked out and then the team (`gameshot_<name>`), a match won to the team first (`matchshot_<name>`). A new `partner_rule` trigger (`ambient_partner_rule` in Sound FX) plays when the partner rule takes a checkout back, and `busted` when there is none
  - With a shared score, bots can play against a team but not in one, since the server throws every visit of a bot's seat
  - Switching Teams off in the settings takes it off an open lobby or match at once. On a phone, *Add Team* wraps onto its own line under *Add Player* and *Add Bot*
  - Its card carries the BETA badge while it settles in
- **Languages**: Tools for Autodarts now speaks German and Dutch as well as English. It follows the language you pick on autodarts, in Settings → General or the user menu, and the Language setting says so. Every feature, its settings, and what it draws in lobbies and matches is translated, as are the Discord announcements, which use the host's language

### Changed

- **WLED** is out of beta: its card no longer carries the BETA badge
- **Team Lobby is now Local Lobby**, the name the site gives its own local play: in a local tournament "every player will play on boards provided by you", which is what the feature sets a lobby up for. It works as before, and if it was on, it stays on. For team games, there is Teams now
- **Instant Replay** plays from a set number of seconds before the gameshot to a set number after it. *Duration* is now *Before the gameshot* and keeps its number, and *After the gameshot* is new, starting at your *Start delay*. The replay used to be counted back from the moment it appeared, so it ran on past the winning dart for as long as the start delay, and it played whole stretches of recording that added up to at least *Duration*: at the defaults, anywhere from 7 to 17 seconds of run-up, changing from leg to leg. It now plays what is set, 10 seconds before the dart and 3 after by default. The start delay still holds the replay back for autodarts' own celebration, but never past the seconds after the gameshot, which have to be filmed first
  - The recording is a run of overlapping takes rather than back-to-back segments. Each take starts while the one before is still recording and is kept until the new one holds a whole run-up of its own, so whenever a leg is won, one take goes back far enough. That take records on through the seconds after the gameshot and is played from the second the run-up starts. A replay is one file, with no seam anywhere in it. A second recorder runs only for the overlap: the run-up plus a second, in every 30 seconds or more
  - Starting at that second takes a seek. The 3.0.0 entry below says seeking into such a recording is unreliable in Chrome. It isn't any more: a recording made in one piece carries its length and an index, and a seek lands on the frame. A browser that can't seek plays the whole take instead, showing more of the run-up, never less

### Fixed

- **WLED**'s `matchshot_<player name>` effects played the player's `gameshot_<player name>` effect instead
- **Automatic Next Leg** starts the next leg when the darts come out quickly, too. autodarts draws its *Next Leg* button only once its GAME SHOT animation is over, about three seconds after a won leg and four after a match, and in Count Up every game counts as a match. The countdown could only start on a button that was already there, so darts pulled before the animation ended left it nothing to count on, and it never started at all: whether the next leg began by itself came down to how quickly the darts were out, which in Count Up is often quicker than that. The time now counts from the takeout either way, and the countdown appears on *Next Leg* with what is left once autodarts draws it. Checked in Chrome in Count Up and X01 matches of our own, with the board's takeout simulated: with the darts out 2.7 seconds after the last one, Next Leg was pressed 5.0 seconds after the takeout, where before it was never pressed. Thanks to cab1895 on Discord for the report ([#260](https://github.com/creazy231/tools-for-autodarts/issues/260))
- **Sound FX** plays `cricket_hit` and `cricket_miss` on the right numbers in Hidden Cricket. It took Cricket's targets to be 15 to 20 and the bull, or 10 to 20 in Tactics, but Hidden Cricket draws its numbers at random and shows a ? for each one nobody has hit yet. So a hit on one of them below 15 played `cricket_miss`, and a dart on 15 to 20 played `cricket_hit` whether that number was in the game or not. Sound FX now asks the game which numbers are in play, and the dart that reveals one counts as a hit. Checked against Cricket and Tactics matches of our own, and against Hidden Cricket game data built from them
  - Contributed by @MeisterBob ([#258](https://github.com/creazy231/tools-for-autodarts/pull/258))
- **Darts Zoom**'s camera close-ups show the dart again. A close-up could be centred on the right spot with no dart in it. Once the darts are out, the board takes a picture of itself, and another as it resets. When the next player threw quickly, their first dart got one of those pictures instead of its own, and on a slower connection the mistake also reached the darts after it. Every close-up also showed the board from before its dart for a moment, until the dart's picture came in. A close-up now waits for the picture taken after its own dart and appears with it, usually a fifth of a second after the dart is scored. Checked against a live 301 match followed from its board: 3 first darts in 552 had shown the wrong picture, and none did once the match was replayed through the fixed version, also with its pictures arriving up to two seconds later
- **WLED** leaves the lights alone while it is switched off. Leaving a lobby or a match sent its `idle` effect whether WLED was on or not, so with WLED off the lights still went to their idle preset whenever you moved on from a lobby or a match. Its triggers now light nothing while it is off; the settings' buttons that send an effect to try it still work. Checked in Chrome: with WLED off, moving between six pages sent nothing to the lights
- **The settings page** on a phone: a feature's card grows to fit its text instead of cutting off its On/Off switch. At 390 pixels the switch of **Autostart**, **Recent Local Players**, **Local Lobby**, **Teams**, **QR Code** and **Quick Correction** was cut off in every language, because a card was always 224 pixels tall. A card is now at least that tall and grows with its text, and the cards side by side in a row stay the same height. At desktop widths nothing changes. Checked in Chrome at 390, 768, 1024 and 1440 pixels, in English and German

## [3.1.0] - 2026-09-27

### Added

- **Animations**, the **Caller**, **Sound FX** and **WLED** can be searched. A field above each list finds sounds, GIFs and effects by name, by trigger, or by where they come from, whether a link, the words a voice speaks or a WLED address. The exact trigger comes first, so `26` finds the sound on 26 before the one on 126, and a number also finds the ranges that take it in, so `150` answers "what plays on 150?" with the sound on `100-180`. Pills under the field narrow the list to scores, single darts and combinations, game events, board status, player names or what is switched off, each with a count of what the search has left. A trigger that is none of the built-in ones counts as a player's name, since that is how the Caller, Sound FX and WLED read it, so a misspelt trigger turns up there too
- **Colors** has a *qwellcode* pair for the player card and another for the background, to go with the qwellcode board in **Board Skins**. The card runs from the board's dark green ring into its lime, turned a little greener and darkened until the card's white type reads on it as well as it does on autodarts' raspberry, since a lime that dark would be olive. The background goes from black into the ring's dark green, as deep as *Forest*, and the bottom bar and its buttons turn green with it
- **The Caller** and **Sound FX** have a volume on every sound, from 0 to 200%, in the sound's editor. 100% plays the file as it is, so a quiet sound can be turned up and a loud one down: Sound FX's default Bull, 12 dB quieter than T20, is about as loud as T18 at 200%. The list shows any sound that isn't at 100%, and the play buttons play at the volume set. Text-to-speech sounds go up to 100%, since a voice can't be made louder than it speaks. A sound on a link can only be turned up when its site lets the extension read the file, which myinstants.com does not; the editor says so, and uploading the file works instead ([#253](https://github.com/creazy231/tools-for-autodarts/issues/253))
- **Animations** can each have a length of their own. The editor has a *Show for* field that stands in for the option of the same name when it is filled in, and **Use the GIF's length** fills it with one run of the GIF, read from the file whether it is a link or an upload. An animation with a length of its own shows it on its picture. A GIF now loads during the start delay and its time starts once it has, so the first play of a GIF no longer loses its end to the download
  - Contributed by @MeisterBob ([#254](https://github.com/creazy231/tools-for-autodarts/pull/254))
- **The Caller**, **Sound FX**, **WLED** and **Animations** can each be kept to the games you choose, from a *Game modes* row in their options: X01, Cricket, the practice games (Count Up, Around The Clock, Random Checkout, Round the World, Segment Training, Bob's 27, 121), the party games (Shanghai, Gotcha, Bermuda, Killer) and the bull-off. An animation on low scores can stay out of Round the World, say, where every visit scores that little. Every game is on until you switch one off, so nothing changes by itself. Lobby and tournament sounds and effects play in any game, and a takeout in a lobby doesn't follow the game played last. Thanks to [@andypech06](https://github.com/andypech06) for the request ([#222](https://github.com/creazy231/tools-for-autodarts/issues/222))
  - Contributed by @MeisterBob ([#251](https://github.com/creazy231/tools-for-autodarts/pull/251))

### Changed

- **Animations**, the **Caller**, **Sound FX** and **WLED** have new settings. Each is a list under the feature's options, built from the rebuilt site's own parts: its search field, its pill tabs, its switches and its popovers. Sounds and lighting effects are rows, one line each, with a play button, the name over where it comes from, the triggers as chips, a switch, edit and delete; animations stay a grid of GIFs, each with its triggers and a switch under the picture. The row of four or five coloured buttons is gone: everything that adds something is under one blue **Add**, and sorting and deleting everything are under **⋯**. The options are settings rows with a line on what each does. WLED's *trigger Effects only once* is now *Don't restart a running effect*, and Animations' fit and cover are two-way switches instead of drop-downs
  - Deleting takes a second click, on the red **Delete** the bin turns into, so a stray click no longer throws away a sound and its file
  - Triggers are typed as chips rather than one per line. Enter adds one, a pasted list becomes one per line, the named triggers are suggested with what they do as they are typed, and Animations marks a trigger it does not know as soon as it is added instead of when saving. WLED's board IDs are entered the same way, and one that is not a board ID is marked
  - Uploading shows the trigger each file's name will give before anything is saved. The Caller's and Sound FX's editors can play a sound's link before it is added, and WLED's editor can send an effect to try it
  - The play button shows what is playing and stops it. A new sound stops the last one, and closing the settings stops them all
  - The list's heading, search and pills stay in view while it scrolls, and the dialog keeps its height while a search narrows the list
- **The settings of fourteen more features** are laid out like the sound and light libraries: Discord Webhooks, Recent Local Players, Colors, Auto Next Player on Takeout, Automatic Next Leg, Streaming Mode, Larger Legs/Sets, Larger Player Names, Larger Player Match Data, Darts Zoom, Board View, Board Skins, Quick Correction and Instant Replay. Each opens on a line about what the feature does, then settings rows grouped under headings, each with the setting's name, a line on what it does and its control on the right. Buttons that only put something back are grey rather than red, and colour is left for what is switched on
  - **Recent Local Players** shows the saved players as a list you can search. A player goes with a second click, on the red **Delete** the bin turns into, and deleting them all, now under **⋯**, asks first
  - **Streaming Mode**'s settings are grouped into the scoreboard, the board, the background and the layout. An uploaded background shows as a thumbnail with **Replace** beside it, removing it takes a second click, and the board's choice reads *Camera* or *Drawn board*
  - **Darts Zoom**'s *On board* hold time is set in seconds
  - **Instant Replay** shows the camera's picture beside its settings, kept in view while they scroll, and says when no camera is free
  - **Discord Webhooks** says under the webhook field when there is none, or when it is not a Discord webhook. *Post live scores* shows as unavailable, since that half of the feature does not run on the rebuilt site yet
  - **Quick Correction**'s note that it does not work in Safari is a warning rather than yellow text
- **Board Skins**' *qwellcode* board has a new design: black and white segments where they were black and cream, and rings that alternate between dark green and lime, as a classic board's alternate between red and green, where every ring was lime. The bull's outer ring is black rather than lime. It is drawn to the same grid as before, so the darts and a hit land on it where they did, and the Board Skins card on the settings page shows a match on the new board
- **The settings page** has two menus where it had four buttons for moving settings between installations: **Export** downloads them as a file or copies them to the clipboard, and **Import** loads a file or pastes what was copied. Each choice has a line on what it does, and Import's both say that they replace all your settings. A coffee cup beside the gear opens the Ko-fi page in a new tab. On most phones the buttons fit on one row instead of three, and a menu that is wider than the room beside its button slides along to stay on the screen

### Fixed

- **The settings page** no longer reloads all its settings after every change. Storage hands them back with their keys in alphabetical order, so a change read back never looked like the one just made: each click was taken for a change made somewhere else, and everything was rebuilt from storage behind the scenes
- **Recent Local Players** forgets a player deleted in the settings, a lobby open under them included. The name came back the next time a lobby opened, because autodarts' own list of players still held it
- Numbers in the settings keep what is typed until you leave the field. **Instant Replay**'s duration jumped to 5 on the first digit of a 15, and emptying a field set it to 0, to its minimum, or in **Discord Webhooks**' countdown to no number at all
- The settings of **Darts Zoom** and **Quick Correction** open at the top instead of scrolled down to their slider
- **Darts Zoom**'s and **Board View**'s choice of camera fits a phone, where it ran off the edge of the dialog, and so does Darts Zoom's *Checkout only* switch, which was squeezed to half its width
- The settings of **Auto Next Player on Takeout** and **Larger Legs/Sets** carry their cards' names
- **The Caller** keeps an uploaded sound's recording when its name or triggers are saved before the recording has finished loading into the editor. It used to be saved without it, which left the sound silent
- **Sound FX** and the **Caller** say "TTS sound updated" when an existing text-to-speech sound is saved; they always said "added"
- **Animations** skip a GIF that can't be loaded. A dead link used to put up an empty overlay for the whole duration, and blur the page behind it in *Full page*
- **Smaller Scores** leaves the thrower's score at full size when they bust or win the leg. autodarts marks a card by its background: one for whose turn it is, another for a bust and another for the winner, and Smaller Scores shrank every card without the first. So the score of the player at the oche shrank the moment they busted or checked out, and everything around the card moved with it. In the layout autodarts uses for a window taller than it is wide, a tablet held upright for one, the two players sit side by side above the board: the row of cards lost 52 pixels and the board jumped up and grew, then jumped back down once the turn passed. Only the cards autodarts draws at rest are shrunk now. With three or more players that layout shows the thrower's score large in a card with no colour of its own, which the feature shrank all the time; it stays large as well. Checked in Chrome in bot matches of our own, at 820 by 1180 pixels with two and three players and at 1600 and 1100 pixels wide: through a bust and a won leg the board stays where it is and the thrower's score keeps its size, where the old rule, put back on the same screen, still shrinks it

## [3.0.9] - 2026-09-25

### Changed

- **Colors**' background colours the bottom bar and its buttons as well, rather than leaving autodarts' blue under a page of another colour. The bar takes a shade a step lighter than the page, and undo, *Next*, the input picker and the camera button beside the board take the page's colour, a step lighter again, pressed a step darker, with their labels as readable as they are on autodarts' own blue. Once a leg is won, the border that spins round the bar turns in lighter shades of it instead of autodarts' blue and green. The steps are the ones between autodarts' own midnight page, bar and buttons, taken as contrast rather than lightness so that a green or a gold looks as strong as the blue does, so the background's own colours give back autodarts' own. A *Bottom bar* colour picked under *More colours* still wins over the background, and the buttons then follow that instead

## [3.0.8] - 2026-09-24

### Added

- **Board Skins** plays the match on autodarts' drawn dartboard in another design. There are six to start with, each previewed in the settings: *Default*, the board autodarts draws today, *Classic*, the board it drew before the rebuild, *qwellcode*, a board with lime-green rings, *Opal*, mother-of-pearl segments on plum in a copper ring, *Marble*, black and white marble veined with gold, and *Sorbet*, lemon, coral and mint pastels on a lavender ring. A skin can be a drawing or a picture — the last four are pictures — and a picture goes up only once it has loaded, so the board is never left empty; one that cannot be loaded leaves autodarts' own board in place. The skin takes the place of the board's segments and printed artwork, drawn to the site's own grid, and leaves autodarts' darts and the yellow of a hit on top, so aiming by hand lands exactly where it did. It is on every board the match draws: your own visits, guests' and bots', the bull-off, and the magnified board autodarts opens while you aim by touch; Darts Zoom's close-ups and Streaming Mode's board wear it too. Games played at particular numbers, such as Around the Clock, dim every segment but the target, and they dim on the skin as well, with the numbers kept bright as autodarts keeps its own
  - A camera's picture has no board to redraw, so while it is on it also keeps the drawn board up, pressing autodarts' camera button until it shows, the way **Board View** does. Cycling the view yourself hands it over to you until the next leg begins
  - It is then the one in charge of the view: Board View stands aside, and Darts Zoom and Streaming Mode no longer switch the board, so no two of them press the same button in turn
- **Colors** gives the card of the player whose turn it is, and the page behind the match, a colour pair each: autodarts' own, a preset, or two colours of your own, picked beside a preview of the match screen that shows every change as it is made. The card has eight pairs, each as readable under the card's white type as autodarts' raspberry is, and the page seven dark ones; editing either colour of a preset turns it into a pair of your own, starting from the preset. The card is recoloured wherever autodarts marks whose turn it is, in every layout the match screen has, the 3+ player top bar included, while a bust and a won leg keep autodarts' own colours and the winner its pattern. The page keeps autodarts' mark, tinted to go with the colours, where the old *Match background* painted it over flat; a switch puts it on every autodarts page rather than on the match screen alone, and the settings page then shows a change at once
  - The other colours stay: the other players' cards and the throw bar, the text on them, and the bottom bar, each now starting at autodarts' own and with a button back to it, so switching Colors on changes nothing until something is picked
  - Settings from before carry over as they looked. With Colors on, the one colour every card had becomes the active card's pair as well as the other cards' colour, and the page colour becomes the background's pair; with it off, only a colour moved off its default is kept, and the rest start at autodarts' own. A settings file exported before this change is read the same way when it is imported or pasted

### Changed

- **The settings page**'s feature cards show the rebuilt site. Every picture on them was taken on the old one, so most showed a match screen autodarts no longer draws. Each is now a screenshot of the feature at work on the rebuilt site, one feature per picture, cropped so that what it changes sits on the card's right, beside the description. *Larger Player Names*, *Automatic Next Leg* and *Auto Next Player on Takeout* have a picture for the first time, and *Board Skins* shows a match on the qwellcode board instead of the board on its own. The pictures take a fifth of the space they did, about 5 MB instead of 25 MB

### Removed

- **Checkout Guide** is gone. It existed for one gap: autodarts drew the route beside a player's score only while its own *Show checkout guide* switch was on, and turning that off took the whole column away even though the routes kept arriving — so the feature filled it in, and stood aside on any card the site was already drawing on. The site now shows a route for every player itself, which leaves the feature nothing to do. Its switch disappears from the settings page and is dropped from saved settings; nothing else changes on the match screen
  - The one thing it drew that autodarts still does not is the **Gotcha** route, which no route arrives for at any score. The **Caller** announces that number as before, and the **Gotcha Helper** still marks every player you could knock back — but the darts that land exactly on the target are no longer written beside the score

### Fixed

- **WLED**'s `outside` effect goes off when a dart misses, which it had never done since the feature shipped. Autodarts never calls a dart *outside*: one that lands beside a number is named after it — `M17` for one just wide of the 17 — and one entered with the keypad's Miss button or corrected to a bouncer is plain `Miss`. So the trigger the lights looked up was one nobody has an effect for; the miss then counted as nothing having happened and they fell back to `gameon`. That is why every other trigger in a setup worked and this one alone stayed dark. Both kinds of miss now fall back to `outside` after their own name, so an effect set up on `m17` or `miss` still wins, and the turn total and the three-dart combination keep the priority they have for every other dart. The **Caller**, **Sound FX** and **Animations** already read a miss this way; only WLED did not. Thanks to [@msbreton](https://github.com/msbreton) for the report ([#240](https://github.com/creazy231/tools-for-autodarts/issues/240))
- **The Caller**, **Sound FX**, **Animations** and **WLED** no longer celebrate a match a second time when *Finish* is pressed at the end of it. Pressing Finish has autodarts send the finished match once more — identical to the winning update but for one timestamp — a moment before the site moves on to the match's stats, and all four took any update with a winner in it for a leg that had just been won. So the gameshot animation came back over the board and stayed there into the stats page, the matchshot sound could start again only to be cut off as the match was left, and WLED set the matchshot effect again *after* the `idle` one it sends on the way out, which left the lights on it. Each of them now remembers the win it celebrated by the dart that won it, so the same win reported again, however much later, is not celebrated again. Thanks to [@andypech06](https://github.com/andypech06) for the report ([#243](https://github.com/creazy231/tools-for-autodarts/issues/243))
  - That replaces the ten-second cooldown the Caller and Sound FX kept against the AI referee reporting a win twice. A repeat after those ten seconds went straight through — which is what Finish, pressed once the celebration is over, always was — while a checkout undone and thrown again within them was never called at all. A checkout thrown again is a new dart, so it is now celebrated again whenever it lands, and a correction to the winning dart is still the same win
  - WLED also stops an update that arrived just before a match was left from setting its effect after `idle`, which the Caller and Sound FX already did for their sounds
- **Recent Local Players** adds a saved player on your board, so their darts are autoscored like yours. A player added from the *Saved players* strip went into the lobby without a board: the site's own Add Player dialog puts a guest on the board picked for autoscoring, and the strip — which sends the dialog's request itself, so that a saved player is one click away — left the board out of it. The lobby shows the two exactly alike, both *Playing with* you, so nothing looked wrong until the match began: the board scored your darts and never theirs, and the only way round it was to add them through the site's dialog instead or to switch the feature off. The strip now adds a player on the same board the dialog would, and on none when the darts are entered by hand. Thanks to [@KingBubbaTruck](https://github.com/KingBubbaTruck) for the report ([#244](https://github.com/creazy231/tools-for-autodarts/issues/244))
- **Animations** play in front of **Darts Zoom**'s close-ups. A *Full Page* animation is meant to cover the whole page, but Zoom's tiles were layered above it — and in the sidebar and top-bar layouts autodarts uses on narrower windows, so was the site's own action bar, which Zoom's bottom position moves out of the strip's way. The tiles stay up for the whole visit an animation fires on, so every one played with a strip cut out of it: along the foot of the window with the bottom position, below the throw display with the top one. The animation now covers them as it covers the rest of the match, and a click still puts it away early. *Board Only* animations are unchanged, except that the moved action bar no longer shows through where it overlaps the board. The takeout notice, Instant Replay and Quick Correction stay in front of an animation, as before ([#245](https://github.com/creazy231/tools-for-autodarts/issues/245))
- **Darts Zoom**'s close-ups no longer cover autodarts' match chat. The tiles were layered above everything the site draws over the match, and the bottom strip sits right where the site opens its sheets from: the chat came up with its message field and quick replies behind the tiles, so you could not see what you were typing, and the messages your opponent sent, which the site shows at the bottom right, arrived behind the third tile. With the top strip the chat itself was clear, but the tiles stayed bright over the darkened page. The close-ups now sit under the site's own sheets, dialogs and messages, just as the rest of the match does, and still in front of the match itself. The undo and *Next* bar that the bottom position moves goes under them as well; on narrower windows it had been drawn over the chat, and over its message field when dragged to the bottom of the window. The notice the **Caller** and **Sound FX** show in the same corner when a click is needed to enable sound now appears in front of the third tile rather than behind it ([#247](https://github.com/creazy231/tools-for-autodarts/issues/247))
- **The Caller**, **Sound FX** and **WLED** no longer skip a visit when the next player's turn comes quickly. Each waits a moment after an update for autodarts to finish reporting a dart, and then acted only on the newest update — so when the next player's turn arrived before that moment was over, it took the finished visit's place, and the visit was never called. The moment is 200 milliseconds, but a browser only keeps to that in a tab it treats as active: Firefox slows a tab's timers to once a second while the tab is hidden (behind another tab, under other windows, or minimised) and plays no sound. So on Firefox a visit handed over within about a second of its last dart, such as by pressing *Next* straight away, went uncalled whenever no sound happened to be playing at that moment, which is heard as the Caller leaving out a visit or two every few rounds. A dart thrown before the one before it had been called was replaced the same way, which *Call every dart* makes audible. An update now only ever replaces another about the same dart, anything else first plays what was waiting, and a visit autodarts reports twice is still called once. Checked on Firefox in a match against a bot, with the Caller on a German predefined set and *Next* pressed half a second after the third dart: one visit in fifteen went uncalled before the change and none after ([#249](https://github.com/creazy231/tools-for-autodarts/issues/249))
- **The settings page** stays open when the page is reloaded. autodarts has no page of its own at the settings page's address, `/tools`, so a reload is taken to autodarts' settings first and the extension's settings page is then opened over them again. The address came back, but the extension noted the page underneath as the one last visited, and only opened its settings page if something else on the screen happened to change a moment later. So a reload could leave autodarts' own *General* settings showing under the `/tools` address, and the reload after that no longer tried at all and stayed on `/settings/general`. The settings page now opens straight away on every reload. Checked in Chrome: eight reloads in a row all stay on it, where the first one used to lose it
- **The settings page** works alongside the **FankiDarts** userscript. With both installed, choosing *Tools for Autodarts* in the menu could leave the page blank, and the settings turned up inside FankiDarts' own settings window instead, squeezed into its left-hand column. The extension puts its settings page where autodarts draws its content, and found that place by its HTML tag, `main`, which autodarts uses once — but FankiDarts keeps its settings window, hidden, on the page from the moment it starts loading, and that window has a `main` of its own. Whenever the extension got there before autodarts had drawn its page, which a slow connection or a slow computer is enough for, the only `main` about was FankiDarts', so the settings page went into that window for as long as the page stayed open, and opening it did nothing but hide autodarts' content. The extension now looks only inside autodarts' own page and waits for it. Checked in Chrome with FankiDarts installed and the connection slowed: three loads in three put the settings inside FankiDarts' window before the change and none after, and reloading the settings page, the back button and leaving through a link all behave as before
  - **Darts Zoom**'s bottom strip no longer pads FankiDarts' settings window. It makes room for itself at the foot of the match by the same tag, so while it was showing, that window lost space at the bottom as well
  - Typing an *s* into one of the extension's fields no longer opens FankiDarts' settings. FankiDarts opens them on *s*, and leaves the key alone while you type into a field — but the extension's settings page is kept apart from the page around it, so FankiDarts cannot tell there is a field there and took every letter typed into one for a key pressed on the page. The *s* never arrived, so no webhook address starting with `https` could be entered. What you type into the extension's fields now stays in them; Enter, Escape, the arrow keys and shortcuts reach the page as before, and *s* anywhere else still opens FankiDarts' settings. Checked in Chrome: an *s* typed into the Discord webhook field opened FankiDarts' settings and went missing before, and lands in the field after
- **Sound FX**'s `ambient_tournament_ready` plays again when a tournament match of yours is ready, and **WLED**'s `tournament_ready` now goes off at the same moment. The rebuilt site never writes the *Time to ready up* the sound used to wait for: a match waiting for its players shows up as a *Match Ready* card at the top of the tournament's page, with a *Mark Ready* button that counts the time left down beside its label. 3.0.6 had moved the sound to the notification autodarts sends for the same thing, but the message carrying it was misread — autodarts wraps the notification inside it — so on the rebuilt site the sound never played at all. And while you are on the tournament's page, autodarts deletes that notification unshown, because the card is how it tells you there. Both now go by the card. They go off once when it asks you to mark ready, not again as the countdown runs or when you mark ready and change your mind, and again for your next match. The button is recognised by its label in English, German and Dutch, the three languages autodarts ships, and by the countdown it carries, so a language added later is covered too. WLED's effect used to go off only once, when the tournament started, and not for any match after the first. Checked in Chrome on a running tournament's page, with autodarts' own card brought up for a match that does not exist: nothing played before the change, and after it the sound played and the effect was sent once per ready-up, in English, German, Dutch and in a language none of the labels are in ([#246](https://github.com/creazy231/tools-for-autodarts/issues/246))
  - Both need the tournament's page open, whichever of *Information*, *Bracket* or *Rankings* is showing, since that is where autodarts shows the card
  - Opening another autodarts tab no longer switches them off there. The lobby and tournament pages watch an address that all the extension's tabs share, and took another tab loading — the board page, say, or a stream overlay — for the page itself having been left, so Sound FX and WLED stopped until the page was changed. The same went for everything the extension adds to a lobby: Auto Start, the Discord webhooks, the lobby's QR code, *Saved players* and Team Lobby. The match screen has ignored other tabs this way since 3.0.7. Checked in Chrome: with a second tab opened on the board page, the next ready-up went unheard before the change and played after it, and it still played after a second tab opened the settings
- **Darts Zoom**'s *On Board* position no longer zooms in on a dart entered by hand. Only a dart that has just been thrown was meant to move the board, and correcting a dart already on it left it alone — but a dart clicked onto the board or typed in on the keypad is new to the board too, and that is how a dart the board missed, or one taken back because it was scored wrong, is put right. So the board zoomed in on the spot that had just been clicked, and on the bull for a keypad dart, which has no position at all. autodarts records how each dart got onto the scoreboard, and the board now moves only for one that a board or a Lens detected or a bot threw. A dart entered or corrected by hand, with **Quick Correction** as with autodarts' own correction, leaves it where it is, and so does a miss filled in when a visit ends early. Checked in Chrome in matches of our own: a dart clicked onto the board and one typed in on the keypad zoomed the board before the change and not after, a Quick Correction moved it neither before nor after, and a bot's visit, and detected darts fed in through the match data since no board was attached, zoomed in as before
- **Colors** reaches the score cards on every window. It only ever recoloured them in autodarts' widest layout, above 1280 pixels: in the sidebar and top-bar layouts the site draws on narrower windows, every card kept autodarts' colours, and with three players or more, so did every card below the first in each of the two columns. Below 1280 pixels the throw bar kept its own colours as well, its dart slots being drawn smaller there. Checked in Chrome at 1600, 1100 and 600 pixels wide, with two players and with three
- **Colors**' bottom bar keeps its colour once a leg is won. autodarts then draws the bar's fill as a layer of its own, inside a spinning border, and that layer covered the colour, so the bar went back to autodarts' blue until the next leg began. The picked colour now fills the bar, and the border still spins round it
- **Darts Zoom**'s *top* position puts its close-ups below the throw display on narrower windows too. Below 1280 pixels autodarts draws the throw display's slots smaller, the strip could not find it, and it sat at the very top of the window instead, over the header and the player cards. Checked in Chrome at 600 pixels wide: the strip now starts eight pixels below the throw display, as wide as it is, where it went at the top of the window before

## [3.0.7] - 2026-09-04

### Added

- **Darts Zoom**'s bottom position lets you drag autodarts' own action bar wherever you want it. The bottom strip spans the window, so the undo and Next buttons are moved out of its way to the top right corner — which is free space on the screen it was chosen on and the scoreboard on plenty of others. The bar can now be dragged anywhere in the window and stays where it is put, across reloads and later matches. Grab it anywhere, its buttons included: a press stays an ordinary press until the pointer has actually travelled a few pixels, so undo and Next go on working exactly as before, and only a real drag swallows the click that ends it. It is always kept whole on screen — drag it past an edge and it stops flush against it, and a spot chosen on a large monitor is pulled back into view on a smaller one without being forgotten, so the same position returns when there is room for it again. *Reset bar position*, in the Darts Zoom settings, puts it back in the corner, and takes effect on a match already in progress

### Fixed

- **The Caller** and **Sound FX** stop going quiet for seconds at a time. Both play their sounds one after another, because a score is queued as separate clips — *one hundred* then *eighty* — that are unintelligible on top of each other; but a sound used to hold that queue for its entire length, however long it was. A leg-winning gameshot is usually a celebration, and the seventeen-second one a stock configuration ships silenced every dart of the next visits and then played them all in a burst four to seven seconds after the darts had landed — which is heard as sounds that sometimes work and sometimes do not, then work again. A clip now keeps the queue only while it is short enough to be part of a sequence, three seconds for Sound FX and five for the Caller's spoken clips, and a longer one is left to finish on its own while the queue moves on, so a celebration and the darts thrown over it are both heard. Across a four-leg match on Firefox the wait between a dart landing and its sound fell from an average of 1.7 seconds, worst case 11.9, to four milliseconds, worst case twenty
  - A clip that never says how long it is, or whose load stalls, no longer holds the queue either: it is released after three and a half seconds regardless, six for the Caller. Each feature's pool of players went from three to six, so a long sound playing out in the background is never cut off to make room for the next one, and a sound is handed a player that is not mid-playback rather than the next one in turn
  - Sound FX plays your own uploaded files on the player they were set up on. A sound loaded from the browser's database took a second player out of the pool while the first one was still counted as playing it, so the two disagreed about which sound was in the queue; only uploaded Sound FX files went through that path, and the sounds configured by URL never did
- Sound that autoplay has blocked can recover on any later click. Firefox refuses audio until the page has been interacted with, and has nothing like Chrome's habit of allowing it outright on sites you visit often, so a match screen opened from a bookmark, a refresh or a link from outside starts muted — while the listeners meant to unlock it on the first click, tap or key press were one-shot: a gesture that fired them while audio was still refused used them up for good, and neither feature tried again for the rest of the page's life. They are now re-armed every time an unlock turns out to have failed, `pointerdown` counts as a gesture too, and a refusal is recognised by the exception's own name rather than by matching the wording of three browsers' error messages
- **Quiet Own Darts** goes quiet for your own darts again, which it had stopped doing in three separate ways. On Firefox it never had: the half of it that sits in the page with autodarts' sound library was told whose turn it was through a `CustomEvent` carrying `{ quiet }`, and Firefox keeps a page away from anything a content script builds — reading `detail.quiet` threw *Permission denied to access property*, so the flag never left *off* and not one thud was dropped. The decision is now an attribute on `<html>`, which every browser lets the page read, and is read the moment a thud is asked for rather than remembered from a message that may never have arrived
  - On every browser, opening a second autodarts tab — the settings, a lobby, the board page — turned the sound back on for the rest of the match, and took every other match feature down with it. The match screen watches one URL that all the extension's tabs share to notice you leaving a match, and a second tab loading writes its own URL there; the match tab read that as itself having left, tore everything down, and Quiet Own Darts' teardown puts the site's sound back the way it found it. The match screen now acts only on its own URL, so what another tab does stays in that tab. This is the same watcher every match feature starts from, so Zoom, the Caller, Sound FX and the rest survive a second tab now as well
  - A guest you typed into the lobby carries no board in the match data — not an empty field, none at all — only the account of whoever added them. Deciding by the board alone therefore left a guest's darts thudding from the board in front of you. Who is within earshot is now decided the way autodarts itself decides whose turn it is: your own account, or anyone you put in the lobby yourself, with bots excepted; a friend with an account of their own throwing at your board is still recognised by the board
- **Darts Zoom**'s close-ups show the picture of their own dart. In the camera modes the tiles had been reading a shared list of the last six board pictures — filled on a timer after every board event, from whichever board sent it, and never emptied — by the dart's position in the visit, which once six pictures had gathered was that list's three oldest. So every tile was a frame from a visit or two back, and with two boards taking turns, as when watching a match, usually the other player's board altogether. Each tile now gets the picture the site swaps onto its board right after that dart is scored, kept against the dart's own id: the tile is drawn from a copy of the board at once and takes its picture over in place the moment it arrives, so nothing runs its entrance twice, and a dart whose picture never comes keeps the copy of the board as the site shows it rather than borrowing another dart's frame. Streaming Mode's board picture, which wants the newest frame and nothing else, still comes from the WebSocket handler as before
- **Darts Zoom**'s camera close-ups are centred on the dart. The pictures a board sends are normalised with the double ring's outer edge at a third of the width, where the drawn board puts it at 37.8% — the site itself scales a picture up by the ratio of the two, 1.13, before laying it under its drawing. The tiles slid every picture by the drawn board's fraction, so the marker sat past the dart by 13% of its distance from the bull, further out the further from the middle the dart was. A picture now slides by its own fraction and is scaled up by the same ratio, so a camera tile shows as much board as a drawn one at the same level
- **Darts Zoom** leaves the bull-off screen alone. It was already meant to stand down for the one dart each at the bull that decides who throws first, and it drew no close-ups there — but the bottom strip reserves its band across the foot of the match area whether or not a dart has landed, and the two halves of standing down disagreed with each other: the strip gave that band up as each bull-off dart was scored, and the watcher that keeps the strip in place through a change of layout measured the empty strip a tenth of a second later and took the room straight back. So the whole match area jumped by the strip's height — 151 pixels on the window it was measured on — twice per dart, and sat with a dead band under it in between. The feature now does not start at all while a bull-off is being thrown: no strip, no stylesheets, no observers, and the board is left on whatever view the site came up with. It starts itself the moment the match proper begins, which also covers a board page that was sitting idle when its match started — there, nothing else was watching for the bull-off to end, and Darts Zoom would not have come up at all

## [3.0.6] - 2026-09-03

### Changed

- Nothing finds one of autodarts' controls by its English wording alone any more, ahead of the site shipping the German its settings already offer. Reviewing the 3.0 port with the site set to *Deutsch* — which today still shows English, the site having registered no German strings yet — left five places depending on words: Auto Start and Discord Webhooks looked for a button reading *Start Game*, the tournament QR code waited for a heading reading *Invite friends*, the Takeout Notification pressed a button reading *Reset*, and Sound FX watched the page for *Time to ready up*. Each now goes by something the language switcher does not touch
  - **Auto Start** and **Discord Webhooks** find the lobby's Start Game button by where it sits — alone in the centred box at the foot of the lobby — with the label kept as a last resort. That also puts Auto Start's toggle up in a lobby that is still filling: the same button reads *Needs at least 2 players* until then, so the toggle used not to appear until somebody else had already joined
  - **QR Code** draws the code into a tournament's invite dialog, arming itself when the participants card's Invite button is pressed — a button the site marks with its plus glyph — and otherwise going by the dialog's title. It had been waiting three seconds after the page loaded for a heading the rebuilt site only shows inside that dialog, so on the rebuilt site it never drew anything
  - **Takeout Notification** asks the board to reset with the match screen's own `R` shortcut, which the site binds to the reset of the board being thrown at, rather than looking for a *Reset* button that no capture of the rebuilt match screen has shown
  - **Sound FX**'s `ambient_tournament_ready` plays on the `tournament:match-ready` notification the site receives over its WebSocket — the same signal behind its *Your match is ready* toast — rather than on wording the rebuilt site does not write at all
  - **Quiet Own Darts** already fell back to the layout of the sound settings when the *Dart landed* label was in a language it did not know; the labels it does know now include the likely German. **Automatic Next Player** keeps the label first and the filled, glyph-less button as its fallback, checked to be the only such button on the match screen; the registry's fallbacks for the user menu and the notifications bell no longer lean on translated aria-labels either
- The Gameshot Animation's darts-thrown caption keys on the match's own variant rather than on a game mode read off a heading on the old site's new-lobby page — a page the rebuilt site does not have, so the value never changed from its default
- **Darts Zoom**'s *View Mode* chooses a camera the way **Board View** does — camera 1, 2, 3, or the drawn board — in place of *Live Board* against *Image Board*. The close-ups are taken off whatever picture the board is showing as each dart lands, so choosing a camera here is what puts that camera's picture in the tiles; before, *Live Board* took whichever camera the site's cycle reached first. A saved *Live Board* becomes camera 1, which is what it came to; *Image Board* is unchanged. As before, the setting only touches the board while Board View is off

### Fixed

- **Larger Legs / Sets**, **Larger Player Names**, **Larger Player Match Data** and **Smaller Scores** work in every layout of the match screen. All four scoped their rules to the column the widest layout draws beside the board to hold the cards — and only that layout draws it. Below 1280px, where the site puts the cards in a sidebar, and on the narrow layout under that, none of them changed anything, which is what a report of the bigger scores, names and stats settings "doing nothing" on a 1080p laptop comes down to. The rules are scoped to the score card itself now, which every layout has. Smaller Scores also decides who is at the oche by the card rather than by the column, so with three or more players the idle card sharing the thrower's column shrinks like the rest instead of staying full size
  - **Larger Player Match Data** had stopped matching anything even on the widest layout. The site now fits the "Leg / Match" averages row to the card by writing a pixel size onto it and shrinking it until it fits, and the `hidden` row the rule looked for is gone. The rule reaches the new row, outranks the size the site writes onto it, and lets a row that no longer fits wrap onto a second line rather than be cut short with an ellipsis. Its default also goes from 1.5 to 2 — the number is a size in rem and the site draws the row at about 1.4rem, so 1.5 was a change of two pixels. A saved 1.5 is moved with it; any other size is left as chosen
  - The three panels described the number as a multiplier of the site's own size. It has always been the size itself, in rem, on both sites; they say so now, and give the size the site uses for comparison
- **Board View** gets the board onto the view you chose and keeps it there. Two things about the site's camera button, read off its code, were being missed. It is *disabled* whenever the player at the oche has no board — a bot, or a seat scored by hand — and while disabled its label is blank, exactly as it is for the drawn board; the feature read that blank as "the drawn board is already up" and stopped, which is how a match opened on the bot's turn came up on camera 1 the moment the player's own turn arrived. And the choice is state the board component keeps *per board*, starting on camera 1 for every board it has not seen and forgotten whenever the component is rebuilt, so a single press at the start of the match never stood a chance: the screen rebuilt after the bull-off, or the turn passing to a board the site had not been told about, put camera 1 straight back. It now waits for a button that can be pressed before reading it, and watches the match screen afterwards, pressing again whenever the view is wrong without anyone having asked for it. Cycling the view yourself — a real press on the button, or autodarts' own `1` / `2` / `3` keys — hands it over to you until the next leg begins. Darts Zoom's *View Mode*, which does the same job while Board View is off, does it the same way. Neither waits in the match start-up any more either: the first press used to hold every feature initialised after it for up to eight seconds while the button came up
- **Darts Zoom**'s *Top* position is a strip you can see from the oche. It was a row of three squares about twelve percent of the window's shorter side across — 108 pixels on a 1080p laptop — which from where you throw is three small squares with something in them. It is now the same band through the board as the bottom strip, under the throw display and exactly as wide, a third of it per dart, and the zoom level is taken as it is there rather than pushed up to suit a small tile. The strip also follows the throw display when the site changes layout: it was placed once on the resize event, before the site had redrawn for the new width, so after a layout change it sat where the throw display had been — over the top of where it now was

## [3.0.5] - 2026-09-03

### Fixed

- Sound FX, the Caller and WLED fire during matches again on Firefox and Safari. All three had gone quiet in 3.0.4 while the test buttons on the settings page kept working, which is exactly what [#238](https://github.com/creazy231/tools-for-autodarts/issues/238) describes. The cause was Quiet Own Darts, new in that release: it runs a script in the page's own world to reach howler, and on a Manifest V2 build — which is what Firefox and Safari get — the WXT helper that injects it wrote the script inline and then waited for a `load` event that inline scripts never fire. The wait never ended, and the three features queued behind it in the match start-up were never started; Animations, initialised ahead of it, were fine, and so was Chrome, whose Manifest V3 build injects the script by URL and does get the event. The WebSocket monitor waited on the same helper, harmlessly, because it wires up its listeners before injecting. Fixed upstream in WXT 0.20.22 ([wxt-dev/wxt#2183](https://github.com/wxt-dev/wxt/issues/2183)); the extension now builds with 0.20.27

## [3.0.4] - 2026-09-03

### Added

- The settings page opens a **What's New** dialog the first time it is seen on a new release. 3.0 is a rebuild of the extension for a rebuilt site, and two of its changes are the kind that are noticed mid-match rather than read about: Shuffle Players and Hide Menu In Match are gone, both because the rebuilt site does the job itself; and Instant Replay's *Start delay* and Darts Zoom's position and hold time were migrated onto new defaults, so they are worth a look before the next leg. The rest of it is what is new and worth switching on — Board View, Darts Zoom's *On Board*, Quiet Own Darts, Streaming Mode's second scoreboard, the Caller's combined throws and `bulloff`, and Gotcha's checkout routes — with the full changelog a click away
  - Any way out counts as read, and the release it was read for is stored per browser rather than in the config, so exporting settings does not carry a "seen" flag to somebody who has never seen it, importing does not hide the notes from someone who has, and *Reset All Settings* does not bring the dialog back. It can be re-opened from **Release Notes** in the advanced panel behind the gear
  - The version it is keyed on is the major, so a patch release does not stop everyone again on notes they have already read
- **Streaming Mode** works on the rebuilt site. Its card had been switched off there along with everything else still targeting the old markup, and switching it on would not have helped: the overlay waited for `#ad-ext-player-display`, a hook the rebuilt site does not emit, so it was never mounted whatever the settings said. Nor could it have been reached — the switch was a copy of an item out of the old Chakra mode bar, found through `#ad-ext-game-variant`, and neither exists any more, so no button was built and there was nothing to turn the overlay on with. It now has its own button in the match header beside the site's own icons, and the overlay carries its own way back out — a **✕** in the footer, or a click on the background — because while it is up it covers the header the button is in. The rest of the port:
  - The board is drawn from a live copy of autodarts' own. The rebuilt site draws the board as four stacked SVGs rather than an image, so *Image Board* had nothing to point at and fell back to a bundled picture with no darts and no hit highlight on it; *Live Board* showed whichever camera frame it had last seen, in both modes, and nothing at all with no board attached. The copy is taken fresh as each dart lands, so it shows the darts and the site's own highlight, stays sharp at any size, and needs no camera — which is what the drawn board is for. A camera frame is preferred only in *Live Board*, and only while a board is actually sending them
  - Switching the board to the chosen view now presses the site's own control until that view comes up, the way Board View does — the old `Live mode` / `Coords mode` buttons it clicked are gone. It does it once on entering the overlay rather than on every dart, and not at all while **Board View** is on, so the two never press the same button in turn
  - The scoreboard's rows stay in seating order. Autodarts re-orders `match.players` at the start of every leg so whoever throws first comes first, and `gameScores`, `scores`, `stats` and `player` are all positions in *that* list — so every number was against the right name, but the rows themselves swapped places at each *Next Leg*, which on a broadcast is the one thing a scoreboard must not do. They are sorted by seat now, which is fixed for the whole match, and two players sharing a name stay apart
  - The scoreboard fits on screen at any window size. Its columns add up to 46rem, and it is pinned to the bottom right, so below about 830px the whole left-hand side of it — the player names included — hung off the left edge of the window; at 420px two numbers were all that was left, with the board hidden behind them. It scales itself down to fit, on top of whatever *Score Scale* asks for, so a wide window is left exactly as it was
  - The title cell reads "121 - First to 3 Legs - SI-DO" again. It was built from the spans under `#ad-ext-game-variant` and came out blank. The pills the rebuilt site draws along the top say the same three things, but only on its widest layout, and while it is moving between layouts it draws some of them — so a title read at the wrong moment was a third of a title and stayed that way. It comes from the match data instead, which says all of it at every width and never half-way through a render
  - The throws row shows the visit being thrown now. Handing a visit over does not empty it — the finished one stays at the head of the list until the next dart lands — so the last player's three darts and their total stayed on the overlay through the whole of the next player's approach
  - Checkout suggestions read the route belonging to whoever is at the oche from the per-player set the rebuilt site sends, falling back to the single route older payloads carry
  - Everything on the settings page now reaches a match already in progress. Settings were read once when the overlay mounted, so the chroma colour, the background image, the footer text and the row toggles all needed the match left and re-entered before they took effect. *Reset Positions* moves an overlay that is already up, too
- **Streaming Mode** has a second scoreboard to choose from, **Autodarts**, drawn from the site's own design language rather than the classic broadcast look. Classic stays the default and is untouched, so nothing moves under an existing stream on update; the choice is a *Design* switch at the top of the Streaming Mode settings and it takes effect on a match already in progress, which is the only way to judge one against the other. What it changes: the black 2px grid and white rows give way to flat fills — chrome, card, chip, and nothing else, because in that system depth comes from fill and never from a border or a shadow; names and the title are set in the site's condensed display face, uppercase; every number is in the text face at extrabold, which the design system itself flags as the rule people break when they guess at the brand; and the one blue is spent on the player at the oche, who gets the navy row fill the site uses for an active row plus a rail beside it, in place of the cyan dart box that used to hang off the card's right edge. A bust is a red badge rather than a word in the score cell, and the averages column shows the narrowest figure the match has reached instead of all three
  - The two scoreboards are separate components fed by the same props, and every number is worked out before either of them sees it, so a fix to how something is derived lands in both and neither can reach the game data to start disagreeing later
  - Fitting to the window now accounts for its height as well as its width. It only ever divided by the width, which was enough for one scoreboard three players tall; it is not enough for two, and it never was for six players in a short window — either way the top of the board ran off the top of the screen exactly the way a narrow window ran it off the side. The height is measured rather than counted from the rows, so it is right for any number of players, either design, and the throws row on or off
- Added **Quiet Own Darts**: autodarts plays a thud every time a dart lands, wherever it was thrown, and for the board in front of you that arrives just after the real one and says nothing you did not already hear. It now goes quiet for the darts within earshot and stays for everybody else — a remote opponent's thud is the only sign they threw at all. Within earshot means your own throws, a guest typed into the lobby, and a friend with their own account throwing at your board; bots and remote players are untouched, and watching a board directly counts that board's darts as yours. Its switch is in autodarts' own sound settings rather than on the extension's settings page, directly under the Dart landed setting it qualifies — in the In Game Settings dialog behind the gear, for changing your mind mid-leg, and on `/settings/sound-effects` for setting it up outside a game. The two lay their switches out differently, so the row is built from a copy of whichever one it is going next to. Off by default: until it is asked for, the site sounds exactly as autodarts built it
- The Caller has a **Prefer combined throws** option. A visit that has its own sound — `s20_s5_s1`, say — was called twice: the score first, then the combination, one on top of the other, and the only way out was to delete the score sound and lose it for every other throw of that score. With this on, the score is skipped for exactly those visits you have a combination sound for, and called as usual for the rest. Off by default, so nothing changes until you ask for it. Thanks to [@minefubi](https://github.com/minefubi) for [#220](https://github.com/creazy231/tools-for-autodarts/pull/220)
- The Caller has a `bulloff` trigger. WLED has had one for a while and the Caller did not, so a sound could light your board for the bull-off but not call it. It plays once as the bull-off begins and stays quiet for the rest of it — the throw landing, the turn passing to the other player and a tie sending them both back to the oche are all the same bull-off. Thanks to [@driesbellen](https://github.com/driesbellen) for [#223](https://github.com/creazy231/tools-for-autodarts/pull/223)
- Added **Board View**: start every game — bull-off included — on the camera, or the drawn board, you want to be looking at. Autodarts has one button for this and it only cycles, so this presses it until your choice comes up, remembering the views it has already been through: a board with one camera cannot show camera 3, and asking for it stops after one lap rather than pressing forever
  - Darts Zoom's *View Mode* now does the same for its own live/image setting, since its close-ups are taken from whatever the board is showing. With Board View switched on, that feature is the one in charge and Zoom stops touching the button, so the two never press it in turn
- Darts Zoom gained a third position, **On Board**, which adds nothing to the screen: autodarts' own board zooms in on each dart as it lands and pulls back out again, on a configurable timer — 1000ms by default — or the moment the visit ends or passes to another player. It works on whatever the site is showing, the camera view included, since it moves the board's own layers rather than drawing a copy
  - It moves them with the `scale` and `translate` properties rather than `transform`, which the site already uses on one of those layers: these compose with what is there instead of losing to it or, with `!important`, wiping it out. The values go through custom properties on the root element — rewriting a `<style>` element drops the rule for an instant, which cancels the transition and makes the board snap back before it moves
  - Only a dart that has just been thrown moves the board. Correcting one used to zoom the board straight back in on it, which is the last thing you want while reading a score off it, and so did taking one back — and once the hold had timed out, so did anything else that touched the match: a takeout, the other player's board, a bot working through its visit. Each dart is now held on once and once only, keyed on the id autodarts gives it, which is the one field a correction leaves alone. `activated`, which is how the rest of the features know an edit when they see one, cannot help here: the corrected match arrives after it has already gone back to -1. The **Bottom** and **Top** positions still redraw a corrected dart's tile, since a tile has to show the segment being scored
- Added a "Tools for Autodarts" entry to the user drawer on the rebuilt site, below "Legal", opening the settings page at `/tools`
- Added `yarn dev:fake-camera`, which hands the dev browser a synthetic webcam so Instant Replay can be exercised without one — macOS refuses Chrome the camera outright unless it has been granted in System Settings, and no amount of granting inside the browser gets around that. Dev only; `yarn build` never sees the flag
- Added a DOM element picker for development, used to drive the port to the rebuilt autodarts site
  - `Alt+Shift+P` arms it; hover an element, `↑`/`↓` walk up and down the tree without needing to click, `E` or a click captures, `C` copies every capture to the clipboard as Markdown
  - The report ranks selector candidates by durability rather than uniqueness, splits classes into semantic/utility/generated, lists each ancestor's stable anchors, and names the `file:line` of extension code already targeting the element
  - Ships only in `yarn build:devtools`, a production build for local installation. `yarn build` — what CI publishes — strips the picker and does not request the `clipboardWrite` permission

### Changed

- Autodarts has finished the switch: the rebuilt site now serves from `play.autodarts.com`, `play-v2.autodarts.com` is a redirect to it, and the old design moved to `play-v1.autodarts.com` behind the drawer's *Switch to classic design*. The extension follows the main address and does not load on the classic one. The extension claims that one host again — `play-v2` is gone from the host permissions and the web-accessible resources, which asks nothing new of anyone, since dropping a permission never re-prompts. The build machinery that existed only to keep the two sites apart went with it: `yarn dev` was scoped to `play-v2` *only* and had `play.autodarts.com` stripped out of its manifest, so it would have injected into nothing but the redirect, and `yarn build:reference` — the v1-only build that sat beside it in the dev browser — would have been the one thing loading on the live site, with markup two rewrites out of date

- Changing a setting no longer rebuilds the settings page. Every feature's settings component kept a private copy of the entire config and wrote the whole thing back on any change — and a feature's card and its dialog are two instances of that component, holding two copies that nothing kept in step. The page dealt with that by destroying and re-creating all eighteen cards after every change, and by saving and restoring the scroll position to hide the jump it caused. There is one shared config now: a card and its dialog edit the same object, so there is nothing to re-read and nothing to rebuild. A change made in a second tab shows up live as well, and an edit in a dialog can no longer overwrite one made outside it while the dialog was open
- Darts Zoom stands down during the bull-off. One dart each at the bull needs no close-up, and the strip was taking room out of a screen that is about to be torn down and rebuilt for the match proper — it now reserves nothing at all until that happens
- Instant Replay's *Delay* is now *Start delay*, and means how long to wait after the leg is won before the replay appears rather than how far behind live the picture runs. There is no lag to configure any more: the replay is a clip, and how much of the run-up it holds is *Duration*, which is what that setting always read as. A number saved against the old meaning says nothing about the new one, so it starts from the new default of three seconds — the wait v1 hardcoded
- Darts Zoom's *On Board* hold time is in milliseconds now, defaulting to 1000 — a second is long enough to look at a dart and rather less than five is to wait for the board back. A hold left at the old five-second default becomes the new one; a hold someone actually set keeps the duration they set
- Enhanced Scoring Display scales a thrown dart's cell up by half again, so the points read from the oche. A transform does not lay out, so the slot keeps its size and the cells beside it stay put; the checkout suggestion in the remaining slots is left at the site's own size as before
- Darts Zoom now takes its space out of the match screen instead of covering it, and was checked at tablet sizes as well as desktop. The bottom strip spans the window, so `main` — which is `overflow-hidden` with `h-full` children — is padded at the foot and everything shrinks with it; the top row only ever covers the board, so that one pulls in the box the board is sized from. Neither measures anything it then moves, and the strip reserves its height whether or not a dart has landed, so the board does not resize under you mid-visit
- Noted while checking those sizes: the narrow layout drops `div.w-100` and `div.rounded-t-2xl` entirely, so the match features anchored on them do nothing on a tablet. The panel wrapper (`overflow-clip @container`) is the same element in both layouts and is the better anchor
- Darts Zoom's zoom level is now scaled to the position it is drawn in. The board copy is as wide as its tile, and the bottom tile is a third of the window while the top one is a few centimetres across, so the same level magnified about four times as much down there — the strip was showing barely three segments. Bottom is eased off and Top pushed a little further, and neither goes below life size
- Darts Zoom only animates a dart as it lands. The tiles were rebuilt from scratch on every update, so every dart of the visit restarted its animation whenever anything moved; each tile now stays put until its own dart changes. In the bottom strip they rise in from the foot of the screen rather than just fading
- Darts Zoom's positions are now just **Bottom** and **Top**, and Bottom is the default. Bottom gives each dart a third of the window along the foot of the screen — the close-up is a wide band through the board rather than a small square — and moves autodarts' own undo and next buttons up to the free space in the top right so the strip is not covering them. They are moved with CSS, so React keeps the element where it thinks it is and every handler on it still works, and the bar is placed below the throw display rather than at a fixed height, since that display grows with the number of players
- Settings now carry a shape version, so an option that changes meaning can be migrated rather than silently misread. The first migration puts any Darts Zoom position saved before this change onto the new default and fills in the Colors action-bar colour for configs that predate it
- Colors now paints the bar along the bottom of the match screen — the one holding undo and next — and has its own picker for it, separate from the score cards. It starts at the colour autodarts uses, so switching Colors on does not change it until a colour is chosen
- Ported fifteen of the seventeen Matches features to the rebuilt site, and dealt with the other two one by one
  - **Colors**, **Smaller Scores**, **Larger Player Names**, **Larger Legs/Sets**, **Larger Player Match Data** are stylesheets now instead of styles written onto elements. The rebuilt score cards are React and re-render on every dart, so anything set on the element itself was gone by the next throw; Colors also drops the twice-a-second poll that only existed to paper over that
  - The rebuilt cards needed more than a remap: the active player is marked by a gradient background image rather than a class, and the score, name and legs counter each sit in a fixed-height box sized for the site's own type, so every rule grows or shrinks its box with the text
  - **Automatic Fullscreen** builds its own button for the match header instead of cloning Chakra's settings button into a `ul` that no longer exists. Entering automatically is attempted but not relied on — browsers grant fullscreen only from a user gesture
  - **Winner Animation** is CSS keyed on a single attribute, so the ring and the "Game Shot! / N Darts" line are generated content React cannot clear. v1 restructured the card, which the rebuilt site undoes
  - **Hide Menu In Match** is gone rather than ported: the rebuilt match screen ships no navigation to hide
  - **Checkout Guide** now fills a gap rather than duplicating the site. The rebuilt site draws the route beside every player's score itself, per player and live — but only while its own *Show checkout guide* switch is on, and turning that off removes the column entirely. The routes keep arriving either way, so the feature draws them when the site does not and leaves any card the site is already drawing on alone. v1's version was the weaker of the two: it only ever had `state.checkoutGuide`, the route of whoever was throwing, so every other card kept a stale one until that player's turn came round again
  - **Instant Replay** turned out not to need a board at all: the camera it uses is a webcam you point at your board yourself, which is the only camera a browser can reach. So it is ported rather than shelved, and it plays a real clip now. v1 read every frame back off a canvas with `getImageData` — a GPU-to-CPU copy per frame, and around half a gigabyte of uncompressed pixels at its own default settings — and what came out was not a replay but the live feed running a few seconds behind, so once the buffer had drained you were watching a lagging camera rather than the throw. It records with `MediaRecorder` instead, compressed by the same encoder the browser uses for video calls: a few megabytes rather than hundreds
    - The recording is cut into segments a replay long, of which the last two are kept, because a `MediaRecorder` file cannot be trimmed from the front — the header is at the start and the duration is never written, so seeking into one is unreliable in Chrome and worse elsewhere. Playing whole segments needs no seeking, and the seam between them falls at the start of the replay, never at the throw, which is always in the final segment
    - It also fires once per leg rather than once per message. The match state is pushed on every change, so the win is reported over and over while the board is being cleared; v1 scheduled a replay each time and never held on to the timer it used, so they stacked up
  - **Streaming Mode** is unchanged and still disabled — it is driven by the board camera, so it cannot be built or checked without one
  - **Enhanced Scoring Display** now shows what each dart was worth over the notation the site prints — 60 above T20, 50 above BULL — and enlarges the turn total. Nothing in the page is touched: the values go into a stylesheet as generated content keyed on each slot's position, rewritten as the turn changes, because v1 rewrote those slots' markup and React rebuilds them on every dart
  - **Quick Correction** works on the rebuilt turn bar. Its corrections were always API calls, so the port was the anchoring: the grid opens from a delegated click, since the slots it used to bind listeners to are replaced on every throw, and it reads the notation with `textContent` — the rebuilt slot splits "T20" into two spans in a flex row, and `innerText` puts a line break between them
  - **Gotcha Helper** marks every player who is ahead of whoever is throwing with the single dart that would land on their score and reset them — "T20", "D11", "BULL", or the gap itself as "+37" when no one dart can. It is drawn as generated content in the `left-3` column the site keeps for checkout chips, styled from the site's own tokens; Gotcha has no checkout, so the column is free and the hint lands where the eye already looks. v1 mounted a Vue app inside each score element, which the rebuilt cards discard on every dart
  - **Takeout Notification** is built from the site's own centred dialog — its `black-90` at 80% scrim, its `--radius + 4px` panel, its zoom-in — filled with `--system-warning` and set in Bebas Neue, the pair and face the design system reserves for a state you wait out. v1 mounted a Vue app in a shadow root anchored at `#root > div > div:nth-of-type(2)`, a chain that resolves on the rebuilt site to an empty trailing div, and painted the panel with the extension's own colour rather than anything the site knows about. Clicking it away now lasts for the takeout it dismissed: a takeout sends several board frames, and in v1 the next one put the notice straight back
  - **Auto Next Player on Takeout** and **Automatic Next Leg** both count down on one of the site's own buttons and then press it, so they share one helper. The count is an attribute the stylesheet draws inside the button, in its own type and colour: v1 appended a `<span>`, which the rebuilt turn bar discards on every dart — and then clicked the element it had found seconds earlier, by which time it is a detached node and the click goes nowhere, so the button is now resolved again on every tick. *Next Leg* is found by the `forward-step` glyph FontAwesome stamps on it rather than by its label, which the language switcher rewrites; that also covers *Next Set*. Automatic Next Leg additionally never got off the ground on the rebuilt site — it waited on `#ad-ext-turn`, a hook that is not emitted
  - v1's takeout-stuck feature replaced `Document.prototype.addEventListener` globally so it could find its own handler again at teardown. That patch outlived the feature and applied to every listener on the page; it is gone
  - **Darts Zoom** takes a copy of the site's dartboard per dart and slides it so the dart is dead centre. The rebuilt board is four stacked inline SVGs rather than an image, which is better than what v1 had: a copy zooms without going soft and brings the site's own hit highlight with it, and cloning the lot costs well under a millisecond. Throw coordinates are reported against the double ring, whose outer edge the site draws at 37.778% of the board's width from the middle — checked against T20, D6 and the bull, which land on that to a tenth of a pixel
  - Two things v1 got wrong here are fixed on the way past: handing a visit over does not empty `turns[0]`, so v1's straight read of it kept the last player's darts on screen through the whole of the next player's approach — the turn names its own player, so it is asked. And the centre position moves to the bottom of the screen alongside the two corner options: v1 put that row under the throw display, which on the rebuilt screen is directly on top of the board
- Brought Caller and Sound FX back on the rebuilt site. Both read game data and never touched the old markup, so the port was the gate plus the lobby-route fix above
  - Their settings dialogs are now the widest of the set — 1152px, up from 674px — because both pair a grid of sounds with a column of options; every other settings dialog goes to 896px, the width it always asked for
- Brought WLED back on the rebuilt site. It reads game, board, lobby and tournament data and never touched the old markup either, so the port was the gate plus the two fixes above. Its settings dialog joins the Caller's and Sound FX's at the widest size, for the same reason — a grid of effects beside a column of options
  - Verified against a stand-in WLED device on the network rather than a real one, which is enough to show what actually leaves the browser: `gameon` at the start of a turn, a thrown `t20`, a visit total, a bust, `bulloff`, `gameshot`, `matchshot`, `lobby_in` as a lobby fills, `lobby_out` as it empties, `idle` on the way out, and `board_started`, `takeout`, `takeout_finished` and `calibration_started` from the board. Board filtering was checked in all three of its states — the board listed, not listed, and no list at all — and *Play Effect* in the settings dialog sends the same request the game does. What no stand-in can tell you is whether your own device likes the URL you gave it, which is what there is left to try
- Ported Animations to the rebuilt site — the first in-match feature to make the move
  - The animation is placed over the rebuilt match screen's dartboard in *Board Only* mode; v1 found that area through `#ad-ext-turn`, a hook the rebuilt site does not emit
  - The overlay is now anchored in `body` rather than inside the match layout, which the site re-renders around the board on every throw
  - Fixed animations playing twice over: the game-data watcher was never unregistered, so every remount — a new leg, or the hand-off out of a bull-off — left another one running
  - Every trigger kind was re-checked against a live X01 leg: per-dart segments, turn totals, ranges, three-dart combinations, `outside`, `busted` and `gameshot`
  - Documented **View Mode** and range triggers, neither of which the README mentioned
- Match features that have not been ported yet no longer run on the rebuilt site. All of them target the old Chakra markup, and their settings cards are disabled, so a user carrying `enabled: true` from before could not switch them off
- Ported External Boards to the rebuilt site
  - The section now attaches to the rebuilt *My Devices* page, anchored on its heading rather than on a "My Boards" heading that no longer exists
  - The **Stats** button is gone: `/boards/<id>/stats` answers 404 on the rebuilt site, as does `/boards/<id>` — Follow is the only board view left
  - A board can now be added by pasting a link as well as a bare ID, which is what actually gets shared, and duplicates are rejected
  - Fixed the section mounting under the host element name of an unrelated feature (`autodarts-tools-recent-local-players`), and gave it a teardown so it is removed when you leave the page
- Ported QR Code to the rebuilt site, and changed what it does
  - The code is now pinned to the top right corner and stays there while you scroll, instead of being drawn into the lobby's share-link row — which the rebuilt lobby does not have
  - Autodarts' own QR button shares that corner and overlapped the pinned code, so it is hidden while the code is up and restored as soon as it is closed
  - A ✕ beneath the code hides it for the rest of that lobby. Nothing in the extension brings it back, by design — closing it hands the corner back to the site's own button
  - Opening a different lobby shows it again
- Ported Team Lobby to the rebuilt site
  - Now only runs in private lobbies **you host**; previously it would act in anyone's private lobby
  - Your own entry is removed by player index taken from the lobby data, rather than by matching a name against a table the rebuilt lobby does not render
  - "Use my board" is now the board button on each player row, which the site disables while that player is already playing on your board — so an enabled one is exactly a player who needs moving
  - Dropped the separate new-lobby hook that watched the Private/Public buttons to guess whether the lobby was private; the lobby data says so directly
  - The feature's teardown is now actually called when leaving a lobby, which it never was
- Ported Recent Local Players to the rebuilt site, and it now does considerably more
  - The rebuilt site keeps its guest players in `localStorage`, capped at six, and rewrites the whole list on every add — enter a seventh name and the oldest is gone with no other copy of it anywhere
  - Saved names now appear as a **Saved players** strip under the lobby's player list; one click adds a player, using the same request the site's own dialog makes
  - The full list is written back into the site's own store, so its *Add Player* dialog offers everything instead of the last six
  - Replaces the old approach of hiding the site's recent-players row and rendering a copy of it beside a text field the rebuilt lobby no longer has
- Ported Auto Start to the rebuilt site
  - Arming it is now a proper **Autostart On / Autostart Off** toggle beside the lobby's *Start Game* button, in the same style as the settings page, replacing the cloned button that flipped between green and red
  - A player leaving inside the 3-second grace period now cancels the start instead of letting it fire on an empty lobby
  - The player count is read from the lobby's own counter chip, falling back to counting rows, rather than from a table the rebuilt lobby does not render
- Ported Discord Webhooks to the rebuilt site — the first feature back on v2
  - The manual send button now sits in the lobby's *Players* header, immediately left of the site's own Shuffle button
  - The lobby link comes from the address bar rather than a text field on the page, which the rebuilt lobby no longer has
  - Fixed the lobby route (`/lobby/<id>`, was `/lobbies/<id>`) and the readiness check, which waited for a heading the rebuilt lobby does not render — no lobby feature ran on the new site before this
- Restyled the settings page to the Autodarts design system, so it reads as part of the rebuilt site rather than a panel bolted onto it
  - Cards, headings, tabs, modals and inputs follow the system's surfaces, radii and type scale, using the fonts the live site actually ships (Bebas Neue / Manrope)
  - Feature on/off and the settings segmented controls use the system's SegmentedControl; colour still marks one thing only — the feature is ON
  - Inline warnings use the system's Alert; the BETA markers use its Badge
- Every feature is temporarily disabled while the port to the rebuilt site proceeds — they are re-enabled one at a time as each is ported

### Removed

- Removed `yarn build:reference` and its side-loader. It built the stable v1 extension so v1 kept working in the dev browser while v2 was under construction; there is no v1 left to keep working
- Removed Shuffle Players — the rebuilt site has its own Shuffle button in the lobby's *Players* header
- Removed Hide Menu In Match — it hid a navigation block the rebuilt match screen does not have. Its card image went with it, which is 2 MB off the download

### Fixed

- Darts Zoom's bottom strip could take away the only way to start the next leg. The strip spans the window, so it makes room for itself by taking that height out of the whole match area — and the widest layout centres a side's player cards in a column of their own, which splits any overflow evenly above and below, where the match area clips it. So once the cards no longer fitted, half the strip's height went off the top of the screen, and what went with it was the panel autodarts draws over the winning card: **Next Leg** and **Next Set** live in there and nowhere else, so a leg could be won with no way to start the next one. Six players in a short window was enough to lose the button 51px above the window, where it was neither visible nor clickable; switching Darts Zoom off put it back, which is what made it look like the zoom's doing rather than a matter of how much room was left. The centring is now `safe`, which is the site's own alignment for as long as the cards fit and falls back to the top edge the moment they do not — so a column that was not already overflowing is left pixel for pixel as it was, and one that is overflows downwards, behind the strip, rather than upwards past the buttons. Only the *Bottom* position ever took that room, so *Top* and *On Board* were never affected
- The Takeout Notification painted over Streaming Mode. Both had picked `z-index: 200` on their own, and a tie is settled by document order — the notice is appended to `body` after the overlay's host, so it won. On a stream it was worse than an untidy overlap: the notice brings its own 80%-black scrim, and that darkened the chroma key along with everything under it, which is enough to stop the key working in OBS. Instant Replay (210) and Quick Correction (10000) had been above the overlay all along for the same reason. Every layer this extension draws over the match is now chosen in one place, `utils/layers.ts`, and Streaming Mode's is *derived* from the rest rather than written down — so a feature added later cannot end up in front of the overlay by picking a bigger number than whatever happened to be the biggest at the time. The overlay replaces the match screen outright; nothing of ours belongs in front of it
  - Worth knowing if you add a layer: these numbers all compete in the *document's* stacking context, the ones written inside a shadow root included. WXT resets each host with `:host { all: initial }`, which leaves it `position: static; z-index: auto` — so a host establishes no stacking context and its content's layer is compared straight against every other feature's
- The Gameshot Animation still ringed the wrong player, and from the second leg of every match rather than now and again. `match.players` is re-ordered each leg so that whoever throws first comes first, and `gameWinner` is a position in *that* list, while the cards stay in the order the players were seated in. The two agree for leg 1, so it looked right until the first *Next Leg*: in leg 2 of a three-player match the winner who checked out was ringed one card up the column, and the site's own GAME SHOT panel sat there naming somebody else. Nor is the seat right everywhere — the bar of cells across the top of a phone lists players in throwing order while the sidebar and the wide columns list them by seat, so no index is correct in all three layouts. The winning card is now found by the name printed on it, which means the same player whichever layout is drawn, with the score to tell two players sharing a name apart
- The Gameshot Animation was invisible at every width below about 1500px. Autodarts marks the finished leg itself, with a panel carrying the winner's name, GAME SHOT and a *Next Leg* button, and in the narrow layouts that panel is drawn over the whole group of cards rather than inside the winning one — so the ring, drawn inside the winning card, was painted out completely. Matching the panel's stacking layer would not have helped either: equal `z-index` falls back to document order and the panel comes later. The ring now goes around the group the panel covers and sits above it, which in a two-player sidebar frames both cards at once. The wide layout is untouched, the panel being inside the winning card there: the ring stays around that card with the darts count above it
- A single-player game drew a stray rainbow line across the page instead of a ring, below about 1500px. One player's card runs the full width of the window at those sizes, and the outset treatment was picked because nothing was clipping it — so three of its four edges fell off the screen and the fourth was left lying under the card as a line. Whether there is room outside a card is now measured against the window as well as against the card, and one pressed up against the window's edges gets the inset ring instead
- The Gameshot Animation congratulated the wrong player. From three players up, player 2 winning drew the border around player 3, and from the third player on it drew nothing at all. It counted the columns beside the board as though there were one per player, and there are always exactly two however many are playing — the site stacks the cards inside them, so the second column is the second player only in a two-player match. Below about 1300px there are no columns at all, which is why nothing was drawn on a tablet, a phone or a narrow window, whoever won. The winning card is now found by asking for the set that holds one card per player, and a layout that cannot offer one is left alone rather than guessed at. The darts count keeps its own rule: it hangs above the card and is dropped wherever that space is taken, which now means a card stacked directly above as well as the top of the window
- Checkout Guide and the Gotcha Helper addressed the same columns and went wrong the same way from three players up: player 2's chip was written onto player 3's card, the third player on got none, and below about 1300px neither drew anything. Both read the same corrected set now
- *Failed to execute 'requestFullscreen' on 'Element': API can only be initiated by a user gesture*. It asked for fullscreen on entering a match whether or not the browser would grant it, and a refusal there is not something the rejected promise can keep quiet — the browser writes that line itself, in released builds too. It now asks only when there has been a recent enough click for the request to stand a chance, so the console stays clean and the header button remains the reliable way in, as it always was
- The Takeout Notification put **Removing Darts…** across the screen when nobody was taking any out — with no board connected, at the start of a game, and on a board page with no match on it at all. Three things fed it. It read the stored board state as it started up, and that state is one record in local storage that outlives the match, the tab and the session, so a takeout left over from somewhere else opened it before a board had said anything; the port introduced that read, and the version it replaced only ever listened. Every board the socket mentioned wrote that one record, `autodarts.boards` being the only channel the extension listened on without checking whose it was, so a takeout on a board with no connection to the page was enough. And the site announces its own subscriptions on that channel — `{event: "start", id: "<matchId>"}` and its `delete` counterpart, which name no board and carry no state — which were merged in as though they were a board. Now only a board saying so right now can open it, only the board the page is about is listened to, and frames that are not a board are left alone. Auto Next Player on Takeout read the same stored state on start-up and got the same treatment: it was starting its countdown as the match screen appeared and pressing *Next* on the opening visit
- Following a board ran either nothing or everything, and never the right thing. `/boards/<id>/follow` is the board's own page on the rebuilt site — what the cards on *My Devices* link to — and the extension decided whether a match was on by waiting for a heading reading "Board has no active match". The rebuilt site never renders it: it says "No active match", in a `<p>`, with no `h2` anywhere on the page. So the wait always timed out, its absence was read as "there is a match", and every match feature started up on an empty board page. The watcher meant to catch a match starting later was worse off — it was watching `#root > div > div:nth-of-type(2)`, an empty trailing div on the rebuilt site that never changes, so it never fired once. Whether there is a match to follow is now the board's own answer, which needs no markup and survives the language switcher, with the screen given a moment to disagree; the watcher is on `main`, and settles for one `querySelector` while nothing is changing. So the features that describe a match — colours, sizes, Checkout Guide, Gotcha Helper, Enhanced Scoring Display, Gameshot Animation, Darts Zoom, Board View, Instant Replay, Animations, Caller, Sound FX, WLED and the Takeout Notification — now work while you watch one, and start by themselves when the board begins a match you were waiting for. Automatic Next Player, Automatic Next Leg/Set and Quick Correction stay off there: they press the site's own controls, and on a board page those belong to whoever is at the oche rather than to whoever is watching
- Gotcha showed no checkout guidance and the Caller never called one. Autodarts works a route out for X01 only: Gotcha counts *up* to a target rather than down to zero, and its match state carries no checkout guide at any score or in any of the three out modes — verified at a one-dart finish and at a plain 64 — so both the Checkout Guide and the Caller's "you require", which read the site's route, had nothing to read. The route is now worked out here instead: the darts that land exactly on the target, honouring Straight, Double and Master out, shown on the card of whoever is throwing, which is the one card the Gotcha Helper leaves free. The Caller announces the number alongside it, the same way it does in X01. The turn totals were never broken there, as it happens — a Gotcha visit goes quiet because overshooting the target busts the whole visit on the first dart past it, and close to the target most visits do. Thanks to [@teppumteppum](https://github.com/teppumteppum) for [#232](https://github.com/creazy231/tools-for-autodarts/issues/232)
- Published builds shipped every log line they wrote. `wxt.config.ts` asked esbuild to drop `console.*` and `debugger`, but nested the option under `build`, which Vite does not read — so the drop never ran, silently, for several releases. The 3.0.1 Chrome build carried 416 `console.log` calls, 301 `console.error` and a running commentary that named lobby and match ids. `esbuild` is a top-level Vite option and now sits there. The 43 places that handed `console.error` straight to `.catch()` are wrapped in an arrow too — esbuild drops calls, not references, so those had gone on logging regardless. A store build now emits nothing of its own. `yarn dev`, `yarn build:devtools` and `yarn build:reference` keep their console: the last two are production builds whose whole purpose is being debugged in a real browser. [#236](https://github.com/creazy231/tools-for-autodarts/issues/236)
- An animation on `s25` never played. Autodarts calls the outer bull `25` — the same string a 25-point visit fires — so an animation on `25` went off both for the bull and for any visit adding up to 25, and `s25`, which the trigger validator has always accepted, matched nothing at all. WLED, the Caller and Sound FX all answer to that name already; Animations was the one feature that did not. It does now, combinations included: `s25_s25_bull` and the like could never fire before, because the bull went into them as `25`, which is not a name combinations accept. Setups using `25` are untouched — `s25` takes over only when there is an animation waiting on it. Thanks to [@auajax](https://github.com/auajax) for [#228](https://github.com/creazy231/tools-for-autodarts/issues/228)
- Fancy Gameshot Animation never appeared on a tablet or a phone. It looked for the winning player's column, which only the widest layout has: below 1280px the rebuilt match screen drops to a sidebar of stacked cards in landscape and to a bar of cards across the top in portrait, and with no column to find, nothing was marked at all. It now falls back to the card face itself, which is the same element in all three layouts. There the border is drawn just inside the card's edge rather than around the outside — those cards sit flush against the window inside a parent that clips, so an outset border lost two of its four sides — and the darts count is left off, since nothing above the card is on screen and the card is far too dense at that size to lay it over. A short window gets that last part too: on 1280x600 the card starts above the top of the screen, and the count was being drawn off the edge of it
- The Fancy Gameshot border came off when the window changed size and never came back. Two separate faults: the observer that restores it watched the match screen's `main` element, which is replaced wholesale when the layout changes, leaving it watching a node that had been detached; and it tore itself down from inside its own callback, so even an ordinary re-render only ever put the border back once. It now watches the document, which is never replaced, and answers window resizes directly rather than waiting for a mutation that may not come
- Auto Next Player on Takeout pressed the wrong button. It looked for the filled blue button, on the understanding that Next was the only one — it is not: the camera and undo buttons carry the same fill and both come before it, so the countdown ran on one of those and pressed it. Playing without a board hid this, because the camera button is disabled there and pressing it does nothing; with a board it is live, so a stuck takeout opened the camera instead of moving to the next player. The label is what it goes by now, with the fill kept as the fallback for a language the label list does not cover — and that fallback no longer matches a button that is only a glyph
- Going from one lobby straight into another left four things behind every time, and never collected them: two document-wide `MutationObserver`s from Discord Webhooks, and a storage watcher plus another document-wide observer from Team Lobby. Nothing tore them down, because the teardown only runs when you leave the lobby area altogether — so a long session accumulated observers that fired on every DOM change for the rest of the tab's life. Each of them is now released before its replacement is created. Automatic Fullscreen could strand a `fullscreenchange` handler the same way, and Streaming Mode kept a pair of storage watchers and its injected button alive past unmount. Thanks to [@MaB-MaN](https://github.com/MaB-MaN), who found and diagnosed all of this in [#230](https://github.com/creazy231/tools-for-autodarts/pull/230)
- Enhanced Scoring Display applied its type rules to the first thrown dart's cell rather than to the value inside it. `a, b::before` attaches the pseudo-element to `b` alone and lets `a` take the rule itself, so with two or more darts the first slot was styled as a whole cell — a latent mistake from the original port, and one that only became visible once a transform was added
- Enhanced Scoring Display shrank autodarts' own checkout suggestion. The suggestion for the darts still to come is drawn in the same three slots as the darts already thrown, and the feature restyled all three — so a suggestion came out at caption size. It now only touches the slots that hold a dart
- The Winner Animation's border stood roughly 160px clear of the card at the top and the bottom, and its caption floated near the top of the window. The player column is stretched to the height of the whole row and centres the card inside it, so the ring was drawn around the row rather than around what you can see; it goes on the card itself now. The caption no longer says "Game Shot!" either — the rebuilt card carries a GAME SHOT banner of its own directly below it — and gives just the darts it took
- Text ran straight over the icon in every settings field that has one — the webhook URL, sound and effect names, animation URLs, the TTS text. Same cause as the modal widths below: `.adt-input` sets its padding after `@tailwind utilities`, so the `pl-9` those fields relied on lost the cascade. A leading icon now goes in `AppInput`'s `icon` slot, which owns the spacing, and sits against the input rather than being laid over the whole field — where a field had a label it was drawn over that too
- Modal size props never did anything. `.adt-modal` fixes the width to 674px and is declared after `@tailwind utilities`, so it beat every `max-w-*` a modal asked for — including the wide shell the settings dialogs have always requested. Sizes are now `adt-modal-*` classes that cascade properly
- Settings dialogs taller than 85% of the window were cut off with no way to scroll to the rest, footer buttons included
- Sound FX's lobby join and leave sounds never fired on the rebuilt site: the check was for the old `/lobbies/` route, and the new one is `/lobby/`
- WLED's `lobby_in` and `lobby_out` effects never fired on the rebuilt site either — the same route check, in its own copy
- WLED dropped every board-status effect — `throw`, `takeout`, `board_started` and the rest — for anyone who had narrowed the effects to their own board. The board being played on was worked out in one place only, part-way through handling a game message, so until the first message of a match arrived there was nothing to compare the list against and the events were filtered out. On a board page, where no game message is addressed to the tab, that was every event for as long as the page was open. The board page names its board in its own URL, and that is now read at startup along with the game data

- Fixed the settings page not scrolling, which cut off every tab taller than the window — most obviously Matches, at nearly three screens
  - The rebuilt site's `<main>` is a fixed-height clip box that never scrolls; its own routes each bring a scrolling container inside it, and the settings overlay now does the same
  - Only while the overlay is open, so it takes part in no layout on any other page
- Fixed lobby data being discarded on the rebuilt site — the handler only recognised the old `/lobbies/<id>` route, so every lobby message was dropped and Discord announcements went out with an empty settings list
- Fixed the Streaming Mode footer still reading "Game provided by Autodarts.io" after the domain migration
  - Caught in #234 by @cameronbol

## [2.4.0] - 2026-08-13

### Changed
- Migrated the extension from `autodarts.io` to the new `autodarts.com` domain
  - Host permissions, content script matches and web accessible resources now target `play.autodarts.com`
  - All API calls now go to `api.autodarts.com` (match corrections, match/board state, lobbies) and board images to `boards.ws.autodarts.com`
  - The auth token capture watches the `api.autodarts.com/auth/v1/*` endpoints
  - Removed the dead legacy Keycloak token endpoint (`login.autodarts.io`), which shut down on 2026-06-28 and has no `autodarts.com` equivalent — the outgoing `Authorization: Bearer` capture covers auth regardless

### Fixed
- Fixed `opponent_throw` Sound FX trigger firing for players who share your board
  - A guest playing on your board with their own Autodarts account (e.g. a friend visiting) is no longer treated as a remote opponent, so their throws don't double up with the throw noise from your physical board
  - The trigger now only fires for opponents on a different board, comparing the thrower's board to your own
  - Reported in #170 by @a-jey

## [2.3.0] - 2026-06-22

### Added
- Added Checkout Guide feature that displays suggested checkout darts in each player's score box
  - Contributed by @MeisterBob
- Added `opponent_throw` Sound FX trigger that plays when a remote opponent throws a dart
  - Fires for any real player other than you, so you get throw feedback when playing online without watching the screen
  - Your own throws are excluded (avoids doubling up with your board's throw sound) and bot throws keep using `bot_throw`
  - Requested in #170

### Fixed
- Fixed authentication token capture for the Autodarts OAuth 2.0 migration (Keycloak shutdown on 2026-06-28)
  - The page no longer hits the Keycloak token endpoint; `auth-cookie.ts` now watches the new auth server endpoints (`https://api.autodarts.io/auth/v1/exchange` and `/auth/v1/refresh`, plus `/auth/v1/token` and `/auth/v1/device/token`) and keeps the legacy Keycloak endpoint for the transition window
  - Added endpoint-agnostic token capture from outgoing `Authorization: Bearer` headers on `fetch` requests (previously only XHR), so the captured token stays valid regardless of which auth server issued it and keeps up with the new 15-minute access-token lifetime
  - No manifest, storage, or API-consumer changes were required — the existing `auth-cookie-available` event flow and `*://api.autodarts.io/*` host permission already cover the new endpoints
- Fixed Gotcha Helper positioning after an Autodarts DOM update
  - Re-anchored the helper to the player score element and centered it so it displays correctly again
  - Contributed by @MeisterBob

## [2.2.8] - 2026-03-23

### Added
- Added Gotcha Helper feature that shows how many points the other players are ahead in Gotcha game variant
  - Displays dart throws needed to catch up (e.g. `+15`, `D10`, `T20`, `BULL`)
  - Contributed by @MeisterBob
- Added Text-to-Speech (TTS) generation for Caller and Sound FX
  - Generate caller and sound effect audio directly from text using your device's built-in voices
  - Voice selection, adjustable speed (0.5x–2x) and pitch (0–2), and preview before saving
  - Last-used voice, speed, and pitch settings are remembered across sessions
- Added board event triggers to Caller and Sound FX features
  - `board_started`, `board_stopped`, `manual_reset_done`, `takeout_finished`, `calibration_started`, `calibration_finished` triggers now available for both Caller and Sound FX
- Added additional WLED board event triggers
  - New triggers: `board_starting`, `board_stopping`, `throw`, `last_throw`, `takeout_finished`
  - Refactored board event handling for cleaner trigger logic
  - Contributed by @MeisterBob
- Added version information display in the Tools settings header

### Fixed
- Fixed animation trigger conditions for last throw — animations no longer play points/combination triggers when busted
- Fixed Automatic Next Leg countdown not being cleaned up properly
  - Added cleanup logic for countdown intervals and text elements on new board events
  - Prevents stale countdown timers from persisting across legs
- Fixed WLED CSV import parsing
  - Contributed by @MeisterBob

## [2.2.7] - 2026-03-06

### Fixed
- Fixed authentication token capture: completely rewrote `auth-cookie.ts` to intercept the Keycloak OIDC token endpoint response via `fetch` override instead of reading a cookie value
  - Added a secondary fallback that intercepts outgoing `Authorization` request headers via `XMLHttpRequest.prototype.setRequestHeader`
  - Token is deduplicated so the custom event is only dispatched when the token actually changes
- Fixed missing `Bearer ` prefix in all Authorization headers used by Quick Correction API calls
- Fixed `fetchWithAuth` helper to send a proper `Authorization: Bearer <token>` header instead of incorrectly setting a `Cookie` header; also removed unnecessary `credentials: "include"`
- Fixed Zoom Live mode button selector: removed `:not([data-active])` constraint so the button click always fires regardless of its current state
- Fixed Automatic Fullscreen button SVG construction: now uses `createElementNS` to build the icon from scratch instead of cloning an existing button's icon, preventing failures when the reference element is unavailable
- Fixed Automatic Fullscreen CSS selector to match the updated Autodarts DOM structure (`.chakra-wrap` lookup)
- Fixed Automatic Fullscreen button placement for Bull-off game variant: button is now prepended correctly instead of using the generic `insertBefore` path

### Added
- Added multilingual support for tournament ready sound trigger — now also detects the German ("Zeit zum bereitmachen") and Dutch ("Tijd om je klaar te maken") variants of the ready-up message
- Added `*://login.autodarts.io/*` to host permissions and the `cookies` permission in the extension manifest to support the new auth token capture mechanism

## [2.2.5] - 2026-01-22

### Fixed
- Fixed WebSocket events not being triggered after WXT framework update
  - Resolved timing issue introduced in WXT 0.20.13 where event listeners were registered after script initialization
  - Event listeners are now set up before script injection to prevent race conditions
  - Added `runAt: "document_start"` for earlier content script execution

## [2.2.3] - 2026-01-21

### Added
- Added WLED Preset mode that fetches presets directly from your WLED controller
  - Presets are displayed in a dropdown for easy selection
  - No need to manually construct URLs for preset activation
- Added WLED JSON API mode for advanced lighting control
  - Allows POST requests with custom JSON body to WLED's `/json` endpoint
  - Enables complex effect configurations not possible with simple URL triggers
- Added WLED support for additional game modes: ATC, RTW, Shanghai, and Bob's 27
  - New `target[1-20,25,bull]` triggers for the current target field
  - Automatically detects the current target based on game variant and round
- Added new WLED triggers for enhanced game event control:
  - `bulloff` trigger for bull-off rounds
  - `gameshot_[player_name]` and `matchshot_[player_name]` for player-specific winning effects
  - `board_stopped`, `calibration_started`, `calibration_finished` for board status events
- Added "Trigger effects only once" option for WLED
  - Prevents duplicate effect triggers when the same field is hit multiple times in a row
  - Configurable per user preference

### Fixed
- Fixed WLED `s25` trigger incorrectly firing as `25`
  - Single 25 hits now correctly trigger `s25` instead of generic `25`

## [2.2.2] - 2026-01-20

### Fixed
- Fixed gameshot/matchshot sounds getting triggered multiple times by the AI referee
  - Added cooldown mechanism to prevent duplicate sound triggers during the same turn
  - Enhanced sound logic in both non-Cricket and Cricket game variants to respect the cooldown
- Fixed streaming mode checkout suggestions not updating correctly
  - Suggestions now properly adjust based on darts already thrown in the current turn
  - Previously showed all 3 checkout darts regardless of how many were already thrown

## [2.2.0] - 2025-12-09

### Fixed
- Temporary fix for board images extraction (used by Zoom feature)
  - Disabled websocket board images handler that stopped working after recent update
  - Implemented DOM-based blob URL extraction as fallback method
  - Board images are now extracted from SVG elements in the DOM by converting blob URLs to base64 data URLs
  - Ensures board images continue to work while websocket handler is being fixed
- Fixed Next Player On Takeout Stuck feature getting triggered twice
  - Ensured status field is always set in websocket board data processing to prevent undefined status values
  - Prevents duplicate triggers when board status updates are received

## [2.1.27] - 2025-12-09

### Enhanced
- Enhanced QR Code Tournament feature layout and styling
  - Changed QR code container to clone the parent element structure instead of creating a new div
  - QR code is now placed directly inside the parent container instead of after the table element
  - Added custom margin styling (negative top margin and bottom margin) for better spacing
  - Updated border radius to use fixed 20px value instead of CSS variable

## [2.1.26] - 2025-12-09

### Added
- Added scale setting for Quick Correction feature
  - Introduced configurable scale slider (0.5x to 2.0x) in Quick Correction settings
  - Scale setting allows users to adjust the size of the correction window to their preference
  - Scale value is saved in config and persists across sessions
  - Added migration to initialize scale property for existing users (defaults to 1.0)

### Enhanced
- Enhanced Quick Correction window positioning to prevent viewport overflow
  - Improved horizontal positioning logic to account for scale factor and maintain viewport boundaries
  - Added vertical positioning checks to prevent window from going below or above viewport
  - Window now automatically repositions above throw element if it doesn't fit below
  - Added CSS constraints (maxWidth, maxHeight) as fallback to prevent overflow
  - Window centers horizontally when viewport is too small to fit at original position

### Fixed
- Fixed Quick Correction settings modal not opening when clicking on feature card
  - Added missing @toggle event handler in PageConfig component
  - Updated feature configuration to mark Quick Correction as having settings
  - Added Quick Correction to settings IDs array for proper modal integration

## [2.1.25] - 2025-12-09

### Added
- Added range trigger support for Sound FX feature
  - Sound FX now supports point range triggers (e.g., `100-180` or `ambient_100-180`) similar to Caller and WLED features
  - Range triggers match numeric point values within the specified range (e.g., `ambient_140` matches `100-180`)
  - Supports both `ambient_` prefixed and non-prefixed range trigger formats
  - Range triggers are checked in multiple fallback paths to ensure comprehensive matching

### Enhanced
- Enhanced Sound FX trigger matching logic with improved range trigger support
  - Added range trigger validation in initial filter, fallback paths, and final numeric checks
  - Improved handling of `ambient_` prefix in range triggers for better compatibility
  - Added debug logging to help diagnose range trigger matching during development
  - Range triggers now work consistently across all Sound FX trigger scenarios

### Changed
- Updated README.md documentation to include range trigger information for Sound FX feature
  - Added documentation for point range triggers format (`ambient_100-180` or `100-180`)
  - Clarified that range triggers work with or without the `ambient_` prefix

## [2.1.24] - 2025-11-20

### Fixed
- Fixed WLED range trigger bug and regex
  - Fixed incorrect loop condition in isTriggerPresent that caused crashes/failures with multiple range effects
  - Updated range regex to support 'range_min_max' format as per documentation (supports both hyphens and underscores)

### Enhanced
- Enhanced URL validation and warning in WLED settings
  - Added a warning message for HTTP URLs to inform users about potential mixed content issues
  - Updated URL validation logic to accept both HTTP and HTTPS URLs for CSV parsing and effect saving, ensuring better user experience and security compliance

## [2.1.23] - 2025-11-19

### Added
- Added bulk upload and trigger assignment feature for sound and animation files
  - Introduced the ability to assign the same trigger to multiple uploaded files in the Caller, Sound FX, and Animations settings
  - Enhanced the user interface to allow bulk trigger assignment when the option to generate triggers from filenames is disabled
  - Updated the processing logic to prioritize bulk trigger assignments over filename-based triggers for improved efficiency
- Added zoom center element visibility control based on game state
  - Introduced conditional display logic for zoom center element based on game winner and checkout availability
  - Implemented dynamic visibility management to show or hide zoom center element based on computed game state

### Enhanced
- Enhanced sound trigger matching logic in caller.ts
  - Updated the sound filtering logic to include support for range triggers
  - Added validation for direct matches and range checks based on numeric trigger values
  - Improved readability and maintainability of the sound matching process

### Changed
- Refactored WLED effect fetching to be non-blocking and add error handling
  - Implemented a fire-and-forget approach for fetching WLED effects using setTimeout
  - Introduced an AbortController with a 5-second timeout to manage fetch requests
  - Silently ignore non-critical errors to prevent interference with game state while logging abort errors

## [2.1.22] - 2025-11-18

### Enhanced
- Enhanced sound effects for specific throws
  - Added logic to handle special case for throw name "25" when the throw bed is "Single", allowing for a distinct sound trigger "s25"
  - Updated sound playback logic in both caller.ts and sound-fx.ts to incorporate the new sound handling for enhanced gameplay experience

## [2.1.21] - 2025-10-30

### Added
- Added WLED trigger support for match/gameshot with throw name specificity
  - New `matchshot+[throwName]` trigger that activates when a player wins the entire match with a specific throw (e.g., `matchshot+bull`, `matchshot+d20`)
  - New `gameshot+[throwName]` trigger that activates when a player wins a game/leg with a specific throw (e.g., `gameshot+d10`, `gameshot+t20`)
  - Allows more granular lighting control for winning throws with specific dart segments

### Fixed
- Fixed WLED effect fetching compatibility issue in Firefox
  - Added `no-cors` mode to effect URL fetching to resolve Firefox CORS restrictions
  - WLED effects now work correctly in Firefox browsers

## [2.1.20] - 2025-07-10

### Added
- Added tournament ready WLED trigger for tournament gameplay
  - New `tournament_ready` WLED trigger that activates when tournament start event is received via websocket
  - Automatically detects tournament start events using websocket monitoring
  - Extended WLED feature to work on tournament pages
  - Added default tournament_ready effect to WLED configuration

## [2.1.19] - 2025-07-10

### Added
- Added tournament ready sound effect for tournament gameplay
  - New `ambient_tournament_ready` sound trigger that plays when "Time to ready up" text appears in tournaments
  - Automatically detects tournament ready state using DOM text monitoring
  - Sound plays once per tournament ready event with automatic cleanup

## [2.1.18] - 2025-07-4

### Added
- Added "Checkout Only" option to Darts Zoom feature
  - New toggle setting "Show zoom only when checkout is available"
  - When enabled, zoom images will only appear when a checkout is possible
  - Works in combination with existing "Zoom On" filter (Everyone/Opponents)
- Added WLED Integration feature for synchronized lighting effects during gameplay
  - Trigger HTTP requests based on game events (points, dart throws, combinations, player-specific, lobby events)
  - Effect management with CSV import, drag & drop reordering, and board filtering
  - Smart effect selection with priority system and HTTPS-only URL validation

### Enhanced
- Enhanced Caller checkout guide functionality to support specific combined sounds
  - Now checks for short form "yr_XXX" sounds (e.g., "yr_120") as the first priority
  - Then checks for specific "you_require_XXX" sounds (e.g., "you_require_120") as fallback
  - Finally falls back to separate "you_require" + score sounds if neither specific sound is available

### Removed
- Removed Ring feature as it has been implemented by the Autodarts Team

## [2.1.17] - 2025-06-26

### Fixed
- Fixed Ring feature preventing users from clicking game finish button

## [2.1.16] - 2025-06-06

### Added
- Added checkout suggestions feature to Streaming Mode that displays recommended dart throws for finishing a game
  - New toggle option "Display Checkout Suggestions" in Streaming Mode settings
  - Shows suggested dart throws in italicized text when a checkout is possible
  - Integrates with existing checkout guide data from the game state
  - Helps streamers and viewers see optimal finishing combinations during matches

### Enhanced
- Enhanced color customization feature to include player names
  - Player names now also get colored using the configured text color
- Excluded "Bull-off" variant from game data processing in Next Player On Takeout Stuck feature

### Changed
- Enhanced Streaming Mode throw display to show checkout suggestions alongside actual throws
- Updated configuration version to 16 with automatic migration for new checkout setting

### Fixed
- Fixed Quick Correction feature interference with ring and numbers overlay in live view
  - Ring and numbers display now properly allows clicking through to correct missed dart throws
  - Enhanced z-index management and pointer event handling for overlay elements
  - Users can now successfully click on dart positions in the image even when visual overlays are active (ring feature)

## [2.1.15] - 2025-05-28

### Changed
- Enhanced Quick Correction feature with improved API flow and reliability:
  - Restructured correction workflow to follow proper API sequence: activation → correction → double deactivation → throws update
  - Added proper throw index tracking (0, 1, or 2) for accurate dart identification
  - Improved segment data structure with correct bed values ("Single", "Double", "Triple", "Bull")
  - Reduced API call delays from 500ms to 50ms for faster correction processing
  - Enhanced error handling and logging throughout the correction process
  - Removed redundant deactivation function and streamlined code architecture

### Fixed
- Fixed Quick Correction API calls to use the correct endpoints and payload structures
- Fixed throw activation to properly identify which dart (first, second, or third) is being corrected
- Fixed segment information to include proper coordinates, segment details, and multipliers

## [2.1.14] - 2025-01-27

### Added
- Added Instant Replay feature that records webcam footage and automatically shows replays of winning throws
  - Configurable duration and delay settings for customized replay timing
  - Two view modes: Full Page overlay covering the entire screen or Board Only overlay positioned over the dartboard
  - Camera zoom (1x-5x) and positioning controls for optimal viewing angle
  - Automatic FPS detection and smart camera device management that excludes cameras in use by other applications
  - Live camera preview in settings with real-time FPS display
  - Intelligent delayed playback system using canvas-based frame buffering
  - Shows replay automatically 3 seconds after a game/leg win with smooth fade-in/fade-out transitions
  - Click-to-dismiss functionality or automatic timeout based on configured duration
  - Comprehensive camera permission handling with user-friendly error messages
  - BETA feature with ongoing improvements and optimizations

## [2.1.11] - 2025-05-8

### Fixed
- Added fallback mechanism for browsers that might have issues with InputEvent when adding local players to improve cross-browser compatibility

## [2.1.10] - 2025-05-07

### Added
- Added color customization feature to allow players to change game appearance
  - Set match background color for a personalized gaming environment
- Added support for point ranges as animation triggers, e.g. 0-60
- Added validation for "Triggers" according to the rules in the README
- Added QR Code feature that automatically displays the lobby QR code for easily sharing with other players

### Fixed
- Fixed issue where sound effects were playing twice during gameplay
- Fixed broken sorting of gifs

### Thanks
- Thanks to @boemjay for contributing the animation improvements
- Thanks to @WilliamLundqvist for the background color customization feature

## [2.1.9] - 2025-05-05

### Added
- Added lobby sound effects to play audio cues when players join or leave lobbies
  - Added `ambient_lobby_in` sound played when a player joins the lobby
  - Added `ambient_lobby_out` sound played when a player leaves the lobby

## [2.1.8] - 2025-04-28

### Added
- Added Enhanced Scoring Display feature that enhances dart throw displays with larger numbers and scoring notation
  - Shows dart notation (S/D/T, BULL) beneath point values
  - Includes smooth animations when scores update during matches
  - Originally contributed by @LeSiiN

### Changed
- Improved Streaming Mode component to use reactive image-based board display instead of DOM manipulation
- Enhanced board display in Streaming Mode to use the same image watcher mechanism as Zoom feature
- Added fallback board image for better reliability

### Fixed
- Fixed potential rendering issues in Streaming Mode by removing direct DOM queries for SVG elements
- Improved stability of the board display in Streaming Mode

## [2.1.7] - 2025-04-16

### Changed
- Enhanced Discord webhooks with live update support when enabled

### Fixed
- Fixed keyboard shortcut conflicts in QuickCorrection feature to only prevent default behavior for numpad keys
- Fixed Automatic Next Leg feature to properly advance game progression
- Adjusted Caller and Sound FX features to prevent playing sounds from old matches
- Fixed issue with sounds and other features becoming inactive after completing one match

## [2.1.3] - 2025-04-09

### Added
- Added "Zoom On" filter for the Darts Zoom feature that allows controlling which throws to display:
  - "Everyone" option shows zoom view for all players
  - "Opponents" option only shows zoom view when opponents are throwing
- Added reset positions button to the Streaming Mode settings to allow users to reset board and scoreboard positions and scales

### Changed
- Improved sound order in Caller and Sound FX to play player name/bot sounds before "game on" announcement
- Updated wxt package to 0.20
- Enhanced Audio Unlock Mechanism and Updated Silent Audio Format
- Refactored Game Data Processing and Updated Ring Styles Logic
- Updated button styling and icon for the reset positions functionality in Streaming Mode

### Removed
- Removed Friends List feature as there is now an official friends list feature available

### Fixed
- Fixed selection of segments in QuickCorrection feature
- Fixed issue where next-player-on-take-out-stuck feature wasn't working in fullscreen mode
- Added fullscreen event detection to ensure proper feature functionality in all screen modes

## [2.0.11] - 2025-04-4

### Added
- Added Quick Correction feature that allows easy correction of misrecognized dart throws
  - Intuitive grid-based interface showing dart board segments
  - Numpad keyboard shortcuts for fast corrections
  - Color-coded buttons matching dart board segments
  - Direct selection for MISS, 25, or BULL throws
  - Smart positioning relative to the thrown dart

### Fixed
- Fixed Streaming Mode scoreboard position by automatically adjusting Y position when more than 2 players are in the game

## [2.0.10] - 2025-04-1

### Added
- Added keyboard shortcuts ('Y' to accept, 'N' to decline) for responding to lobby invitations

### Fixed
- Fixed Discord webhooks permissions issue that was preventing proper webhook execution
- Fixed a bug where match features did not apply after the first match when following a board

## [2.0.9] - 2025-04-1

### Fixed
- Fixed team lobby issue where the host player was continuously removed, preventing them from rejoining after removal
- Fixed an error in Firefox when adding friends or updating recent players list which caused the list not getting saved
- Improved serialization of player objects to prevent reactive objects from being passed to browser messaging

## [2.0.8] - 2025-04-1

### Added
- Added Darts Zoom feature that displays magnified views of dart throws
  - Configurable position (bottom-right, bottom-left, or center)
  - View mode toggle between live camera feed and static board image
  - Adjustable zoom level (1x-6x)
  - Visual indicator showing exact dart landing position
- Enhanced match visualization with zoomed dart views for better gameplay analysis

## [2.0.6] - 2025-04-01

### Added
- Implemented Lobby Invitation System for easier game coordination
- Enhanced Sound FX Logic with dual audio channels for improved sound experience
- Added Socket.IO integration for real-time communication

### Changed
- Replaced button with AppToggle component in Animations settings for improved UI interaction
- Updated Socket Server URL Configuration in Background Script
- Enhanced UI components with improved notification features
- Refactored socket management for better performance
- Updated sound playback logic for enhanced game mode handling

### Fixed
- Various UI improvements and bug fixes across components

## [2.0.5] - 2025-03-27

### Added
- Added ZIP file support for sound imports, making it easier to import multiple sound files at once
- Added bot throw sound effect to enhance gameplay audio feedback
- Enhanced sound playback logic for match and player-specific sounds

### Changed
- Updated UI components for improved consistency and user experience:
  - Refactored settings components to use AppButton and AppToggle
  - Enhanced modal components styling
  - Improved layout and button semantics in PageConfig
  - Fixed spacing in average stats display
- Updated external links and enhanced sound import instructions
- Changed error logging in winner-animation from console.error to console.warn for non-critical issues
- Refined sound playback logic for ambient sounds
- Excluded "Bull-off" variant from game data processing

### Fixed
- Fixed NextPlayerOnTakeoutStuck component logic
- Improved type safety in background chunk declaration

## [2.0.4] - 2025-03-26

### Changed
- Enhanced sound playback logic:
  - Simplified sound playback in game data processing to play points sound consistently regardless of player count
  - Refined cricket scoring sound logic to prevent playing score sounds when the score hasn't changed since the last round
  - Improved score handling for non-final throws in cricket matches
- Updated Animations component:
  - Removed debug logging from drag-and-drop initialization
  - Maintained existing drag-and-drop functionality for improved user experience

### Fixed
- Fixed issue where points sound wouldn't play consistently (Issue #82)
- Fixed score sound playing incorrectly during cricket matches (Issue #83)

## [2.0.3] - 2025-03-25

### Added
- Implemented Automatic Fullscreen feature that enables fullscreen mode during matches for a more immersive experience
- Added sound queue management system to prevent duplicate sound playback, improving the audio experience

### Changed
- Enhanced Animations component:
  - Added conditional rendering for the "Add Animation" button
  - Updated drag-and-drop functionality using the info section as the drag handle
  - Implemented notification system for animation order updates
  - Changed animation adding method to place new items at the beginning of the list
- Updated sound playback logic to prepend 's' to current score for consistent audio feedback
- Updated project version to 63 and marketing version to 2.0.3

### Removed
- Removed Disable Takeout Recognition feature and its associated logic
- Deleted unused Automatic Fullscreen image and cleaned up component references

### Fixed
- Fixed issue with redundant sound triggers during gameplay (Issue #78)
- Fixed UI issue with Automatic Fullscreen component (Issue #77)