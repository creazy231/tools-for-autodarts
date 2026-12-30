/**
 * WLED — components/Settings/Wled.vue. Its name is features.wled.
 * The list's menu button and its Delete all are library.moreActions, library.more, library.deleteAllMenu and
 * library.deleteAll; the trigger field's words are in triggers.ts, and the games' in gameModes.ts.
 * What an effect is made of is what is typed or stored, so it stays as it is inside a sentence in every language: the
 * type names `PRESET`, `URL` and `API` that a CSV line is read by, the example addresses (`wled-device.local`,
 * `192.168.0.69`), `presets.json`, the example board ID, and the words "JSON" and "CSV".
 */
export default {
  card: "Play WLED effects (or any other link) for events like gameon, takeout, and match wins.",
  /** The card picture's alt. It reads "WLED Effects" as it did before the catalogs, which is not the feature's name (features.wled is "WLED"). */
  imageAlt: "WLED Effects",
  /**
   * The panel's four tabs (components/Settings/Wled.vue), and the two words a screen reader hears after *Your WLED* for
   * its dot: green is `deviceOk`, amber `deviceWarn` (utils/wled-panel.ts). The dot itself is not read.
   */
  tabs: {
    effects: "Effects",
    packs: "Animation packs",
    device: "Your WLED",
    options: "Options",
    deviceOk: "answers",
    deviceWarn: "check it",
  },
  /**
   * *Your WLED*, the tab of that name (components/Settings/Wled/DeviceCard.vue): the user's WLED, typed once, what
   * answers there, a test flash, Chrome's permission for the local network, and moving effects to a new address.
   * `address`, `from` and `to` are addresses as people type them, such as 192.168.0.69.
   */
  device: {
    // Which of the strip's segments the effects play on: WLED's own word for a part of the LEDs.
    segments: {
      label: "Segments",
      unnamed: "Segment {n}",
      hintPicked: "Effects play on the segments checked here only. The others stay as they are. Effects on a WLED preset, and ones whose link or JSON names its own segments, are not held to it.",
      hintNone: "None checked: effects play on the segments checked in your WLED.",
    },
    intro: "Type its address once: new effects, the starter set and the animation packs use it.",
    label: "Address",
    /** The button beside the field: the lights flash for a moment, then show what they showed. */
    test: "Test",
    reading: "Looking for your WLED…",
    /** `name` is the WLED's own name, `version` its WLED version and `size` its LEDs: leds for a strip, "64 × 8" for a matrix. */
    found: "{name} · WLED {version} · {size}",
    leds: { one: "{count} LED", other: "{count} LEDs" },
    unreachable: "Nothing answered at {address}. Is your WLED switched on and on the same network as this device?",
    notWled: "{address} answered, but not as a WLED.",
    /** What the last Test did. */
    sent: "Sent: your lights should flash for a moment.",
    notSent: "It didn't arrive. Check the address, and that this device is on the same network as your WLED.",
    /** Chrome's permission for the local network, in Chrome's own words: the way to its setting, and the line its prompt asks. */
    permissionDenied: "Chrome keeps this page away from devices on your local network. Allow it: the icon at the left of the address bar › Site settings › Local network › Allow, then reload the page.",
    permissionPrompt: "Chrome will ask whether play.autodarts.com may \"Access other devices on your local network\". Allow it, or your lights stay dark.",
    /** Offered once the address was changed, while effects still go to the one before. */
    move: { one: "{count} effect still goes to {from}.", other: "{count} effects still go to {from}." },
    moveButton: "Move to {to}",
    moved: { one: "{count} effect now goes to {to}.", other: "{count} effects now go to {to}." },
    /**
     * Under the card (components/Settings/Wled.vue, not the card's own) while no effect set has an effect: the way on.
     * `effects` is a link to the Effects tab, named by tabs.effects, where the starter set is the empty list's first
     * button and an animation pack one of the Add menu's entries.
     */
    next: "Then pick your effects under {effects}: the starter set makes six in one click, or add an animation pack for a matrix.",
  },
  onlyOnce: {
    title: "Don't restart a running effect",
    description: "An effect that is already showing isn't sent again, so the lights don't start over.",
  },
  brightness: {
    title: "Brightness in the game",
    description: "The brightness of every effect that has none of its own, so the light on the board stays the same from effect to effect: a change of light can read to the board's cameras as a takeout. An effect's dialog can set another one, for a win say; a URL effect stays as typed.",
  },
  keepTurnEffect: {
    title: "Keep the player's effect between darts",
    description: "A dart that sets off no effect of its own brings back the effect the turn started with, such as the player's own, instead of gameon.",
  },
  /** The row is headed gameModes.title. */
  gameModes: {
    description: "The games it lights up in. Lobby and tournament effects play in any game.",
    intro: "WLED only lights up in the games switched on here.",
  },
  /**
   * A first run's banner, above the key moments at the top of the Effects tab (components/Settings/Wled.vue), while
   * there is no address (none stored, none the effects name) and the set being viewed has no effects. Set up shows the
   * Your WLED tab (tabs.device), where the address goes.
   */
  setup: {
    title: "Your WLED has no address yet.",
    body: "New effects, the starter set and the animation packs use it.",
    button: "Set up",
  },
  /**
   * *Key moments*, the Effects tab's first section (components/Settings/Wled/KeyMoments.vue): a tile for each
   * moment most lights are set up for, with the effect on its trigger and its play button. The resting light is the
   * effect on gameon (the trigger as it is typed). One press on the tile does the rest: with no effect it makes a
   * new one on the moment's trigger, with one it opens that, and with several it shows them in the list, whose search
   * it sets to the trigger.
   */
  moments: {
    title: "Key moments",
    /** The title while there are two or more effect sets: `set` is the one being viewed, as the list's title says it. */
    titleIn: "Key moments in {set}",
    /** At the heading's right: `set` is how many of the `total` moments have an effect in the set being viewed. */
    count: "{set} of {total} set",
    /** On a tile whose moment has more effects than the one it names: "+2" for two more. The same in every language. */
    more: "+{count}",
    rest: {
      title: "Resting light",
      description: "In normal play: at the start of each turn and after every dart without an effect of its own. Effects with a duration come back to it.",
    },
    max: {
      title: "180",
    },
    bust: {
      title: "Bust",
    },
    leg: {
      title: "Leg won",
    },
    match: {
      title: "Match won",
    },
    takeout: {
      title: "Takeout",
      description: "While the darts are pulled. It cuts a win's effect short.",
    },
    after: {
      title: "After the match",
      description: "When you leave the match.",
    },
    /** What a tile with no effect says, beside a plus. */
    set: "Set",
    /**
     * What a screen reader calls a tile's stretched button, whose visible text is only an effect's name, or Set:
     * `moment` is the moment's name, `name` the effect the tile names. `show` is said of a tile with several effects,
     * so its "one" is only the form every plural needs.
     */
    tile: {
      set: "{moment}: set an effect",
      edit: "{moment}: edit {name}",
      show: { one: "{moment}: show its {count} effect in the list", other: "{moment}: show its {count} effects in the list" },
    },
    /** In the warning under the tiles while the set has effects and none of them is a resting light that is switched on. */
    noRest: "Without a resting light, every effect stays on until the next one.",
  },
  /** The row is headed triggerPriorities.title. */
  priority: {
    description: "Which effect wins when several fit.",
    intro: "WLED lights the effect of the highest trigger in this list that has one.",
  },
  list: {
    title: "Effects",
    searchPlaceholder: "Search effects by name, trigger or address",
    emptyTitle: "No effects yet",
    emptyText: "Add an effect for each moment you want your lights to show, or import a list of them.",
    /** The name the list gives an effect that has no name and no trigger. It is shown, and it is searched. */
    untitled: "Untitled effect",
    /** The tooltip of a row's play button. */
    send: "Send this effect",
    /** What a row says under its name. `n` is the preset's number on the device, `url` the address. */
    preset: "Preset {n} · {url}",
    api: "JSON API · {url}",
    /** At the end of a row's line, after " · ", for an effect with a duration: `n` is its seconds, written as in English (2.5). */
    duration: "{n} s",
    /**
     * After the duration, or in its place, after " · ", for an effect with a length: how long it plays at least before the
     * next effect takes over (dialog.length). `n` is its seconds, written as in English (3.1).
     */
    length: "at least {n} s",
    /** After those, for an effect with a brightness of its own (dialog.brightness): `n` is its percent. */
    brightness: "Brightness {n} %",
  },
  /** The Add menu and, for the same two labels, the empty list's buttons. */
  add: {
    packs: {
      label: "Animation packs",
      hint: "Ready-made animations for LED matrices",
    },
    effect: {
      label: "New effect",
      hint: "Colour & effect, a preset, a link or a JSON API call",
    },
    csv: {
      label: "Import CSV",
      hint: "Several effects at once, one per line",
    },
  },
  /**
   * The starter set (utils/wled-starter.ts): six Colour & effect effects made in one click, from the effects the WLED
   * has, as an effect set of their own; nothing is put on the WLED. Offered in the Add menu (label and hint), as the
   * empty list's first button and in the resting light's row while the set has none (label, with the hint as its
   * tooltip there).
   */
  starter: {
    label: "Starter set",
    hint: "A ready set for rings and strips: resting light, 180, bust and wins",
    /** The name of the effect set it makes, numbered while a set has it ("Starter set 2"). */
    setName: "Starter set",
    /** The names its six effects are stored under, the key moments' own. They stay as made when the language changes. */
    names: {
      rest: "Resting light",
      max: "180",
      bust: "Bust",
      leg: "Leg won",
      match: "Match won",
      after: "After the match",
    },
    /** Your WLED is the panel's third tab (tabs.device), whose address the set is made for. */
    needsDevice: "Type your WLED's address under Your WLED first.",
    /** `address` is the WLED's as people type it, such as 192.168.0.69. Also said when its list of effects didn't come. */
    unreachable: "Nothing answered at {address}, so the starter set couldn't be made.",
    addedPlaying: "The starter set is in place and plays now.",
    /** Use this set is library.sets.use, the button on the set pills' row (under them on a narrow screen) while the new set is shown. */
    addedWaiting: "The starter set is in place. Press Use this set to play it.",
    /**
     * The same two while WLED is switched off: its card is the WLED card in the settings, whose switch (off on a new
     * install) is the user's, and nothing switches it on by itself.
     */
    addedOff: "The starter set is in place. Switch WLED on, on its card, for it to play.",
    addedOffWaiting: "The starter set is in place. Press Use this set, and switch WLED on, on its card, for it to play.",
  },
  /** The list's menu. Its button and its Delete all are library.moreActions, library.more and library.deleteAllMenu. */
  menu: {
    sort: {
      label: "Sort by trigger",
      hint: "Puts the list in trigger order",
    },
  },
  /** The CSV import dialog. The form of a line is shown as it is typed, and is the same in every language. */
  csv: {
    title: "Import effects from CSV",
    intro: "One effect per line, its fields separated by semicolons, in one of these forms:",
    /** A sample line: what is typed, so the same in every language. */
    example: "gameon;URL;http://wled-device.local/win/PL=1;gameon",
    button: "Import",
    /** Said under the field. `line` is the line as it was pasted, and the quotes round it are part of the message. */
    errors: {
      fields: "Line \"{line}\" doesn't have name, URL and trigger",
      type: "Line \"{line}\": Invalid type. Use \"URL\", \"PRESET\" or \"API\"",
      url: "Line \"{line}\": URL must start with http:// or https://",
      duration: "Line \"{line}\": a duration is written d: and a number of seconds, such as d:5",
      /** A length is how long an effect plays at least, one run of its animation (dialog.length). */
      length: "Line \"{line}\": a length is written l: and a number of seconds, such as l:3.1",
      brightness: "Line \"{line}\": a brightness is written b: and a whole percentage up to 100, such as b:40",
    },
    imported: { one: "{count} effect imported", other: "{count} effects imported" },
  },
  dialog: {
    addTitle: "New effect",
    editTitle: "Edit effect",
    nameLabel: "Name",
    namePlaceholder: "Optional: shown in the list",
    typeLabel: "Type",
    test: "Test",
    /** The primary button while adding; Save (common.save) while editing. */
    addButton: "Add effect",
    /**
     * The field under the triggers, in seconds. The resting light is the effect on gameon (the trigger as it is typed),
     * which an effect with a duration goes back to; the warning shows instead of the hint while the set has none.
     */
    duration: "Duration",
    durationHint: "0 plays until the next effect. Otherwise the resting light comes back after it.",
    durationNoRest: "This set has no resting light (gameon), so there's nothing to come back to.",
    /**
     * The field beside the duration, in seconds, followed by "s": its length, how long the effect plays at least. The
     * effects the game sets meanwhile wait for it, so that the next one doesn't cut its animation short.
     */
    length: "Plays at least",
    lengthHint: "0 lets the next effect start at once. Otherwise the next one waits until this one has played this long, such as one run of its animation.",
    /**
     * The field after the length, in percent: the effect's own brightness, in place of the Options' one
     * (brightness.title). The second hint shows while that one is switched off.
     */
    brightness: "Brightness",
    brightnessHint: "0 takes the brightness set under Options, now {n} %.",
    brightnessHintOff: "0 sends none, so the light stays as bright as the effect before. For a fixed one, switch on Brightness in the game under Options.",
  },
  /** The four kinds of effect: the options of the type picker, and a line under it for the one picked. */
  type: {
    options: {
      /** A colour and one of the WLED's own effects, without a preset (the fields under look). */
      look: "Colour & effect",
      preset: "Preset",
      url: "URL",
      api: "JSON API",
    },
    /** `player` and `player_ascii` are the placeholders as they are typed: params, so no translation can change them. */
    hints: {
      look: "Lights your WLED in a colour, with any of its own effects. No preset needed.",
      preset: "Plays a preset saved on your WLED device, picked from its own list.",
      url: "Calls a link: a WLED API call such as /win/PL=1, or anything else. <code>{player}</code> in it becomes the name of the player whose turn it is, and <code>{player_ascii}</code> the same name in plain letters.",
      api: "Sends a JSON body to WLED's /json endpoint. <code>{player}</code> in it becomes the name of the player whose turn it is, and <code>{player_ascii}</code> the same name in plain letters, which a matrix's font can draw.",
    },
  },
  /** What {player} stands for when an effect is sent from here (its play button, Test) while nobody is signed in. It is shown on the lights. */
  samplePlayer: "Player",
  address: {
    /** The address field's label: the effect dialog's, and the Animation packs tab's, whose WLED need not be Your WLED. */
    label: "WLED address",
    /** Two example addresses: the same in every language. */
    placeholder: "wled-device.local or 192.168.0.69",
    mixedContent: "A plain http:// address works on your own network, but a browser may block it as mixed content.",
  },
  /**
   * A Colour & effect's fields (components/Settings/Wled/LookFields.vue). The effects and palettes are the WLED's own,
   * shown by the names it gives them, in English, as in WLED; these are Tools' words around them. There is no
   * brightness among them: it is a field of the dialog (dialog.brightness), for presets too.
   */
  look: {
    effect: "Effect",
    color: "Colour",
    /** Beside the swatches: the browser's colour picker, for any other colour. */
    otherColor: "Other colour",
    palette: "Palette",
    /** The palette list's first entry while the WLED's own list couldn't be read. */
    defaultPalette: "Default",
    /** A palette the look has that isn't in the list, by its number on the device. */
    paletteNumber: "Palette {n}",
    speed: "Speed",
    intensity: "Intensity",
    /** Under the effect list while the WLED can't be read: it then offers Solid, Blink and Breathe. */
    fallback: "Your WLED couldn't be read, so only its basic effects are offered.",
    /** The swatches' names, for their tooltips and screen readers. */
    swatches: {
      warmWhite: "Warm white",
      white: "White",
      red: "Red",
      orange: "Orange",
      yellow: "Yellow",
      green: "Green",
      cyan: "Cyan",
      blue: "Blue",
      purple: "Purple",
      pink: "Pink",
    },
  },
  /** The preset picker. Its three notes stand in the place of the device's presets until it has them; a preset of the device is shown by its own name. */
  preset: {
    label: "Preset",
    hint: "Read from the device's presets.json once the address is typed.",
    typeAddress: "Type the address first",
    readFailed: "Couldn't read presets from the device",
    pick: "Pick a preset",
  },
  /** WLED previews: an effect's preset drawn from the user's own WLED (components/Settings/Wled/PresetPreview.vue). */
  preview: {
    title: "Preview",
    /** The preview's accessible name. `address` is the device's, such as 192.168.0.227. */
    alt: "Preview of preset {preset} on {address}",
    /** Under the dialog's preview: the preset's name on the device, and its number. */
    name: "{name} · preset {preset}",
    unnamed: "Preset {preset}",
    loading: "Reading the preset from your WLED…",
    unreachable: "Your WLED at {address} didn't answer, so there's no preview.",
    /** A row's tooltip on the icon it shows instead. */
    unreachableShort: "{address} didn't answer",
    missing: "Your WLED has no preset {preset}.",
    /** `effects` are WLED's own effect names, such as "Fire 2012". */
    effects: "{effects}: WLED draws this itself, so it only shows on the lights.",
    ownEffect: "WLED draws this preset itself, so it only shows on the lights.",
    empty: "Preset {preset} changes nothing that can be shown.",
  },
  /**
   * Animation packs: ready-made animations put on the user's WLED and added as an effect set, in the panel's Animation
   * packs tab (components/Settings/Wled/PacksTab.vue). A pack's name and description come with the pack, in each
   * language. A size is written "32 × 8", width × height, in every language.
   */
  packs: {
    /** The tab's first line, above where the packs go and the packs. */
    intro: "Ready-made animations for LED matrices, put on your WLED: a whole pack as its own effect set, or single ones into your sets.",
    /** The title of the dialogs that put a whole pack, or a single animation, on the WLED. */
    dialog: {
      title: "Animation packs",
    },
    /**
     * Where the packs go, at the top of the tab and of a pack's page: a line that says what answered at the address,
     * and Change, which opens the address field in its place (labelled address.label, with the same line under it).
     * While there is no address to use, the field is open, with `hint` under it.
     */
    device: {
      hint: "Type your WLED's address to add animations.",
      reading: "Looking for your WLED…",
      /**
       * `address` is the WLED's, such as 192.168.0.227, `name` its own name, `version` its WLED version, `size` its
       * matrix ("64 × 8") and `free` its free space in kB.
       */
      found: "{address} · {name} · WLED {version} · {size} · {free} kB free",
      /** The same, for a WLED that doesn't say how much room it has. `address` is the WLED's, such as 192.168.0.227. */
      foundNoRoom: "{address} · {name} · WLED {version} · {size}",
      /** `address` is what was typed, such as 192.168.0.227. */
      unreachable: "Nothing answered at {address}. Is your WLED on and on this network?",
      notWled: "{address} answered, but not as a WLED.",
      /** `address` is the WLED's, such as 192.168.0.227, and `count` its LEDs. */
      strip: {
        one: "{address} drives a strip of {count} LED. The packs are for LED matrices.",
        other: "{address} drives a strip of {count} LEDs. The packs are for LED matrices.",
      },
      /** The line's button, which opens the address field: for a WLED other than Your WLED, such as a matrix beside a strip. */
      change: "Change",
    },
    /** A pack's card. */
    card: {
      count: { one: "{count} animation", other: "{count} animations" },
      /** The size choice's accessible name. */
      size: "Size",
      add: "Add all",
      update: "Update",
      /** `size` is the size picked, such as "64 × 8". */
      fits: "Made for your WLED ({size})",
      /** `size` is the size picked, `device` the WLED's matrix. Adding it is still possible. */
      misfit: "Made for {size}. Your WLED is {device}.",
      /** `set` is the name of the effect set the pack was added as. */
      added: "In your effect sets as {set}",
      newer: "A newer version is here.",
      /** Opens the pack's page, where single animations can be added. */
      open: "Show animations",
      /** The cover's accessible name: `pack` is the pack's name, `size` the size shown. */
      cover: "{pack} at {size}",
    },
    /** A pack's page: its animations, each of which can be added alone. `set` is the name of the effect set single animations go into. */
    page: {
      back: "All packs",
      intro: "Add single animations to the effect set {set}, or all of them as an effect set of their own.",
      /** Under library.section.nothingMatches when the search finds none. */
      noMatch: "No animation has that in its name or triggers.",
      /** The row's + button: its accessible name and tooltip. `name` is the animation's. */
      addOne: "Add {name}",
      /** A row's line while its animation goes on the WLED, and the line of the dialog that waits for it. */
      adding: "Putting it on your WLED…",
      added: "Added to {set}",
      present: "Already in {set}",
    },
    /** Under the packs. {discord} and {github} are links named Discord and GitHub, {email} a link named links.email. */
    otherSizes: "Need a pack in another size, such as 64 × 64? Ask on {discord}, on {github} or by {email}.",
    links: {
      email: "email",
    },
    loadFailed: "The packs couldn't be loaded. Reload the page and try again.",
    /** Putting a whole pack on the WLED, in its dialog. Using the new set afterwards is library.sets.use. */
    install: {
      back: "Back to the packs",
      /** The same, back to the page of the pack being added, by its name. */
      backTo: "Back to {pack}",
      /** `files` animation files of `kb` kB and `presets` presets go on the WLED at `address`; `effects` effects become the set `set`. */
      summary: "Puts {files} animation files ({kb} kB) and {presets} presets on your WLED at {address}, and adds {effects} effects to Tools as the effect set {set}.",
      /** The same, for a pack added before: its set is brought up to date. */
      summaryUpdate: "Puts {files} animation files ({kb} kB) and {presets} presets on your WLED at {address} again, and brings the {effects} effects of the effect set {set} up to date.",
      yours: "Your own presets stay as they are. Presets from an earlier install of this pack are brought up to date.",
      start: "Put it on my WLED",
      steps: {
        read: "Reading your WLED…",
        /** `done` of `count` animation files. */
        upload: "Putting the animations on your WLED: {done} of {count}",
        save: "Saving the presets…",
        check: "Checking…",
      },
      /** Under a whole pack's progress, and in the dialog a single animation's install shows. */
      keepOpen: "Keep this tab open until it's done.",
      done: {
        one: "{pack} is on your WLED, and its effect is in the effect set {set}.",
        other: "{pack} is on your WLED, and its {count} effects are in the effect set {set}.",
      },
      plays: "The set plays from now on.",
      /** `set` is the name of the set that plays. */
      waits: "The set that plays is still {set}.",
      close: "Done",
      retry: "Try again",
      saveBackup: "Save your old presets",
    },
    /** Why a pack couldn't be put on the WLED. `address` is the WLED's, such as 192.168.0.227. */
    errors: {
      unreachable: "Your WLED at {address} didn't answer. Is it on and on this network?",
      notWled: "{address} isn't a WLED.",
      notMatrix: "Your WLED drives a strip. The packs are for LED matrices.",
      /** `effect` is WLED's name of an effect, such as Image. */
      effectMissing: "Your WLED has no {effect} effect, which the pack needs. It takes WLED 16 or newer on an ESP32.",
      presetsUnreadable: "Your WLED's presets.json can't be read, so nothing was changed.",
      noSlots: "The pack needs {needed} free preset numbers, and your WLED has {free}.",
      /** `address` here is the WLED's whole address, such as http://192.168.0.227. */
      noRoom: "The pack needs {needed} kB, and your WLED has {free} kB free. Delete files you don't need in WLED's file editor ({address}/edit).",
      locked: "Your WLED is locked with a settings PIN. Unlock it in WLED's settings, then try again.",
      /** `file` is the file's name, such as ad_180.gif. */
      uploadFailed: "Putting {file} on your WLED failed. Check the connection and try again.",
      restored: "Your WLED didn't keep the new presets, so the old ones were put back.",
      /**
       * Also at the top of the tab, as the title of an alert whose button, install.saveBackup, sits under it, until the
       * WLED settings close.
       */
      notRestored: "Your WLED's presets may be damaged. Save your old presets and restore them in WLED under Security & Updates.",
      packUnreadable: "The pack couldn't be read. Reload the page and try again.",
    },
  },
  link: {
    label: "Link",
    /** An example address: the same in every language. */
    placeholder: "http://wled-device.local/win/PL=1",
    mixedContent: "A plain http:// link works on your own network, but a browser may block it as mixed content.",
  },
  api: {
    endpointLabel: "API endpoint",
    /** An example address: the same in every language. */
    endpointPlaceholder: "http://wled-device.local/json",
  },
  /** Said under the dialog's fields when Save refuses. */
  errors: {
    linkScheme: "The link has to start with http:// or https://",
    presetFirst: "Pick a preset first.",
    jsonInvalid: "That isn't valid JSON.",
    /** A Colour & effect whose address names no device. */
    address: "Type the WLED address.",
  },
  deleteAll: {
    /** The dialog's heading. The menu item and the confirm button are library.deleteAllMenu and library.deleteAll. */
    title: { one: "Delete the {count} effect?", other: "Delete all {count} effects?" },
    body: "They're removed for good. This can't be undone.",
  },
  notifications: {
    configNotLoaded: "Configuration not loaded",
    needsTrigger: "Please provide at least one trigger",
    needsUrl: "Please provide a URL",
    jsonInvalid: "JSON is invalid",
    added: "Effect added",
    updated: "Effect updated",
    removed: "Effect removed",
    sorted: "WLED effects have been sorted by their triggers",
    allDeleted: { one: "The {count} WLED effect has been deleted", other: "All {count} WLED effects have been deleted" },
    /** A row's play button or the dialog's Test sent an effect, and nothing answered. In every browser. */
    notSent: "The effect didn't arrive. Check its address, and that this device is on the same network as your WLED.",
    /**
     * The same, where Chrome denies this page its Local network permission (Chrome's own name for it). The Your WLED
     * tab (tabs.device) has the line on the permission (device.permissionDenied) that says how to allow it.
     */
    notSentBlocked: "The effect didn't arrive: Chrome keeps this page away from devices on your local network. The Your WLED tab says how to allow it.",
  },
};
