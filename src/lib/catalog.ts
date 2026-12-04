/**
 * The sound catalog. Every pad, scene, share link and offline file comes from
 * this list, so adding a sound here is enough for it to appear everywhere.
 *
 * Pure module: no React, no DOM, relative imports only (Node tests import it).
 */

export type SoundId =
  | "rain"
  | "thunder"
  | "wind"
  | "waves"
  | "stream"
  | "birds"
  | "crickets"
  | "fireplace"
  | "cafe"
  | "typing"
  | "train"
  | "car"
  | "spaceship"
  | "heater"
  | "fan"
  | "mill"
  | "hood"
  | "brown";

export type Generator = "brown";

export type Credit = {
  author: string;
  license:
    | "CC0 1.0"
    | "CC BY 3.0"
    | "CC BY 4.0"
    | "CC BY-SA 4.0"
    | "Pixabay Content License"
    | "MIT";
  url?: string;
  /** Link to the license text, for licenses that require one. */
  licenseUrl?: string;
  /** The recording was edited beyond a format change (trimmed, levelled…). */
  modified?: boolean;
};

type Common = {
  id: SoundId;
  /** Hue (0–360) used for the pad tint and the ambient glow. */
  hue: number;
  defaultVolume: number;
  /**
   * Integrated loudness of the file (or of the generator's output) in LUFS,
   * as measured by `npm run loudness`. The engine uses it to bring every
   * sound to the same level at the same slider position.
   */
  loudness: number;
  /** A deliberate step away from the common level, in dB: accents sit lower. */
  offset?: number;
  credit: Credit;
};

/** A recording that loops forever, with a crossfade baked into the seam. */
export type LoopSound = Common & {
  kind: "loop";
  file: string;
  crossfade: number;
};

/** A recording played now and then, at random intervals. */
export type EventSound = Common & {
  kind: "event";
  file: string;
  everySeconds: readonly [min: number, max: number];
};

/** A sound synthesized in the browser. No file to download. */
export type GeneratedSound = Common & {
  kind: "generated";
  generator: Generator;
};

export type Sound = LoopSound | EventSound | GeneratedSound;

const freesound = (author: string, id: number): Credit => ({
  author,
  license: "CC0 1.0",
  url: `https://freesound.org/people/${author}/sounds/${id}/`,
});
const original: Credit = { author: "CozyMix", license: "MIT" };
const workWithSounds = (author: string, file: string): Credit => ({
  author: `${author} / Work With Sounds`,
  license: "CC BY 4.0",
  url: `https://commons.wikimedia.org/wiki/File:${file}`,
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  // Trimmed to the steady part and lowered; see SOUND_SOURCES.md.
  modified: true,
});

export const sounds: readonly Sound[] = [
  {
    id: "rain",
    kind: "loop",
    file: "/audio/rain-window.mp3",
    crossfade: 4,
    hue: 212,
    defaultVolume: 0.5,
    loudness: -37.7,
    credit: freesound("Legnalegna55", 553390),
  },
  {
    id: "thunder",
    kind: "event",
    file: "/audio/thunder.mp3",
    everySeconds: [18, 55],
    hue: 262,
    defaultVolume: 0.5,
    loudness: -21.3,
    offset: -2,
    credit: freesound("Kinoton", 397952),
  },
  {
    id: "wind",
    kind: "loop",
    file: "/audio/wind-pine-forest.mp3",
    crossfade: 4,
    hue: 176,
    defaultVolume: 0.5,
    loudness: -24.5,
    credit: {
      author: "W.carter",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Wind_in_Swedish_pine_forest_at_25_mps.ogg",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  },
  {
    id: "waves",
    kind: "loop",
    file: "/audio/waves-shore.mp3",
    crossfade: 4,
    hue: 194,
    defaultVolume: 0.5,
    loudness: -23.1,
    credit: {
      author: "Luftrum",
      license: "CC BY 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Oceanwavescrushing.ogg",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
    },
  },
  {
    id: "stream",
    kind: "loop",
    file: "/audio/stream.mp3",
    crossfade: 3,
    hue: 105,
    defaultVolume: 0.5,
    loudness: -38.4,
    credit: {
      author: "FractalStudios",
      license: "CC0 1.0",
      url: "https://commons.wikimedia.org/wiki/File:363120_fractalstudios_water-trickle.wav",
    },
  },
  {
    id: "birds",
    kind: "loop",
    file: "/audio/birds-dawn.mp3",
    crossfade: 4,
    hue: 55,
    defaultVolume: 0.5,
    loudness: -19.5,
    offset: -2,
    credit: {
      author: "Robert EA Harvey",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Dawn_Chorus_2020-05-06_0500.mp3",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      // A two-minute excerpt of a 38-minute recording; see SOUND_SOURCES.md.
      modified: true,
    },
  },
  {
    id: "crickets",
    kind: "loop",
    file: "/audio/cricket-night.mp3",
    crossfade: 2,
    hue: 245,
    defaultVolume: 0.5,
    loudness: -13.0,
    offset: -4,
    credit: {
      author: "Jidanni",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Ringing_cricket_winding_down.ogg",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      // Trimmed to skip two handling noises; see SOUND_SOURCES.md.
      modified: true,
    },
  },
  {
    id: "fireplace",
    kind: "loop",
    file: "/audio/fireplace.mp3",
    crossfade: 2,
    hue: 22,
    defaultVolume: 0.5,
    loudness: -39.3,
    offset: -3,
    credit: freesound("ceich93", 263864),
  },
  {
    id: "cafe",
    kind: "loop",
    file: "/audio/coffee-shop.mp3",
    crossfade: 3,
    hue: 34,
    defaultVolume: 0.5,
    loudness: -26.1,
    credit: freesound("Trainscough5407", 404478),
  },
  {
    id: "typing",
    kind: "loop",
    file: "/audio/typing.mp3",
    crossfade: 2,
    hue: 140,
    defaultVolume: 0.5,
    loudness: -43.8,
    offset: -4,
    credit: {
      author: "Dustin_Davis",
      license: "CC0 1.0",
      url: "https://commons.wikimedia.org/wiki/File:399603_dustin-davis_typing.wav",
      // A two-minute excerpt of a 13-minute recording; see SOUND_SOURCES.md.
      modified: true,
    },
  },
  {
    id: "train",
    kind: "loop",
    file: "/audio/train.mp3",
    crossfade: 3,
    hue: 232,
    defaultVolume: 0.5,
    loudness: -16.2,
    credit: freesound("Throndronis", 799526),
  },
  {
    id: "car",
    kind: "loop",
    file: "/audio/car-ride.mp3",
    crossfade: 2,
    hue: 200,
    defaultVolume: 0.5,
    loudness: -36.0,
    credit: freesound("priesjensen", 495795),
  },
  {
    id: "spaceship",
    kind: "loop",
    file: "/audio/spaceship.mp3",
    crossfade: 4,
    hue: 275,
    defaultVolume: 0.5,
    loudness: -18.7,
    credit: freesound("nick121087", 234316),
  },
  {
    id: "heater",
    kind: "loop",
    file: "/audio/heater.mp3",
    crossfade: 3,
    hue: 12,
    defaultVolume: 0.5,
    loudness: -28.9,
    credit: {
      author: "u_sqbdol9i82 / Pixabay",
      license: "Pixabay Content License",
      url: "https://pixabay.com/sound-effects/film-special-effects-fan-noise-to-fall-asleep-573497/",
      licenseUrl: "https://pixabay.com/service/license-summary/",
      // A 90-second excerpt of a 10-minute recording; see SOUND_SOURCES.md.
      modified: true,
    },
  },
  {
    id: "fan",
    kind: "loop",
    file: "/audio/fan-mine.mp3",
    crossfade: 3,
    hue: 300,
    defaultVolume: 0.5,
    loudness: -25.6,
    credit: workWithSounds("Technical Museum of Slovenia", "WWS_Ventilationfan.ogg"),
  },
  {
    id: "mill",
    kind: "loop",
    file: "/audio/fan-paper-mill.mp3",
    crossfade: 3,
    hue: 75,
    defaultVolume: 0.5,
    loudness: -22.9,
    credit: workWithSounds("Torsten Nilsson", "WWS_Vacuumfan.ogg"),
  },
  {
    id: "hood",
    kind: "loop",
    file: "/audio/cooker-hood.mp3",
    crossfade: 3,
    hue: 350,
    defaultVolume: 0.5,
    loudness: -28.4,
    credit: workWithSounds("La Fonderie", "WWS_Cookerhood.ogg"),
  },
  {
    id: "brown",
    kind: "generated",
    generator: "brown",
    hue: 30,
    defaultVolume: 0.5,
    loudness: -14.9,
    credit: original,
  },
];

/** The level every sound is brought to before its slider, in LUFS. */
export const TARGET_LOUDNESS = -28;

/** How much the engine turns a sound up or down to level it, in dB. */
export function levelDb(sound: Sound): number {
  return TARGET_LOUDNESS + (sound.offset ?? 0) - sound.loudness;
}

/** `levelDb` as a gain factor for a Web Audio gain node. */
export function levelGain(sound: Sound): number {
  return 10 ** (levelDb(sound) / 20);
}

export const soundIds: readonly SoundId[] = sounds.map((sound) => sound.id);

const byId = new Map<string, Sound>(sounds.map((sound) => [sound.id, sound]));

export function findSound(id: string): Sound | undefined {
  return byId.get(id);
}

export function isSoundId(id: string): id is SoundId {
  return byId.has(id);
}

/**
 * Size of every recording together, in megabytes (10^6 bytes), as shown on
 * the "Download all sounds" button. A unit test checks it against the files.
 */
export const AUDIO_MEGABYTES = 23;

/** Files to keep for offline use. Generated sounds need none. */
export const audioFiles: readonly string[] = sounds.flatMap((sound) =>
  sound.kind === "generated" ? [] : [sound.file],
);

export type SceneId =
  | "rainy-window"
  | "storm"
  | "cabin"
  | "cafe"
  | "night-train"
  | "seaside"
  | "focus"
  | "night-drive"
  | "deep-space"
  | "forest-dawn"
  | "summer-night"
  | "winter-night";

export type Scene = {
  id: SceneId;
  /** Sound volumes from 0 to 1. Sounds not listed are off. */
  levels: Partial<Record<SoundId, number>>;
};

// Every sound is levelled, so a scene's numbers mean the same for each sound:
// about 0.6 for the main sound, 0.3–0.45 for what sits behind it.
export const scenes: readonly Scene[] = [
  { id: "rainy-window", levels: { rain: 0.6, wind: 0.3 } },
  { id: "storm", levels: { rain: 0.65, thunder: 0.55, wind: 0.4 } },
  { id: "cabin", levels: { fireplace: 0.6, rain: 0.4, wind: 0.3, stream: 0.3 } },
  { id: "cafe", levels: { cafe: 0.6, rain: 0.35 } },
  { id: "night-train", levels: { train: 0.6, rain: 0.35 } },
  { id: "seaside", levels: { waves: 0.6, wind: 0.3 } },
  { id: "focus", levels: { typing: 0.55, brown: 0.4, rain: 0.3 } },
  { id: "night-drive", levels: { car: 0.6, rain: 0.4 } },
  { id: "deep-space", levels: { spaceship: 0.6, brown: 0.35 } },
  { id: "forest-dawn", levels: { birds: 0.5, stream: 0.45, wind: 0.3 } },
  { id: "summer-night", levels: { fan: 0.55, crickets: 0.4 } },
  { id: "winter-night", levels: { heater: 0.55, wind: 0.4, rain: 0.3 } },
];
