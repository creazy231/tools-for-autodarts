/**
 * Which player each score card of the match screen shows.
 *
 * A card names its player and nothing else: there is no id in its markup. And
 * `match.players` is put in throwing order every leg, so an index into it is a
 * card's index only while the layout happens to share that order. Teams dresses
 * the cards through this, and Gotcha Helper writes its hints with it.
 */

/** A card as the match screen shows it: its name, and whether it is a top-bar cell. */
export interface CardInfo {
  name: string;
  small: boolean;
}

/** What {@link assignCards} asks of a player: the name on their card, and their seat. */
export interface CardSeat {
  name?: string | null;
  /** The seat in the lobby's order; `players` itself is put in throwing order every leg. */
  index?: number;
}

/**
 * A name the way the site stores a guest's: trimmed, single-spaced, upper case.
 * Teams names everything by it too (utils/teams.ts passes it on), and it lives
 * here so that the match screen's features need not load Teams to read a card.
 */
export function normalizeName(raw: unknown): string {
  return typeof raw === "string" ? raw.trim().replace(/\s+/g, " ").toUpperCase() : "";
}

/**
 * Which seat each card shows, by index into `players`, or -1. Cards carry only
 * a name ([[match-players-rotates-every-leg]]). Where seats share one (two bots
 * of one level), the layout decides:
 *   - the wide and sidebar layouts draw one card per seat, in seat order
 *     (`index`); the sidebar's compact rows are small cards, but in seat order
 *     all the same
 *   - the stacked layout draws one card more than there are seats: its top bar,
 *     in throwing order (`players`'s own), and a big card for whoever is up
 *   - a single full card among small ones is whoever is up, in either; so in
 *     the sidebar, which has no top bar, the small rows are everyone else
 */
export function assignCards(cards: readonly CardInfo[], players: readonly CardSeat[], up: number): number[] {
  const byName = new Map<string, number[]>();
  players.forEach((player, index) => {
    const name = normalizeName(player.name);
    byName.set(name, [ ...(byName.get(name) ?? []), index ]);
  });
  const upCard = cards.some(card => card.small) && cards.filter(card => !card.small).length === 1;
  const topBar = cards.length > players.length;
  const taken = new Map<string, number>();
  return cards.map((card) => {
    const name = normalizeName(card.name);
    const seats = byName.get(name) ?? [];
    if (seats.length <= 1) return seats[0] ?? -1;
    if (!card.small && upCard) return seats.includes(up) ? up : -1;
    const key = `${card.small ? "small" : "full"}|${name}`;
    const nth = taken.get(key) ?? 0;
    taken.set(key, nth + 1);
    const others = card.small && upCard && !topBar ? seats.filter(seat => seat !== up) : seats;
    const ordered = card.small && topBar ? others : [ ...others ].sort((a, b) => (players[a].index ?? a) - (players[b].index ?? b));
    return ordered[nth] ?? -1;
  });
}
