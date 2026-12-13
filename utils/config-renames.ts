/**
 * Settings that were renamed, carried over to their new name.
 *
 * Storage migrates what it holds, but an exported or pasted config arrives as
 * it was saved and is merged over the defaults, which already hold the new
 * name, switched off. So this runs on the imported config before that merge,
 * and in the storage migration as well.
 */
export function renameSettings<T>(config: T): T {
  if (!config || typeof config !== "object") return config;
  return renameTriggers(renameTeamLobby(config));
}

function renameTeamLobby<T>(config: T): T {
  if (!("teamLobby" in (config as object))) return config;
  // Team Lobby is Local Lobby since 3.1.1.
  const { teamLobby, ...rest } = config as Record<string, any>;
  return { ...rest, localLobby: rest.localLobby ?? teamLobby } as T;
}

/**
 * A win for one player or team was `gameshot_<name>` and `matchshot_<name>`
 * (Sound FX: with `ambient_` in front). A name may hold underscores itself,
 * which made those ambiguous, so it is joined with `+` now, as every trigger
 * with a name or a game in it is (utils/game-events/match.ts): `gameshot+alice`.
 * The Caller, Sound FX, WLED and Animations' items are carried over.
 */
const NAMED_WIN = /^(ambient_)?(gameshot|matchshot)_(.+)$/i;

export function renameTrigger(trigger: string): string {
  return trigger.replace(NAMED_WIN, (_, ambient = "", event, name) => `${ambient}${event}+${name}`);
}

/**
 * Sound FX played a player's `ambient_gameshot_<name>` for their match as well
 * when there was no `ambient_matchshot_<name>`, before a plain
 * `ambient_matchshot`. Now a plain `matchshot` beats `gameshot+<name>`
 * (utils/game-events/match.ts), so such a sound is carried over with the
 * player's `matchshot+<name>` beside it, and still plays for their match.
 */
const OLD_NAMED_GAMESHOT = /^(ambient_)?gameshot_(.+)$/i;
const NAMED_MATCHSHOT = /^(ambient_)?matchshot[_+](.+)$/i;

function withNamedMatchWins(items: unknown): unknown {
  if (!Array.isArray(items)) return items;
  const triggersOf = (item: any): string[] => (Array.isArray(item?.triggers) ? item.triggers.filter((trigger: unknown) => typeof trigger === "string") : []);
  const hasMatchWin = new Set(items.flatMap(item => triggersOf(item).flatMap(trigger => trigger.match(NAMED_MATCHSHOT)?.[2]?.toLowerCase() ?? [])));
  return items.map((item: any) => {
    const added = triggersOf(item).flatMap((trigger) => {
      const [ , ambient = "", name ] = trigger.match(OLD_NAMED_GAMESHOT) ?? [];
      return name && !hasMatchWin.has(name.toLowerCase()) ? [ `${ambient}matchshot+${name}` ] : [];
    });
    return added.length ? { ...item, triggers: [ ...item.triggers, ...added ] } : item;
  });
}

function renameItems(items: unknown): unknown {
  if (!Array.isArray(items)) return items;
  return items.map((item: any) => {
    if (Array.isArray(item?.triggers)) return { ...item, triggers: item.triggers.map((trigger: unknown) => (typeof trigger === "string" ? renameTrigger(trigger) : trigger)) };
    // A WLED effect saved before its triggers became a list: one text, a trigger a line.
    if (typeof item?.triggers === "string") return { ...item, triggers: item.triggers.split("\n").map(renameTrigger).join("\n") };
    return item;
  });
}

/** Every list of the four, the one in use and those in its sets (utils/library-sets.ts), which keep theirs under the same key. */
function renameTriggers<T>(config: T): T {
  const next = { ...(config as Record<string, any>) };
  const lists: [ string, string ][] = [ [ "caller", "sounds" ], [ "soundFx", "sounds" ], [ "wledFx", "effects" ], [ "animations", "data" ] ];
  for (const [ feature, list ] of lists) {
    const section = next[feature];
    if (!section || typeof section !== "object") continue;
    const carry = (items: unknown) => renameItems(feature === "soundFx" ? withNamedMatchWins(items) : items);
    next[feature] = {
      ...section,
      ...(Array.isArray(section[list]) && { [list]: carry(section[list]) }),
      ...(Array.isArray(section.sets) && { sets: section.sets.map((set: any) => (set && Array.isArray(set[list]) ? { ...set, [list]: carry(set[list]) } : set)) }),
    };
  }
  return next as T;
}
