# 🎯 Tools for Autodarts v3.7.0 🎯

### ✨ Every dart counts
⌨️ **Suggestions as you type**: the trigger fields of the Caller, Sound FX, WLED and Animations now suggest nearly every trigger there is, each with when it goes off, in English, German and Dutch. Type `t20_` and you get the first, second and third dart and the visits that start with it. Type `gameshot+` and you get your players' names, seats, games and winning darts.

🥇 **First, second or third dart**: `t20_1`, `t20_2` and `t20_3` go off for a treble 20 in that place of the visit, and `miss_3` for any missed third dart. The Caller plays them with *Call Every Dart* off too, so it can have a word about that third dart without calling every other.

✌️ **Two darts together**: `s20_s20` goes off as soon as the second dart lands.

🃏 **`%` for any dart**: `%_%_d1` is for a visit that ends on double 1, `t20_%_t20` for two treble 20s with anything in between. An exact combination still comes first.

➕ They all join with `+`, as in `miss_3+alice` for Alice's missed third dart only. And a file called `miss_3.mp3` or `t20_1.gif` gets its trigger from its name.

### 🎆 New Year's Eve on your matrix
🥂 The **New Year's Eve** pack for WLED: 26 animations for 32 × 8, 64 × 8 and 48 × 16 matrices. Three rockets burst into your 180, the clock strikes midnight for the bull, two glasses clink for 100 to 139, a lucky pig ducks a champagne cork for a miss, and a won leg is counted down from 3, with fireworks until the next one. You'll find it in the WLED settings, under *Animation packs*. Like the other packs, it needs WLED 16 or newer on an ESP32.

### 🔧 Notable fixes
✏️ **Correcting a dart** calls that dart and the visit's new total. With `T20 S20 S5` thrown and the second dart corrected to a single 1, the Caller says "1", "66" now, not "5", "66". A correction that makes the visit a bust is called as one. Sound FX, WLED and Animations go by the corrected dart too.

🎬 **Animations** keep `cricket_hit`, `cricket_miss`, `partner_rule`, `range_100_180` and the Killer triggers. 3.6.0 dropped them when you saved, so if one of yours is gone, please add it again.

### ⚠️ Good to know
- A combination of two darts you set up earlier, such as `s20_s20`, only went off when those two darts won the leg. Now it goes off in every visit that starts with them.
- An underscore and a number after a dart is its place in the visit, so `t20_2.mp3` is for the second dart. In the names of sound files, a `+` and what follows it are left out: `t20+2.mp3` is one more sound for `t20`, and a trigger like `miss_3+alice` has to be typed.

🧪 Not tried yet: the new triggers, the suggestions and the correction calls in Firefox and Safari, and the New Year's Eve pack on a real WLED. Please tell us how they work for you!

### 🤝 Community
Thanks to **@maflabocok** *(#226)*, **@princemaxwell** *(#140)* and **@yochillum** *(#165)* for the ideas behind the new triggers, to **@ByteCraftServices** for the report on corrections *(#130)*, and to all of you in the bug channels 🎉

🎄 Merry Christmas, and a happy new year full of 180s!

---

Please report any bugs in
:flag_de: <#1255293632110530612>
:flag_gb: <#1255293651756650616>
or on GitHub, where you'll also find the full changelog.

*Updates getting rolled out right now. Keep an eye on the GitHub page for the status of each browser.*
