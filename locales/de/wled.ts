import type en from "../en/wled";
import type { Translation } from "../../utils/i18n/types";

export default {
  // Shorter than the English: the card's text sits in a column of two thirds of a card of fixed height.
  card: "WLED-Effekte (oder andere Links) bei gameon, takeout und Matchgewinn abspielen.",
  imageAlt: "WLED-Effekte",
  // The last two are what a screen reader says after the label of Dein WLED for its dot.
  tabs: {
    effects: "Effekte",
    packs: "Animationspakete",
    device: "Dein WLED",
    options: "Optionen",
    deviceOk: "antwortet",
    deviceWarn: "bitte prüfen",
  },
  device: {
    // Which of the strip's segments the effects play on: WLED's own word for a part of the LEDs.
    segments: {
      label: "Segmente",
      unnamed: "Segment {n}",
      hintPicked: "Effekte laufen nur auf den hier angehakten Segmenten, die anderen bleiben, wie sie sind. Das gilt nicht für WLED-Presets und für Effekte, deren Link oder JSON selbst Segmente nennt.",
      hintNone: "Keins angehakt: Effekte laufen auf den Segmenten, die in deinem WLED angehakt sind.",
    },
    intro: "Gib seine Adresse einmal ein: Neue Effekte, das Starter-Set und die Animationspakete nutzen sie.",
    label: "Adresse",
    // The same word as the English and a word of the language, as the effect dialog's Test.
    test: "Test",
    reading: "Dein WLED wird gesucht …",
    found: "{name} · WLED {version} · {size}",
    leds: { one: "{count} LED", other: "{count} LEDs" },
    unreachable: "Unter {address} hat nichts geantwortet. Ist dein WLED eingeschaltet und im selben Netzwerk wie dieses Gerät?",
    notWled: "{address} hat geantwortet, aber nicht als WLED.",
    sent: "Gesendet: Deine Lichter sollten kurz aufblinken.",
    notSent: "Der Test ist nicht angekommen. Prüfe die Adresse und ob dieses Gerät im selben Netzwerk wie dein WLED ist.",
    // Chrome's German: "Website-Einstellungen", "Lokales Netzwerk", "Zulassen", and its prompt's line.
    permissionDenied: "Chrome hält diese Seite von den Geräten in deinem lokalen Netzwerk fern. Erlaube es: das Symbol links in der Adressleiste › Website-Einstellungen › Lokales Netzwerk › Zulassen, dann lade die Seite neu.",
    permissionPrompt: "Chrome fragt dich, ob play.autodarts.com „Zugriff auf andere Geräte in deinem lokalen Netzwerk“ bekommen darf. Erlaube es, sonst bleiben deine Lichter dunkel.",
    move: { one: "{count} Effekt geht noch an {from}.", other: "{count} Effekte gehen noch an {from}." },
    moveButton: "Auf {to} umstellen",
    moved: { one: "{count} Effekt geht jetzt an {to}.", other: "{count} Effekte gehen jetzt an {to}." },
    next: "Wähle danach deine Effekte unter {effects}: Das Starter-Set legt mit einem Klick sechs an, oder füge ein Animationspaket für eine Matrix hinzu.",
  },
  onlyOnce: {
    title: "Laufenden Effekt nicht neu starten",
    description: "Ein Effekt, der schon läuft, wird nicht noch einmal gesendet, damit die Lichter nicht von vorn beginnen.",
  },
  brightness: {
    title: "Helligkeit im Spiel",
    description: "Die Helligkeit für jeden Effekt, der keine eigene hat, damit das Licht am Board von Effekt zu Effekt gleich bleibt: Ein Lichtwechsel kann für die Kameras des Boards wie ein Takeout aussehen. Im Dialog eines Effekts kannst du eine andere einstellen, etwa für einen Sieg; ein URL-Effekt bleibt, wie du ihn eingetippt hast.",
  },
  keepTurnEffect: {
    title: "Effekt des Spielers zwischen den Darts halten",
    description: "Ein Dart ohne eigenen Effekt holt den Effekt zurück, mit dem die Aufnahme begann, etwa den des Spielers, statt gameon.",
  },
  gameModes: {
    description: "Die Spiele, in denen WLED leuchtet. Lobby- und Turniereffekte werden in jedem Spiel abgespielt.",
    intro: "WLED leuchtet nur in den hier eingeschalteten Spielen.",
  },
  setup: {
    title: "Dein WLED hat noch keine Adresse.",
    body: "Neue Effekte, das Starter-Set und die Animationspakete nutzen sie.",
    // The site's own word for setting something up (onboarding.step5.setUp: LENS einrichten).
    button: "Einrichten",
  },
  moments: {
    title: "Wichtige Momente",
    titleIn: "Wichtige Momente in {set}",
    // The site's word for setting a winner (tournaments.bracket.host.toast.setWinnerFailed: festgelegt), as set says it.
    count: "{set} von {total} festgelegt",
    more: "+{count}",
    rest: {
      title: "Grundlicht",
      // A turn is the site's Aufnahme, as in keepTurnEffect.
      description: "Im normalen Spielverlauf: zu Beginn jeder Aufnahme und nach jedem Dart ohne eigenen Effekt. Nach Effekten mit einer Dauer kommt es zurück.",
    },
    max: {
      title: "180",
    },
    bust: {
      // The site's own word (game121.bust).
      title: "Bust",
    },
    leg: {
      title: "Leg gewonnen",
    },
    match: {
      title: "Match gewonnen",
    },
    takeout: {
      // The board's own word for its status, as the feature names keep it (glossary § 6).
      title: "Takeout",
      description: "Während die Darts abgezogen werden. Das beendet den Effekt eines Siegs vorzeitig.",
    },
    after: {
      title: "Nach dem Match",
      description: "Wenn du das Match verlässt.",
    },
    // The site's word for setting a winner (tournaments.bracket.host.toast.setWinnerFailed: festgelegt).
    set: "Festlegen",
    tile: {
      set: "{moment}: Effekt festlegen",
      edit: "{moment}: {name} bearbeiten",
      show: { one: "{moment}: {count} Effekt in der Liste anzeigen", other: "{moment}: {count} Effekte in der Liste anzeigen" },
    },
    noRest: "Ohne Grundlicht bleibt jeder Effekt an, bis der nächste kommt.",
  },
  priority: {
    description: "Welcher Effekt gewinnt, wenn mehrere passen.",
    intro: "WLED zeigt den Effekt des höchsten Triggers in dieser Liste, für den es einen gibt.",
  },
  list: {
    title: "Effekte",
    searchPlaceholder: "Effekte nach Name, Trigger oder Adresse suchen",
    emptyTitle: "Noch keine Effekte",
    emptyText: "Füge für jeden Moment, den deine Lichter zeigen sollen, einen Effekt hinzu oder importiere eine Liste davon.",
    untitled: "Unbenannter Effekt",
    send: "Diesen Effekt senden",
    preset: "Preset {n} · {url}",
    api: "JSON-API · {url}",
    // Numbers and units as in English (§ 7 of the glossary).
    duration: "{n} s",
    // As the dialog's field says it (dialog.length: Läuft mindestens).
    length: "mindestens {n} s",
    brightness: "Helligkeit {n} %",
  },
  add: {
    packs: {
      label: "Animationspakete",
      hint: "Fertige Animationen für LED-Matrizen",
    },
    effect: {
      label: "Neuer Effekt",
      hint: "Farbe & Effekt, ein Preset, ein Link oder ein JSON-API-Aufruf",
    },
    csv: {
      label: "CSV importieren",
      hint: "Mehrere Effekte auf einmal, einer pro Zeile",
    },
  },
  starter: {
    // Hyphenated, as Effekt-Set (glossary, the libraries' sets).
    label: "Starter-Set",
    // An Effekt-Set, the feature's word in front, so it isn't read as a darts set (glossary, the libraries' sets).
    hint: "Ein fertiges Effekt-Set für Ringe und Streifen: Grundlicht, 180, Bust und Siege",
    setName: "Starter-Set",
    // The key moments' names (moments.*.title).
    names: {
      rest: "Grundlicht",
      max: "180",
      // The site's own word (game121.bust).
      bust: "Bust",
      leg: "Leg gewonnen",
      match: "Match gewonnen",
      after: "Nach dem Match",
    },
    // Dein WLED is the tab's name (tabs.device): two words, so unquoted (glossary § 7), as in notifications.notSentBlocked.
    needsDevice: "Gib zuerst unter Dein WLED seine Adresse ein.",
    // To create a set is the site's erstellen (glossary, the libraries' sets).
    unreachable: "Unter {address} hat nichts geantwortet, darum konnte das Starter-Set nicht erstellt werden.",
    addedPlaying: "Das Starter-Set steht bereit und spielt ab jetzt.",
    // The button's label (library.sets.use) has three words, so it is quoted (glossary § 7); "drücke" as the site's
    // "drücke OK" (lens.story.chapters.editDart.description).
    addedWaiting: "Das Starter-Set steht bereit. Drücke „Dieses Set benutzen“, um es abzuspielen.",
    // Its card is the WLED card in the settings, with its switch: einschalten, as gameModes.intro says eingeschaltet.
    addedOff: "Das Starter-Set steht bereit. Schalte WLED auf seiner Karte ein, um es abzuspielen.",
    addedOffWaiting: "Das Starter-Set steht bereit. Drücke „Dieses Set benutzen“ und schalte WLED auf seiner Karte ein, um es abzuspielen.",
  },
  menu: {
    sort: {
      label: "Nach Trigger sortieren",
      hint: "Ordnet die Liste nach Trigger",
    },
  },
  csv: {
    title: "Effekte aus CSV importieren",
    intro: "Ein Effekt pro Zeile, seine Felder durch Semikolons getrennt, in einer dieser Formen:",
    example: "gameon;URL;http://wled-device.local/win/PL=1;gameon",
    button: "Importieren",
    errors: {
      fields: "Zeile „{line}“ braucht Name, URL und Trigger",
      type: "Zeile „{line}“: Ungültiger Typ. Wähle „URL“, „PRESET“ oder „API“",
      url: "Zeile „{line}“: Die URL muss mit http:// oder https:// beginnen",
      duration: "Zeile „{line}“: Eine Dauer schreibst du als d: gefolgt von den Sekunden, zum Beispiel d:5",
      length: "Zeile „{line}“: Eine Länge schreibst du als l: gefolgt von den Sekunden, zum Beispiel l:3.1",
      brightness: "Zeile „{line}“: Eine Helligkeit schreibst du als b: gefolgt von ganzen Prozent bis 100, zum Beispiel b:40",
    },
    imported: { one: "{count} Effekt importiert", other: "{count} Effekte importiert" },
  },
  dialog: {
    addTitle: "Neuer Effekt",
    editTitle: "Effekt bearbeiten",
    nameLabel: "Name",
    namePlaceholder: "Optional: erscheint in der Liste",
    typeLabel: "Typ",
    // The same word as the English and a word of the language: the footer holds three buttons, and a phone's row is narrow.
    test: "Test",
    // Shorter than "Effekt hinzufügen": the footer holds three buttons, and a phone's row is narrow.
    addButton: "Hinzufügen",
    duration: "Dauer",
    durationHint: "Bei 0 läuft der Effekt bis zum nächsten. Sonst kommt danach das Grundlicht zurück.",
    durationNoRest: "Dieses Effekt-Set hat kein Grundlicht (gameon), also kommt danach nichts zurück.",
    // An animation runs (läuft), as the Dauer's hint says the effect does; a run of it is a Durchlauf.
    length: "Läuft mindestens",
    lengthHint: "Bei 0 startet der nächste Effekt sofort. Sonst wartet er, bis dieser so lange gelaufen ist, etwa einen Durchlauf seiner Animation.",
    brightness: "Helligkeit",
    brightnessHint: "Bei 0 gilt die Helligkeit aus den Optionen, zurzeit {n} %.",
    brightnessHintOff: "Bei 0 wird keine gesendet, das Licht bleibt also so hell wie beim Effekt davor. Für eine feste schalte unter Optionen „Helligkeit im Spiel“ ein.",
  },
  type: {
    options: {
      look: "Farbe & Effekt",
      preset: "Preset",
      url: "URL",
      api: "JSON-API",
    },
    hints: {
      look: "Lässt dein WLED in einer Farbe leuchten, mit einem seiner eigenen Effekte. Kein Preset nötig.",
      preset: "Spielt ein auf deinem WLED-Gerät gespeichertes Preset ab, ausgewählt aus der Liste des Geräts.",
      url: "Ruft einen Link auf: einen WLED-API-Aufruf wie /win/PL=1 oder etwas ganz anderes. <code>{player}</code> darin wird zum Namen des Spielers, der dran ist, und <code>{player_ascii}</code> zum selben Namen in einfachen Buchstaben.",
      api: "Sendet einen JSON-Body an den /json-Endpunkt von WLED. <code>{player}</code> darin wird zum Namen des Spielers, der dran ist, und <code>{player_ascii}</code> zum selben Namen in einfachen Buchstaben, die die Schrift einer Matrix zeichnen kann.",
    },
  },
  samplePlayer: "Spieler",
  address: {
    label: "WLED-Adresse",
    placeholder: "wled-device.local oder 192.168.0.69",
    mixedContent: "Eine Adresse, die mit http:// beginnt, funktioniert im eigenen Netzwerk, aber ein Browser kann sie als Mixed Content blockieren.",
  },
  look: {
    effect: "Effekt",
    color: "Farbe",
    otherColor: "Andere Farbe",
    // The same word as the English, and WLED's own.
    palette: "Palette",
    // As Colors' Default pair (glossary § 5).
    defaultPalette: "Standard",
    paletteNumber: "Palette {n}",
    // The site's own word for a bot's play speed (lobby.addBot.playSpeed).
    speed: "Geschwindigkeit",
    intensity: "Intensität",
    fallback: "Dein WLED konnte nicht gelesen werden, darum stehen nur seine Grundeffekte zur Wahl.",
    // Orange, Cyan and Pink are German words too.
    swatches: {
      warmWhite: "Warmweiß",
      white: "Weiß",
      red: "Rot",
      orange: "Orange",
      yellow: "Gelb",
      green: "Grün",
      cyan: "Cyan",
      blue: "Blau",
      purple: "Lila",
      pink: "Pink",
    },
  },
  preset: {
    label: "Preset",
    hint: "Wird aus der presets.json des Geräts gelesen, sobald du die Adresse eingegeben hast.",
    typeAddress: "Gib zuerst die Adresse ein",
    readFailed: "Die Presets konnten nicht vom Gerät gelesen werden",
    pick: "Wähle ein Preset",
  },
  preview: {
    title: "Vorschau",
    alt: "Vorschau von Preset {preset} auf {address}",
    name: "{name} · Preset {preset}",
    unnamed: "Preset {preset}",
    loading: "Das Preset wird von deinem WLED-Gerät gelesen …",
    unreachable: "Dein WLED-Gerät unter {address} hat nicht geantwortet, darum gibt es keine Vorschau.",
    unreachableShort: "{address} hat nicht geantwortet",
    missing: "Dein WLED-Gerät hat kein Preset {preset}.",
    effects: "{effects}: Das berechnet WLED selbst, es ist nur an den Lichtern zu sehen.",
    ownEffect: "Dieses Preset berechnet WLED selbst, es ist nur an den Lichtern zu sehen.",
    empty: "Preset {preset} ändert nichts, was sich zeigen ließe.",
  },
  packs: {
    intro: "Fertige Animationen für LED-Matrizen, direkt auf dein WLED-Gerät: ein ganzes Paket als eigenes Effekt-Set oder einzelne in deine Sets.",
    dialog: {
      title: "Animationspakete",
    },
    device: {
      hint: "Gib die Adresse deines WLED-Geräts ein, um Animationen hinzuzufügen.",
      reading: "Dein WLED-Gerät wird gesucht …",
      found: "{address} · {name} · WLED {version} · {size} · {free} kB frei",
      foundNoRoom: "{address} · {name} · WLED {version} · {size}",
      unreachable: "Unter {address} hat nichts geantwortet. Ist dein WLED-Gerät an und in diesem Netzwerk?",
      notWled: "{address} hat geantwortet, aber nicht als WLED.",
      strip: {
        one: "{address} steuert einen Streifen mit {count} LED. Die Pakete sind für LED-Matrizen.",
        other: "{address} steuert einen Streifen mit {count} LEDs. Die Pakete sind für LED-Matrizen.",
      },
      change: "Ändern",
    },
    card: {
      count: { one: "{count} Animation", other: "{count} Animationen" },
      size: "Größe",
      add: "Alle hinzufügen",
      update: "Aktualisieren",
      fits: "Passt zu deinem WLED-Gerät ({size})",
      misfit: "Gemacht für {size}. Dein WLED-Gerät hat {device}.",
      added: "In deinen Effekt-Sets als {set}",
      newer: "Es gibt eine neuere Version.",
      open: "Animationen ansehen",
      cover: "{pack} in {size}",
    },
    page: {
      back: "Alle Pakete",
      intro: "Füge einzelne Animationen dem Effekt-Set {set} hinzu oder alle als eigenes Effekt-Set.",
      noMatch: "Keine Animation hat das im Namen oder in den Triggern.",
      addOne: "{name} hinzufügen",
      adding: "Wird auf dein WLED-Gerät übertragen…",
      added: "Zu {set} hinzugefügt",
      present: "Schon in {set}",
    },
    otherSizes: "Du brauchst ein Paket in einer anderen Größe, etwa 64 × 64? Frag auf {discord}, auf {github} oder per {email}.",
    links: {
      email: "E-Mail",
    },
    loadFailed: "Die Pakete konnten nicht geladen werden. Lade die Seite neu und versuch es noch einmal.",
    install: {
      back: "Zurück zu den Paketen",
      backTo: "Zurück zu {pack}",
      summary: "Überträgt {files} Animationsdateien ({kb} kB) und {presets} Presets auf dein WLED-Gerät unter {address} und legt {effects} Effekte in Tools als Effekt-Set {set} an.",
      summaryUpdate: "Überträgt {files} Animationsdateien ({kb} kB) und {presets} Presets erneut auf dein WLED-Gerät unter {address} und bringt die {effects} Effekte im Effekt-Set {set} auf den neuesten Stand.",
      yours: "Deine eigenen Presets bleiben, wie sie sind. Presets aus einer früheren Installation dieses Pakets werden auf den neuesten Stand gebracht.",
      start: "Auf mein WLED übertragen",
      steps: {
        read: "Dein WLED-Gerät wird gelesen …",
        upload: "Die Animationen werden übertragen: {done} von {count}",
        save: "Die Presets werden gespeichert …",
        check: "Wird geprüft …",
      },
      keepOpen: "Lass diesen Tab offen, bis alles fertig ist.",
      done: {
        one: "{pack} ist auf deinem WLED-Gerät, und sein Effekt ist im Effekt-Set {set}.",
        other: "{pack} ist auf deinem WLED-Gerät, und seine {count} Effekte sind im Effekt-Set {set}.",
      },
      plays: "Das Set spielt ab jetzt.",
      waits: "Gespielt wird weiter das Set {set}.",
      close: "Fertig",
      retry: "Noch einmal versuchen",
      saveBackup: "Alte Presets speichern",
    },
    errors: {
      unreachable: "Dein WLED-Gerät unter {address} hat nicht geantwortet. Ist es an und in diesem Netzwerk?",
      notWled: "{address} ist kein WLED-Gerät.",
      notMatrix: "Dein WLED-Gerät steuert einen Streifen. Die Pakete sind für LED-Matrizen.",
      effectMissing: "Deinem WLED-Gerät fehlt der Effekt {effect}, den das Paket braucht. Den gibt es ab WLED 16 auf einem ESP32.",
      presetsUnreadable: "Die presets.json deines WLED-Geräts lässt sich nicht lesen, darum wurde nichts geändert.",
      noSlots: "Das Paket braucht {needed} freie Preset-Nummern, und dein WLED-Gerät hat {free}.",
      noRoom: "Das Paket braucht {needed} kB, und dein WLED-Gerät hat {free} kB frei. Lösche Dateien, die du nicht brauchst, im Dateieditor von WLED ({address}/edit).",
      locked: "Dein WLED-Gerät ist mit einer PIN für die Einstellungen gesperrt. Entsperre es in den Einstellungen von WLED und versuch es dann noch einmal.",
      uploadFailed: "{file} konnte nicht auf dein WLED-Gerät übertragen werden. Prüfe die Verbindung und versuch es noch einmal.",
      restored: "Dein WLED-Gerät hat die neuen Presets nicht behalten, darum wurden die alten zurückgespielt.",
      notRestored: "Die Presets deines WLED-Geräts sind womöglich beschädigt. Speichere deine alten Presets und stelle sie in WLED unter Security & Updates wieder her.",
      packUnreadable: "Das Paket konnte nicht gelesen werden. Lade die Seite neu und versuch es noch einmal.",
    },
  },
  link: {
    label: "Link",
    placeholder: "http://wled-device.local/win/PL=1",
    mixedContent: "Ein Link, der mit http:// beginnt, funktioniert im eigenen Netzwerk, aber ein Browser kann ihn als Mixed Content blockieren.",
  },
  api: {
    endpointLabel: "API-Endpunkt",
    endpointPlaceholder: "http://wled-device.local/json",
  },
  errors: {
    linkScheme: "Der Link muss mit http:// oder https:// beginnen",
    presetFirst: "Wähle zuerst ein Preset.",
    jsonInvalid: "Das ist kein gültiges JSON.",
    address: "Gib die WLED-Adresse ein.",
  },
  deleteAll: {
    title: { one: "Den Effekt löschen?", other: "Alle {count} Effekte löschen?" },
    body: "Sie werden dauerhaft gelöscht. Dies kann nicht rückgängig gemacht werden.",
  },
  notifications: {
    // The site's own word for a configuration is Konfiguration (account.removeAccount.loseItems.boards).
    configNotLoaded: "Konfiguration nicht geladen",
    needsTrigger: "Gib mindestens einen Trigger an",
    needsUrl: "Gib eine URL an",
    jsonInvalid: "JSON ist ungültig",
    added: "Effekt hinzugefügt",
    updated: "Effekt aktualisiert",
    removed: "Effekt entfernt",
    sorted: "Die WLED-Effekte wurden nach ihren Triggern sortiert",
    allDeleted: { one: "Der WLED-Effekt wurde gelöscht", other: "Alle {count} WLED-Effekte wurden gelöscht" },
    notSent: "Der Effekt ist nicht angekommen. Prüfe seine Adresse und ob dieses Gerät im selben Netzwerk wie dein WLED ist.",
    // As device.permissionDenied says it, on the tab. Dein WLED is the tab's name (tabs.device): two words, so unquoted (glossary § 7).
    notSentBlocked: "Der Effekt ist nicht angekommen: Chrome hält diese Seite von den Geräten in deinem lokalen Netzwerk fern. Wie du es erlaubst, steht im Reiter Dein WLED.",
  },
} satisfies Translation<typeof en>;
