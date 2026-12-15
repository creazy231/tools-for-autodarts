# 🎯 Tools for Autodarts v3.6.0 🎯

### 🙋 Make it personal
🧠 **One brain for all four**: the Caller, Sound FX, WLED and Animations now work out what happened in one place, from autodarts' own game events. A trigger means the same thing in all four, and a dart is called without the wait there was. Built by **@MeisterBob**!

➕ **`+` triggers**: a trigger can name a player, a seat or a game. `180+alice` plays for Alice's 180 only, `t20_t20_t20+player2` for whoever sits in the second seat, `t20+cricket` in Cricket only. The more a trigger names, the more it wins by. The hint under every trigger field shows how.

🏆 **A GIF for every winner**: Animations take `gameshot+<name>` and `matchshot+<name>`, so every player can have a GIF of their own for a won leg or match.

🎯 **Winning darts**: `gameshot+d20` for a leg won on double 20, `gameshot+t20_t15_d20` for that exact visit.

🍀 **More triggers**: `luckynumber` when a visit leaves a lucky number like 22 or 111, `bulloff+<name>` to call each player to the oche in the bull-off, and `miss` in combinations (`s20_miss_d20`). Animations also take `matchshot`, the Cricket, Gotcha and Killer triggers. The README has every trigger in one table.

🎚️ **Priority**: under each feature's *Options*, drag the kinds of trigger into your order. When a moment fits several triggers, the one on top wins.

### 🎮 In the match
🔍 **Darts Zoom: Keep the board drawn**: the board stays drawn, and the close-ups still show the camera, as before autodarts' rebuild. With Board Skins, that's camera close-ups under your skin.

🎨 **Board Skins: Only visits at your board**: your skin stays on the visits at your board, and an online opponent's visits show their live camera again.

🔒 **Streaming Mode: Lock layout**: the board and the scoreboard stay exactly where they are and at their size, so your crop in OBS stays right from match to match.

### 🔧 Notable fixes
📱 **QR Code** seats whoever scans it again, with the same join link as autodarts' own code.

⏭️ **Automatic Next Leg** starts the next leg even when something else happens at the board during its countdown.

🖐️ **Streaming Mode**'s board and scoreboard land where you drop them, by touch too.

🗂️ **Two tabs on two matches**: each tab's Caller, Sound FX, WLED and Animations follow only its own match.

🌙 **A match opened in a background tab** with Board Skins on starts all its features at once.

### ⚠️ Good to know
- `gameon` plays at the start of every leg now, in place of `next_player` there.
- Wins for one player are `gameshot+<name>` now, and combinations name the single bull `s25` (`t20_s25_bull`). Both are changed over for you, in imported settings too.
- The Caller's stand-in for a double or a triple is its word and its number (`triple`, `20`). A caller pack with numbers but no `double` and `triple` stays quiet on those darts.
- Animations show one GIF for each moment, the one Priority puts first.

🧪 Not tried yet: *Lock layout* in OBS and Firefox, *Keep the board drawn* in Firefox, Safari and at your own board, and *Only visits at your board* against a real opponent's camera. Please tell us how they work for you!

### 🤝 Community
Thanks to **@MeisterBob** for the game event processor, Priority and the new triggers *(#269)*, to **@ThomasMldr** for the QR code fix *(#280)*, to **@kobra180** for the idea of player triggers *(#241)*, to Tricky, **@vesperwatcher**, **@Fabgsxf** and **@Maceschine** for the requests and reports *(#256, #265, #276, #278)*, and to all of you in the bug channels 🎉

---

Please report any bugs in
:flag_de: <#1255293632110530612>
:flag_gb: <#1255293651756650616>
or on GitHub, where you'll also find the full changelog.

*Updates getting rolled out right now. Keep an eye on the GitHub page for the status of each browser.*
