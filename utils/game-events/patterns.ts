/**
 * The shapes a trigger can take. The matcher (utils/game-events/match.ts) only
 * reads `ranges`; the rest are the settings' trigger validation
 * (validateAnimationTriggers in utils/helpers.ts). Kept free of imports so the
 * matcher stays loadable outside the extension, as the replay script loads it.
 */

/** Any dart, in its place among a visit's: `%_%_d1` (utils/game-events/derive.ts comboTriggers). */
export const ANY_DART = "%";

/**
 * A dart by name: a single (s25 the single bull), double, triple, miss, or bull. Not 25: a dart
 * with others or with its place has the single bull as s25 only (utils/game-events/derive.ts dartName)
 */
const DART = "s(?:1[0-9]|20|[0-9]|25)|d(?:1[0-9]|20|[1-9])|t(?:1[0-9]|20|[1-9])|m(?:1[0-9]|20|[1-9])|miss|bull";

export const triggerPatterns = {
  // Points: 0 to 180
  points: /^(180|1[0-7][0-9]|[1-9][0-9]|[0-9])$/,

  // Ranges: 100-140 or range_100_140
  ranges: /^(?:range_)?(180|1[0-7][0-9]|[1-9][0-9]|[0-9])[-_](180|1[0-7][0-9]|[1-9][0-9]|[0-9])$/,

  // Singles: s0 to s20 and 25
  singles: /^s(1[0-9]|20|[0-9]|25)$/,

  // Doubles: d1 to d20
  doubles: /^d(1[0-9]|20|[1-9])$/,

  // Triples: t1 to t20
  triples: /^t(1[0-9]|20|[1-9])$/,

  // Misses: m1 to m20 beside a number, miss from the keypad
  misses: /^(m(1[0-9]|20|[1-9])|miss)$/,

  // Special events
  specialEvents: /^(bull|outside|busted|partner_rule|gameshot|matchshot|luckynumber|cricket_hit|cricket_miss|gotcha|killer_became_killer|killer_killed)$/,

  // A dart as the first, second or third of the visit: t20_1, miss_3
  placed: new RegExp(`^(?:${DART})_[1-3]$`),

  // Combination tags: Format: [first dart]_[second dart] or [first dart]_[second dart]_[third dart]
  // Each of them is a dart, or % for any
  dartPattern: new RegExp(`^(?:${DART}|${ANY_DART})$`),
};
