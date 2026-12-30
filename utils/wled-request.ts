import { type IConfig, type IWled, WledType } from "@/utils/storage";
import { deviceOrigin } from "@/utils/wled-preview";

/**
 * What an effect sends, and `key`: the same for the same request. *Don't
 * restart a running effect* compares keys, so the same effect with another
 * player's name in it counts as new, and two effects that send the very same
 * thing count as one.
 */
export interface WledRequest {
  url: string;
  init: RequestInit;
  key: string;
}

/** What the settings add to every effect: *Brightness in the game* and the segments the effects are kept to. */
export type WledDefaults = Pick<IConfig["wledFx"], "brightness" | "segments">;

/** The longest segment name an ESP8266 keeps (an ESP32 keeps 64). */
const ASCII_NAME_LENGTH = 32;

/**
 * Letters written out before the marks come off the rest: the German ones the
 * way German spells them without dots, and the ones NFKD doesn't take apart.
 */
const SPELLED_OUT: Record<string, string> = {
  ä: "ae",
  ö: "oe",
  ü: "ue",
  Ä: "Ae",
  Ö: "Oe",
  Ü: "Ue",
  ß: "ss",
  ẞ: "SS",
  æ: "ae",
  Æ: "Ae",
  œ: "oe",
  Œ: "Oe",
  ø: "o",
  Ø: "O",
  ł: "l",
  Ł: "L",
  đ: "d",
  Đ: "D",
  ð: "d",
  Ð: "D",
  þ: "th",
  Þ: "Th",
  ı: "i",
};

/** `{player}` and `{player_ascii}`, the names an effect can carry. */
const PLACEHOLDER = /\{(player|player_ascii)\}/g;

/**
 * A name in what WLED's fonts draw, ASCII 32–126: "Jürgen" is "Juergen",
 * "José" is "Jose", and emoji go. Composed first, so an "ü" typed as "u" and
 * a separate diaeresis is still spelled out.
 */
export function asciiName(name: string): string {
  return name
    .normalize("NFC")
    .replace(/[äöüÄÖÜßẞæÆœŒøØłŁđĐðÐþÞı]/g, letter => SPELLED_OUT[letter])
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/ {2,}/g, " ")
    .trim()
    .slice(0, ASCII_NAME_LENGTH)
    .trimEnd();
}

/**
 * `text` with `{player}` and `{player_ascii}` filled in for `player`, each
 * value through `escape` first, as its place in the text needs it.
 */
export function fillPlaceholders(text: string, player: string, escape: (value: string) => string): string {
  return text.replace(PLACEHOLDER, (_, name: string) => escape(name === "player" ? player : asciiName(player)));
}

/** A value as it goes between a JSON string's quotes. */
function jsonString(value: string): string {
  return JSON.stringify(value).slice(1, -1);
}

/** WLED's brightness, 1 to 255, for `percent` of the full: undefined for none, or one out of 1 to 100. */
export function wledBrightness(percent: unknown): number | undefined {
  if (typeof percent !== "number" || !Number.isFinite(percent) || percent < 1 || percent > 100) return undefined;
  return Math.max(1, Math.round(percent * 2.55));
}

/**
 * A JSON API body with the brightness `bri` on the segments it is about, in
 * place of any brightness the effect has: those it names, or with a `seg`
 * without `id` (or none at all) the ones selected in WLED. WLED's master
 * brightness, the state's own `bri`, would dim the rest of the strip as well,
 * such as a ring of light the user keeps out of the effects. A body that starts
 * a preset or a playlist gets the master brightness all the same, as the preset
 * brings segments of its own. One that isn't a JSON object, such as an array of
 * states, goes as it is.
 */
function withBrightness(body: string, bri: number): string {
  try {
    const state = JSON.parse(body);
    if (!isRecord(state)) return body;
    if ("ps" in state || "playlist" in state || "win" in state) return JSON.stringify({ ...state, bri });
    const { bri: _master, seg, ...rest } = state;
    const lit = (segment: unknown) => (isRecord(segment) && segment.stop !== 0 ? { ...segment, bri } : segment);
    return JSON.stringify({ ...rest, seg: Array.isArray(seg) ? seg.map(lit) : lit(seg ?? {}) });
  } catch {
    return body;
  }
}

/**
 * A JSON API body whose `seg` is for whichever segments are selected in WLED (an
 * object without `id`), sent to the segments `ids` instead. Segments the body
 * names itself stay the ones it is for.
 */
function onSegments(body: string, ids: readonly number[]): string {
  try {
    const state = JSON.parse(body);
    if (!isRecord(state) || !isRecord(state.seg) || "id" in state.seg) return body;
    const seg = state.seg;
    return JSON.stringify({ ...state, seg: ids.map(id => ({ id, ...seg })) });
  } catch {
    return body;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

/**
 * What `effect` sends, with `player` in its placeholders: in a JSON API
 * effect's JSON, escaped for a JSON string, and in a URL effect's link,
 * URI-encoded. A preset effect has none.
 *
 * A JSON API or preset effect goes with its own brightness, and one that has
 * none with the settings' *Brightness in the game* (`defaults.brightness`), so
 * that the light on the board stays as bright from dart to dart while a win may
 * shine: a change of brightness can read to the board's cameras as a takeout.
 * With neither, none is sent. A URL effect is the user's own link and is sent
 * as typed.
 *
 * A JSON API effect for the selected segments goes to the ones picked in the
 * settings (`defaults.segments`), on the WLED they were picked on. What is
 * selected in WLED changes with a preset, which stores it.
 */
export function wledRequest(effect: IWled, player: string, defaults: WledDefaults = {}): WledRequest {
  const bri = wledBrightness(effect.brightness) ?? wledBrightness(defaults.brightness);
  const method = effect.type === WledType.URL ? "GET" : "POST";
  let url = effect.url;
  let body: string | undefined;
  if (effect.type === WledType.PRESET) {
    const address = effect.url.startsWith("http") ? effect.url : `http://${effect.url}`;
    url = `${address}${address.endsWith("/") ? "" : "/"}win/PL=${effect.preset}${bri ? `&A=${bri}` : ""}`;
  } else if (effect.type === WledType.URL) {
    url = fillPlaceholders(effect.url, player, encodeURIComponent);
  } else if (effect.type === WledType.API) {
    body = effect.json_api && fillPlaceholders(effect.json_api, player, jsonString);
    if (body && bri) body = withBrightness(body, bri);
    const { segments } = defaults;
    if (body && segments?.ids.length && deviceOrigin(url) === segments.device) body = onSegments(body, segments.ids);
  }

  return {
    url,
    init: {
      // A browser sends a `no-cors` body as text/plain, whatever the header
      // says, and WLED reads it as JSON all the same: the /json handler it
      // ships (src/dependencies/json/AsyncJson-v6.h) doesn't look at the type,
      // from 0.13 to 16. `cors` would put a preflight in front of every effect
      // and stop the ones sent to a server that doesn't answer one.
      mode: "no-cors",
      method,
      cache: "no-cache",
      credentials: "omit",
      ...(effect.type === WledType.API && {
        headers: { "Content-Type": "application/json" },
        body,
      }),
    },
    key: `${method} ${url}\n${body ?? ""}`,
  };
}
