/**
 * Demo video - README
 *
 * Records the real panel (the built bundle mounted by store/capture.html)
 * and converts the recording to MP4 for the README.
 *
 * Requires `pnpm build` (the dist/ bundle), an installed Playwright
 * Chromium and ffmpeg on the PATH.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { startServer } from "../verify/serve.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUTPUT_DIR = path.join(ROOT, "store", "video");
const PORT = Number(process.env.PORT || 8189);
const VIEWPORT = { width: 1280, height: 800 };

const BUNDLE = path.join(ROOT, "dist", "content-script.js");

if (!fs.existsSync(BUNDLE)) {
  console.error(
    "dist/content-script.js not found. Run `pnpm build` before recording the demo.",
  );
  process.exit(1);
}

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const server = startServer({ port: PORT });
await new Promise((resolve) => server.once("listening", resolve));

const recordingDir = fs.mkdtempSync(path.join(os.tmpdir(), "event-inspector-video-"));
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: VIEWPORT,
  recordVideo: { dir: recordingDir, size: VIEWPORT },
});
const page = await context.newPage();

try {
  await page.goto(`http://127.0.0.1:${PORT}/store/capture.html`, {
    waitUntil: "load",
  });
  await page.waitForSelector("#event-inspector-container", { state: "attached" });
  await page.waitForTimeout(1200);

  await page.click('button[aria-controls="collapsible-group-native"]');
  await page.waitForTimeout(600);
  await page.click('button[aria-controls="collapsible-group-custom"]');
  await page.waitForTimeout(1200);

  await page
    .locator("#event-inspector-container button", { hasText: "api:data-loaded" })
    .first()
    .click();
  await page.waitForTimeout(1600);

  await page.click('button[aria-label="Back"]');
  await page.waitForTimeout(800);
  await page.click('button[title="Settings"]');
  await page.waitForTimeout(1600);
} finally {
  const video = page.video();
  await context.close();
  await browser.close();
  server.close();

  const recorded = await video.path();
  const mp4 = path.join(OUTPUT_DIR, "event-inspector-demo.mp4");

  const ffmpeg = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-i",
      recorded,
      "-vf",
      "scale=1280:800",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-preset",
      "slow",
      "-crf",
      "26",
      "-movflags",
      "+faststart",
      mp4,
    ],
    { stdio: "inherit" },
  );

  if (ffmpeg.status !== 0) {
    console.error("ffmpeg failed to convert the recording.");
    process.exit(1);
  }

  fs.rmSync(recordingDir, { recursive: true, force: true });
  console.log(`captured ${path.relative(ROOT, mp4)}`);
}
