/**
 * Sending a WLED effect and learning whether it arrived, for the settings' play
 * button and Test (entrypoints/match.content/wled.ts `sendWledRequest`).
 *
 * Safari blocks an `http://` request from the https page as mixed content (#218,
 * #231), and a WLED speaks plain http. The background isn't a page, so on Safari
 * those effects are sent from there (`wled:send`); everywhere else the content
 * script fetches, as it always did. This module is loaded by the background
 * too, so it holds no DOM code.
 */

import type { WledRequest } from "@/utils/wled-request";

/**
 * Whether the effect arrived: `ok` once anything answered, whatever it was (the
 * answer is opaque, so a status is never known), otherwise `timeout` for a host
 * that didn't answer in time, such as a WLED that is off, and `network` for
 * every other failure, such as an address that leads nowhere or a permission
 * denied.
 */
export type SendOutcome = { ok: true } | { ok: false; error: "timeout" | "network" };

/** How long a send waits for an answer before it counts as a timeout. */
export const SEND_TIMEOUT_MS = 5000;

/** What the content script asks the background to send, the parts of a {@link WledRequest} that cross the message channel. */
export interface WledSendMessage {
  type: "wled:send";
  url: string;
  method: string;
  body?: string;
  contentType?: string;
}

/** Whether `url` can only be sent from the background: an `http://` address, on Safari. */
export function viaBackground(url: string, safari: boolean): boolean {
  return safari && /^http:\/\//i.test(url);
}

/**
 * `request` as a message for the background, which sends it as the content
 * script would have. A part the request lacks is left out of the message, not
 * set to `undefined`.
 */
export function sendMessageFor(request: WledRequest): WledSendMessage {
  const { method, body, headers } = request.init;
  const message: WledSendMessage = { type: "wled:send", url: request.url, method: method ?? "GET" };
  if (typeof body === "string") message.body = body;
  const contentType = new Headers(headers).get("Content-Type");
  if (contentType) message.contentType = contentType;
  return message;
}

/**
 * `fetch(url, init)`, given up on after `timeoutMs`, and whether it arrived.
 * Never rejects: the one place a send's failure is told apart, shared by the
 * content script's fetch and the background's.
 */
export async function fetchWithin(
  url: string,
  init: RequestInit,
  fetchImpl: typeof fetch = fetch,
  timeoutMs: number = SEND_TIMEOUT_MS,
): Promise<SendOutcome> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    await fetchImpl(url, { ...init, signal: controller.signal });
    return { ok: true };
  } catch {
    // Only the timer above aborts it: a page that is left, or a refused connection, is the network's.
    return { ok: false, error: controller.signal.aborted ? "timeout" : "network" };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * What the background does with a `wled:send`: the request as `sendMessageFor`
 * made it, sent the way an effect always is, with no CORS (the answer is opaque
 * and never read), no cache and no credentials. Gives back the outcome, which
 * the content script receives as the message's response.
 */
export async function sendFromBackground(
  message: WledSendMessage,
  fetchImpl: typeof fetch = fetch,
  timeoutMs: number = SEND_TIMEOUT_MS,
): Promise<SendOutcome> {
  return fetchWithin(message.url, {
    method: message.method,
    body: message.body,
    mode: "no-cors",
    cache: "no-cache",
    credentials: "omit",
    headers: message.contentType ? { "Content-Type": message.contentType } : undefined,
  }, fetchImpl, timeoutMs);
}
