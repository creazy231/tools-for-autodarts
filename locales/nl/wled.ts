import type en from "../en/wled";
import type { Translation } from "../../utils/i18n/types";

export default {
  // Shorter than the English: the card's text sits in a column of two thirds of a card of fixed height.
  card: "WLED-effecten of links afspelen bij gameon, takeout en een gewonnen wedstrijd.",
  imageAlt: "WLED-effecten",
  // The last two are what a screen reader says after the label of Je WLED for its dot.
  tabs: {
    effects: "Effecten",
    packs: "Animatiepakketten",
    device: "Je WLED",
    options: "Opties",
    deviceOk: "antwoordt",
    deviceWarn: "even controleren",
  },
  device: {
    // Which of the strip's segments the effects play on: WLED's own word for a part of the LEDs.
    segments: {
      label: "Segmenten",
      unnamed: "Segment {n}",
      hintPicked: "Effecten spelen alleen op de segmenten die hier zijn aangevinkt, de andere blijven zoals ze zijn. Dat geldt niet voor WLED-presets en voor effecten waarvan de link of JSON zelf segmenten noemt.",
      hintNone: "Geen aangevinkt: effecten spelen op de segmenten die in je WLED zijn aangevinkt.",
    },
    intro: "Typ het adres één keer: nieuwe effecten, de starterset en de animatiepakketten gebruiken het.",
    label: "Adres",
    // The same word as the English and a word of the language, as the effect dialog's Test.
    test: "Test",
    reading: "Je WLED wordt gezocht…",
    found: "{name} · WLED {version} · {size}",
    leds: { one: "{count} led", other: "{count} leds" },
    unreachable: "Er gaf niets antwoord op {address}. Staat je WLED aan en zit het op hetzelfde netwerk als dit apparaat?",
    notWled: "{address} gaf antwoord, maar niet als WLED.",
    sent: "Verzonden: je verlichting zou even moeten knipperen.",
    notSent: "De test is niet aangekomen. Controleer het adres, en of dit apparaat op hetzelfde netwerk zit als je WLED.",
    // Chrome's Dutch: "Site-instellingen", "Lokaal netwerk", "Toestaan", and its prompt's line.
    permissionDenied: "Chrome geeft deze pagina geen toegang tot de apparaten in je lokale netwerk. Sta het toe: het pictogram links in de adresbalk › Site-instellingen › Lokaal netwerk › Toestaan, en laad de pagina daarna opnieuw.",
    permissionPrompt: "Chrome vraagt je of play.autodarts.com 'Toegang tot andere apparaten in je lokale netwerk' mag krijgen. Sta het toe, anders blijft je verlichting donker.",
    move: { one: "{count} effect gaat nog naar {from}.", other: "{count} effecten gaan nog naar {from}." },
    moveButton: "Naar {to} verplaatsen",
    moved: { one: "{count} effect gaat nu naar {to}.", other: "{count} effecten gaan nu naar {to}." },
    next: "Kies daarna je effecten onder {effects}: de starterset maakt er met één klik zes, of voeg een animatiepakket toe voor een matrix.",
  },
  onlyOnce: {
    title: "Een lopend effect niet opnieuw starten",
    description: "Een effect dat al actief is, wordt niet nog eens verzonden, zodat de verlichting niet opnieuw begint.",
  },
  brightness: {
    title: "Helderheid tijdens het spel",
    description: "De helderheid voor elk effect dat er zelf geen heeft, zodat het licht op het board van effect tot effect gelijk blijft: een lichtwissel kan er voor de camera's van het board uitzien als het uittrekken van de darts. In het venster van een effect kun je een andere instellen, bijvoorbeeld voor een overwinning; een URL-effect blijft zoals je het hebt ingetypt.",
  },
  keepTurnEffect: {
    title: "Het effect van de speler tussen de darts vasthouden",
    description: "Een dart zonder eigen effect haalt het effect terug waarmee de beurt begon, zoals dat van de speler, in plaats van gameon.",
  },
  gameModes: {
    description: "De spellen waarin WLED oplicht. Lobby- en toernooi-effecten worden in elk spel afgespeeld.",
    intro: "WLED licht alleen op in de spellen die hier aan staan.",
  },
  setup: {
    title: "Je WLED heeft nog geen adres.",
    body: "Nieuwe effecten, de starterset en de animatiepakketten gebruiken het.",
    // The site's own word for setting something up (onboarding.step5.setUp: LENS instellen).
    button: "Instellen",
  },
  moments: {
    title: "Belangrijke momenten",
    titleIn: "Belangrijke momenten in {set}",
    // The site's word for setting a winner (tournaments.bracket.host.toast.setWinnerFailed: ingesteld), as set says it.
    count: "{set} van {total} ingesteld",
    more: "+{count}",
    rest: {
      title: "Basislicht",
      description: "Tijdens het gewone spel: aan het begin van elke beurt en na elke dart zonder eigen effect. Na effecten met een duur komt het terug.",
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
      title: "Wedstrijd gewonnen",
    },
    takeout: {
      // The board's own word for its status, as the feature names keep it (glossary § 6).
      title: "Takeout",
      description: "Terwijl de darts worden verwijderd. Dat breekt het effect van een overwinning af.",
    },
    after: {
      title: "Na de wedstrijd",
      description: "Wanneer je de wedstrijd verlaat.",
    },
    // The site's word for setting a winner (tournaments.bracket.host.toast.setWinnerFailed: ingesteld).
    set: "Instellen",
    tile: {
      set: "{moment}: een effect instellen",
      edit: "{moment}: {name} bewerken",
      show: { one: "{moment}: {count} effect in de lijst tonen", other: "{moment}: {count} effecten in de lijst tonen" },
    },
    noRest: "Zonder basislicht blijft elk effect aan tot het volgende.",
  },
  priority: {
    description: "Welk effect wint als er meerdere passen.",
    intro: "WLED toont het effect van de hoogste trigger in deze lijst waarvoor er een is.",
  },
  list: {
    title: "Effecten",
    searchPlaceholder: "Effecten zoeken op naam, trigger of adres",
    emptyTitle: "Nog geen effecten",
    emptyText: "Voeg een effect toe voor elk moment dat je verlichting moet laten zien, of importeer er een lijst van.",
    untitled: "Naamloos effect",
    send: "Dit effect verzenden",
    preset: "Preset {n} · {url}",
    api: "JSON-API · {url}",
    // Numbers and units as in English (§ 7 of the glossary).
    duration: "{n} s",
    // As the dialog's field says it (dialog.length: Speelt minstens).
    length: "minstens {n} s",
    brightness: "Helderheid {n} %",
  },
  add: {
    packs: {
      label: "Animatiepakketten",
      hint: "Kant-en-klare animaties voor LED-matrixen",
    },
    effect: {
      label: "Nieuw effect",
      hint: "Kleur & effect, een preset, een link of een JSON-API-aanroep",
    },
    csv: {
      label: "CSV importeren",
      hint: "Meerdere effecten tegelijk, één per regel",
    },
  },
  starter: {
    // One word, as effectenset (glossary, the libraries' sets).
    label: "Starterset",
    // An effectenset, the feature's word in front, so it isn't read as a darts set (glossary, the libraries' sets).
    hint: "Een kant-en-klare effectenset voor ringen en strips: basislicht, 180, bust en overwinningen",
    setName: "Starterset",
    // The key moments' names (moments.*.title).
    names: {
      rest: "Basislicht",
      max: "180",
      // The site's own word (game121.bust).
      bust: "Bust",
      leg: "Leg gewonnen",
      match: "Wedstrijd gewonnen",
      after: "Na de wedstrijd",
    },
    // Je WLED is the tab's name (tabs.device): two words, so unquoted (glossary § 7), as in notifications.notSentBlocked.
    needsDevice: "Typ eerst het adres in onder Je WLED.",
    // To create a set is the site's maken (glossary, the libraries' sets).
    unreachable: "Er gaf niets antwoord op {address}, dus de starterset kon niet worden gemaakt.",
    addedPlaying: "De starterset staat klaar en speelt vanaf nu.",
    // The button's label (library.sets.use) has three words, so it is quoted (glossary § 7); "druk op" as the site's
    // "druk op OK" (lens.story.chapters.editDart.description).
    addedWaiting: "De starterset staat klaar. Druk op 'Deze set gebruiken' om hem af te spelen.",
    // Its card is the WLED card in the settings, with its switch: aanzetten, as gameModes.intro says aan staan.
    addedOff: "De starterset staat klaar. Zet WLED aan op zijn kaart om hem af te spelen.",
    addedOffWaiting: "De starterset staat klaar. Druk op 'Deze set gebruiken' en zet WLED aan op zijn kaart om hem af te spelen.",
  },
  menu: {
    sort: {
      label: "Sorteren op trigger",
      hint: "Zet de lijst in triggervolgorde",
    },
  },
  csv: {
    title: "Effecten importeren uit CSV",
    intro: "Eén effect per regel, de velden gescheiden door puntkomma's, in een van deze vormen:",
    example: "gameon;URL;http://wled-device.local/win/PL=1;gameon",
    button: "Importeren",
    errors: {
      fields: "Regel '{line}' heeft een naam, URL en trigger nodig",
      type: "Regel '{line}': ongeldig type. Kies 'URL', 'PRESET' of 'API'",
      url: "Regel '{line}': de URL moet met http:// of https:// beginnen",
      duration: "Regel '{line}': een duur schrijf je als d: gevolgd door het aantal seconden, bijvoorbeeld d:5",
      length: "Regel '{line}': een lengte schrijf je als l: gevolgd door het aantal seconden, bijvoorbeeld l:3.1",
      brightness: "Regel '{line}': een helderheid schrijf je als b: gevolgd door hele procenten tot 100, bijvoorbeeld b:40",
    },
    imported: { one: "{count} effect geïmporteerd", other: "{count} effecten geïmporteerd" },
  },
  dialog: {
    addTitle: "Nieuw effect",
    editTitle: "Effect bewerken",
    nameLabel: "Naam",
    namePlaceholder: "Optioneel: getoond in de lijst",
    typeLabel: "Type",
    // The same word as the English and a word of the language: the footer holds three buttons, and a phone's row is narrow.
    test: "Test",
    // Shorter than "Effect toevoegen": the footer holds three buttons, and a phone's row is narrow.
    addButton: "Toevoegen",
    duration: "Duur",
    durationHint: "Bij 0 loopt het effect tot het volgende. Anders komt daarna het basislicht terug.",
    durationNoRest: "Deze effectenset heeft geen basislicht (gameon), dus er komt daarna niets terug.",
    // An effect plays (speelt), as the site plays animations (afspelen); a run of an animation is a doorloop.
    length: "Speelt minstens",
    lengthHint: "Bij 0 start het volgende effect meteen. Anders wacht het tot dit effect zo lang heeft gespeeld, bijvoorbeeld één doorloop van zijn animatie.",
    brightness: "Helderheid",
    brightnessHint: "Bij 0 geldt de helderheid uit de opties, nu {n} %.",
    brightnessHintOff: "Bij 0 wordt er geen verzonden, dus het licht blijft zo helder als bij het effect ervoor. Zet voor een vaste helderheid 'Helderheid tijdens het spel' aan bij de opties.",
  },
  type: {
    options: {
      look: "Kleur & effect",
      preset: "Preset",
      url: "URL",
      api: "JSON-API",
    },
    hints: {
      // Not verb-first with "Laat …", which reads as an order (glossary, WLED strips).
      look: "Geeft je WLED een kleur, met een van zijn eigen effecten. Geen preset nodig.",
      preset: "Speelt een preset af die op je WLED-apparaat is opgeslagen, gekozen uit de lijst van het apparaat zelf.",
      url: "Roept een link aan: een WLED-API-aanroep zoals /win/PL=1, of iets heel anders. <code>{player}</code> daarin wordt de naam van de speler die aan de beurt is, en <code>{player_ascii}</code> dezelfde naam in gewone letters.",
      api: "Stuurt een JSON-body naar het /json-eindpunt van WLED. <code>{player}</code> daarin wordt de naam van de speler die aan de beurt is, en <code>{player_ascii}</code> dezelfde naam in gewone letters, die het lettertype van een matrix kan tekenen.",
    },
  },
  samplePlayer: "Speler",
  address: {
    label: "WLED-adres",
    placeholder: "wled-device.local of 192.168.0.69",
    mixedContent: "Een adres dat met http:// begint, werkt in je eigen netwerk, maar een browser kan het blokkeren als mixed content.",
  },
  look: {
    // The same word as the English.
    effect: "Effect",
    color: "Kleur",
    otherColor: "Andere kleur",
    palette: "Palet",
    // As Colors' Default pair (glossary § 5).
    defaultPalette: "Standaard",
    paletteNumber: "Palet {n}",
    // As the text-to-speech dialog's speed (library.tts.speed).
    speed: "Snelheid",
    intensity: "Intensiteit",
    fallback: "Je WLED kon niet worden gelezen, dus alleen de basiseffecten zijn beschikbaar.",
    swatches: {
      warmWhite: "Warm wit",
      white: "Wit",
      red: "Rood",
      orange: "Oranje",
      yellow: "Geel",
      green: "Groen",
      cyan: "Cyaan",
      blue: "Blauw",
      purple: "Paars",
      pink: "Roze",
    },
  },
  preset: {
    label: "Preset",
    hint: "Wordt uit de presets.json van het apparaat gelezen zodra je het adres hebt ingevoerd.",
    typeAddress: "Voer eerst het adres in",
    readFailed: "Kon de presets niet van het apparaat lezen",
    pick: "Selecteer een preset",
  },
  preview: {
    title: "Voorbeeld",
    alt: "Voorbeeld van preset {preset} op {address}",
    name: "{name} · preset {preset}",
    unnamed: "Preset {preset}",
    loading: "De preset wordt van je WLED-apparaat gelezen…",
    unreachable: "Je WLED-apparaat op {address} gaf geen antwoord, dus er is geen voorbeeld.",
    unreachableShort: "{address} gaf geen antwoord",
    missing: "Je WLED-apparaat heeft geen preset {preset}.",
    effects: "{effects}: dit berekent WLED zelf, dus het is alleen in de verlichting te zien.",
    ownEffect: "Deze preset berekent WLED zelf, dus hij is alleen in de verlichting te zien.",
    empty: "Preset {preset} verandert niets wat te laten zien is.",
  },
  packs: {
    intro: "Kant-en-klare animaties voor LED-matrixen, direct op je WLED-apparaat: een heel pakket als eigen effectenset, of losse in je sets.",
    dialog: {
      title: "Animatiepakketten",
    },
    device: {
      hint: "Typ het adres van je WLED-apparaat om animaties toe te voegen.",
      reading: "Je WLED-apparaat wordt gezocht…",
      found: "{address} · {name} · WLED {version} · {size} · {free} kB vrij",
      foundNoRoom: "{address} · {name} · WLED {version} · {size}",
      unreachable: "Er gaf niets antwoord op {address}. Staat je WLED-apparaat aan en zit het op dit netwerk?",
      notWled: "{address} gaf antwoord, maar niet als WLED.",
      strip: {
        one: "{address} stuurt een strip met {count} led aan. De pakketten zijn voor LED-matrixen.",
        other: "{address} stuurt een strip met {count} leds aan. De pakketten zijn voor LED-matrixen.",
      },
      change: "Wijzigen",
    },
    card: {
      count: { one: "{count} animatie", other: "{count} animaties" },
      size: "Grootte",
      add: "Alles toevoegen",
      update: "Bijwerken",
      fits: "Gemaakt voor je WLED-apparaat ({size})",
      misfit: "Gemaakt voor {size}. Je WLED-apparaat is {device}.",
      added: "In je effectensets als {set}",
      newer: "Er is een nieuwere versie.",
      open: "Animaties bekijken",
      cover: "{pack} in {size}",
    },
    page: {
      back: "Alle pakketten",
      intro: "Voeg losse animaties toe aan de effectenset {set}, of allemaal als eigen effectenset.",
      noMatch: "Geen animatie heeft dat in de naam of de triggers.",
      addOne: "{name} toevoegen",
      adding: "Wordt op je WLED-apparaat gezet…",
      added: "Toegevoegd aan {set}",
      present: "Al in {set}",
    },
    otherSizes: "Wil je een pakket in een andere grootte, zoals 64 × 64? Vraag het op {discord}, op {github} of per {email}.",
    links: {
      email: "e-mail",
    },
    loadFailed: "De pakketten konden niet worden geladen. Laad de pagina opnieuw en probeer het nog eens.",
    install: {
      back: "Terug naar de pakketten",
      backTo: "Terug naar {pack}",
      summary: "Zet {files} animatiebestanden ({kb} kB) en {presets} presets op je WLED-apparaat op {address}, en voegt {effects} effecten in Tools toe als de effectenset {set}.",
      summaryUpdate: "Zet {files} animatiebestanden ({kb} kB) en {presets} presets opnieuw op je WLED-apparaat op {address}, en werkt de {effects} effecten van de effectenset {set} bij.",
      yours: "Je eigen presets blijven zoals ze zijn. Presets van een eerdere installatie van dit pakket worden bijgewerkt.",
      start: "Op mijn WLED zetten",
      steps: {
        read: "Je WLED-apparaat wordt gelezen…",
        upload: "De animaties gaan naar je WLED-apparaat: {done} van {count}",
        save: "De presets worden opgeslagen…",
        check: "Controleren…",
      },
      keepOpen: "Houd dit tabblad open tot het klaar is.",
      done: {
        one: "{pack} staat op je WLED-apparaat, en het effect staat in de effectenset {set}.",
        other: "{pack} staat op je WLED-apparaat, en de {count} effecten staan in de effectenset {set}.",
      },
      plays: "De set speelt vanaf nu.",
      waits: "De set die speelt is nog steeds {set}.",
      close: "Klaar",
      retry: "Opnieuw proberen",
      saveBackup: "Oude presets opslaan",
    },
    errors: {
      unreachable: "Je WLED-apparaat op {address} gaf geen antwoord. Staat het aan en zit het op dit netwerk?",
      notWled: "{address} is geen WLED-apparaat.",
      notMatrix: "Je WLED-apparaat stuurt een strip aan. De pakketten zijn voor LED-matrixen.",
      effectMissing: "Je WLED-apparaat heeft geen {effect}-effect, en dat heeft het pakket nodig. Daarvoor is WLED 16 of nieuwer op een ESP32 nodig.",
      presetsUnreadable: "De presets.json van je WLED-apparaat is niet te lezen, dus er is niets veranderd.",
      noSlots: "Het pakket heeft {needed} vrije presetnummers nodig, en je WLED-apparaat heeft er {free}.",
      noRoom: "Het pakket heeft {needed} kB nodig, en je WLED-apparaat heeft {free} kB vrij. Verwijder bestanden die je niet nodig hebt in de bestandseditor van WLED ({address}/edit).",
      locked: "Je WLED-apparaat is vergrendeld met een pincode voor de instellingen. Ontgrendel het in de instellingen van WLED en probeer het dan opnieuw.",
      uploadFailed: "{file} kon niet op je WLED-apparaat worden gezet. Controleer de verbinding en probeer het opnieuw.",
      restored: "Je WLED-apparaat heeft de nieuwe presets niet bewaard, dus de oude zijn teruggezet.",
      notRestored: "De presets van je WLED-apparaat zijn misschien beschadigd. Sla je oude presets op en zet ze in WLED terug onder Security & Updates.",
      packUnreadable: "Het pakket kon niet worden gelezen. Laad de pagina opnieuw en probeer het nog eens.",
    },
  },
  link: {
    label: "Link",
    placeholder: "http://wled-device.local/win/PL=1",
    mixedContent: "Een link die met http:// begint, werkt in je eigen netwerk, maar een browser kan hem blokkeren als mixed content.",
  },
  api: {
    endpointLabel: "API-eindpunt",
    endpointPlaceholder: "http://wled-device.local/json",
  },
  errors: {
    linkScheme: "De link moet met http:// of https:// beginnen",
    presetFirst: "Selecteer eerst een preset.",
    jsonInvalid: "Dit is geen geldige JSON.",
    address: "Voer het WLED-adres in.",
  },
  deleteAll: {
    title: { one: "Het effect verwijderen?", other: "Alle {count} effecten verwijderen?" },
    body: "Ze worden definitief verwijderd. Dit kan niet ongedaan worden gemaakt.",
  },
  notifications: {
    // The site's own word for a configuration is configuratie (account.removeAccount.loseItems.boards).
    configNotLoaded: "Configuratie niet geladen",
    needsTrigger: "Geef minstens één trigger op",
    needsUrl: "Geef een URL op",
    jsonInvalid: "JSON is ongeldig",
    added: "Effect toegevoegd",
    updated: "Effect bijgewerkt",
    removed: "Effect verwijderd",
    sorted: "De WLED-effecten zijn op hun triggers gesorteerd",
    allDeleted: { one: "Het WLED-effect is verwijderd", other: "Alle {count} WLED-effecten zijn verwijderd" },
    notSent: "Het effect is niet aangekomen. Controleer het adres ervan, en of dit apparaat op hetzelfde netwerk zit als je WLED.",
    // As device.permissionDenied says it, on the tab. Je WLED is the tab's name (tabs.device): two words, so unquoted (glossary § 7).
    notSentBlocked: "Het effect is niet aangekomen: Chrome geeft deze pagina geen toegang tot de apparaten in je lokale netwerk. Hoe je het toestaat, staat op het tabblad Je WLED.",
  },
} satisfies Translation<typeof en>;
