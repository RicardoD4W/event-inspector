/**
 * Store promo assets - Chrome Web Store listing
 *
 * Renders the small promo tile (440x280) and the marquee promo title
 * (1400x560) from the extension icon and name, in the panel theme colours.
 *
 * Requires an installed Playwright Chromium.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUTPUT_DIR = path.join(ROOT, "store", "promo");
const ICON = path.join(ROOT, "icons", "icon128.webp");

if (!fs.existsSync(ICON)) {
  console.error(`icons/icon128.webp not found at ${ICON}`);
  process.exit(1);
}

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const iconDataUri = `data:image/webp;base64,${fs.readFileSync(ICON).toString("base64")}`;

const page_ = (width, height) => `
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body {
        width: ${width}px;
        height: ${height}px;
        background: #1D2430;
        background-image: linear-gradient(135deg, #1D2430 0%, #2E3440 100%);
        font-family: "Segoe UI", Arial, sans-serif;
        color: #ECEFF4;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: ${Math.round(width * 0.04)}px;
        padding: ${Math.round(width * 0.05)}px;
        overflow: hidden;
      }
      img { width: ${Math.round(height * 0.52)}px; height: ${Math.round(height * 0.52)}px; border-radius: ${Math.round(height * 0.11)}px; }
      .name { font-size: ${Math.round(height * 0.135)}px; font-weight: 600; letter-spacing: 0.2px; white-space: nowrap; }
      .tagline { font-size: ${Math.round(height * 0.075)}px; color: #A8B4BF; margin-top: ${Math.round(height * 0.035)}px; white-space: nowrap; }
      .rule { width: ${Math.round(width * 0.055)}px; height: ${Math.round(height * 0.34)}px; background: #88C0D0; border-radius: 999px; }
    </style>
  </head>
  <body>
    <img src="${iconDataUri}" alt="" />
    <div class="rule"></div>
    <div>
      <div class="name">Event Inspector</div>
      <div class="tagline">See every event your page fires</div>
    </div>
  </body>
</html>
`;

const browser = await chromium.launch();

try {
  const browserPage = await browser.newPage({
    viewport: { width: 1400, height: 560 },
    deviceScaleFactor: 1,
  });

  const capture = async (name, width, height, html) => {
    await browserPage.setContent(html);
    await browserPage.setViewportSize({ width, height });
    const file = path.join(OUTPUT_DIR, name);
    await browserPage.screenshot({
      path: file,
      clip: { x: 0, y: 0, width, height },
    });
    console.log(`captured ${path.relative(ROOT, file)}`);
  };

  await capture("small-promo-tile.png", 440, 280, page_(440, 280));
  await capture("marquee-promo-title.png", 1400, 560, page_(1400, 560));
} finally {
  await browser.close();
}
