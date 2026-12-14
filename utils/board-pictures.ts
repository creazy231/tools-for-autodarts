/**
 * Camera pictures for Darts Zoom while autodarts' board stays drawn (#265).
 *
 * The site asks for a board's pictures only while its board shows a camera. It
 * subscribes to `autodarts.boards.images`, topic `<board>.live?cam=N&warp=true`,
 * for the board of the player up, and fetches each picture from
 * boards.ws.autodarts.com as it is announced. With the drawn board up it asks
 * for none, so the close-ups had nothing to show but the drawn board as well.
 *
 * So Tools asks for them itself, the way the site does: a ticket from
 * play.ws.autodarts.com, a connection of its own with it, a subscription to the
 * board up, and a fetch of each picture with the page's token. The pictures are
 * the same ones the site would show, 1000 pixels square with the bull in the
 * middle, so a close-up cuts them exactly as it cuts the site's.
 *
 * Two halves. This file is the half in the page's own world, started by
 * entrypoints/websocket-capture.ts, which every autodarts page loads there.
 * Requests made there are the page's own: both servers answer
 * `https://play.autodarts.com` and nobody else, and a Firefox content script
 * sends no origin at all. The other half, entrypoints/match.content/board-pictures.ts,
 * runs in Darts Zoom: it names the board to follow, hands over the token, and
 * takes the pictures.
 *
 * The board goes across on `<html>`, the one thing both worlds read the same in
 * every browser (see entrypoints/quiet-own-darts.ts). The token and the
 * pictures go as events: a string from the content script, which Firefox lets
 * through, and plain objects from here, which every browser does.
 */

/** On `<html>`: the topic to follow, set by the content script; absent for none. */
export const FOLLOW_ATTR = "data-adt-board-pictures";
/** On `<html>`: the topic followed right now, over a connection that is open. */
export const LIVE_ATTR = "data-adt-board-pictures-live";
/** From the content script: the token Tools holds, as a string. */
export const TOKEN_EVENT = "adt-board-pictures-token";
/**
 * To the content script: a picture of the board followed, as
 * `{ topic, src }`, with a blob URL for `src`, or `null` when the picture was
 * announced but would not load.
 */
export const PICTURE_EVENT = "adt-board-picture";

/** What a picture event carries. */
export interface PictureDetail {
  topic: string;
  src: string | null;
}

/** The topic of a board's pictures from one of its cameras, counted from 1 as the site's button does. */
export function pictureTopic(board: string, camera: number): string {
  return `${board}.live?cam=${camera - 1}&warp=true`;
}

const TICKETS = "https://play.ws.autodarts.com/ms/v0/tickets";
const SUBSCRIBE = "wss://play.ws.autodarts.com/ms/v0/subscribe";
const PICTURES = "https://boards.ws.autodarts.com";
const CHANNEL = "autodarts.boards.images";
/**
 * What entrypoints/auth-cookie.ts announces each token it captures under, in
 * this world as well as to the content script.
 */
const AUTH_EVENT = "auth-cookie-available";
/** Marks the page once this has started, so a second injection starts nothing. */
const STARTED = "__adtBoardPictures";

/**
 * How many pictures stay loadable after they are handed over. Darts Zoom loads
 * each into an image of its own straight away, so this only has to outlast
 * that; a visit sends five at the most, three darts and two of the board.
 */
const KEPT = 8;
/**
 * How long the connection stays open with nothing to follow: through a bot's
 * visit, say, with your own next. A page left for good closes it.
 */
const IDLE_MS = 60_000;
const RETRY_MIN_MS = 1000;
const RETRY_MAX_MS = 30_000;

/**
 * Follow the board `<html>` names, for as long as it names one. Runs in the
 * page's world; see the top of this file.
 */
export function servePictures(): void {
  const page = window as unknown as Record<string, unknown>;
  if (page[STARTED]) return;
  page[STARTED] = true;

  const root = document.documentElement;

  /**
   * The token auth-cookie last announced, which is the one its capture holds.
   * It comes first: auth-cookie takes any token in a request it sees for a
   * new one, so a request of ours with an older token would hand that one to
   * the rest of Tools as the latest.
   */
  let pageToken = "";
  /** The token in Tools' storage, for a page whose requests auth-cookie has not seen yet. */
  let handedToken = "";
  /** Tokens the servers turned down, so the next attempt waits for another. */
  const refused = new Set<string>();

  let socket: WebSocket | null = null;
  let connecting = false;
  /** The topic subscribed to over `socket`. */
  let subscribed: string | null = null;
  let retryMs = RETRY_MIN_MS;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let idleTimer: ReturnType<typeof setTimeout> | undefined;
  /** Pictures are fetched one at a time, so they are handed over in the order they were announced. */
  let fetching: Promise<void> = Promise.resolve();
  const kept: string[] = [];

  function token(): string {
    return [ pageToken, handedToken ].find(value => value && !refused.has(value)) ?? "";
  }

  function wanted(): string | null {
    return root.getAttribute(FOLLOW_ATTR) || null;
  }

  window.addEventListener(AUTH_EVENT, (event) => {
    const value = (event as CustomEvent<{ authValue?: unknown }>).detail?.authValue;
    if (typeof value !== "string" || !value || value === pageToken) return;
    pageToken = value;
    sync();
  });
  window.addEventListener(TOKEN_EVENT, (event) => {
    const value = (event as CustomEvent<unknown>).detail;
    if (typeof value !== "string" || !value || value === handedToken) return;
    handedToken = value;
    sync();
  });
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: [ FOLLOW_ATTR ] });
  sync();

  /** Bring the connection and its subscription in line with what `<html>` asks for. */
  function sync(): void {
    const topic = wanted();
    if (topic) {
      clearTimeout(idleTimer);
      idleTimer = undefined;
    }

    if (!socket) {
      if (topic && !connecting && !retryTimer) void connect();
      return;
    }
    if (socket.readyState !== WebSocket.OPEN) return;

    if (subscribed !== topic) {
      if (subscribed) send({ type: "unsubscribe", channel: CHANNEL, topic: subscribed });
      if (topic) send({ type: "subscribe", channel: CHANNEL, topic });
      subscribed = topic;
    }
    showLive(subscribed);
    if (!topic && !idleTimer) idleTimer = setTimeout(closeIdle, IDLE_MS);
  }

  async function connect(): Promise<void> {
    const using = token();
    // A new token, or a new board to follow, tries again.
    if (!using) return;

    connecting = true;
    let turnedDown = false;
    try {
      const response = await fetch(TICKETS, { method: "POST", headers: { Authorization: `Bearer ${using}` } });
      if (response.status === 401 || response.status === 403) {
        refused.add(using);
        turnedDown = true;
        return;
      }
      if (!response.ok) throw new Error(`ticket refused: ${response.status}`);
      const { code } = await response.json() as { code?: unknown };
      if (typeof code !== "string" || !code) throw new Error("no ticket");
      if (wanted()) open(code);
    } catch (error) {
      console.warn("[Board Pictures] could not connect", error);
      retryLater();
    } finally {
      connecting = false;
      // Another token may have come in while this one was being turned down.
      if (turnedDown) sync();
    }
  }

  function open(code: string): void {
    const opened = new WebSocket(`${SUBSCRIBE}?code=${encodeURIComponent(code)}`);
    socket = opened;
    subscribed = null;
    opened.addEventListener("open", () => {
      retryMs = RETRY_MIN_MS;
      sync();
    });
    opened.addEventListener("message", event => receive(event.data));
    opened.addEventListener("close", () => {
      if (socket !== opened) return;
      socket = null;
      subscribed = null;
      showLive(null);
      if (wanted()) retryLater();
    });
  }

  function retryLater(): void {
    if (retryTimer || !wanted()) return;
    retryTimer = setTimeout(() => {
      retryTimer = undefined;
      sync();
    }, retryMs);
    retryMs = Math.min(retryMs * 2, RETRY_MAX_MS);
  }

  function closeIdle(): void {
    idleTimer = undefined;
    if (wanted() || !socket) return;
    const closing = socket;
    socket = null;
    subscribed = null;
    showLive(null);
    closing.close();
  }

  function send(message: Record<string, unknown>): void {
    socket?.send(JSON.stringify(message));
  }

  function showLive(topic: string | null): void {
    if (topic) root.setAttribute(LIVE_ATTR, topic);
    else root.removeAttribute(LIVE_ATTR);
  }

  function receive(raw: unknown): void {
    if (typeof raw !== "string") return;
    let message: { channel?: unknown; topic?: unknown; data?: { url?: unknown } };
    try {
      message = JSON.parse(raw);
    } catch {
      return;
    }
    if (message.channel !== CHANNEL || typeof message.topic !== "string" || message.topic !== subscribed) return;
    let url: URL;
    try {
      url = new URL(String(message.data?.url), PICTURES);
    } catch {
      return;
    }
    if (url.origin !== PICTURES || !message.data?.url) return;

    const topic = message.topic;
    fetching = fetching.then(() => fetchPicture(topic, url.href));
  }

  async function fetchPicture(topic: string, url: string): Promise<void> {
    let src: string | null = null;
    const using = token();
    try {
      const response = await fetch(url, { headers: { Authorization: `Bearer ${using}` } });
      if (response.status === 401 || response.status === 403) refused.add(using);
      if (response.ok) src = keep(URL.createObjectURL(await response.blob()));
    } catch (error) {
      console.warn("[Board Pictures] could not fetch a picture", error);
    }
    const detail: PictureDetail = { topic, src };
    window.dispatchEvent(new CustomEvent(PICTURE_EVENT, { detail }));
  }

  function keep(src: string): string {
    kept.push(src);
    while (kept.length > KEPT) URL.revokeObjectURL(kept.shift()!);
    return src;
  }
}
