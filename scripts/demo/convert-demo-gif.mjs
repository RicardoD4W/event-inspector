/**
 * Demo GIF - README
 *
 * Converts the recorded demo video into an animated GIF. GitHub strips the
 * <video> tag from markdown, so the README embeds the GIF instead; the MP4
 * stays as the master for the Chrome Web Store promo slot.
 *
 * Requires ffmpeg and a previous `pnpm demo:video` run.
 */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const VIDEO_DIR = path.join(ROOT, "store", "video");

const SOURCE = path.join(VIDEO_DIR, "event-inspector-demo.mp4");
const TARGET = path.join(VIDEO_DIR, "event-inspector-demo.gif");

const FPS = 12;
const WIDTH = 640;
const COLORS = 96;

if (!fs.existsSync(SOURCE)) {
  console.error(
    "store/video/event-inspector-demo.mp4 not found. Run `pnpm demo:video` first.",
  );
  process.exit(1);
}

const filter = [
  `[0:v]fps=${FPS},scale=${WIDTH}:-1:flags=lanczos,split[a][b]`,
  `[a]palettegen=max_colors=${COLORS}[p]`,
  `[b][p]paletteuse=dither=bayer[out]`,
].join(";");

const ffmpeg = spawnSync(
  "ffmpeg",
  [
    "-y",
    "-v",
    "error",
    "-i",
    SOURCE,
    "-filter_complex",
    filter,
    "-map",
    "[out]",
    "-loop",
    "0",
    TARGET,
  ],
  { encoding: "utf8" },
);

if (ffmpeg.status !== 0) {
  console.error(ffmpeg.stderr || "ffmpeg failed to build the GIF.");
  process.exit(1);
}

const size = fs.statSync(TARGET).size;

console.log(`generated ${path.relative(ROOT, TARGET)}`);
console.log(`  size: ${(size / 1024).toFixed(0)} kB`);
