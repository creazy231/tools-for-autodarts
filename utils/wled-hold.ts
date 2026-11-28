import type { IWled } from "@/utils/storage";

/**
 * Play-through: an effect with a length (`IWled.length`, one run of its
 * animation) holds the lights for that long once it is out, and what the game
 * sets meanwhile waits for it, so the next trigger no longer cuts an animation
 * short. WLED applies every preset at once, so only the sender can wait. Spec:
 * docs/superpowers/specs/2026-11-28-wled-play-through-design.md.
 *
 * Nothing here sends, reads the config or keeps time of its own: the match and
 * lobby runtime (entrypoints/match.content/wled.ts) says how an effect goes
 * out and brings the clock and the timers, so tsx runs this with its own.
 */

/**
 * The longest an effect holds the lights, in seconds. One run of an animation
 * takes a few seconds, and while the lights are held the game's effects wait:
 * a minute is more than any animation, and still no lights held for good.
 */
export const MAX_LENGTH_S = 60;

/**
 * How many of the game's events wait for the lights at most. One more pushes
 * out the oldest, so the lights never fall far behind a fast game.
 */
export const MAX_WAITING = 2;

/**
 * How long `effect` holds the lights once it is out, in ms, at most
 * MAX_LENGTH_S. 0 holds nothing, as before play-through: no length, or one
 * that isn't a positive number, so a hand-edited config can't hold them.
 */
export function lengthMs(effect: Pick<IWled, "length">): number {
  const seconds = effect.length;
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds <= 0) return 0;
  return Math.min(seconds, MAX_LENGTH_S) * 1000;
}

/** What the hold needs from the runtime: how an effect goes out, how long it holds, and a clock with timers. */
export interface HoldRuntime<T> {
  /**
   * `item` goes out the way every effect does: sent, or left be where *Don't
   * restart a running effect* finds the lights showing it already. Its
   * duration starts here, not when it was set.
   */
  deliver: (item: T) => void;
  /** Whether the lights show `item` already, so that *Don't restart a running effect* would leave them be. */
  showing: (item: T) => boolean;
  /** How long `item` holds the lights once it is out, in ms (lengthMs); 0 for none. */
  lengthOf: (item: T) => number;
  /** The time in ms, from a clock that never goes back, such as performance.now(). */
  now: () => number;
  setTimer: (run: () => void, ms: number) => unknown;
  clearTimer: (timer: unknown) => void;
}

/** The lights' hold, and the effects that wait for it. */
export interface LightsHold<T> {
  /**
   * An effect the game sets. While nothing holds the lights it goes out at
   * once, as it always did; while something does, it waits, and the waiting
   * effects go out in the order they were set, each as the hold before it ends.
   *
   * `fallback` is what a moment without an effect of its own brings: `gameon`
   * after a dart, the turn's kept effect between darts, the resting effect
   * after a duration. It is the background: it never takes an event's place in
   * line, as only the latest waits, always last and not counted among the
   * MAX_WAITING, and an event set after it drops it, as the moment it stood
   * for is over; and it never holds the lights, whatever its length, so the
   * next event goes out at once.
   */
  set: (item: T, fallback: boolean) => void;
  /** Leaving the page, or WLED starting on one: nothing holds the lights, nothing waits, and no timer runs. */
  clear: () => void;
  /** How many of the game's events wait for the lights. A waiting fallback isn't counted. */
  waiting: () => number;
}

/**
 * The lights' hold, over `runtime`. When an event goes out, sent or left be as
 * the lights show it already, the lights are held for its length from that
 * moment. A fallback never holds them, sent or left be: it is the background
 * and gives way at once, so the kept turn effect, which comes back after every
 * dart without an effect of its own, never makes the next dart's animation
 * wait for a whole run of the player's loop. When the hold ends, the first
 * effect waiting goes out; one that holds nothing lets the next go right after
 * it. When it ends with nothing waiting, nothing is sent: the animation loops
 * on.
 */
export function createLightsHold<T>(runtime: HoldRuntime<T>): LightsHold<T> {
  /** When the hold ends, by the runtime's clock. At or before now, nothing holds the lights. */
  let until = Number.NEGATIVE_INFINITY;
  /** The events waiting, oldest first: MAX_WAITING at most. */
  let events: T[] = [];
  /** The latest fallback set while the lights were held, unless an event came after it: the last to go out. */
  let fallback: { item: T } | undefined;
  /** The timer for the end of the hold, set while something waits. */
  let timer: { handle: unknown } | undefined;

  const held = (): boolean => runtime.now() < until;

  /** `item` out now, and the hold it starts: an event's length, and nothing for a fallback. */
  function goOut(item: T, isFallback: boolean): void {
    runtime.deliver(item);
    const ms = isFallback ? 0 : runtime.lengthOf(item);
    if (ms > 0) until = Math.max(until, runtime.now() + ms);
  }

  /** What waits goes out, events first and in order, until an effect holds the lights again or nothing is left. */
  function drain(): void {
    while (!held() && (events.length > 0 || fallback)) {
      if (events.length > 0) {
        goOut(events.shift() as T, false);
      } else if (fallback) {
        const { item } = fallback;
        fallback = undefined;
        goOut(item, true);
      }
    }
    arm();
  }

  /** A timer for the end of the hold while something waits. None otherwise: a hold that ends with nothing waiting sends nothing. */
  function arm(): void {
    if (timer) runtime.clearTimer(timer.handle);
    timer = undefined;
    if (events.length === 0 && !fallback) return;
    const handle = runtime.setTimer(() => {
      timer = undefined;
      drain();
    }, Math.max(0, until - runtime.now()));
    timer = { handle };
  }

  return {
    set(item, isFallback) {
      // A timer can fire late, a hidden tab's by a second or more: what waited from before goes first.
      drain();
      if (!held()) {
        goOut(item, isFallback);
        arm();
        return;
      }
      if (!isFallback) fallback = undefined;
      if (events.length === 0 && runtime.showing(item)) {
        // First in line, and already what the lights show: there is nothing for it to wait for, so it is left be at
        // once, as without a hold, and replaces a waiting fallback. An event holds the lights again from now.
        fallback = undefined;
        goOut(item, isFallback);
        arm();
        return;
      }
      if (isFallback) {
        fallback = { item };
      } else {
        events.push(item);
        if (events.length > MAX_WAITING) events.shift();
      }
      arm();
    },
    clear() {
      until = Number.NEGATIVE_INFINITY;
      events = [];
      fallback = undefined;
      if (timer) runtime.clearTimer(timer.handle);
      timer = undefined;
    },
    waiting: () => events.length,
  };
}
