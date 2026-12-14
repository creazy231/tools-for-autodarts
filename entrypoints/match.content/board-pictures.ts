import type { PictureDetail } from "@/utils/board-pictures";

import { FOLLOW_ATTR, LIVE_ATTR, PICTURE_EVENT, TOKEN_EVENT, pictureTopic } from "@/utils/board-pictures";
import { AutodartsToolsGlobalStatus } from "@/utils/storage";

/**
 * Darts Zoom's own camera pictures, for close-ups while autodarts' board stays
 * drawn (#265): the content script's half. The page's half fetches them, and
 * explains why it has to — see utils/board-pictures.ts.
 */
export interface PictureFeed {
  /** Follow this board's pictures from now on: the board of the player up, or none. */
  follow: (board: string | null | undefined) => void;
  /**
   * Whether a dart thrown now gets a picture: a board is followed, over a
   * connection that is open. A dart that gets none shows the drawn board at
   * once instead of waiting for one.
   */
  live: () => boolean;
  stop: () => void;
}

/**
 * Hand each picture of the followed board's `camera` (counted from 1) to
 * `onPicture` as it comes, with `null` for one that was announced but would
 * not load.
 */
export function followPictures(camera: number, onPicture: (src: string | null) => void): PictureFeed {
  const root = document.documentElement;
  let topic: string | null = null;

  const onPictureEvent = (event: Event) => {
    const detail = (event as CustomEvent<PictureDetail>).detail;
    if (!topic || detail?.topic !== topic) return;
    onPicture(typeof detail.src === "string" ? detail.src : null);
  };
  window.addEventListener(PICTURE_EVENT, onPictureEvent);

  // The page's half hears every token the page itself uses once auth-cookie
  // has seen one. Until then it has the token Tools last stored, which this
  // hands over now and again whenever it changes, from any tab. A string, so
  // Firefox lets the page read it.
  const handOver = (token: string | undefined) => {
    if (token) window.dispatchEvent(new CustomEvent(TOKEN_EVENT, { detail: token }));
  };
  void AutodartsToolsGlobalStatus.getValue().then(status => handOver(status?.auth?.token));
  const unwatchToken = AutodartsToolsGlobalStatus.watch(status => handOver(status?.auth?.token));

  return {
    follow(board) {
      const next = board ? pictureTopic(board, camera) : null;
      if (next === topic) return;
      topic = next;
      if (topic) root.setAttribute(FOLLOW_ATTR, topic);
      else root.removeAttribute(FOLLOW_ATTR);
    },
    live: () => !!topic && root.getAttribute(LIVE_ATTR) === topic,
    stop() {
      window.removeEventListener(PICTURE_EVENT, onPictureEvent);
      unwatchToken();
      topic = null;
      root.removeAttribute(FOLLOW_ATTR);
    },
  };
}
