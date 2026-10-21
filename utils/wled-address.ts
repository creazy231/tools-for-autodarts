import type { IConfig, IWled } from "@/utils/storage";

import { listLibrarySets } from "@/utils/library-sets";
import { WledType } from "@/utils/storage";
import { lookOf } from "@/utils/wled-look";
import { deviceOrigin } from "@/utils/wled-preview";

/**
 * Where the user's WLED is, as their effects say, and moving the effects to
 * another address. Each effect keeps the address it was typed with
 * (`192.168.0.69`, `192.168.0.69:8080`, `http://WLED.local/`, with blanks round
 * it), so a device is told by its origin (deviceOrigin) and never by the text.
 * Spec: docs/superpowers/specs/2026-10-21-wled-simpler-design.md.
 *
 * Each function takes the WLED section of the config, whose effects come in sets
 * (utils/library-sets.ts), and leaves it as it is. Nothing here reads, sends or
 * stores, so tsx runs it.
 */

/** WLED's settings, whose effects come in sets. */
type WledFx = IConfig["wledFx"];

/**
 * The start of an effect's address, in groups: the blanks before it, its scheme
 * and its user and password when it has them, and its host with the port. The
 * path, query and fragment after it aren't read, so a move leaves them alone.
 */
const LINK_START = /^(\s*)(https?:\/\/)?((?:[^/\\?#\s]*@)?)([^/\\?#\s]*)/i;

/**
 * The host, with its port, of an origin such as `http://192.168.0.69:8080`: how
 * people type a device. Text that doesn't parse as a URL comes back as it is, so
 * an address not typed yet stays empty.
 */
export function hostOf(origin: string): string {
  try {
    return new URL(origin).host;
  } catch {
    return origin;
  }
}

/**
 * The user's usual WLED, as people type it, or "" when no effect names one: the
 * origin most preset and look effects of every set go to, the first met when two
 * tie. Only those count, as a link or a JSON API effect may as well go to a
 * server that is no WLED. An http origin comes as its host, which is how people
 * type a WLED; an https one keeps its scheme, as a bare host means http.
 */
export function usualAddress(section: WledFx): string {
  const counts = new Map<string, number>();
  for (const set of listLibrarySets(section, "effects")) {
    for (const effect of set.items) {
      const at = isForWled(effect) ? originOf(effect) : undefined;
      if (at) counts.set(at, (counts.get(at) ?? 0) + 1);
    }
  }
  const [ best ] = [ ...counts ].sort((a, b) => b[1] - a[1]);
  if (!best) return "";
  return best[0].startsWith("https:") ? best[0] : hostOf(best[0]);
}

/** How many effects, of every set and of any type, go to the device at `address`. None for an address that names no device. */
export function effectsAt(section: WledFx, address: string): number {
  const origin = deviceOrigin(address);
  if (!origin) return 0;
  let count = 0;
  for (const set of listLibrarySets(section, "effects")) {
    for (const effect of set.items) if (originOf(effect) === origin) count++;
  }
  return count;
}

/**
 * `section` with the effects that go to the device at `from` going to the one
 * at `to`: those of the set in use, which are the section's own, and of every
 * other set. Only the origin of an effect's `url` changes: a link with a scheme
 * gets the origin of `to`; a bare address (`192.168.0.69`) gets the host of it,
 * with the port, or the origin of `to` when that is https, as a bare address
 * means http. The path, query and fragment, and everything else of the effect,
 * stay as they are. One whose text holds no host to put the new one in, such as
 * `//192.168.0.12/x`, is left alone rather than rewritten into a broken link.
 * `section` itself comes back when nothing moves, as when either address names
 * no device or both name the same one.
 */
export function moveEffects(section: WledFx, from: string, to: string): WledFx {
  const fromOrigin = deviceOrigin(from);
  const toOrigin = deviceOrigin(to);
  if (!fromOrigin || !toOrigin || fromOrigin === toOrigin) return section;

  const { protocol, host: toHost } = new URL(toOrigin);
  // A bare address means http: one moved to an https device has to say so.
  const needsScheme = protocol === "https:";
  const move = (effect: IWled): IWled => {
    if (originOf(effect) !== fromOrigin) return effect;
    const url = effect.url.replace(LINK_START, (start: string, blanks: string, scheme: string | undefined, user: string, host: string) =>
      host ? `${blanks}${scheme || needsScheme ? `${protocol}//` : ""}${user}${toHost}` : start);
    return url === effect.url ? effect : { ...effect, url };
  };

  const effects = each(section.effects, move);
  const sets = section.sets && each(section.sets, (set) => {
    // The set in use has no list of its own: its effects are the section's.
    if (set.id === section.activeSet || !set.effects) return set;
    const list = each(set.effects, move);
    return list === set.effects ? set : { ...set, effects: list };
  });
  return effects === section.effects && sets === section.sets ? section : { ...section, effects, ...(sets && { sets }) };
}

/** The origin the effect's address names, if it names one. */
function originOf(effect: IWled): string | undefined {
  return deviceOrigin(effect.url ?? "");
}

/** Whether the effect is for a WLED for certain: a preset effect, or a look. */
function isForWled(effect: IWled): boolean {
  return effect.type === WledType.PRESET || lookOf(effect) !== undefined;
}

/** `list` with `change` applied to each item, or `list` itself when no item changes. */
function each<T>(list: T[], change: (item: T) => T): T[] {
  const changed = list.map(change);
  return changed.some((item, at) => item !== list[at]) ? changed : list;
}
