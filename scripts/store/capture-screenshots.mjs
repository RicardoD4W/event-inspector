/**
 * Store screenshots - Chrome Web Store listing
 *
 * Captures the real panel (the built bundle mounted by store/capture.html)
 * in the three views used by the store listing.
 *
 * Requires `pnpm build` (the dist/ bundle) and an installed Playwright
 * Chromium.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { startServer } from "../verify/serve.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUTPUT_DIR = path.join(ROOT, "store", "screenshots");
const PORT = Number(process.env.PORT || 8188);
const VIEWPORT = { width: 1280, height: 800 };

const BUNDLE = path.join(ROOT, "dist", "content-script.js");

if (!fs.existsSync(BUNDLE)) {
  console.error(
    "dist/content-script.js not found. Run `pnpm build` before capturing the screenshots.",
  );
  process.exit(1);
}

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const server = startServer({ port: PORT });
await new Promise((resolve) => server.once("listening", resolve));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: VIEWPORT });

const capture = async (name) => {
  const file = path.join(OUTPUT_DIR, name);
  await page.screenshot({ path: file });
  console.log(`captured ${path.relative(ROOT, file)}`);
};

try {
  await page.goto(`http://127.0.0.1:${PORT}/store/capture.html`, {
    waitUntil: "load",
  });
  await page.waitForSelector("#event-inspector-container", { state: "attached" });
  await page.waitForFunction(
    () =>
      document.querySelectorAll("#event-inspector-container button").length > 3,
  );

  await page.click('button[aria-controls="collapsible-group-native"]');
  await page.click('button[aria-controls="collapsible-group-custom"]');
  await page.waitForTimeout(400);
  await capture("01-event-list.png");

  await page
    .locator("#event-inspector-container button", { hasText: "api:data-loaded" })
    .first()
    .click();
  await page.waitForTimeout(400);
  await capture("02-event-detail.png");

  await page.click('button[aria-label="Back"]');
  await page.waitForTimeout(400);
  await page.click('button[title="Settings"]');
  await page.waitForTimeout(400);
  await capture("03-settings.png");
} finally {
  await browser.close();
  server.close();
}
