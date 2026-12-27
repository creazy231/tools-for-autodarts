import type { BoardStatus } from "@/utils/types";
import type { RoomStore } from "@/utils/team-room";
import type { LibrarySet } from "@/utils/library-sets";
import type { TriggerLevel } from "@/utils/game-events/priorities";
import type { GameMode } from "@/utils/game-modes";

import { defaultColors, normalizeColors } from "@/utils/colors";
import { renameSettings } from "@/utils/config-renames";
import { SIZE_DEFAULT as ENHANCED_SCORING_DISPLAY_SIZE, SUGGESTION_SIZE_DEFAULT as ENHANCED_SCORING_DISPLAY_SUGGESTION_SIZE } from "@/utils/enhanced-scoring-display";
import { defaultInstantReplay, normalizeInstantReplay } from "@/utils/instant-replay";
import { type LineupStore, type SavedTeam, type ShiftStore, normalizeTeams, withOnlineTeams } from "@/utils/teams";

export interface IConfig {
  version: number;
  discord: {
    enabled: boolean;
    manually: boolean;
    url: string;
    autoStartAfterTimer?: {
      enabled: boolean;
      minutes: number;
      stream: boolean;
      matchId: string;
      messageId: string;
    };
  };
  autoStart: {
    enabled: boolean;
  };
  qrCode: {
    enabled: boolean;
  };
  streamingMode: {
    enabled: boolean;
    /**
     * Which skin the overlay wears. Anything that is not "v2" draws the classic
     * one, so a config stored before this existed needs no migration.
     */
    design: "classic" | "v2";
    backgroundImage: boolean;
    chromaKeyColor: string;
    image: string;
    throws: boolean;
    footerText: string;
    board: boolean;
    boardImage: boolean;
    avg: boolean; // P4394
    checkout: boolean; // Display checkout suggestions
    scoreBoardSettings: {
      scale: number;
      x: number;
      y: number;
    };
    coordsSettings: {
      scale: number;
      x: number;
      y: number;
    };
    /**
     * Lock layout (#278): nothing on the overlay can be dragged or scaled, and
     * the window no longer decides anything. Missing is unlocked, the layout
     * every config had before this, so it needs no migration.
     */
    locked?: boolean;
    /**
     * What the window had decided when the layout was locked, kept so that
     * locking changes nothing on screen: the scoreboard's fit to the window
     * (`fitScale` in the overlay) and the board's width in px (35 % of the
     * window's). The overlay writes it the first time it is up while locked;
     * unlocking, from either place, removes it.
     */
    lockedFit?: {
      scoreBoard: number;
      boardPx: number;
    };
  };
  colors: {
    enabled: boolean;
    /** The card of the player whose turn it is. */
    card: ColorScheme;
    /** The page behind the match, or behind every page with `everywhere`. */
    page: ColorScheme;
    everywhere: boolean;
    /** Every other card, and the throw bar. "" is autodarts' own, here and in the two below. */
    cards: string;
    text: string;
    actionBar: string;
  };
  recentLocalPlayers: {
    enabled: boolean;
    cap: number;
    players: string[];
  };
  takeout: {
    enabled: boolean;
  };
  smallerScores: {
    enabled: boolean;
  };
  sounds: {
    enabled: boolean;
  };
  externalBoards: {
    enabled: boolean;
    boards: {
      id: string;
      name: string;
    }[];
  };
  automaticFullscreen: {
    enabled: boolean;
  };
  largerLegsSets: {
    enabled: boolean;
    value: number;
  };
  largerPlayerMatchData: {
    enabled: boolean;
    value: number;
  };
  largerPlayerNames: {
    enabled: boolean;
    value: number;
  };
  automaticNextLeg: {
    enabled: boolean;
    sec: number;
  };
  winnerAnimation: {
    enabled: boolean;
  };
  nextPlayerOnTakeOutStuck: {
    enabled: boolean;
    sec: number;
  };
  /** Everyone plays at the host's board; see entrypoints/lobby.content/local-lobby.ts. Was `teamLobby`. */
  localLobby: {
    enabled: boolean;
  };
  /** See utils/teams.ts. */
  teams: {
    enabled: boolean;
    /** Most recently used first. */
    saved: SavedTeam[];
    /** Own scores' e-darts partner rule; see utils/teams.ts. */
    partnerRule: boolean;
    /** Online Teams: share this account's teams with the other Tools in a lobby; see utils/team-room.ts. */
    online: boolean;
  };

  animations: {
    enabled: boolean;
    /**
     * The game modes it doesn't play in: see playsIn in utils/game-modes.ts,
     * the only reader. Missing plays everywhere, so every config saved before
     * this plays as it did and nothing was migrated; it is only stored while a
     * mode is switched off.
     */
    disabledGameModes?: GameMode[];
    /**
     * Which triggers count for more, most important first: see
     * utils/game-events/priorities.ts, the only reader. Missing is the
     * feature's default order, so nothing was migrated; it is only stored
     * while the order differs from it.
     */
    priorityOrder?: TriggerLevel[];
    duration?: number;
    delayStart?: number;
    objectFit?: "cover" | "contain";
    viewMode?: "full-page" | "board-only";
    /** The animations that play: the set in use's. */
    data: IAnimation[];
    /**
     * Every set of this list in the user's order, the set in use by its id and
     * name only (utils/library-sets.ts). Absent until a second set is made:
     * until then the list above is the one set there is.
     */
    sets?: LibrarySet<"data", IAnimation>[];
    /** The id of the set in use, whose list is the one above. */
    activeSet?: string;
  };
  caller: {
    enabled: boolean;
    /** As `animations.disabledGameModes`. */
    disabledGameModes?: GameMode[];
    /** As `animations.priorityOrder`. */
    priorityOrder?: TriggerLevel[];
    callEveryDart: boolean;
    callCheckout: boolean;
    preferCombinedThrows: boolean;
    /** The sounds that play: the set in use's. */
    sounds: ISound[];
    /**
     * Every set of this list in the user's order, the set in use by its id and
     * name only (utils/library-sets.ts). Absent until a second set is made:
     * until then the list above is the one set there is.
     */
    sets?: LibrarySet<"sounds", ISound>[];
    /** The id of the set in use, whose list is the one above. */
    activeSet?: string;
  };
  soundFx: {
    enabled: boolean;
    /** As `animations.disabledGameModes`. */
    disabledGameModes?: GameMode[];
    /** As `animations.priorityOrder`. */
    priorityOrder?: TriggerLevel[];
    /** The sounds that play: the set in use's. */
    sounds: ISound[];
    /**
     * Every set of this list in the user's order, the set in use by its id and
     * name only (utils/library-sets.ts). Absent until a second set is made:
     * until then the list above is the one set there is.
     */
    sets?: LibrarySet<"sounds", ISound>[];
    /** The id of the set in use, whose list is the one above. */
    activeSet?: string;
  };
  /**
   * Autodarts' own dart-landed sound, kept for throws you cannot already hear.
   *
   * Its switch is drawn into autodarts' own sound settings rather than onto a
   * settings card of ours — see utils/quiet-own-darts-switch.ts — so this is
   * where that switch is remembered and nothing else reads it.
   *
   * Off by default: until someone asks for it, the site should sound exactly
   * the way autodarts built it to.
   */
  quietOwnDarts: {
    enabled: boolean;
  };
  boardView: {
    enabled: boolean;
    view: "image" | "camera-1" | "camera-2" | "camera-3";
  };
  /**
   * Which design autodarts' drawn dartboard wears — see utils/board-skins.ts.
   *
   * "default" leaves the site's own board alone. The feature still keeps the
   * board on the drawn one while it is on, since that is the only view a skin
   * can be seen in.
   */
  boardSkins: {
    enabled: boolean;
    skin: "default" | "v1" | "qwellcode" | "opal" | "marble" | "sorbet";
    /**
     * Only the visits thrown at your board wear the skin and keep the drawn
     * board up (utils/own-board.ts says whose those are). Everybody else's are
     * left to autodarts, which shows their camera — an online opponent's live
     * board (#256).
     *
     * Off by default, which is how the feature has always worked, and missing
     * from configs saved before it existed, which reads as off.
     */
    onlyOwnBoard?: boolean;
  };
  zoom: {
    enabled: boolean;
    position: "top" | "bottom" | "board";
    level: number;
    /** Milliseconds the board stays zoomed on a dart, in the `board` position. */
    resetAfterMs: number;
    /**
     * Milliseconds a close-up from a camera waits for the picture taken after
     * its own dart before it shows the board as it is, in the `top` and
     * `bottom` positions. See `pictureWait` in entrypoints/match.content/zoom.ts.
     */
    pictureWaitMs: number;
    /**
     * Where the close-ups come from: a camera's own picture, or a copy of the
     * drawn board. It is also what the board shows while a game is on, unless
     * `keepBoardDrawn` keeps that drawn. The same choice Board View offers;
     * that feature takes over the board when it is switched on.
     */
    mode: "image" | "camera-1" | "camera-2" | "camera-3";
    /**
     * Keeps autodarts' board on the drawn board while the close-ups show a
     * camera, whose pictures Darts Zoom then fetches itself (#265). Only read
     * for a camera `mode` in the `top` and `bottom` positions.
     *
     * Off by default, which is how the feature has always worked, and missing
     * from configs saved before it existed, which reads as off.
     */
    keepBoardDrawn?: boolean;
    zoomOn: "everyone" | "opponents";
    showMarker: boolean;
    onlyOnCheckout: boolean;
    /**
     * Where the user has dragged autodarts' own action bar to, in viewport
     * pixels from the top left; `null` is the corner the bottom position puts
     * it in on its own.
     *
     * Only the bottom position moves the bar at all, so only it reads this.
     * The point is clamped back into the window whenever the layout changes,
     * so one saved on a larger screen comes back on a smaller one.
     */
    actionBarPosition: { x: number; y: number } | null;
  };
  quickCorrection: {
    enabled: boolean;
    scale: number;
  };
  enhancedScoringDisplay: {
    enabled: boolean;
    /** How large the score bar draws the darts' points and the total, in percent: 100 is the standard size (utils/enhanced-scoring-display.ts). */
    size: number;
    /** How large the checkout suggestion is drawn, in percent of the site's own size. */
    suggestionSize: number;
    /** The checkout suggestion's colour, `#rrggbb`, or empty for the site's own green. */
    suggestionColor: string;
  };
  instantReplay: {
    enabled: boolean;
    deviceId: string;
    /**
     * Replay only a leg won at your board, which is all the camera sees: not
     * one an online opponent won at theirs, nor a bot's (utils/instant-replay.ts,
     * wonElsewhere).
     */
    onlyOwnBoard: boolean;
    /** Seconds of footage from before the winning dart. */
    before: number;
    /** Seconds of footage from after it. The replay can only start once these are filmed. */
    after: number;
    /** Seconds to wait after the leg is won before the replay covers the screen, or `after` where that is longer. */
    startDelay: number;
    viewMode?: "full-page" | "board-only";
    zoom: number;
    positionX: number;
    positionY: number;
  };
  wledFx: {
    enabled: boolean;
    /** As `animations.disabledGameModes`. */
    disabledGameModes?: GameMode[];
    /** As `animations.priorityOrder`. */
    priorityOrder?: TriggerLevel[];
    onlyOnce: boolean;
    /**
     * After a dart that sets off no effect of its own, the effect its turn
     * started with plays again rather than `gameon`: the player's, their
     * team's, `next_player` or `bot_throw`. Missing is off, as before there
     * was the option.
     */
    keepTurnEffect?: boolean;
    /** The effects that play: the set in use's (utils/library-sets.ts). */
    effects: IWled[];
    /**
     * Every set of this list in the user's order, the set in use by its id and
     * name only (utils/library-sets.ts). Absent until a second set is made:
     * until then the list above is the one set there is.
     */
    sets?: IWledSet[];
    /** The id of the set in use, whose effects are `effects`. */
    activeSet?: string;
    /** The user's WLED as typed in *Your WLED*; absent until typed. Effects keep their own addresses. */
    device?: string;
  };
  gotcha: {
    enabled: boolean;
  };
}

/**
 * A gradient Colors paints: autodarts' own ("default", which draws nothing),
 * one of the presets in utils/colors.ts, or a pair picked by hand ("custom").
 * `from` and `to` always hold the colours it shows, so nothing that draws it
 * needs the preset list.
 */
export interface ColorScheme {
  preset: string;
  from: string;
  to: string;
}

export interface ISoundTTS {
  text: string;
  voiceURI: string;
  lang: string;
  rate: number;
  pitch: number;
}

export interface ISound {
  name: string;
  url: string;
  base64: string;
  enabled: boolean;
  triggers: string[];
  soundId?: string;
  tts?: ISoundTTS;
  /**
   * How loud it plays, as a percentage of its file: 0–200, or 0–100 for text
   * to speech. Missing is 100, so every sound saved before this plays as it
   * always has; it is only stored when it is something else. Read it through
   * soundVolume in utils/sound-volume.ts, never directly.
   */
  volume?: number;
}

export interface IAnimation {
  url: string;
  triggers: string[];
  enabled: boolean;
  animationId?: string;
  /**
   * How long it stays up, in seconds, when it has a length of its own. Missing
   * is the Show for option (`animations.duration`), so every animation saved
   * before this plays as it always has; it is only stored when it is set. Read
   * it through ownDuration / animationDuration in utils/animation-duration.ts,
   * never directly.
   */
  duration?: number;
}

export interface IGlobalStatus {
  isFirstStart: boolean;
  user: {
    name: string;
  };
  auth?: {
    token: string;
  };
}

export interface IPlayerInfo {
  id?: string;
  index?: number;
  name: string;
  score: string;
  isActive: boolean;
  legs?: string;
  sets?: string;
  darts?: string;
  stats?: string;
  matchHasLegs?: boolean;
  matchHasSets?: boolean;
  userId?: string;
  avatarUrl?: string;
  hostId?: string;
  boardId?: string;
  cpuPPR?: number | null;
  user?: {
    id: string;
    name: string;
    avatarUrl: string;
    userSettings: {
      showCheckoutGuide: boolean;
      countEachThrow: boolean;
      showChalkboard: boolean;
      showAnimations: boolean;
      caller: string;
      callerEmotion: string;
      callerLanguage: string;
      callerVolume: number;
      callScores: boolean;
      callCheckouts: boolean;
      showSeasonalEffects: boolean;
    };
    country: string;
    legsPlayed: number;
    total180s: number;
    average: number;
    averageUntil170: number;
    first9Average: number;
    checkoutRate: number;
    tournamentsPlayed: number;
    tournamentWins: number;
    tournamentAverage: number;
    tournamentAverageUntil170: number;
    tournament180s: number;
  };
  host?: {
    id: string;
    name: string;
    avatarUrl: string;
    userSettings: {
      showCheckoutGuide: boolean;
      countEachThrow: boolean;
      showChalkboard: boolean;
      showAnimations: boolean;
      caller: string;
      callerEmotion: string;
      callerLanguage: string;
      callerVolume: number;
      callScores: boolean;
      callCheckouts: boolean;
      showSeasonalEffects: boolean;
    };
    country: string;
    legsPlayed: number;
    total180s: number;
    average: number;
    averageUntil170: number;
    first9Average: number;
    checkoutRate: number;
    tournamentsPlayed: number;
    tournamentWins: number;
    tournamentAverage: number;
    tournamentAverageUntil170: number;
    tournament180s: number;
  };
}

export interface ILobbyStatus {
  isPrivate: boolean;
  id?: string;
  createdAt?: string;
  variant?: string;
  settings?: {
    baseScore: number;
    bullMode: string;
    inMode: string;
    maxRounds: number;
    outMode: string;
  };
  bullOffMode?: string;
  host?: {
    id: string;
    name: string;
    avatarUrl: string;
    userSettings: {
      showCheckoutGuide: boolean;
      countEachThrow: boolean;
      showChalkboard: boolean;
      showAnimations: boolean;
      caller: string;
      callerEmotion: string;
      callerLanguage: string;
      callerVolume: number;
      callScores: boolean;
      callCheckouts: boolean;
      showSeasonalEffects: boolean;
    };
    country: string;
    legsPlayed: number;
    total180s: number;
    average: number;
    averageUntil170: number;
    first9Average: number;
    checkoutRate: number;
    tournamentsPlayed: number;
    tournamentWins: number;
    tournamentAverage: number;
    tournamentAverageUntil170: number;
    tournament180s: number;
  };
  players?: any | null;
  maxPlayers?: number;
}

export enum WledType {
  PRESET = "PRESET",
  URL = "URL",
  API = "API",
}

export interface IWledLook {
  fx: number; // the device's effect id for fxName when the look was made
  fxName: string; // its name in /json/eff: ids move between WLED versions, names don't
  color: [number, number, number];
  palette: number;
  speed: number; // 0–255
  intensity: number; // 0–255
  brightness?: number; // 1–255; absent leaves the device's brightness as it is. The dialog sets none, and keeps a stored one
}

export interface IWled {
  name: string;
  type: WledType;
  url: string;
  preset: string;
  json_api: string;
  enabled: boolean;
  triggers: string|string[];
  /** Seconds the effect shows before the resting effect comes back; absent or 0 plays until the next effect, as before 3.5. */
  duration?: number;
  /**
   * Seconds one run of the effect's animation takes. Once the effect is out for an event, the effects the game sets
   * wait until it has played this long (utils/wled-hold.ts); out as a fallback (gameon after a dart, the turn's kept
   * effect, the resting effect) it holds nothing. Absent or 0 holds nothing: the next effect takes over at once, as before.
   */
  length?: number;
  /** The settings of a *Colour & effect*, so its dialog opens on them again. `json_api` is the state sent, which 3.4.0 sends unchanged. */
  look?: IWledLook;
}

/**
 * A list of WLED effects kept for an occasion, such as Halloween. One set is in
 * use at a time, and its effects are `wledFx.effects`: see utils/library-sets.ts.
 * A set added from an animation pack remembers which (utils/wled-packs.ts).
 */
export type IWledSet = LibrarySet<"effects", IWled> & { pack?: IWledSetPack };

/** The animation pack a set was added from: its id, its size ("64x8") and the version added, to offer an update. */
export interface IWledSetPack {
  id: string;
  size: string;
  version: string;
}

export type TBoardStatus = BoardStatus | undefined;

export const defaultConfig: IConfig = {
  version: 22,
  discord: {
    enabled: false,
    manually: false,
    url: "",
    autoStartAfterTimer: {
      enabled: false,
      minutes: 5,
      stream: false,
      matchId: "",
      messageId: "",
    },
  },
  autoStart: {
    enabled: false,
  },
  qrCode: {
    enabled: false,
  },
  streamingMode: {
    enabled: false,
    design: "classic",
    backgroundImage: false,
    chromaKeyColor: "#009933",
    image: "",
    throws: false,
    footerText: "",
    board: false,
    boardImage: false,
    avg: false, // P42de
    checkout: false,
    scoreBoardSettings: {
      scale: 1,
      x: 0,
      y: 0,
    },
    coordsSettings: {
      scale: 1,
      x: 0,
      y: 0,
    },
    locked: false,
  },
  // autodarts' own colours throughout, so switching Colors on changes nothing
  // until something is picked
  colors: defaultColors(),
  recentLocalPlayers: {
    enabled: false,
    cap: 10,
    players: [],
  },
  takeout: {
    enabled: false,
  },
  smallerScores: {
    enabled: false,
  },
  caller: {
    enabled: false,
    callEveryDart: false,
    callCheckout: false,
    preferCombinedThrows: false,
    sounds: [],
  },
  sounds: {
    enabled: false,
  },
  externalBoards: {
    enabled: false,
    boards: [],
  },
  automaticFullscreen: {
    enabled: false,
  },
  largerLegsSets: {
    enabled: false,
    value: 2.5,
  },
  largerPlayerMatchData: {
    enabled: false,
    value: 2,
  },
  largerPlayerNames: {
    enabled: false,
    value: 2.5,
  },
  automaticNextLeg: {
    enabled: false,
    sec: 5,
  },
  winnerAnimation: {
    enabled: false,
  },
  nextPlayerOnTakeOutStuck: {
    enabled: false,
    sec: 10,
  },
  localLobby: {
    enabled: false,
  },
  teams: {
    enabled: false,
    saved: [],
    partnerRule: false,
    online: true,
  },

  boardView: {
    enabled: false,
    view: "camera-1",
  },
  boardSkins: {
    enabled: false,
    skin: "default",
    onlyOwnBoard: false,
  },
  zoom: {
    enabled: false,
    position: "bottom",
    resetAfterMs: 1000,
    pictureWaitMs: 1500,
    level: 3,
    mode: "camera-1",
    keepBoardDrawn: false,
    zoomOn: "everyone",
    showMarker: true,
    onlyOnCheckout: false,
    actionBarPosition: null,
  },
  quickCorrection: {
    enabled: false,
    scale: 1,
  },
  enhancedScoringDisplay: {
    enabled: false,
    size: ENHANCED_SCORING_DISPLAY_SIZE,
    suggestionSize: ENHANCED_SCORING_DISPLAY_SUGGESTION_SIZE,
    suggestionColor: "",
  },
  instantReplay: defaultInstantReplay(),
  animations: {
    enabled: false,
    duration: 5,
    delayStart: 1,
    objectFit: "cover",
    viewMode: "board-only",
    data: [
      {
        url: "https://media.tenor.com/G4cRydvvtU4AAAAM/ted-hankey-darts.gif",
        triggers: [ "t20_t20_bull" ],
        enabled: true,
      },
      {
        url: "https://media1.tenor.com/m/uhkDiMdcP44AAAAd/rapid-darts-darts.gif",
        triggers: [ "gameshot" ],
        enabled: true,
      },
      {
        url: "https://media1.tenor.com/m/QriSf7Rc78cAAAAd/darts-niner.gif",
        triggers: [ "gameshot" ],
        enabled: true,
      },
      {
        url: "https://media.tenor.com/VGyxDGucFyAAAAAM/dancing-bubbly.gif",
        triggers: [ "gameshot" ],
        enabled: true,
      },
      {
        url: "https://media1.tenor.com/m/2SQcMaUE_D8AAAAd/celebrate-winner.gif",
        triggers: [ "gameshot" ],
        enabled: true,
      },
      {
        url: "https://media1.tenor.com/m/HhqlzHe8tXsAAAAd/bulls-eye-anderson.gif",
        triggers: [ "bull", "s50" ],
        enabled: true,
      },
      {
        url: "https://media1.tenor.com/m/Oqlecl-G3xAAAAAd/simon-whitlock-darts-bull.gif",
        triggers: [ "bull", "s50" ],
        enabled: true,
      },
      {
        url: "https://media1.tenor.com/m/pJJbIyu-Bf0AAAAd/tony-o-shea-tony.gif",
        triggers: [ "bull", "s50" ],
        enabled: true,
      },
      {
        url: "https://media1.tenor.com/m/bYQ_X5uvRrIAAAAd/gerwyn-price-darts.gif",
        triggers: [ "180" ],
        enabled: true,
      },
      {
        url: "https://media1.tenor.com/m/lTiUQMnV_qQAAAAC/gerwynprice-darts.gif",
        triggers: [ "180" ],
        enabled: true,
      },
      {
        url: "https://media.tenor.com/xFkVft-1xMQAAAAM/gerwyn-price-darts.gif",
        triggers: [ "180" ],
        enabled: true,
      },
      {
        url: "https://media.tenor.com/uL_HJCSQfkIAAAAM/throw-toss.gif",
        triggers: [ "180" ],
        enabled: true,
      },
      {
        url: "https://media1.tenor.com/m/psyC1iEr058AAAAd/bulls-eye-animation.gif",
        triggers: [ "outside" ],
        enabled: true,
      },
      {
        url: "https://media1.tenor.com/m/x715u156Jz4AAAAd/bbc-america-darts-bbca.gif",
        triggers: [ "outside" ],
        enabled: true,
      },
      {
        url: "https://media.tenor.com/sbknQ0awa2sAAAAM/bbc-america-darts-bbca.gif",
        triggers: [ "outside" ],
        enabled: true,
      },
      {
        url: "https://media.tenor.com/kD_PH0LHaHEAAAAM/sigh-growl.gif",
        triggers: [ "outside" ],
        enabled: true,
      },
      {
        url: "https://media1.tenor.com/m/jaqTZHiIA7EAAAAd/james-wade-darts.gif",
        triggers: [ "busted" ],
        enabled: true,
      },
      {
        url: "https://media.tenor.com/LU60882wezcAAAAM/fallon-sherrock-sports.gif",
        triggers: [ "busted" ],
        enabled: true,
      },
      {
        url: "https://media.tenor.com/Rpa8qRNWZ3UAAAAM/glen-durrant-miss.gif",
        triggers: [ "busted" ],
        enabled: true,
      },
      {
        url: "https://media.tenor.com/tfkMfGGbcLoAAAAM/bbc-america-darts-bbca.gif",
        triggers: [ "busted" ],
        enabled: true,
      },
    ],
  },
  quietOwnDarts: {
    enabled: false,
  },
  soundFx: {
    enabled: false,
    sounds: [
      {
        name: "busted",
        url: "https://www.myinstants.com/media/sounds/super-mario-dies.mp3",
        base64: "",
        enabled: true,
        triggers: [ "ambient_busted" ],
      },
      {
        name: "triple",
        url: "https://autodarts.x10.mx/beep_1.mp3",
        base64: "",
        enabled: true,
        triggers: [ "ambient_triple" ],
      },
      {
        name: "t17",
        url: "https://autodarts.x10.mx/beep_2_17.wav",
        base64: "",
        enabled: true,
        triggers: [ "ambient_t17" ],
      },
      {
        name: "t18",
        url: "https://autodarts.x10.mx/beep_2_18.wav",
        base64: "",
        enabled: true,
        triggers: [ "ambient_t18" ],
      },
      {
        name: "t19",
        url: "https://autodarts.x10.mx/beep_2_19.wav",
        base64: "",
        enabled: true,
        triggers: [ "ambient_t19" ],
      },
      {
        name: "t20",
        url: "https://autodarts.x10.mx/beep_2_20.wav",
        base64: "",
        enabled: true,
        triggers: [ "ambient_t20" ],
      },
      {
        name: "bull",
        url: "https://autodarts.x10.mx/beep_2_bullseye.mp3",
        base64: "",
        enabled: true,
        triggers: [ "ambient_bull" ],
      },
      {
        name: "miss",
        url: "https://autodarts.x10.mx/miss_1.mp3",
        base64: "",
        enabled: true,
        triggers: [ "ambient_miss" ],
      },
      {
        name: "miss",
        url: "https://autodarts.x10.mx/miss_2.mp3",
        base64: "",
        enabled: true,
        triggers: [ "ambient_miss" ],
      },
      {
        name: "miss",
        url: "https://autodarts.x10.mx/miss_3.mp3",
        base64: "",
        enabled: true,
        triggers: [ "ambient_miss" ],
      },
      {
        name: "gameshot",
        url: "https://www.myinstants.com/media/sounds/dart-winner.mp3",
        base64: "",
        enabled: true,
        triggers: [ "ambient_gameshot" ],
      },
      {
        name: "cricket_miss",
        url: "https://autodarts.x10.mx/sound_double_windart.wav",
        base64: "",
        enabled: true,
        triggers: [ "cricket_miss" ],
      },
      {
        name: "cricket_hit",
        url: "https://autodarts.x10.mx/bonus-points.mp3",
        base64: "",
        enabled: true,
        triggers: [ "cricket_hit" ],
      },
    ],
  },
  wledFx: {
    enabled: false,
    onlyOnce: true,
    effects: [],
  },
  gotcha: {
    enabled: false,
  },
};

/**
 * Settings shape version. Bump this and add a migration whenever a saved config
 * would otherwise be read wrong — a removed option, a narrowed set of values, a
 * new field that has to be filled in. `defaultValue` does not help there: it is
 * only used when the whole config is missing, never merged field by field.
 *
 * Migrations run once, as soon as this item is defined, and `getValue` waits
 * for them, so no caller has to know about them.
 */
const CONFIG_VERSION = 22;

export const AutodartsToolsConfig: WxtStorageItem<IConfig, any> = storage.defineItem(
  "local:config-2-0-0",
  {
    defaultValue: defaultConfig,
    version: CONFIG_VERSION,
    /**
     * Migrations run on whatever shape was saved at the time, which is only
     * `IConfig` for the last one. A field one step writes may have been renamed
     * by a later step, and a field a later step renames does not exist in the
     * current type at all — so these are typed loosely on purpose.
     */
    migrations: {
      /**
       * Enhanced Scoring Display can restyle the checkout suggestion now.
       * Saved configs keep the site's own look: its size and its green.
       */
      22: (config: any) => ({
        ...config,
        enhancedScoringDisplay: {
          ...defaultConfig.enhancedScoringDisplay,
          ...config.enhancedScoringDisplay,
          suggestionSize: config.enhancedScoringDisplay?.suggestionSize ?? defaultConfig.enhancedScoringDisplay.suggestionSize,
          suggestionColor: config.enhancedScoringDisplay?.suggestionColor ?? defaultConfig.enhancedScoringDisplay.suggestionColor,
        },
      }),

      /**
       * A combination names the single bull `s25` now, not `25`
       * (renameTrigger in utils/config-renames.ts). Migration 20 carries that
       * over as well, since it runs the same renames; this one is for the
       * configs that took migration 20 before it did, in development builds of
       * 3.6.0. Running the renames twice changes nothing.
       */
      21: (config: any) => renameSettings(config),

      /**
       * A win for one player or team is `gameshot+<name>` now, not
       * `gameshot_<name>`, which a name with underscores made ambiguous; see
       * renameTrigger in utils/config-renames.ts. The sets not in use are
       * carried over as well.
       */
      20: (config: any) => renameSettings(config),

      /**
       * Enhanced Scoring Display has a size now. Saved configs start at the
       * standard size, which is how it has looked until now.
       */
      19: (config: any) => ({
        ...config,
        enhancedScoringDisplay: {
          ...defaultConfig.enhancedScoringDisplay,
          ...config.enhancedScoringDisplay,
          size: config.enhancedScoringDisplay?.size ?? defaultConfig.enhancedScoringDisplay.size,
        },
      }),

      /**
       * WLED's Boards list is gone, and its saved board IDs with it. WLED tells
       * for itself who throws in your room now (utils/own-board.ts).
       */
      18: (config: any) => {
        if (!config.wledFx) return config;
        const wledFx = { ...config.wledFx };
        delete wledFx.boardIds;
        return { ...config, wledFx };
      },

      /**
       * How long Darts Zoom's camera close-ups wait for their dart's picture is
       * a setting now. Saved configs start at the second and a half it has
       * been since 3.2.0.
       */
      17: (config: any) => ({
        ...config,
        zoom: { ...config.zoom, pictureWaitMs: config.zoom?.pictureWaitMs ?? defaultConfig.zoom.pictureWaitMs },
      }),

      /** Online Teams is new, and on unless switched off. Saved teams are left as they are (utils/teams.ts). */
      16: (config: any) => withOnlineTeams(config),

      /**
       * Team Lobby is Local Lobby now, the name the site gives its own local
       * play, and a Team Lobby that was on stays on. Teams is new.
       */
      15: (config: any) => ({ ...renameSettings(config), teams: normalizeTeams(config.teams) }),

      /**
       * Instant Replay is cut to the second now, so *Duration* is split into
       * the seconds before the winning dart and the seconds after it. See
       * normalizeInstantReplay for how the old numbers carry over.
       */
      14: (config: any) => ({ ...config, instantReplay: normalizeInstantReplay(config.instantReplay) }),

      /**
       * Colors has a colour scheme for the active player's card and one for
       * the page, where it had one flat colour for every card and one for a
       * page stripped of its texture. What was on screen stays on screen; see
       * normalizeColors in utils/colors.ts for how each setting carries over.
       */
      13: (config: any) => ({ ...config, colors: normalizeColors(config.colors) }),

      /** Board Skins is new, and a saved config has nothing for it. */
      12: (config: any) => ({
        ...config,
        boardSkins: config.boardSkins ?? defaultConfig.boardSkins,
      }),

      /**
       * Checkout Guide is gone, and its saved switch with it.
       *
       * It existed because turning autodarts' own *Show checkout guide* off
       * took the whole column away while the routes kept arriving. The site
       * draws a route for every player now regardless, so the feature has
       * nothing left to fill in.
       */
      11: (config: any) => {
        const next = { ...config };
        delete next.checkoutGuide;
        return next;
      },

      /**
       * Darts Zoom's view mode chooses a camera now, the way Board View does,
       * rather than "live" against "image". "Live" meant whichever camera the
       * site's cycle reached first, which from a fresh screen is camera 1 — so
       * that is what it becomes. "Image" is unchanged; anything else is the
       * default.
       */
      10: (config: any) => {
        const mode = config.zoom?.mode;
        const modes = [ "image", "camera-1", "camera-2", "camera-3" ];
        return {
          ...config,
          zoom: {
            ...config.zoom,
            mode: mode === "live" ? "camera-1" : modes.includes(mode) ? mode : defaultConfig.zoom.mode,
          },
        };
      },

      /**
       * Larger Player Match Data's default goes from 1.5 to 2.
       *
       * The number is a size in rem, and the rebuilt site draws the averages
       * row at about 1.4rem on its widest layout — so at 1.5 the feature was a
       * change of two pixels, and read as doing nothing. A value left at the
       * old default becomes the new one; a size someone actually chose keeps
       * the size they chose.
       */
      9: (config: any) => ({
        ...config,
        largerPlayerMatchData: {
          ...config.largerPlayerMatchData,
          value: config.largerPlayerMatchData?.value === 1.5 ? defaultConfig.largerPlayerMatchData.value : config.largerPlayerMatchData?.value,
        },
      }),

      /**
       * Streaming Mode has a second skin now, and a saved config chose neither.
       *
       * The overlay reads this as "v2 or else classic", so it would draw the
       * right thing without this — but the settings page binds a radio group to
       * it, and an unset one shows nothing selected until it is touched.
       */
      8: (config: any) => ({
        ...config,
        streamingMode: {
          ...config.streamingMode,
          design: config.streamingMode?.design ?? defaultConfig.streamingMode.design,
        },
      }),

      /** Quiet Own Darts is new, and a saved config has nothing for it. */
      7: (config: any) => ({
        ...config,
        quietOwnDarts: config.quietOwnDarts ?? defaultConfig.quietOwnDarts,
      }),

      /**
       * Instant Replay's `delay` is gone.
       *
       * It meant how far behind live the picture ran, because what v1 showed
       * was the camera feed lagging rather than a clip of anything. A clip has
       * its own length — `duration`, which already means what that was reaching
       * for — so the only wait left is the one v1 hardcoded at three seconds:
       * how long the site's own celebration gets before the replay covers it.
       *
       * A number saved against the old meaning says nothing about the new one,
       * so this starts from the default rather than carrying it across.
       */
      6: (config: any) => {
        const instantReplay = {
          ...config.instantReplay,
          startDelay: defaultConfig.instantReplay.startDelay,
        };
        delete instantReplay.delay;
        return { ...config, instantReplay };
      },

      /**
       * Darts Zoom's hold time went from seconds to milliseconds, a second
       * being long enough to look at a dart and too long to wait for the board
       * back. A number left at the old default becomes the new one; a number
       * someone actually chose keeps the duration they chose.
       */
      5: (config: any) => {
        const seconds = config.zoom?.resetAfter;
        const zoom = {
          ...config.zoom,
          resetAfterMs: seconds == null || seconds === 5 ? defaultConfig.zoom.resetAfterMs : seconds * 1000,
        };
        delete zoom.resetAfter;
        return { ...config, zoom };
      },

      /** Board View is new, and a saved config has nothing for it. */
      4: (config: any) => ({
        ...config,
        boardView: config.boardView ?? defaultConfig.boardView,
      }),

      /**
       * Darts Zoom gained a third position, which zooms the site's own board
       * and holds it there for a while before letting go. That hold was in
       * seconds at the time; v5 above converts it.
       */
      3: (config: any) => ({
        ...config,
        zoom: { ...config.zoom, resetAfter: config.zoom?.resetAfter ?? 5 },
      }),

      /**
       * Darts Zoom's four positions became two. The rebuilt match screen has no
       * free corners — the score cards reach the bottom of the window — so the
       * close-ups now take a full-width strip, either below the throw display
       * or along the bottom. Anything saved before that becomes the default.
       *
       * Colors also gained a colour for the match screen's action bar.
       */
      2: (config: any) => ({
        ...config,
        zoom: {
          ...config.zoom,
          position: config.zoom?.position === "top" ? "top" : "bottom",
        },
        colors: {
          ...config.colors,
          actionBar: config.colors?.actionBar || defaultConfig.colors.actionBar,
        },
      }),
    },
  },
);

export const defaultGlobalStatus: IGlobalStatus = {
  isFirstStart: false,
  user: {
    name: "",
  },
  auth: {
    token: "",
  },
};

export const AutodartsToolsGlobalStatus: WxtStorageItem<IGlobalStatus, any> = storage.defineItem(
  "local:globalstatus",
  {
    defaultValue: defaultGlobalStatus,
  },
);

export const AutodartsToolsBoardStatus: WxtStorageItem<TBoardStatus, any> = storage.defineItem(
  "local:boardstatus",
  {
    defaultValue: undefined,
  },
);

export const AutodartsToolsUrlStatus: WxtStorageItem<string, any> = storage.defineItem(
  "local:urlstatus",
  {
    /**
     * `window` alone is not enough of a guard. WXT pre-renders every entrypoint
     * in Node to read its config, and in that environment `window` exists while
     * `window.location` does not — so reading `.href` there takes the whole dev
     * server down with "Cannot read properties of undefined", pointing at
     * whichever module happened to pull this one in first.
     */
    defaultValue: typeof window !== "undefined" && window.location
      ? window.location.href.split("#")[0] || "undefined"
      : "undefined",
  },
);

export const AutodartsToolsStreamingModeStatus: WxtStorageItem<boolean, any> = storage.defineItem(
  "local:streamingmodestatus",
  {
    defaultValue: false,
  },
);

/**
 * Teams' tap-to-corrections: per match, how far each team's order has been
 * moved on (utils/teams.ts). Its own item rather than a setting: it is about a
 * match on this browser, and it is not worth exporting.
 */
export const AutodartsToolsTeamShifts: WxtStorageItem<ShiftStore, any> = storage.defineItem(
  "local:teams-shifts",
  {
    defaultValue: {},
  },
);

/**
 * Own-score teams: per lobby id (the match's id too), which seats play for
 * which team (utils/teams.ts). Its own item rather than a setting: it is about
 * a lobby on this browser, and lives a day.
 */
export const AutodartsToolsTeamLineups: WxtStorageItem<LineupStore, any> = storage.defineItem(
  "local:teams-lineups",
  {
    defaultValue: {},
  },
);

/**
 * Online Teams: per lobby id (the match's id too), what the team room last
 * said (utils/team-room.ts), so a reload, the step from lobby to match, or an
 * outage keeps the other accounts' teams on screen. Its own item: it is about
 * a lobby on this browser, and lives a day.
 */
export const AutodartsToolsTeamRoom: WxtStorageItem<RoomStore, any> = storage.defineItem(
  "local:teams-room",
  {
    defaultValue: {},
  },
);

/**
 * The release whose notes the user has already seen.
 *
 * Compared against {@link WHATS_NEW_RELEASE}: anything else — an empty string on
 * an install that predates this, or the release before last — opens the What's
 * New dialog the next time the settings page is opened. Dismissing it writes the
 * current release here.
 *
 * Deliberately its own item rather than a field on `IConfig`. Settings are
 * exported, imported and pasted between users, and a "seen" flag is about this
 * browser and nobody else's: carried along it would either hide the notes from
 * someone who has never read them or show them again to someone who has. It also
 * means *Reset All Settings* does not bring the dialog back.
 */
export const AutodartsToolsWhatsNewSeen: WxtStorageItem<string, any> = storage.defineItem(
  "local:whats-new-seen",
  {
    defaultValue: "",
  },
);

/**
 * The release the What's New dialog is currently written for.
 *
 * The major on purpose: 3.0.4 and 3.1 are the same set of notes as 3.0, and
 * nobody wants this dialog again after a patch. Bump it — and rewrite
 * `WhatsNew.vue` — when there is a release worth stopping people for.
 */
export const WHATS_NEW_RELEASE = "3";

/**
 * Map to track locks for each config key to prevent concurrent updates
 */
const configLocks = new Map<keyof IConfig, number>();

/**
 * Utility function to check if a config section has changed
 * @param currentConfigSection The current config section from storage
 * @param newConfigSection The new config section from the component
 * @returns boolean indicating if the config sections are different
 */
export function hasConfigChanged<T>(currentConfigSection: T, newConfigSection: T): boolean {
  return JSON.stringify(currentConfigSection) !== JSON.stringify(newConfigSection);
}

/**
 * Updates the config only if the specified section has changed
 * @param currentConfig The current config from storage
 * @param newConfig The new config from the component
 * @param configKey The key of the config section to check
 * @returns Promise<void>
 */
export async function updateConfigIfChanged<K extends keyof IConfig>(
  currentConfig: IConfig,
  newConfig: IConfig | undefined,
  configKey: K,
): Promise<void> {
  if (!newConfig) return;

  /**
   * This is needed because sometimes the config is updated multiple times in a row
   * because of updated hooks from input fields getting triggered.
   */
  // Check if this config key is currently locked
  const lockTime = configLocks.get(configKey);
  if (lockTime && Date.now() - lockTime < 100) {
    // Config is locked, skip update
    return;
  }

  // Set lock for this config key
  configLocks.set(configKey, Date.now());

  if (!hasConfigChanged(currentConfig[configKey], newConfig[configKey])) return;

  console.log("Autodarts Tools: Updating config", configKey, newConfig[configKey]);

  // Get the latest config to ensure we have the most up-to-date values
  const latestConfig = await AutodartsToolsConfig.getValue();

  // Only update the specific section that changed
  // Deep clone but preserve array types
  const preserveArrays = (obj: any): any => {
    if (obj === null || obj === undefined) return obj;

    if (Array.isArray(obj)) {
      return obj.map(item => preserveArrays(item));
    }

    if (typeof obj === "object") {
      const result: any = {};
      for (const key in obj) {
        result[key] = preserveArrays(obj[key]);
      }
      return result;
    }

    return obj;
  };

  const test = {
    ...latestConfig,
    [configKey]: preserveArrays(newConfig[configKey]),
  };

  await AutodartsToolsConfig.setValue(toRaw(test));
}
