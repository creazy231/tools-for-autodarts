import type { LocalNetworkState } from "@/utils/local-network";

/**
 * What the WLED panel (components/Settings/Wled.vue) decides about its four
 * tabs: which one opens first, and the dot after *Your WLED*. Spec:
 * docs/superpowers/specs/2026-10-28-wled-tabs-design.md, §4 and §6.
 *
 * Nothing here reads, sends or stores, and the one import is a type, so tsx
 * runs it.
 */

export type WledTab = "effects" | "packs" | "device" | "options";

/** The tabs, in the tab bar's order. */
export const WLED_TABS: readonly WledTab[] = [ "effects", "packs", "device", "options" ];

/**
 * The tab the panel opens on: *Effects*, where the work is done, except on a
 * first run, which starts with the WLED's address on *Your WLED*. A first run
 * has no address and no effect in any set. A list of URL effects has no address
 * either, as usualAddress (utils/wled-address.ts) finds one only among preset
 * and *Colour & effect* effects, but it is set up, so it opens on *Effects*.
 * `address` is the one *Your WLED* shows, the stored one or else the usual one,
 * blank for none.
 */
export function firstTab(state: { address: string; hasEffects: boolean }): WledTab {
  return state.address.trim() === "" && !state.hasEffects ? "device" : "effects";
}

/**
 * What the *Your WLED* card has found out about its address: `idle` while it
 * has none to ask, `reading` while it asks, `found` once a WLED answered, and
 * `failed` when nothing did or something that is no WLED did.
 */
export type DeviceProbe = "idle" | "reading" | "found" | "failed";

/** The dot after *Your WLED*'s label: green, amber, or none. */
export type DeviceDot = "ok" | "warn" | "none";

/**
 * The dot after *Your WLED*'s label: green when a WLED answered and Chrome
 * doesn't block the page, amber when nothing answered or Chrome blocks it,
 * none without an address and while still reading. Chrome's `denied` warns
 * even when a WLED answered: the card reads through the background, which gets
 * through while the page, which sends the effects, is kept away, so a green
 * dot would promise lights that stay dark.
 */
export function deviceDot(probe: DeviceProbe, permission: LocalNetworkState): DeviceDot {
  if (probe === "idle") return "none";
  if (permission === "denied" || probe === "failed") return "warn";
  return probe === "found" ? "ok" : "none";
}
