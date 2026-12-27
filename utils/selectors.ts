/**
 * Central registry of every selector that targets the AUTODARTS page DOM.
 *
 * Why this exists
 * ---------------
 * autodarts.com was rebuilt (v1 Chakra UI -> v2 Tailwind + shadcn/ui), and the
 * rebuild now serves from play.autodarts.com. v1 survives at
 * play-v1.autodarts.com but is not a host this extension claims.
 * Before this module the ~97 site-facing selectors were inline literals spread
 * across ~30 files, many of them structural chains like
 *   #root > div > div:nth-of-type(2) > div > div:nth-of-type(2) > ... > tbody > tr
 * which cannot survive a redesign. Centralising them turns the migration from an
 * archaeology dig into a one-file remap.
 *
 * How to use
 * ----------
 * Every entry is an ORDERED list of candidates, v2 first, v1 last:
 *
 *   waitForElement(SELECTORS.app.contentRoot)   // takes string[] natively
 *   qs(SELECTORS.lobby.playerRows)              // querySelector with fallback
 *   qsa(SELECTORS.lobby.playerRows)             // querySelectorAll with fallback
 *
 * Keeping both versions in one list meant a single build worked on the old and
 * new site during the transition. That is over - the extension only loads on
 * v2 now - so the trailing candidates are dead weight and can be deleted as
 * each entry is revisited. No call site changes.
 *
 * Prefer stable anchors when filling in v2 entries, in this order:
 *   1. [data-slot="..."]   - shadcn/ui marks every primitive with one
 *   2. semantic #id        - v2 uses real ids (#emailOrUsername), not React noise
 *   3. [aria-label], [role]
 *   4. text content        - via waitForElementWithTextContent
 *   5. structural chains   - last resort; these are what broke in the first place
 *
 * Do NOT anchor on:
 *   - .chakra-*  : gone in v2
 *   - .css-*     : Emotion hashes, regenerated on every build
 *   - #base-ui-_r_6_ / #_r_h_ : Base UI generates these per render
 *
 * TODO markers below are entries whose v2 equivalent is not yet known. Most are
 * on the in-match screen, which needs a live match to inspect. Fill them in as
 * each feature is migrated - see docs/v2-migration-map.md.
 */

/** Ordered selector candidates. First one that matches wins. */
export type SelectorSet = string[];

export type SiteVersion = "v1" | "v2";

/**
 * Which version of the site are we on?
 *
 * Detection is by rendered markup, never hostname. v2 has taken over
 * play.autodarts.com — the old `play-v2` subdomain is a 301 to it — so the
 * hostname no longer distinguishes anything, and the check that read it used to
 * answer "v1" for the live v2 site.
 *
 * Only Chakra can still say "v1", which the extension never sees in the wild:
 * it does not load on play-v1.autodarts.com, where the old site now lives. The
 * branch is kept for the archived v1 captures the picker tooling replays.
 */
export function detectSiteVersion(): SiteVersion {
  // shadcn/ui stamps data-slot on every primitive; Chakra never emits it.
  if (document.querySelector("[data-slot]")) return "v2";
  if (document.querySelector("[class*='chakra-']")) return "v1";
  return "v2";
}

// ---------------------------------------------------------------- query helpers

/** querySelector across an ordered candidate list. */
export function qs<T extends Element = HTMLElement>(
  set: SelectorSet,
  root: ParentNode = document,
): T | null {
  for (const selector of set) {
    const el = root.querySelector<T>(selector);
    if (el) return el;
  }
  return null;
}

/**
 * querySelectorAll across an ordered candidate list.
 * Returns the matches for the FIRST candidate that matches anything, so v1 and
 * v2 results are never mixed together.
 */
export function qsa<T extends Element = HTMLElement>(
  set: SelectorSet,
  root: ParentNode = document,
): T[] {
  for (const selector of set) {
    const els = root.querySelectorAll<T>(selector);
    if (els.length) return Array.from(els);
  }
  return [];
}

/** True when any candidate matches. */
export function exists(set: SelectorSet, root: ParentNode = document): boolean {
  return qs(set, root) !== null;
}

/**
 * A candidate list as one selector, for stylesheets.
 *
 * A rule cannot try candidates in turn the way {@link qs} does, and taking the
 * first one — `set[0]` — pins the rule to whichever layout that candidate
 * happens to name. `:is()` matches any of them, which is what a stylesheet that
 * has to hold across the site's three match layouts needs.
 */
export function anyOf(set: SelectorSet): string {
  return `:is(${set.join(", ")})`;
}

/**
 * querySelectorAll for a set that is supposed to return one element per thing,
 * where the caller knows how many things there are.
 *
 * {@link qsa} takes the first candidate that matches anything, which is right
 * when a candidate either fits the page or does not. It is wrong when a
 * candidate can match the right kind of element and still be the wrong set —
 * {@link SELECTORS.match.playerCard} has three, one per match layout, and in
 * the layout the site is actually drawing the other two match a card each
 * without matching a card *per player*. Taking the first non-empty answer there
 * lines player 2 up against player 3's card, which is how the winner's ring
 * came to be drawn around somebody else.
 *
 * So the count is part of the query: a candidate that does not return exactly
 * `count` elements did not answer the question that was asked. Returning
 * nothing when none of them do is deliberate — drawing on the wrong player is
 * worse than drawing on none, and it is the failure the caller can see.
 */
export function qsaCount<T extends Element = HTMLElement>(
  set: SelectorSet,
  count: number,
  root: ParentNode = document,
): T[] {
  for (const selector of set) {
    const els = root.querySelectorAll<T>(selector);
    if (els.length === count) return Array.from(els);
  }
  return [];
}

/**
 * querySelectorAll narrowed to elements whose trimmed text is one of `texts`.
 *
 * For the handful of v2 controls that carry no data-slot, id or aria-label of
 * their own — Start Game is the notable one. Comparison is case-insensitive,
 * but this is still the one kind of selector a language switch breaks, so reach
 * for it only when the markup offers nothing better.
 */
export function qsaText<T extends Element = HTMLElement>(
  set: SelectorSet,
  texts: SelectorSet,
  root: ParentNode = document,
): T[] {
  const wanted = texts.map(t => t.toLowerCase());
  return qsa<T>(set, root).filter(el => wanted.includes((el.textContent ?? "").trim().toLowerCase()));
}

/** First match of {@link qsaText}. */
export function qsText<T extends Element = HTMLElement>(
  set: SelectorSet,
  texts: SelectorSet,
  root: ParentNode = document,
): T | null {
  return qsaText<T>(set, texts, root)[0] ?? null;
}

// -------------------------------------------------------------------- registry

export const SELECTORS = {
  /** App shell — present on every page. */
  app: {
    root: [ "#root" ],
    /**
     * The scrolling content area, where the settings overlay mounts.
     *
     * The site draws one `main`, but it is not the only one on the page.
     * Userscripts hang their own windows off `body`, and FankiDarts keeps a
     * hidden settings dialog there with a `main` inside, in place from the
     * moment the body exists. A bare `main` found that one whenever the site
     * had not drawn its shell yet — a slow load was enough — and the overlay
     * then mounted inside FankiDarts' dialog: the page went blank and the
     * settings turned up in the other script's window. `#root` is the site's
     * React root, so this names the site's own and waits for it.
     *
     * The previous anchor, `#root > div > div:nth-of-type(2)`, resolves on v2
     * to an empty zero-height trailing div — so the overlay mounted in the
     * wrong place and the hide-page-content logic hid nothing.
     */
    contentRoot: [ "#root main", "#root [role='main']" ],
    /**
     * The main navigation. Structure first: the aria-label is a `t()` string
     * the language switcher rewrites, so it can only ever be a fallback.
     */
    navigation: [
      "[data-slot='navigation']",
      "header nav",
      "nav[aria-label='Main navigation']",
      "#root .navigation",
    ],
    /**
     * Hook autodarts v1 emits specifically so extensions can inject into the
     * user menu. NOT present on any captured v2 page — see the migration map;
     * this is worth raising with the autodarts team rather than working around.
     */
    userMenuExtra: [ ".ad-ext-user-menu-extra" ],
    /** Logged-in user's name. v1 emits an explicit hook class for this. */
    userName: [
      "[data-slot='avatar'] ~ * p",
      ".ad-ext-player-name",
    ],
    /**
     * The avatar button that opens the user drawer. The data-slot comes first
     * for the same reason as above: "Open user menu" is translated.
     */
    userMenuButton: [
      "header [data-slot='drawer-trigger']",
      "button[aria-label='Open user menu']",
      "button[aria-label='Open menu']",
    ],
    /** The bell. FontAwesome names the glyph it draws, which no translation touches. */
    notificationsButton: [
      "header button:has([data-icon='bell'])",
      "button[aria-label='Open notifications']",
    ],
  },

  /**
   * User drawer — the panel behind the avatar in the header.
   *
   * Ported to v2, so these carry no v1 candidates. Anchors are `data-slot`
   * (shadcn/ui stamps one on every primitive) and routes, both of which survive
   * class and layout changes. Do not add index-based selectors here: one extra
   * drawer entry would shift every index and silently retarget us.
   */
  drawer: {
    /** The `role="list"` wrapper holding every drawer entry. */
    itemGroup: [ "[data-slot='item-group']" ],
    /** Any entry in the drawer, link or button. */
    item: [ "[data-slot='item']" ],
    /** Entries that navigate — these come before the action buttons. */
    linkItems: [ "a[data-slot='item']" ],
    /** We insert directly after this one. */
    legalItem: [ "a[data-slot='item'][href='/legal']" ],
    /** Icon slot within an entry. */
    itemMedia: [ "[data-slot='item-media']" ],
    /** Entry label. */
    itemTitle: [ "[data-slot='item-title']" ],
    /** Optional subtitle (the Upgrade entry has one). */
    itemDescription: [ "[data-slot='item-description']" ],
    /** Opens the drawer. */
    trigger: [ "[data-slot='drawer-trigger']", "button[aria-label='Open user menu']" ],
  },

  /** Lobby detail — entrypoints/lobby.content. */
  lobby: {
    /**
     * The site's own Shuffle button, in the "Players" card header.
     *
     * The site's only button that is a direct child of a card header on the
     * lobby page. Tools puts copies of it before it in the same header (Invite
     * a team, Discord Webhooks' button), so the shuffle glyph tells it apart,
     * and failing that, the id each copy has and Shuffle doesn't. Matching a
     * copy made Teams put Invite a team back on every frame, which restarted
     * its hover. Text is not usable: the site ships a language switcher, so
     * "Shuffle" and "Players" are not stable anchors.
     */
    shuffleButton: [
      "[data-slot='card-header'] > button[data-slot='button']:has([data-icon='shuffle'])",
      "[data-slot='card-header'] > button[data-slot='button']:not([id])",
    ],

    /**
     * The header row that button lives in — also the lobby's "am I rendered
     * yet" signal. The v2 lobby has no h1/h2/h3 at all, so the old
     * `waitForElementWithTextContent("h2", "Lobby")` gate never resolved.
     */
    playersCardHeader: [ "[data-slot='card-header']:has(> button[data-slot='button'])" ],
    /** The Players card itself: Online Teams' invitation goes before it. */
    playersCard: [ "[data-slot='card']:has(> [data-slot='card-header'] > button[data-slot='button'])" ],

    /**
     * The site's own "Share lobby QR code" button, in the top right corner.
     *
     * Anchored on the data-slot plus the FontAwesome glyph name rather than the
     * aria-label, which the language switcher rewrites.
     */
    siteQrButton: [
      "button[data-slot='popover-trigger']:has([data-icon='qrcode'])",
      "button[aria-label='Share lobby QR code']",
    ],

    /** Body of that same card — the player rows, then Add Player / Add Bot. */
    playersCardContent: [
      "[data-slot='card']:has(> [data-slot='card-header'] > button[data-slot='button']) > [data-slot='card-content']",
    ],

    /**
     * The Start Game button at the foot of the lobby.
     *
     * It carries no id, aria-label or data-slot beyond the generic `button`,
     * and its label is the wrong anchor twice over: the language switcher
     * rewrites it, and it changes with the lobby's state — "Needs at least 2
     * players", "Waiting for players..." and "Start Game" are all the same
     * element. What does not change is where it sits: alone in the `max-w-80`
     * box the site wraps it in to centre it, as the one full-width 48px button
     * on the page. The site draws a `<p>` there instead for anyone who is not
     * the host, so no match is the right answer in somebody else's lobby.
     *
     * See entrypoints/lobby.content/start-game.ts, which tries these in order
     * and falls back to {@link startGameText}.
     */
    startGameButton: [
      "div.max-w-80 > button[data-slot='button']",
      "button[data-slot='button'].w-full.h-12",
    ],
    /** Any of the site's buttons, for the label fallback below. */
    anyButton: [ "button[data-slot='button']", "button" ],
    /**
     * Last resort, and the one anchor here that a language the list does not
     * know defeats. As of September 2026 the site registers English only — its
     * Deutsch setting is offered but falls back to these strings — so the
     * German entry is a guess at what it will say, kept because it costs
     * nothing.
     */
    startGameText: [ "Start Game", "Spiel starten" ],

    /**
     * The player counter chip beside the "Players" title, e.g. "2/6".
     *
     * Digits and a slash, so reading a count out of it survives the language
     * switcher. Scoped to the players card header so the other cards' headers
     * cannot answer instead.
     */
    playerCountChip: [ "[data-slot='card-header']:has(> button[data-slot='button']) > span" ],

    /**
     * Rows in the lobby's player list.
     *
     * v2 renders each row as a drag-and-drop item; dnd-kit stamps
     * `aria-roledescription="sortable"` on the grab handle, which is the only
     * attribute in the row that is not a Tailwind class.
     */
    playerRows: [
      "[data-slot='card-content'] div:has(> [aria-roledescription='sortable'])",
      "#root > div > div:nth-of-type(2) > div > div:nth-of-type(2) > div:nth-of-type(2) > div:nth-of-type(2) table > tbody > tr",
    ],
    /** Player name within a lobby row (query relative to the row). */
    playerNameInRow: [
      "span.font-display",
      "td:nth-of-type(2) > span > div p",
    ],

    /**
     * Per-row controls, queried relative to a player row.
     *
     * The buttons carry no data-slot of their own beyond the generic `button`,
     * but FontAwesome stamps `data-icon` on the glyph it renders, which names
     * the action without depending on a class or a position.
     *
     * The 🌐 on a seat someone else hosts: the site's "play on my board"
     * (`setHostForIndex`), which pulls that seat onto this account's board.
     * Local Lobby presses it (utils/local-lobby-rows.ts); Online Teams hides
     * it on another account's team (lobby.content/teams.ts).
     */
    playerLinkButton: [ "button[data-slot='button']:has([data-icon='globe'])" ],
    playerRemoveButton: [ "button[data-slot='button']:has([data-icon='xmark'])" ],

    /**
     * Add Bot, which Add Team is a copy of, and Add Player for a redesign
     * that drops the robot. FontAwesome stamps `data-icon` on the glyph each
     * draws, which names them without their translated labels. Party games
     * draw Add Bot disabled; the copy is enabled on its own terms.
     */
    addBotButton: [ "[data-slot='card-content'] button[data-slot='button']:has([data-icon='robot'])" ],
    addPlayerButton: [ "[data-slot='card-content'] button[data-slot='button']:has([data-icon='plus'])" ],
    /**
     * The middle of a player row: its name tag, then the "Playing with …"
     * line, stacked on a phone and side by side from the expanded breakpoint
     * (relative to a row).
     */
    playerNameColumn: [ ":scope > div.flex-col.min-w-0", ":scope > div:has(span.font-display)" ],
    /**
     * The lobby page's switch cards: Autoscoring, measured 2026-09-30. A card
     * whose header holds a Base UI switch. Teams' switch cards (Online Teams,
     * the partner rule) copy it and go after it, so every card with an `adt-`
     * id is ours, not the site's (utils/lobby-switch-cards.ts).
     */
    switchCard: [ "main [data-slot='card']:not([id^='adt-']):has(> [data-slot='card-header'] [data-slot='switch'])" ],
    /**
     * The game's own card: where Teams' switch cards go when there's no switch
     * card. By its Edit settings gear, which only the host has, and failing
     * that by How to Play's info glyph, which everyone has.
     */
    gameCard: [
      "main [data-slot='card']:has(button [data-icon='gear'])",
      "main [data-slot='card']:has(button [data-icon='circle-info'])",
    ],
  },

  /**
   * New-lobby / game-mode screens — entrypoints/lobbynew.content.
   * Route moved: v1 /lobbies/new/<variant>  ->  v2 /play
   */
  lobbyNew: {
    settingsContainer: [
      // TODO(v2)
      "#root > div > div:nth-of-type(2)",
    ],
    variantCards: [
      "[data-slot='card']",
    ],
  },

  /**
   * Tournament detail — entrypoints/lobbynew.content/qr-code-tournament.ts,
   * and the ready-up that Sound FX and WLED go off on (utils/tournament-ready.ts).
   *
   * The invite dialog is the site's generic dialog, opened from the
   * participants card. Nothing inside it says what it is except its title,
   * which is translated, so the opener is the anchor: FontAwesome stamps
   * `data-icon` on the glyph it renders, and that button is the only one in
   * `main` drawn with a plus. In a local tournament the same button reads
   * "Add" and opens the same dialog with tabs, so it covers both.
   */
  tournament: {
    inviteButton: [ "main button[data-slot='button']:has([data-icon='plus'])" ],
    /** An open dialog of the site's, wherever Base UI has portalled it. */
    dialog: [ "[data-slot='dialog-content']", "[role='dialog']" ],
    dialogHeader: [ "[data-slot='dialog-header']" ],
    dialogTitle: [ "[data-slot='dialog-title']", "[role='dialog'] h2" ],
    /**
     * The invite dialog's title, for one that opened without the button being
     * seen pressed. English is what the site ships; the rest are guesses.
     */
    inviteDialogTitleText: [ "Invite friends", "Freunde einladen", "Nodig vrienden uit" ],
    /**
     * The Match Ready card's ready-up button — utils/tournament-ready.ts.
     * Nothing marks it but its label and the ready-up countdown it carries, so
     * these only narrow the search: the card first, then anywhere in `main`
     * for a redesign that stops drawing it as one. Both also match the card's
     * scoring device picker, which comes first, so every match has to be
     * looked at. Matchmaking has a Mark Ready button of its own, in a dialog
     * portalled outside `main`, and neither candidate reaches it.
     */
    readyUpButton: [ "#root main [data-slot='card'] button[data-slot='button']", "#root main button" ],
    /**
     * What that button says before it is pressed and after, in each language
     * the site ships: `tournaments.markReady.markReady` and `.cancelReady`, read
     * off its i18n chunk (en, de, nl) on 2026-09-24.
     */
    markReadyText: [ "Mark Ready", "Als bereit markieren", "Gereed melden" ],
    markUnreadyText: [ "Mark Unready", "Als nicht bereit markieren", "Gereedmelding intrekken" ],
  },

  /** The site's NameTag, wherever it draws one: in the lobby's rows and on the score cards. */
  nameTag: {
    /** The body that holds the name: the one div with the name as a direct child. */
    body: [ "div:has(> span.font-display)" ],
    /**
     * The body's own slanted ends, in its colour (`currentColor`): the one
     * before it, on a tag drawn without an avatar, and the one after it. A
     * badge after the body, such as a player's or bot's average ("25+"), ends
     * in a shape of its own colour, which these leave alone. (`:has()` can't
     * hold another `:has()`: the browser drops a rule that tries.)
     */
    start: [ "svg[data-slot='nametag-shape']:has(+ div > span.font-display)" ],
    end: [ "div:has(> span.font-display) + svg[data-slot='nametag-shape']" ],
  },

  /**
   * In-match screen — entrypoints/match.content, the largest feature surface.
   *
   * Entries still marked TODO(v2) are unverified: they belong to features that
   * have not been ported yet. The ones below them were filled in from a live
   * X01 match on the rebuilt site.
   */
  match: {
    /**
     * The square block holding the dartboard, or the board camera view when a
     * board is attached. This is what Animations covers in "board only" mode.
     *
     * v1's equivalent was `#ad-ext-turn`'s next sibling, narrowed to the
     * `.showAnimations` element the old site rendered around the board image.
     * The rebuilt match screen emits neither, so both anchors below are ours:
     * the site's own aria-label first, then the single square block in `main`,
     * which is the same element one level out.
     */
    boardArea: [
      "main [role='img'][aria-label='Dartboard']",
      "main div.aspect-square",
    ],

    /**
     * The dartboard itself — four stacked inline SVGs, not an image.
     *
     * Layer 0 is the segments, 1 and 2 the printed artwork, 3 the hit
     * highlight. Cloning the lot costs well under a millisecond, so Darts Zoom
     * takes a copy per dart rather than trying to be clever about layers.
     */
    board: [ "main [role='img'][aria-label='Dartboard']" ],
    /**
     * Every board the match screen draws, not just the first: the one in the
     * middle, and the magnified copy the site opens beside it while a dart is
     * aimed by touch on a screen narrower than its wide layout. One component
     * draws both, so Board Skins dresses both the same way.
     */
    anyBoard: [ "[role='img'][aria-label='Dartboard']" ],
    /**
     * A board's segments — a child of {@link anyBoard}, not a descendant.
     *
     * The only layer whose paths carry a `fill-opacity`: that is how the site
     * dims every segment but the ones a game is aiming at, down to 0.2 — the
     * games played at particular numbers do it, X01 never does. Missing while a
     * camera is showing, which draws a picture in its place.
     */
    boardSegments: [ "svg:has(> g > path[fill-opacity])" ],
    /**
     * A board's printed artwork: the maker's branding and the number ring,
     * again children of {@link anyBoard}. The number ring sits in a clipped
     * wrapper of its own when a game hides some of the numbers.
     *
     * `aria-hidden` is the anchor because it is what the site sets on exactly
     * these two and on nothing else — their viewBox differs from one board
     * design to the next. Anything drawing a `filter` is left out on purpose:
     * that is the layer holding the darts, and should the site ever mark it
     * aria-hidden too, the darts must stay.
     */
    boardArtwork: [
      "svg[aria-hidden='true']:not(:has(filter))",
      "div > svg[aria-hidden='true']:not(:has(filter))",
    ],

    /**
     * A flanking column beside the board — NOT one per player.
     *
     * The widest layout draws two of these whatever the player count, and
     * stacks the cards inside them: three players is two cards on the left and
     * one on the right. Use it to scope styling to the cards as a group; for
     * anything addressed to one player see {@link playerCard}.
     *
     * It is also where the stack is centred, which matters to anything taking
     * room out of the match area — see matchAreaStyles in zoom.ts.
     */
    playerColumn: [
      "main div.w-100",
      "main div:has(> div > div.rounded-t-2xl)",
    ],

    /**
     * One element per player, in the order of `match.players`.
     *
     * Query with {@link qsaCount}, passing the player count — the candidates
     * are three different layouts rather than three guesses at one, and only
     * the count says which of them the site is currently drawing:
     *
     *   wide     card wrappers stacked inside the two columns
     *   sidebar  a single 320px column of card faces
     *   top bar  a row of compact cells, above the active player's own card
     *
     * The first candidate is the only one whose overflow is visible, which is
     * what lets Winner Animation draw outside the card there and not in the
     * other two — see match.content/winner-animation.ts.
     *
     * The wrapper is named through the card face because it has no class of
     * its own worth trusting, and the face cannot be named structurally here:
     * `:has()` cannot be nested inside `:has()`, so that one keeps `min-h-36`
     * while the standalone candidates below name the face by what it contains.
     */
    playerCard: [
      "main div:has(> div > div.\\@container.min-h-36)",
      "main div.\\@container:has(span.font-display):has(div.font-number)",
      "main div.overflow-clip:not(.\\@container):has(span.font-display):has(div.font-number)",
    ],
    /**
     * The box whose height decides how big the board is drawn — the same
     * element in every layout the site has, and the only one that works.
     *
     * It is `position: absolute` and the board is sized from it, so pulling one
     * edge in shrinks the board and moves it off that edge. Its own child, the
     * flex box that centres the board, does not: shrink that and the square
     * simply overflows it, moving without getting any smaller.
     *
     * Named by the path down to the board rather than by class, since the
     * wide-screen layout reaches it through a grid and the narrow ones through
     * a flex column.
     */
    boardStage: [ "main div:has(> div.absolute.inset-0 > div > [role='img'][aria-label='Dartboard'])" ],

    /** The score card within a player column — the part that carries colour. */
    playerScoreCard: [ "div.rounded-t-2xl > div" ],

    /**
     * The coloured face of a card from {@link playerCard}, queried relative to
     * it, for anything positioned against the card's own box.
     *
     * In two of the three layouts the card already is its face and this finds
     * nothing, so every call site falls back to the card itself. In the widest
     * one the card is a wrapper around the face; the wrapper is not positioned
     * and does not clip, which is what lets Winner Animation draw outside it —
     * and exactly why a chip pinned to the card's inside edge cannot use it.
     *
     * Not {@link playerScoreCard}, which names the rounded corners: the site
     * rounds the top of the first card in a column and the bottom of the last,
     * so on a stack of three the middle card has neither.
     */
    playerCardFace: [ "div.\\@container" ],
    /**
     * The face of every player's score card, in whichever layout the site is
     * drawing — the element that carries the active player's gradient.
     *
     * For stylesheets, which cannot fall through a candidate list the way
     * {@link qs} does: joined with {@link anyOf}, one rule reaches the cards in
     * every layout at once. The type-scale features — Smaller Scores, Larger
     * Legs / Sets, Larger Player Names, Larger Player Match Data — used to hang
     * off {@link playerColumn} instead, and that column is drawn by the widest
     * layout alone. Below 1280px, where the site puts the cards in a sidebar,
     * none of them did anything at all.
     *
     * Not {@link playerCard}: its first candidate is the wide layout's wrapper
     * round the face, which carries no gradient of its own, so a rule keyed on
     * "the card without the gradient" would take the active player's wrapper
     * for an idle card.
     */
    scoreCard: [
      "main div.\\@container:has(span.font-display):has(div.font-number)",
      "main div.overflow-clip:not(.\\@container):has(span.font-display):has(div.font-number)",
    ],
    /** Whose turn it is: the site paints that one card with its gradient. */
    activePlayerCard: [ "main div[class*='bg-raspberry']" ],
    /**
     * Whatever marks whose turn it is. That is the card in every layout, the
     * cell of a 3+ player top bar, cricket's player cells, and the
     * active-player chip and status pill. The site paints all of them with
     * this one gradient and uses it for nothing else on the match screen, so
     * Colors recolours exactly these.
     *
     * The fallback is for a renamed gradient. It skips the site's variant
     * classes: `aria-pressed:bg-raspberry-…` sits on buttons that show it only
     * while pressed, and a bare substring match would paint them all the time.
     */
    activeHighlight: [
      ".bg-raspberry-slush-diagonal",
      "[class*='bg-raspberry']:not([class*=':bg-raspberry'])",
    ],
    /**
     * A score card at rest, as a class on its face. The site puts a gradient on
     * the active, busted and winning card, and tailwind-merge takes the resting
     * colour off whenever it does, so these two mean idle and nothing else.
     * black-60 is the sidebar and top-bar layouts'.
     */
    idleCard: [ ".bg-black-80", ".bg-black-60" ],
    /** Player name, relative to a card. */
    playerName: [ "span.font-display" ],
    /** A full score card: every layout's own cards, and the thrower's when stacked. The first of {@link scoreCard}. */
    fullScoreCard: [ "main div.\\@container:has(span.font-display):has(div.font-number)" ],
    /** A small cell of the stacked layout's top bar, with three or more players. The second of {@link scoreCard}. */
    smallScoreCard: [ "main div.overflow-clip:not(.\\@container):has(span.font-display):has(div.font-number)" ],
    /**
     * Cricket's player cell at the head of each column: `isolate overflow-hidden`
     * rather than the score cards' `overflow-clip`, with the name row as a
     * direct child (measured 2026-09-30). {@link scoreCard} does not reach it,
     * since cricket's points are not a `div.font-number`.
     */
    cricketPlayerCell: [ "main div.isolate.overflow-hidden.flex-col:has(> div.w-full span.font-display)" ],
    /**
     * The row a card's name tag sits in, relative to a card: the starter's dot,
     * the tag and a spacer on a full card, the tag alone in a small cell, and
     * in a cricket cell the tag one wrapper further in.
     */
    nameRow: [
      "div.w-full.flex.justify-center:has(> .isolate span.font-display)",
      "div.w-full.flex.justify-center:has(> div > .isolate span.font-display)",
      "div:has(> .isolate span.font-display)",
    ],
    /**
     * The padded row the turn bar's panel sits in, which the Teams pill goes
     * after: a `py-3` box round the panel in all three layouts (measured
     * 2026-09-30). Its parent is a plain block in each, so a box after it
     * takes its own line, and in the wide layout's grid it stays inside the
     * first row rather than becoming a row of its own.
     */
    turnBarRow: [
      "main div.py-3:has(> div.rounded-2xl > div > div.max-w-25)",
      "main div.py-3:has(> div.rounded-2xl > div.\\@container.font-number)",
    ],
    /**
     * The remaining score, relative to a card.
     *
     * Fixed height with `overflow-hidden`, so anything that grows the type here
     * has to grow the line box with it or the digits are clipped.
     */
    playerScore: [ "div.font-number.font-bold" ],
    /** Legs (or sets) won, the small boxed number beside the score. */
    playerLegsSets: [ "div.rounded-sm.size-8" ],
    /**
     * The "Leg 0.0 / Match 0.0" averages row, relative to a card.
     *
     * The site fits it to the card: a `w-full text-center` div holding an
     * inline-block span, onto which it writes a pixel font-size and shrinks it
     * until the row fits the card's width. Earlier builds drew the row as a
     * `hidden` div shown from a container width up, which the second candidate
     * still names — Larger Player Match Data matched nothing but that one for
     * a while, and so did nothing.
     */
    playerMatchData: [
      "div.w-full.text-center:has(> span > div.flex.gap-2)",
      "div.hidden:has(> div.flex.gap-2)",
    ],
    /** Per-player scoring history, under the score card. */
    chalkboard: [ "div.grid-rows-6" ],
    /**
     * The board's own Reset control, which clears a stuck takeout.
     *
     * Text is the only anchor, and no capture of the rebuilt match screen has
     * shown the button at all — so takeout.ts treats it as optional and reaches
     * for the site's keyboard shortcut instead: the match screen binds `R` to
     * the reset of the board being thrown at, which no translation touches.
     * See {@link boardResetKey}.
     */
    boardReset: [ "button" ],
    boardResetText: [ "Reset", "Zurücksetzen", "Resetten", "Réinitialiser" ],
    /**
     * The `KeyboardEvent.code` the match screen listens for to reset the board
     * of whoever is throwing. Its handler ignores keys typed into inputs and
     * buttons, so the event has to be dispatched on the document body.
     */
    boardResetKey: [ "KeyR" ],

    /** Every button on the match screen, for the text fallbacks below. */
    matchButtons: [ "main button", "button" ],

    /**
     * The action bar along the bottom of the match screen — undo and Next sit
     * in it, and the site fills it with a one-off `bg-[#042963]`.
     *
     * Anchored on being the rounded block whose grandchildren are buttons,
     * which is what separates it from the turn bar above the board; the site's
     * own colour is the last resort, being an arbitrary Tailwind value that a
     * palette change would rewrite.
     */
    actionBar: [
      "main div.rounded-2xl:has(> div > button[data-slot='button'])",
      "main div.rounded-2xl:has(button[data-slot='button'])",
      "main div[class*='bg-[#042963]']",
    ],
    /**
     * The action bar once a leg is won, as a class on the bar itself: the site
     * then draws the fill as a gradient layer of its own, inside a border that
     * spins through its brand gradient (`--control-bar-border-angle`).
     */
    actionBarHighlight: [ ".control-bar-gradient-border" ],

    /**
     * The primary action in the turn bar — "Next", which ends the current visit.
     *
     * The fill is not the anchor it was taken for: the camera and undo buttons
     * beside it carry the same `bg-blue-60`, and both come earlier in the
     * document, so a bare fill selector returns one of those instead. Next is
     * the only one of the three that is a label rather than a glyph, which is
     * what `:not(:has(svg))` separates out.
     *
     * Its caller tries the label first — see next-player-on-take-out-stuck.ts —
     * so this is the fallback for a language `nextButtonText` does not list.
     */
    nextButton: [
      "main button[data-slot='button'].bg-blue-60:not(:has(svg))",
      "main button.bg-blue-60:not(:has(svg))",
    ],
    nextButtonText: [ "Next", "Weiter", "Nächster", "Volgende" ],

    /**
     * Advances to the next leg once one is won.
     *
     * FontAwesome stamps `data-icon` on the glyph it renders, which names the
     * action without depending on the label — and the label is exactly what the
     * site's language switcher rewrites. The same icon carries the set button,
     * so this finds "Next Set" too.
     */
    nextLegButton: [
      "main button[data-slot='button']:has([data-icon='forward-step'])",
      "main button:has([data-icon='forward-step'])",
    ],
    nextLegButtonText: [ "Next Leg", "Nächstes Leg", "Volgende leg", "Next Set", "Nächstes Set" ],

    /**
     * The bar above the board: three dart slots then the turn total.
     * v1's equivalent was `#ad-ext-turn` and its `.ad-ext-turn-throw` children.
     *
     * `max-w-25` is the slot's size in the widest layout only; the sidebar and
     * top-bar layouts draw it `max-w-20`. The second candidate is the slot in
     * every layout: the site's Throw component is the one thing on the match
     * screen that is both a size container and set in the number face.
     */
    turnBar: [ "main div.max-w-25", "main div.\\@container.font-number" ],
    /**
     * The rounded panel the dart slots sit in.
     *
     * Worth recolouring alongside the slots: it shows in the gaps between them,
     * and the site turns it red on a bust, which reads as broken next to a
     * colour scheme of the user's choosing.
     *
     * The second candidate is for the layouts the first misses, as with
     * {@link turnBar}: the turn total is a direct child of the panel.
     */
    turnBarPanel: [
      "main div.rounded-2xl:has(> div > div.max-w-25)",
      "main div.rounded-2xl:has(> div.\\@container.font-number)",
    ],
    /**
     * The three dart slots, in throw order — the ones grouped together to the
     * left of the turn total. Scoping to that group is what separates them
     * from the total, which is a sibling of the group rather than of them.
     */
    dartSlots: [ "main div.justify-evenly > div.max-w-25" ],
    /**
     * The checkout route's text, wherever the site draws it: the chips on the
     * thrower's card and, in some layouts, the score bar's open slots. The
     * site colours it with this class, as gradient text (seen 19 December 2026).
     */
    checkoutSuggestion: [ "main .text-checkout-suggestion" ],
    /** A chip of the route on the thrower's card: `h-8 rounded-lg bg-black-70 … text-xl`, in the card's `left-3` column. */
    checkoutChip: [ "main div[class*='bg-raspberry'] div.left-3 > div:has(> .text-checkout-suggestion)" ],
    /**
     * The card's padded box that holds the chips' column, while it shows a
     * route, which may be the card that carries the gradient itself. Both of
     * these are the thrower's card only: the others show the
     * route too, at a size their smaller cards have room for.
     */
    checkoutChipsCard: [ "main div.relative:has(> div.left-3 .text-checkout-suggestion):is([class*='bg-raspberry'], [class*='bg-raspberry'] *)" ],
    /** The turn total, the slot after the three darts. */
    turnTotal: [ "main div.rounded-2xl > div.max-w-25" ],

    /**
     * The button that cycles what the board shows: camera 1, 2, 3, then the
     * vector board and round again. Its label is the camera number, or empty
     * for the vector board — which is the only way to read the current state,
     * as it carries no aria-label, title or data attribute of its own.
     *
     * A board with fewer cameras has a shorter cycle, so never count on four.
     */
    cameraButton: [ "main button:has([data-icon='camera'])" ],

    /** The match screen's own header — Exit on the left, icons on the right. */
    header: [ "#root header" ],
    /**
     * That header's right-hand icon cluster, where we add our own buttons.
     * The header itself is `pointer-events-none`; this group is what re-enables
     * them, so a button added here is clickable without any styling of ours.
     */
    headerIconGroup: [ "div.pointer-events-auto:has(> button)", "div.flex.items-center.gap-2" ],

    /** autodarts-emitted hooks on the match screen (v1). */
    playerDisplay: [ "#ad-ext-player-display" ],
    turn: [ "#ad-ext-turn" ],
    gameVariant: [ "#ad-ext-game-variant" ],
    playerWinner: [ ".ad-ext-player-winner" ],

  },

  /**
   * Autodarts' own sound settings, which it draws in two places: the In Game
   * Settings dialog behind the gear in a match, and /settings/sound-effects.
   * Both mark their switches the same way; only the layout around them differs.
   * See utils/quiet-own-darts-switch.ts.
   */
  soundSettings: {
    /** One switch. Its row is the parent — the label sits beside it, not around it. */
    switch: [ "[data-slot='switch']" ],
    /** The travelling part of a switch, which carries its own state attribute. */
    switchThumb: [ "[data-slot='switch-thumb']" ],
  },

  /**
   * /settings/general — the site's Language setting, under which Tools says
   * that it follows it (utils/language-note.ts).
   */
  siteSettings: {
    /**
     * The Language select's trigger. The id is written in the site's source,
     * and the field's label points at it with `for`, so it is stable.
     */
    languageSelect: [ "#settings-language" ],
    /** One setting: its label, its control and its description. */
    field: [ "[data-slot='field']" ],
    fieldLabel: [ "[data-slot='field-label']" ],
    /** A setting's description line, whose classes the note copies. */
    fieldDescription: [ "[data-slot='field-description']" ],
  },

  /** Boards page — entrypoints/boards.content. Still at /boards on v2. */
  boards: {
    /**
     * The column holding the page heading and each device section, which is
     * where the extension appends its own.
     *
     * Anchored on the single `h1` in `main` ("My Devices"), so it resolves the
     * same whether or not the account owns a board — a user with none is
     * exactly who wants External Boards.
     */
    pageColumn: [ "main div:has(> h1)" ],
  },

  /** Login form — used by the capture tooling, and stable on both sites. */
  auth: {
    email: [ "#emailOrUsername", "input[autocomplete='username']" ],
    password: [ "#password", "input[autocomplete='current-password']" ],
    submit: [ "button[type='submit']" ],
  },
} as const satisfies Record<string, Record<string, SelectorSet>>;

// ------------------------------------------------------------------ site routes

/**
 * Route patterns, which also changed in the rebuild. The extension currently
 * hardcodes v1 paths in several entrypoints (see docs/v2-migration-map.md).
 */
export const ROUTES = {
  v1: {
    lobbyList: /\/lobbies$/,
    lobbyDetail: /\/lobbies\/(?!.*new\/)([0-9a-f-]+)/,
    lobbyNew: /\/lobbies\/new\//,
    match: /\/matches\/([0-9a-f-]+)/,
    boards: /\/boards/,
    settings: /\/settings/,
  },
  v2: {
    // v2 collapses the per-variant new-lobby routes into a single /play picker.
    lobbyNew: /\/play$/,
    tournaments: /\/tournaments/,
    statistics: /\/statistics/,
    subscriptions: /\/subscriptions/,
    // TODO(v2): lobby detail and match routes are not yet known — they are
    // created dynamically and need a live session to observe.
  },
} as const;
