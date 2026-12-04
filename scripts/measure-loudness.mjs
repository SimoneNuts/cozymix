// Measures the integrated loudness (EBU R128, LUFS) of every sound with
// FFmpeg and compares it with `loudness` in the catalog. Generated sounds are
// rendered with the same code the browser runs. Run it after adding or
// changing a recording: `npm run loudness`. Exits with 1 if a value is off.
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { levelDb, sounds } from "../src/lib/catalog.ts";
import { generate } from "../src/audio/dsp.ts";

const TOLERANCE = 0.3;

function measure(file) {
  // FFmpeg prints the EBU R128 summary on stderr.
  const { stderr } = spawnSync("ffmpeg", ["-nostats", "-i", file, "-af", "ebur128", "-f", "null", "-"], {
    encoding: "utf8",
  });
  const match = /Integrated loudness:\s*\n\s*I:\s+(-?[\d.]+) LUFS/.exec(stderr ?? "");
  return match ? Number(match[1]) : undefined;
}

function writeWav(path, channels, sampleRate) {
  const frames = channels[0].length;
  const count = channels.length;
  const bytes = frames * count * 4;
  const buffer = Buffer.alloc(44 + bytes);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + bytes, 4);
  buffer.write("WAVEfmt ", 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(3, 20); // IEEE float
  buffer.writeUInt16LE(count, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * count * 4, 28);
  buffer.writeUInt16LE(count * 4, 32);
  buffer.writeUInt16LE(32, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(bytes, 40);
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < count; c++) buffer.writeFloatLE(channels[c][i], 44 + (i * count + c) * 4);
  }
  writeFileSync(path, buffer);
}

const scratch = mkdtempSync(join(tmpdir(), "cozymix-loudness-"));
let failures = 0;
try {
  for (const sound of sounds) {
    let file;
    if (sound.kind === "generated") {
      file = join(scratch, `${sound.id}.wav`);
      // The engine seeds generators with the id's length; do the same.
      writeWav(file, generate(sound.generator, 48000, sound.id.length), 48000);
    } else {
      file = `public${sound.file}`;
    }
    const measured = measure(file);
    const off = measured === undefined || Math.abs(measured - sound.loudness) > TOLERANCE;
    if (off) failures++;
    console.log(
      `${off ? "✗" : "✓"} ${sound.id.padEnd(10)} ${String(measured).padStart(6)} LUFS` +
        ` (catalog ${sound.loudness}), levelled by ${levelDb(sound).toFixed(1)} dB`,
    );
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
if (failures) {
  console.error(`${failures} loudness value(s) in src/lib/catalog.ts need updating.`);
  process.exit(1);
}
