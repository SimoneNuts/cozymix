import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import {
  AUDIO_MEGABYTES,
  TARGET_LOUDNESS,
  audioFiles,
  isSoundId,
  levelDb,
  levelGain,
  scenes,
  sounds,
} from "../../src/lib/catalog.ts";
import { OFFLINE_CACHE } from "../../src/lib/base.ts";
import {
  activeIds,
  clampLevel,
  clearAll,
  emptyMix,
  fromLevels,
  levelsOf,
  matchingScene,
  sceneMix,
  setMaster,
  setVolume,
  toggle,
} from "../../src/lib/mix.ts";

test("catalog ids are unique and every recording exists on disk", () => {
  assert.equal(new Set(sounds.map((s) => s.id)).size, sounds.length);
  for (const file of audioFiles) assert.ok(existsSync(`public${file}`), file);
  for (const sound of sounds) {
    assert.ok(sound.defaultVolume > 0 && sound.defaultVolume <= 1, sound.id);
    assert.ok(sound.hue >= 0 && sound.hue < 360, sound.id);
    if (sound.credit.license !== "MIT") {
      // Licensed recordings link the page where the license was checked.
      assert.match(sound.credit.url ?? "", /^https:\/\/(freesound\.org|commons\.wikimedia\.org|pixabay\.com)\//, sound.id);
    }
    if (sound.credit.license === "Pixabay Content License") {
      assert.equal(sound.credit.licenseUrl, "https://pixabay.com/service/license-summary/", sound.id);
    }
    if (sound.credit.license.startsWith("CC BY")) {
      // Attribution licenses must also link the license text.
      assert.match(sound.credit.licenseUrl ?? "", /^https:\/\/creativecommons\.org\/licenses\//, sound.id);
    }
  }
});

test("the offline worker shares the page's cache and does not pre-download recordings", () => {
  const worker = readFileSync("public/sw.js", "utf8");
  const prefix = /const PREFIX = "([^"]+)"/.exec(worker)?.[1];
  const version = /const CACHE = `\$\{PREFIX\}-(v\d+)`/.exec(worker)?.[1];
  assert.equal(`${prefix}-${version}`, OFFLINE_CACHE);
  // Recordings are kept when played, or on request: never on the first visit.
  assert.doesNotMatch(worker, /\/audio\/[^"]+\.(mp3|wav|ogg)/);
});

test("every sound is levelled to the same loudness, with small deliberate offsets", () => {
  for (const sound of sounds) {
    // Measured values (npm run loudness), within what recordings plausibly are.
    assert.ok(sound.loudness < -6 && sound.loudness > -50, sound.id);
    // Offsets only ever make an accent quieter, and only a little.
    const offset = sound.offset ?? 0;
    assert.ok(offset <= 0 && offset >= -6, sound.id);
    assert.equal(levelDb(sound), TARGET_LOUDNESS + offset - sound.loudness);
    // A quiet recording is not pushed into its own noise floor, and no
    // sound is turned down to nothing.
    assert.ok(levelDb(sound) <= 12 && levelDb(sound) >= -20, `${sound.id}: ${levelDb(sound)} dB`);
    assert.ok(Math.abs(levelGain(sound) - 10 ** (levelDb(sound) / 20)) < 1e-12, sound.id);
  }
});

test("the download size shown to people matches the recordings", () => {
  const bytes = audioFiles.reduce((sum, file) => sum + statSync(`public${file}`).size, 0);
  assert.equal(Math.round(bytes / 1e6), AUDIO_MEGABYTES);
});

test("scenes only use known sounds, at audible levels", () => {
  assert.equal(new Set(scenes.map((s) => s.id)).size, scenes.length);
  for (const scene of scenes) {
    const entries = Object.entries(scene.levels);
    assert.ok(entries.length >= 1, scene.id);
    for (const [id, level] of entries) {
      assert.ok(isSoundId(id), `${scene.id} uses unknown ${id}`);
      assert.ok(level > 0 && level <= 1, `${scene.id}/${id}`);
    }
  }
});

test("toggle turns a sound on at its remembered volume, and off again", () => {
  const on = toggle(emptyMix(), "rain");
  assert.deepEqual(activeIds(on), ["rain"]);
  assert.equal(on.tracks.rain.volume, 0.5);
  const off = toggle(on, "rain");
  assert.deepEqual(activeIds(off), []);
  assert.equal(off.tracks.rain.volume, 0.5);
});

test("toggling on a sound whose slider is at zero gives it a sensible level", () => {
  const silent = setVolume(emptyMix(), "rain", 0);
  assert.equal(toggle(silent, "rain").tracks.rain.volume, 0.5);
});

test("moving a slider above zero turns the sound on; to zero turns it off", () => {
  const up = setVolume(emptyMix(), "fireplace", 0.3);
  assert.deepEqual(up.tracks.fireplace, { on: true, volume: 0.3 });
  const down = setVolume(up, "fireplace", 0);
  assert.deepEqual(down.tracks.fireplace, { on: false, volume: 0 });
});

test("levels are clamped and rounded to whole percent", () => {
  assert.equal(clampLevel(0.555), 0.56);
  assert.equal(clampLevel(4), 1);
  assert.equal(clampLevel(-1), 0);
  assert.equal(clampLevel(Number.NaN), 0);
  assert.equal(setMaster(emptyMix(), 1.7).master, 1);
});

test("functions never mutate their input", () => {
  const mix = emptyMix();
  const snapshot = JSON.stringify(mix);
  toggle(mix, "rain");
  setVolume(mix, "train", 0.2);
  clearAll(toggle(mix, "rain"));
  sceneMix(scenes[0], mix);
  assert.equal(JSON.stringify(mix), snapshot);
});

test("clearing turns everything off but keeps slider positions", () => {
  const mix = setVolume(setVolume(emptyMix(), "rain", 0.9), "cafe", 0.2);
  const cleared = clearAll(mix);
  assert.deepEqual(activeIds(cleared), []);
  assert.equal(cleared.tracks.rain.volume, 0.9);
  assert.equal(cleared.tracks.cafe.volume, 0.2);
});

test("a scene replaces the mix, keeps the master, and is recognised afterwards", () => {
  const base = setMaster(toggle(emptyMix(), "brown"), 0.4);
  const storm = scenes.find((s) => s.id === "storm")!;
  const mix = sceneMix(storm, base);
  assert.equal(mix.master, 0.4);
  assert.deepEqual(levelsOf(mix), storm.levels);
  assert.equal(matchingScene(mix)?.id, "storm");
  assert.equal(matchingScene(setVolume(mix, "rain", 0.1)), undefined);
  assert.equal(matchingScene(emptyMix()), undefined);
});

test("fromLevels ignores sounds at zero", () => {
  const mix = fromLevels({ rain: 0, wind: 0.4 }, emptyMix());
  assert.deepEqual(activeIds(mix), ["wind"]);
});

test("hover styles only apply where there is a mouse, so taps leave nothing highlighted", () => {
  // iOS keeps :hover on whatever was tapped last, so a bare :hover rule makes
  // buttons look stuck after a tap. Every :hover must sit in @media (hover: hover).
  for (const file of ["src/styles/app.css", "src/styles/base.css"]) {
    const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    let depth = 0;
    let hoverDepth: number | undefined;
    let prelude = "";
    for (const char of css) {
      if (char === "{") {
        const head = prelude.trim();
        depth++;
        if (hoverDepth === undefined && /^@media[^{]*\(hover:\s*hover\)/.test(head)) hoverDepth = depth;
        if (head.includes(":hover")) {
          assert.ok(hoverDepth !== undefined, `${file}: "${head}" is outside @media (hover: hover)`);
        }
        prelude = "";
      } else if (char === "}") {
        if (hoverDepth === depth) hoverDepth = undefined;
        depth--;
        prelude = "";
      } else if (char === ";") {
        prelude = "";
      } else {
        prelude += char;
      }
    }
  }
});
