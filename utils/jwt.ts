/**
 * The claims a JWT carries, from the middle of its three parts
 * (header.payload.signature), or `null` when it isn't one. Decoded, not
 * verified: Tools only ever reads this browser's own autodarts token.
 *
 * The part is base64url, which writes "-" and "_" where base64 has "+" and "/"
 * and leaves the padding off, and `atob` alone throws on either character. Its
 * text is UTF-8, which `atob` alone hands back one character per byte, so
 * "Zoë" would come out as "ZoÃ«". Which accounts' tokens hold a "-" or "_"
 * depends on where the bytes of their claims fall: an emoji in the name, an
 * "ë" after an "o", or a "?" in the picture's address can put one there, and
 * then every token that account gets has it.
 */
export function jwtClaims(token: string | null | undefined): Record<string, unknown> | null {
  const parts = token?.split(".");
  if (parts?.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "="));
    const claims: unknown = JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, char => char.charCodeAt(0))));
    return claims !== null && typeof claims === "object" && !Array.isArray(claims) ? claims as Record<string, unknown> : null;
  } catch {
    return null;
  }
}
