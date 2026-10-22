import { deviceOrigin } from "@/utils/wled-preview";

/**
 * Chrome's *Local network* permission, which a page needs for a request to a
 * device on the user's own network, such as a WLED. Declined, every effect fails
 * the way an unplugged lamp does and nothing says why, so the settings ask the
 * browser and say it (docs/superpowers/specs/2026-10-21-wled-simpler-design.md).
 *
 * Only Chrome has the permission. A browser that doesn't know its name throws,
 * which is `unknown` here and not an error.
 */

/** What the browser says about the permission; `unknown` when it has none, or gave no answer. */
export type LocalNetworkState = "granted" | "denied" | "prompt" | "unknown";

/** The names the permission goes by, tried in turn: Chrome 155 answers to both. */
const PERMISSION_NAMES = [ "local-network", "local-network-access" ];

/** An IPv4 address's first two bytes, in the form `new URL` gives a host however it was typed (`3232235589` is `192.168.0.69`). */
const IPV4_START = /^(\d+)\.(\d+)\.\d+\.\d+$/;

/**
 * Where Chrome stands on this page reaching the local network: `granted`,
 * `denied`, or `prompt` (it asks at the first request), from the permission's
 * first name that the browser knows. `unknown` when it knows neither, has no
 * permissions at all, or answers with something that is no state: the settings
 * say nothing then. `permissions` is the browser's own unless one is given.
 */
export async function localNetworkPermission(permissions: Pick<Permissions, "query"> | undefined = globalThis.navigator?.permissions): Promise<LocalNetworkState> {
  if (!permissions) return "unknown";
  for (const name of PERMISSION_NAMES) {
    try {
      const { state } = await permissions.query({ name } as PermissionDescriptor);
      if (state === "granted" || state === "denied" || state === "prompt") return state;
    } catch {
      // A name this browser doesn't know: on to the next.
    }
  }
  return "unknown";
}

/**
 * Whether the device at `address` is on the local network, which is where
 * Chrome's permission applies. `address` is as people type one
 * (`192.168.0.69:8080`, `http://WLED.local/`: its host decides, see
 * deviceOrigin). Local are the private IPv4 ranges (10/8, 172.16/12,
 * 192.168/16), link-local (169.254/16) and loopback (127/8) addresses, `.local`
 * and `.localhost` names, and a name with no dot (`wled`), which only the
 * network's own DNS can answer. A guess from the text: the names a router hands
 * out (`wled.lan`) and IPv6 addresses aren't recognised.
 */
export function isLocalAddress(address: string): boolean {
  const origin = deviceOrigin(address);
  if (!origin) return false;
  const { hostname } = new URL(origin);
  const ipv4 = IPV4_START.exec(hostname);
  if (ipv4) return isPrivateRange(Number(ipv4[1]), Number(ipv4[2]));
  return hostname.endsWith(".local") || hostname.endsWith(".localhost") || (!hostname.includes(".") && !hostname.startsWith("["));
}

/** Whether an IPv4 address starting `first.second` is private, link-local or loopback. */
function isPrivateRange(first: number, second: number): boolean {
  return first === 10
    || first === 127
    || (first === 169 && second === 254)
    || (first === 172 && second >= 16 && second <= 31)
    || (first === 192 && second === 168);
}
