import type { IWled } from "@/utils/storage";

import { WledType } from "@/utils/storage";

/**
 * The WLED settings' CSV import, as text work. A line is
 * `name;TYPE;address[;preset or JSON][;trigger…][;d:seconds][;l:seconds]`:
 * TYPE is URL, PRESET (the preset's number follows the address) or API (the
 * JSON to send follows, which can't hold a `;`, since that separates the
 * fields). A field `d:<seconds>` after the address is the effect's duration,
 * which is how darts-hub's `ps|3|5` moves over, and a field `l:<seconds>` its
 * length, one run of its animation, which the next effect waits for; triggers
 * never hold a colon, so neither can be one. Specs:
 * docs/superpowers/specs/2026-10-21-wled-simpler-design.md, §2, and
 * docs/superpowers/specs/2026-11-28-wled-play-through-design.md.
 *
 * Nothing here shows a message or touches the config: the panel
 * (components/Settings/Wled.vue) says what is wrong, by the key given back.
 */

/** The message of a refusal, by its key in the WLED catalogs (`locales/<language>/wled.ts`): the panel says it with the line. */
export type CsvError = "wled.csv.errors.fields" | "wled.csv.errors.type" | "wled.csv.errors.url" | "wled.csv.errors.duration" | "wled.csv.errors.length";

export type CsvResult = { ok: true; effects: IWled[] } | { ok: false; key: CsvError; line: string };

/** A field that sets the duration. */
const DURATION_FIELD = /^d:/i;

/** A field that sets the length. */
const LENGTH_FIELD = /^l:/i;

/**
 * Seconds as people write them (`5`, `2.5`, `.5`). Number() would also take a
 * sign, an exponent, hex or nothing at all (as 0), none of which is meant.
 */
const SECONDS = /^\d*\.?\d+$/;

const HTTP_ADDRESS = /^https?:\/\//;

/**
 * The effects of pasted CSV text in the text's order, or the first line it is
 * refused for, as written, with the key of the message that says why. It is all
 * or nothing: one bad line imports none, so a paste is never half taken. Blank
 * lines are skipped. Triggers come back lower case, as the effect dialog stores
 * them, so that one typed as `Gameon` plays.
 */
export function parseWledCsv(text: string): CsvResult {
  const effects: IWled[] = [];
  for (const line of text.split(/\r\n|\n|\r/)) {
    if (line.trim() === "") continue;
    const read = readLine(line);
    if (typeof read === "string") return { ok: false, key: read, line };
    effects.push(read);
  }
  return { ok: true, effects };
}

/** The effect a line makes, or the key of why it can't. */
function readLine(line: string): IWled | CsvError {
  // Empty fields are dropped, so `a;;b` is `a;b`.
  const fields = line.split(";").map(field => field.trim()).filter(Boolean);
  if (fields.length < 3) return "wled.csv.errors.fields";

  const [ name, typeName, url, ...rest ] = fields;
  const type = Object.values(WledType).find(known => known === typeName);
  if (!type) return "wled.csv.errors.type";
  if (!HTTP_ADDRESS.test(url)) return "wled.csv.errors.url";

  // Taken out first, wherever they stand, so that a duration or a length is never read as a preset.
  const durations = rest.filter(field => DURATION_FIELD.test(field));
  const lengths = rest.filter(field => LENGTH_FIELD.test(field));
  const others = rest.filter(field => !DURATION_FIELD.test(field) && !LENGTH_FIELD.test(field));

  // A line that ends before its preset or JSON has none to take: it can't be guessed.
  let preset = "0";
  let json_api = "";
  if (type !== WledType.URL) {
    const own = others.shift();
    if (own === undefined) return "wled.csv.errors.fields";
    if (type === WledType.PRESET) preset = own;
    else json_api = own;
  }

  // Two durations are refused too: neither is the one meant. So are two lengths.
  const seconds = durations.length === 0 ? 0 : secondsOf(durations[0]);
  if (durations.length > 1 || seconds === undefined) return "wled.csv.errors.duration";
  const length = lengths.length === 0 ? 0 : secondsOf(lengths[0]);
  if (lengths.length > 1 || length === undefined) return "wled.csv.errors.length";

  return {
    name,
    type,
    url,
    preset,
    json_api,
    enabled: true,
    triggers: others.map(trigger => trigger.toLowerCase()),
    ...(seconds > 0 && { duration: seconds }),
    ...(length > 0 && { length }),
  };
}

/** The seconds a `d:` or `l:` field holds, or none when what follows isn't a plain number. */
function secondsOf(field: string): number | undefined {
  const text = field.slice(2).trim();
  const seconds = SECONDS.test(text) ? Number(text) : Number.NaN;
  return Number.isFinite(seconds) ? seconds : undefined;
}
