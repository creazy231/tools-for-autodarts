/**
 * What the trigger field suggests for what has been typed.
 *
 * The named triggers are a short list (utils/trigger-catalog.ts), but most
 * triggers follow a pattern: a dart, the same as the first, second or third of
 * the visit, a visit's total, a range of totals, two or three darts in order.
 * And `+` joins any of them with a player, a seat, a game or the winning dart
 * (utils/game-events/match.ts). That is far too many to list, so they are put
 * together here as they are typed: what the text can still become, and what
 * may be joined to it. A seat, a game or a name leads the other way round, to
 * the triggers it can be joined to, since `player1` never goes off by itself
 * but `next_player+player1` does.
 *
 * Only what can go off in the feature is suggested: `gameshot+180` can be
 * typed, but a win has no total, so it would never play.
 *
 * Pure: the names and `t()` are handed in, so it runs under tsx.
 * composables/useTriggerSuggestions.ts calls it for the field.
 */

import type { MessageKey, Params } from "@/utils/i18n";
import type { TriggerFeature, TriggerJoins } from "@/utils/trigger-catalog";

import { checkoutRoute } from "@/utils/checkout";
import { ANY_DART } from "@/utils/game-events/patterns";
import { GameMode, gameModeLabelKey } from "@/utils/game-modes";
import { BOT_LEVELS, botName, hasBots } from "@/utils/teams";
import { ANYONE, CHECKOUT_GAMES, EVERY_GAME, PLAYERS, TRIGGER_HINTS, joinsOf } from "@/utils/trigger-catalog";

export interface TriggerSuggestion {
  trigger: string;
  /** When it goes off, in the language shown. */
  description: string;
}

/** The suggestions for a text, best first, without those the field has already. */
export type SuggestTriggers = (typed: string, taken?: readonly string[]) => TriggerSuggestion[];

export interface SuggestionSources {
  feature: TriggerFeature;
  /** The players and teams to offer, as they are written: {@link knownNames}. */
  names: readonly string[];
  /** `t()` of utils/i18n. */
  t: (key: MessageKey, params?: Params) => string;
}

/** Room for every `yr_170` and for all that can follow `gameshot+`. It gets shorter by typing on. */
const LIMIT = 250;

/** The seats offered. A higher one can still be typed. */
const SEATS = 8;

const AMBIENT = "ambient_";

/** Between a trigger's line and what each further part keeps it to. */
const SEPARATOR = " · ";

/** 20 down to 1. */
const NUMBERS = Array.from({ length: 20 }, (_, index) => 20 - index);

const fields = (kind: string) => NUMBERS.map(number => `${kind}${number}`);

/** A dart in a visit, or what stands for one: `miss` for any missed, `%` for any at all. */
const DART = new RegExp(`^(?:[sdtm](?:[1-9]|1\\d|20)|s25|bull|miss|${ANY_DART})$`);

/** A `*` where a dart goes, which many type for any dart. It leads to the `%` the triggers have. */
const STAR = /(^|[_+])\*(?=$|[_+])/g;

/** The darts in the order they are offered, and as the last of a win or a bust, which a miss never is. */
const DARTS = [ ...fields("t"), ...fields("d"), ...fields("s"), "s25", "bull", ...fields("m") ];
const LAST_DARTS = [ ...fields("d"), "bull", ...fields("t"), ...fields("s"), "s25" ];

/** A dart's place in the visit, as in `t20_1`, and what says so: by itself, and about a trigger it is joined to. */
const PLACES: readonly [place: number, when: MessageKey, only: MessageKey][] = [
  [ 1, "triggers.shapes.firstDart", "triggers.only.firstDart" ],
  [ 2, "triggers.shapes.secondDart", "triggers.only.secondDart" ],
  [ 3, "triggers.shapes.thirdDart", "triggers.only.thirdDart" ],
];

/** Every total three darts can make, 180 down to 0: there is no 179, for one. */
const TOTALS = Array.from({ length: 181 }, (_, index) => 180 - index).filter(total => total === 0 || checkoutRoute(total, "Straight"));

/** The checkouts, in the order they are offered: 170 and down, then those that don't end on a double. */
const CHECKOUTS = [ ...TOTALS.filter(total => total > 0 && total <= 170), ...TOTALS.filter(total => total > 170).reverse() ];

/** The winning visits offered: the big finishes of three darts, 170 down to 130, and those of two. */
const FINISHES = TOTALS.filter(total => total >= 80 && total <= 170)
  .map(total => checkoutRoute(total, "Double") ?? [])
  .filter((route, index, all) => route.length === 2 || (route.length === 3 && index < all.length / 2))
  .map(route => route.map(dart => (dart === "25" ? "s25" : dart.toLowerCase())));

/** The visits people know by name or by heart, and what `%` is for. Any other is offered as its darts are typed. */
const VISITS = [
  ...[ 20, 19, 18, 17, 16, 15 ].map(number => Array.from({ length: 3 }, () => `t${number}`)),
  ...[ "t20_t20_s20", "t20_s20_s20", "s20_s20_s20", "t20_s20_d20", "s20_t20_d20" ].map(visit => visit.split("_")),
  // 26, in every order.
  ...[ "s20_s5_s1", "s20_s1_s5", "s5_s20_s1", "s5_s1_s20", "s1_s20_s5", "s1_s5_s20" ].map(visit => visit.split("_")),
  ...[ "s5_s5_s5", "s1_s1_s1", "bull_bull_bull", "s25_s25_s25", "s25_s25_bull" ].map(visit => visit.split("_")),
  ...[ "s20_miss_d20", "miss_miss_d20", "miss_miss_miss" ].map(visit => visit.split("_")),
  ...[ "t20_t20", "s20_s20", "miss_miss" ].map(visit => visit.split("_")),
  ...[ "bull", "d20", "t20", "d1", "miss" ].map(last => [ ANY_DART, ANY_DART, last ]),
];

const RANGES = [ "100-180", "140-180", "100-139", "60-99", "0-20", "range_100_180" ];
const RANGE = /^(range_)?(\d{1,3})(?:([-_])(\d{0,3}))?$/;

/** What a seat, a name or a game is offered with first, and one of each pattern. The other named triggers follow. */
const NARROWED_FIRST = [ "next_player", "gameon", "gameshot", "matchshot", "busted", "bulloff", "180", "t20", "t20_1", "bull", "t20_t20_t20", "yr_170", "target20" ];

/** What every part fits, for finding those a text is about. */
const ANYTHING: TriggerJoins = { who: ANYONE, games: EVERY_GAME, darts: "visit" };

/** What is no name in any feature, whether or not it is a trigger there: `yr_170` is none in Sound FX, and still nobody's name. */
const NO_NAMES = new Set([ ...Object.values(TRIGGER_HINTS).flat().map(hint => bare(hint.trigger)), "targetbull", fold(GameMode.BULL_OFF) ]);
const NO_NAME = /^(?:(?:yr_|you_require_|target)\d*$|ambient_)/;

/** A trigger, or a part of one. */
interface Term {
  /** As it is looked up: lower case, `_` for spaces, without `ambient_`. */
  token: string;
  /** As the catalog lists it, which for Sound FX is with `ambient_`. */
  listed?: string;
  /** Another way to type it: `double20` for `d20`. */
  alias?: string;
  /** When it goes off by itself. A seat and a game never do, and have no such line. */
  when?: string;
  /** That line at the start of a `+` trigger's, where it is another one. */
  whenJoined?: string;
  /** What may be joined to it. */
  joins?: TriggerJoins;
  /** What it says about another trigger it is joined to. A trigger takes one part of each kind. */
  part?: {
    kind: "who" | "game" | "darts";
    only: string;
    /** The same about a hit, which is one dart and has no last. */
    onlyOne?: string;
    /** More than one dart, which is what the Caller and Sound FX leave out in Cricket. */
    visit?: boolean;
    fits: (joins: TriggerJoins) => boolean;
  };
  /** The game a part is. */
  mode?: GameMode;
}

/** How well a text fits a trigger. */
enum Fit { NONE, DESCRIBED, INSIDE, BEGUN, TYPED }

/**
 * The order of the list, best first: what is typed before what only has it
 * somewhere, and one `+` trigger of each kind before all the others, so that
 * the first rows show what there is.
 */
enum Rank { TYPED, TYPED_JOINED, BEGUN, TYPED_JOINED_MORE, BEGUN_JOINED, INSIDE, DESCRIBED, BEGUN_JOINED_MORE, DESCRIBED_JOINED, INSIDE_JOINED, FOUND_JOINED }

/** Of a trigger that fits the text. */
const RANK_ALONE: Record<Fit, Rank | undefined> = { [Fit.TYPED]: Rank.TYPED, [Fit.BEGUN]: Rank.BEGUN, [Fit.INSIDE]: Rank.INSIDE, [Fit.DESCRIBED]: Rank.DESCRIBED, [Fit.NONE]: undefined };
/** Of what a part that fits the text can be joined to. */
const RANK_PART: Record<Fit, Rank | undefined> = { [Fit.TYPED]: Rank.TYPED_JOINED, [Fit.BEGUN]: Rank.BEGUN_JOINED, [Fit.INSIDE]: Rank.INSIDE_JOINED, [Fit.DESCRIBED]: Rank.DESCRIBED_JOINED, [Fit.NONE]: undefined };
/** Of what can be joined to a trigger that fits the text: one of each kind, then the others, which one only found by a word goes without. */
const RANKS_JOINED: Record<Fit, [one?: Rank, more?: Rank]> = {
  [Fit.TYPED]: [ Rank.TYPED_JOINED, Rank.TYPED_JOINED_MORE ],
  [Fit.BEGUN]: [ Rank.BEGUN_JOINED, Rank.BEGUN_JOINED_MORE ],
  [Fit.INSIDE]: [ Rank.FOUND_JOINED ],
  [Fit.DESCRIBED]: [ Rank.FOUND_JOINED ],
  [Fit.NONE]: [],
};

/** One of the parts that may follow, and whether it is the first of its kind. */
interface Option {
  term: Term;
  first: boolean;
}

/** As it is looked up: lower case, spaces as underscores, none around a `+`. */
function fold(text: string): string {
  return text.trim().toLowerCase().replace(/\s*\+\s*/g, "+").replace(/\s+/g, "_");
}

function bare(trigger: string): string {
  return trigger.startsWith(AMBIENT) ? trigger.slice(AMBIENT.length) : trigger;
}

/**
 * The names to offer: whoever is signed in, whoever played last, the recent
 * local players, and the saved teams with their players, each once. Not the
 * bots, whose names are the same for everybody.
 */
export function knownNames(sources: {
  me?: string | null;
  seats?: readonly { name?: string; cpuPPR?: number | null }[] | null;
  recent?: readonly string[];
  teams?: readonly { name: string; players: readonly string[] }[];
}): string[] {
  const all = [
    sources.me,
    ...(sources.seats ?? []).filter(seat => !seat.cpuPPR).map(seat => seat.name),
    ...(sources.recent ?? []),
    ...(sources.teams ?? []).flatMap(team => [ team.name, ...(team.players ?? []) ]),
  ];
  const byToken = new Map<string, string>();
  for (const name of all) {
    const token = typeof name === "string" ? fold(name) : "";
    if (token && !byToken.has(token)) byToken.set(token, name!.trim());
  }
  return [ ...byToken.values() ];
}

/**
 * The rows of a list, gathered by rank. No rank takes more than the list
 * shows, or a "y" would join every checkout call with every name first.
 */
function gatherRows(isTaken: (trigger: string) => boolean) {
  const ranks = new Map<Rank, Map<string, readonly Term[]>>();
  const isFull = (rank?: Rank) => rank === undefined || (ranks.get(rank)?.size ?? 0) >= LIMIT;

  return {
    isFull,
    any: () => ranks.size > 0,
    add(rank: Rank, trigger: string, terms: readonly Term[]) {
      if (isFull(rank) || isTaken(trigger)) return;
      if (!ranks.has(rank)) ranks.set(rank, new Map());
      if (!ranks.get(rank)!.has(trigger)) ranks.get(rank)!.set(trigger, terms);
    },
    /** The best of them, each trigger once. */
    best() {
      const left = new Map<string, readonly Term[]>();
      for (const rank of [ ...ranks.keys() ].sort((a, b) => a - b)) {
        for (const [ trigger, terms ] of ranks.get(rank)!) if (left.size < LIMIT && !left.has(trigger)) left.set(trigger, terms);
      }
      return [ ...left ];
    },
  };
}

type Rows = ReturnType<typeof gatherRows>;

/** The suggestions for a feature's trigger field. Everything that can be prepared is, so that a key press is quick. */
export function triggerSuggester(sources: SuggestionSources): SuggestTriggers {
  const { alone, narrowed, read, partsFor, placesFrom, continued, takes, nameOf } = vocabulary(sources);
  const { feature } = sources;
  /** Sound FX takes a trigger with or without `ambient_`, which says nothing there. */
  const asLookedUp = (trigger: string) => (feature === "soundFx" ? bare(trigger) : trigger);

  /** The line for a trigger of these parts: when it goes off, and what each other part keeps it to. */
  function describe(terms: readonly Term[]): string {
    const base = terms.find(term => takes(term, terms.filter(other => other !== term))) ?? terms[0];
    const when = (terms.length > 1 && base.whenJoined) || base.when || "";
    const only = ({ part }: Term) => (base.joins?.darts === "one" && part?.onlyOne) || part?.only || "";
    return [ when, ...terms.filter(term => term !== base).map(only) ].join(SEPARATOR);
  }

  /** What may follow these parts after a `+`: more about the trigger among them, or the trigger they are about. */
  function following(head: readonly Term[], typed = ""): Option[] {
    const base = head.find(term => takes(term, head.filter(other => other !== term)));
    const others = head.filter(term => term !== base);
    const more = base ? partsFor(base.joins!, typed).filter(option => takes(base, [ ...others, option.term ])) : [];
    const about = head.every(term => term.part) ? narrowed.filter(term => takes(term, head)) : [];
    return [ ...more, ...about.map(term => ({ term, first: false })) ];
  }

  /** The text has no `+` yet. */
  function fromTheStart(typed: string, rows: Rows): void {
    // Sound FX finds a trigger with or without its prefix. What is typed with it keeps it.
    const prefixed = feature === "soundFx" && typed.startsWith(AMBIENT);
    const query = queryOf(prefixed ? typed.slice(AMBIENT.length) : typed);
    const add = (rank: Rank | undefined, ...terms: Term[]) => {
      if (rank === undefined) return;
      const [ first, ...rest ] = terms;
      const start = prefixed ? `${AMBIENT}${first.token}` : first.listed ?? first.token;
      rows.add(rank, [ start, ...rest.map(term => term.token) ].join("+"), terms);
    };

    const triggers = [ ...alone, ...continued(query.text, false) ].filter(term => term.when);
    for (const term of triggers) add(RANK_ALONE[fitOf(query, term)], term);
    if (!query.text) return;

    // A dart typed in full: the first of its places, which shows that it has them, before one of each kind that can be joined to it.
    for (const term of placesFrom(query.text).slice(0, 1)) add(Rank.TYPED_JOINED, term);
    // A trigger: what can be joined to it. Of those that follow a pattern, such as twenty doubles, the first shows it for all,
    // and two darts typed in full for the many visits they can begin.
    let shown = false;
    for (const term of triggers) {
      const fit = term.joins ? fitOf(query, term) : Fit.NONE;
      const [ first, more ] = RANKS_JOINED[fit];
      const one = term.listed || !shown || (fit === Fit.TYPED && term.part?.visit) ? first : more;
      if (fit && !term.listed) shown = true;
      if (rows.isFull(one) && rows.isFull(more)) continue;
      for (const option of following([ term ])) {
        // A part that is a trigger too, as a name is: the other way round, as below.
        if (!option.term.when || option.term.part) add(option.first ? one : more, term, option.term);
      }
    }
    // A seat, a name, a game or a dart: what it can be joined to.
    for (const { term } of partsFor(ANYTHING, query.text)) {
      const rank = RANK_PART[fitOf(query, term, true)];
      if (rows.isFull(rank)) continue;
      for (const base of narrowed) if (takes(base, [ term ])) add(rank, base, term);
    }
    if (rows.any()) return;

    // Words of both, "180 alice" or "leg platz 1".
    const words = new Map<Term, number>();
    const inPart = (term: Term) => words.get(term) ?? words.set(term, query.found(term, true)).get(term)!;
    for (const base of query.text.length > 1 ? new Set([ ...narrowed, ...triggers ]) : []) {
      const found = base.joins && !rows.isFull(Rank.DESCRIBED_JOINED) ? query.found(base) : 0;
      if (found) for (const { term } of partsFor(base.joins!)) if ((found | inPart(term)) === query.all) add(Rank.DESCRIBED_JOINED, base, term);
    }
    if (rows.any() || !mayBeAName(query.text)) return;

    const name = nameOf(query.text);
    if (name.when) add(Rank.TYPED, name);
    for (const base of narrowed) if (takes(base, [ name ])) add(Rank.TYPED_JOINED, base, name);
    if (name.joins) for (const { term } of partsFor(name.joins)) add(Rank.TYPED_JOINED_MORE, name, term);
  }

  /** The text has a `+`: `lead` is everything up to the last one, as it was typed. */
  function afterAPlus(lead: string, typed: string, rows: Rows): void {
    const query = queryOf(typed);
    const add = (rank: Rank | undefined, head: readonly Term[], ...rest: Term[]) => {
      if (rank !== undefined) rows.add(rank, lead + rest.map(term => term.token).join("+"), [ ...head, ...rest ]);
    };
    const addWhole = (head: readonly Term[], term: Term) => {
      add(Rank.TYPED, head, term);
      for (const next of following([ ...head, term ])) add(next.first ? Rank.TYPED_JOINED : Rank.TYPED_JOINED_MORE, head, term, next.term);
    };

    const heads = readings(lead.split("+").slice(0, -1).map(asLookedUp));
    for (const head of heads) {
      for (const { term, first } of following(head, query.text)) {
        if (!query.text) add(first ? Rank.TYPED_JOINED : Rank.TYPED_JOINED_MORE, head, term);
        else if (fitOf(query, term, true) === Fit.TYPED) addWhole(head, term);
        else add(RANK_ALONE[fitOf(query, term, true)], head, term);
      }
    }
    if (rows.any() || !mayBeAName(query.text)) return;

    const name = nameOf(query.text);
    for (const head of heads) if (head.some(base => takes(base, [ ...head.filter(term => term !== base), name ]))) addWhole(head, name);
  }

  /** The parts typed so far, read every way they can be: `121` is a game and a total. Nothing if one of them is neither a part nor a name. */
  function readings(tokens: readonly string[]): Term[][] {
    return tokens.reduce<Term[][]>((heads, token) => {
      const terms = isAName(token) ? [ nameOf(token) ] : read(token);
      return heads.flatMap(head => terms.map(term => [ ...head, term ]));
    }, [ [] ]);
  }

  /** Whether a part that nothing known is called can be a name. */
  function isAName(text: string): boolean {
    return /\p{L}/u.test(text) && !read(text).length && !NO_NAMES.has(text) && !NO_NAME.test(text);
  }

  /** The same for one still being typed, which must not be on its way to a trigger or to a visit's next dart either. */
  function mayBeAName(text: string): boolean {
    if (!isAName(text) || [ ...NO_NAMES, "yr_", "you_require_", AMBIENT ].some(trigger => trigger.startsWith(text))) return false;
    const darts = text.split("_");
    const last = darts.pop()!;
    return !(darts.length && darts.every(dart => DART.test(dart)) && [ ...DARTS, "miss" ].some(dart => dart.startsWith(last)));
  }

  return (text, taken = []) => {
    const typed = fold(text).replace(STAR, `$1${ANY_DART}`);
    if (!typed) return [];
    const had = new Set(taken.map(trigger => asLookedUp(fold(trigger))));
    const rows = gatherRows(trigger => had.has(asLookedUp(trigger)));
    const plus = typed.lastIndexOf("+");
    if (plus < 0) fromTheStart(typed, rows);
    else afterAPlus(typed.slice(0, plus + 1), typed.slice(plus + 1), rows);
    return rows.best().map(([ trigger, terms ]) => ({ trigger, description: describe(terms) }));
  };
}

/** What is typed, with its words ready to be looked for in the lines. */
interface Query {
  text: string;
  /** Which of the words a term's trigger and line have, a bit each. */
  found: (term: Term, asPart?: boolean) => number;
  all: number;
}

function queryOf(text: string): Query {
  const words = text.split("_").map(word => word.replace(/[.,:;!?]+$/, "")).filter(Boolean).map(word =>
    // A number is looked for as a whole: "platz 1" is not "Platz 10".
    (/^\d+$/.test(word) ? new RegExp(`(?:^|\\D)${word}(?:\\D|$)`) : word));
  const found = (term: Term, asPart = false) => {
    const line = `${term.token} ${(asPart ? term.part?.only : term.when) ?? ""}`.toLowerCase();
    return words.reduce((bits, word, index) => ((typeof word === "string" ? line.includes(word) : word.test(line)) ? bits | 1 << index : bits), 0);
  };
  return { text, found, all: words.length ? (1 << words.length) - 1 : -1 };
}

function fitOf(query: Query, term: Term, asPart = false): Fit {
  const spellings = [ term.token, term.alias, asPart ? undefined : term.listed ].filter((spelling): spelling is string => !!spelling);
  if (spellings.includes(query.text)) return Fit.TYPED;
  if (spellings.some(spelling => spelling.startsWith(query.text))) return Fit.BEGUN;
  // One letter is in nearly everything.
  if (query.text.length < 2) return Fit.NONE;
  if (spellings.some(spelling => spelling.includes(query.text))) return Fit.INSIDE;
  return query.found(term, asPart) === query.all ? Fit.DESCRIBED : Fit.NONE;
}

/** Every trigger and part the field knows for a feature, and how to read what is none of them yet. */
function vocabulary({ feature, names, t }: SuggestionSources) {
  const KINDS: Record<string, string> = { s: "single", d: "double", t: "triple", m: "miss" };
  const DART_KEYS: Record<string, MessageKey> = { s: "triggers.shapes.single", d: "triggers.shapes.double", t: "triggers.shapes.triple", m: "triggers.shapes.missBeside" };
  // The Caller and Sound FX leave a visit's darts out in Cricket (callsInCricket, playsInCricket).
  const dropsVisitsInCricket = feature === "caller" || feature === "soundFx";
  const visitGames = dropsVisitsInCricket ? EVERY_GAME.filter(mode => mode !== GameMode.CRICKET) : EVERY_GAME;
  // Animations show nothing for whoever comes up, only for what they do.
  const namesGoOff = feature !== "animations";

  const DART_JOINS: TriggerJoins = { who: ANYONE, games: EVERY_GAME };
  const VISIT_JOINS: TriggerJoins = { who: ANYONE, games: visitGames };
  const TOTAL_JOINS: TriggerJoins = { who: ANYONE, games: [ GameMode.X01, GameMode.COUNT_UP, GameMode.RANDOM_CHECKOUT, GameMode.TRAINING_121, GameMode.GOTCHA ] };
  const CHECKOUT_JOINS: TriggerJoins = { who: ANYONE, games: CHECKOUT_GAMES };
  const NAME_JOINS: TriggerJoins = { games: EVERY_GAME };

  function dartName(token: string): string {
    if (token === "bull") return t("triggers.shapes.bullseye");
    if (token === "s25") return t("triggers.shapes.singleBull");
    return t(DART_KEYS[token[0]], { number: token.slice(1) });
  }

  /** A dart among others, as the site writes it: T20, 25, Bull. */
  function dartNotation(token: string): string {
    if (token === ANY_DART) return t("triggers.shapes.anyDart");
    if (token === "miss") return t("triggers.shapes.anyMiss");
    if (token === "bull") return "Bull";
    return token === "s25" ? "25" : token.toUpperCase();
  }

  /** As it can be typed as well: `double20` for `d20`. */
  const dartAlias = (token: string) => (token === "bull" || token === "miss" ? undefined : `${KINDS[token[0]]}${token.slice(1)}`);

  function dart(token: string): Term {
    const name = dartName(token);
    const alias = dartAlias(token);
    const part: Term["part"] = {
      kind: "darts",
      only: t("triggers.only.lastDart", { dart: name }),
      onlyOne: t("triggers.only.dart", { dart: name }),
      fits: joins => !!joins.darts,
    };
    return { token, alias, when: name, joins: DART_JOINS, part: token.startsWith("m") ? undefined : part };
  }

  /** A dart as the first, second and third of the visit: `t20_1`. `miss_1` is for any missed one. */
  function placed(token: string): Term[] {
    const name = token === "miss" ? t("triggers.shapes.aMiss") : dartName(token);
    const alias = dartAlias(token);
    return PLACES.map(([ place, when, only ]) => ({
      token: `${token}_${place}`,
      alias: alias && `${alias}_${place}`,
      when: t(when, { dart: name }),
      joins: DART_JOINS,
      part: token.startsWith("m") ? undefined : { kind: "darts", only: t(only, { dart: name }), fits: joins => !!joins.darts },
    }));
  }

  /** Two darts go off before the third is thrown, so they only begin a visit, unless they win. */
  function visit(tokens: readonly string[]): Term {
    const darts = tokens.map(dartNotation).join(", ");
    return {
      token: tokens.join("_"),
      when: t(tokens.length < 3 ? "triggers.shapes.visitStart" : "triggers.shapes.visit", { darts }),
      joins: VISIT_JOINS,
      part: { kind: "darts", only: t("triggers.only.visit", { darts }), visit: true, fits: joins => joins.darts === "visit" },
    };
  }

  function range(token: string, from: number, to: number, alias?: string): Term {
    return { token, alias, when: t("triggers.shapes.range", { from, to }) };
  }

  function seat(number: number): Term {
    return { token: `player${number}`, part: { kind: "who", only: t("triggers.only.seat", { number }), fits: joins => !!joins.who?.includes("seat") } };
  }

  /** A bot coming up is called `bot`, so its name is only offered in a `+`. */
  function bot(level: number): Term {
    const name = botName(level);
    return { token: fold(name), part: { kind: "who", only: t("triggers.only.name", { name }), fits: joins => !!joins.who?.includes("bot") } };
  }

  function name(text: string, key: MessageKey): Term {
    const token = fold(text);
    const when = namesGoOff ? t(key, { name: text }) : undefined;
    // A name with a + in it is looked up as a whole only, as + joins.
    if (token.includes("+")) return { token, when };
    return { token, when, joins: namesGoOff ? NAME_JOINS : undefined, part: { kind: "who", only: t("triggers.only.name", { name: text }), fits: joins => !!joins.who?.includes("player") } };
  }

  function game(mode: GameMode): Term {
    return { token: fold(mode), mode, part: { kind: "game", only: t("triggers.only.game", { game: t(gameModeLabelKey(mode)) }), fits: joins => !!joins.games?.includes(mode) } };
  }

  const alone = new Map<string, Term>();
  const addAll = (terms: readonly Term[]) => terms.forEach(term => alone.has(term.token) || alone.set(term.token, term));

  addAll(TRIGGER_HINTS[feature].map(({ trigger, descriptionKey, joinedKey }) => {
    const token = bare(trigger);
    const known = token === "bull" || token === "s25" ? dart(token) : undefined;
    return { joins: joinsOf(feature, token), ...known, token, listed: trigger, when: t(descriptionKey), whenJoined: joinedKey ? t(joinedKey) : known?.when };
  }));

  const seats = Array.from({ length: SEATS }, (_, index) => seat(index + 1));
  const bots = BOT_LEVELS.map(bot);
  const games = EVERY_GAME.map(game);
  const lastDarts = LAST_DARTS.map(dart);
  const finishes = FINISHES.map(visit);
  const patterns = [
    // The places of any miss before the twenty misses beside a number, which are typed the same: miss20.
    ...placed("miss"),
    ...DARTS.map(dart),
    ...DARTS.flatMap(placed),
    ...TOTALS.map((total): Term => ({ token: `${total}`, when: t("triggers.shapes.total", { count: total }), joins: TOTAL_JOINS })),
    ...VISITS.map(visit),
    ...finishes,
    ...(feature === "caller"
      ? [
          ...CHECKOUTS.map((points): Term => ({ token: `yr_${points}`, when: t("triggers.shapes.checkout", { points }), joins: CHECKOUT_JOINS })),
          ...CHECKOUTS.map((points): Term => ({ token: `you_require_${points}`, when: t("triggers.shapes.checkoutLong", { trigger: `yr_${points}` }), joins: CHECKOUT_JOINS })),
        ]
      : []),
    ...(feature === "wled" ? targets() : []),
    ...RANGES.flatMap(rangesFrom),
  ];
  // A player who is called what a trigger is called can't be told from it.
  const reserved = new Set([ ...alone.keys(), ...[ ...patterns, ...seats, ...bots, ...games ].map(term => term.token) ]);
  const players = names.filter(text => !reserved.has(fold(text))).map(text => name(text, "triggers.shapes.name"));
  addAll(players);
  addAll(patterns);

  /** WLED's: the number a practice game is on (utils/game-events/derive.ts `targetOf`). */
  function targets(): Term[] {
    const joins = (...modes: GameMode[]): TriggerJoins => ({ who: PLAYERS, games: modes });
    return [
      ...NUMBERS.map((number): Term => ({ token: `target${number}`, when: t("triggers.shapes.target", { number }), joins: joins(GameMode.ATC, GameMode.RTW, GameMode.SHANGHAI, GameMode.BOBS_27) })),
      { token: "target25", when: t("triggers.shapes.targetBull"), joins: joins(GameMode.ATC, GameMode.RTW, GameMode.SHANGHAI) },
      { token: "targetbull", when: t("triggers.shapes.targetBullseye"), joins: joins(GameMode.ATC) },
    ];
  }

  /**
   * The ranges a number begins: `100` up to 180, and after `100-` every end,
   * the round ones first. One typed the wrong way round, which never goes off,
   * is offered the right way.
   */
  function rangesFrom(text: string): Term[] {
    const typed = text.match(RANGE);
    if (!typed) return [];
    const [ , word = "", start, separator, end = "" ] = typed;
    const from = Number(start);
    const token = (low: number, high: number) => `${word}${low}${word ? "_" : separator ?? "-"}${high}`;
    if (from > 180) return [];
    const ends = Array.from({ length: 180 - from }, (_, index) => 180 - index).filter(to => `${to}`.startsWith(end));
    if (end && !ends.length) return Number(end) < from ? [ range(token(Number(end), from), Number(end), from, text) ] : [];
    const offered = separator ? [ ...ends.filter(to => to % 10 === 0), ...ends.filter(to => to % 10 !== 0) ] : ends.slice(0, 1);
    return offered.map(to => range(token(from, to), from, to));
  }

  /** A visit begun, as `t20_`, `t20_t19` or `t20_t19_d`, with every dart it can go on with. */
  function visitsFrom(text: string, winning: boolean): Term[] {
    // A % is no trigger by itself, so it has begun one already.
    const typed = text === ANY_DART ? [ text, "" ] : text.split("_");
    if (typed.length < 2) return [];
    const next = winning ? LAST_DARTS : [ ...DARTS, "miss", ANY_DART ];
    return [ typed.slice(0, -1), typed ]
      .filter(darts => darts.length < 3 && darts.every(token => DART.test(token)))
      .flatMap(darts => next.map(token => visit([ ...darts, token ])));
  }

  /** A dart that is typed, as `d20` or `d20_`, in each of its places. A list of what can be joined leaves them out until then. */
  function placesFrom(text: string): Term[] {
    const token = text.replace(/_$/, "");
    // Not "Spieler 1", whom "spieler" leads to as it does to any name.
    if (!DART.test(token)) return [];
    return PLACES.map(([ place ]) => alone.get(`${token}_${place}`)).filter((term): term is Term => !!term);
  }

  /** The triggers a text is, or can be taken on to, beyond those that are listed. */
  function continued(text: string, winning: boolean): Term[] {
    return [ ...read(text), ...placesFrom(text), ...visitsFrom(text, winning), ...(winning ? [] : rangesFrom(text)) ];
  }

  const groups = [ seats, players, lastDarts, games, finishes, bots ];
  const parts = new Map(groups.flat().filter(term => term.part).map(term => [ term.token, term ]));

  /** What a text is: a trigger, a part, or both, as `121` is a total and a game. Nothing for a name that isn't known. */
  function read(text: string): Term[] {
    const known = [ alone.get(text), parts.get(text) ].filter((term): term is Term => !!term);
    if (known.length) return known[0].part ? known.slice(0, 1) : known;
    const number = text.match(/^player([1-9]\d?)$/);
    if (number) return [ seat(Number(number[1])) ];
    const darts = text.split("_");
    if (darts.length > 1 && darts.length < 4 && darts.every(token => DART.test(token))) return [ visit(darts) ];
    const [ , , from, , to ] = text.match(RANGE) ?? [];
    return to && Number(from) <= Number(to) && Number(to) <= 180 ? [ range(text, Number(from), Number(to)) ] : [];
  }

  const optionsOf = new Map<TriggerJoins, Option[]>();

  /** What may be joined to a trigger, one of each kind first. */
  function partsFor(joins: TriggerJoins, typed = ""): Option[] {
    let options = optionsOf.get(joins);
    if (!options) {
      const fitting = groups.map(group => group.filter(term => term.part?.fits(joins))).filter(group => group.length);
      options = [
        ...fitting.map(([ term ]) => ({ term, first: true })),
        ...fitting.flatMap(group => group.slice(1)).map(term => ({ term, first: false })),
      ];
      optionsOf.set(joins, options);
    }
    const more = typed ? continued(typed, joins.darts === "visit").filter(term => term.part?.fits(joins)) : [];
    return [ ...options, ...more.map(term => ({ term, first: false })) ];
  }

  /** Whether a trigger goes off with all of these joined to it. */
  function takes({ joins }: Term, others: readonly Term[]): boolean {
    if (!joins) return false;
    const kinds = new Set(others.map(other => other.part?.kind));
    if (kinds.size < others.length || !others.every(other => other.part?.fits(joins))) return false;
    const mode = others.find(other => other.mode)?.mode;
    if (!mode) return true;
    const visits = others.some(other => other.part?.visit);
    return !(dropsVisitsInCricket && mode === GameMode.CRICKET && visits) && (hasBots(mode) || !others.some(other => bots.includes(other)));
  }

  const narrowed = [ ...new Set([ ...NARROWED_FIRST, ...TRIGGER_HINTS[feature].map(hint => bare(hint.trigger)) ]) ]
    .map(token => alone.get(token))
    .filter((term): term is Term => !!term?.joins);

  return { alone: [ ...alone.values() ], narrowed, read, partsFor, placesFrom, continued, takes, nameOf: (text: string) => name(text, "triggers.shapes.unknownName") };
}
