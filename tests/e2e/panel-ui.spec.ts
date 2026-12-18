import { test, expect, type Locator, type Page } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const E2E_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(E2E_DIR, "..", "..");
const DEMO_URL = "http://127.0.0.1:8177/demo/inspector-scenario.html";

let demoServer: ChildProcess | undefined;

async function isReachable(url: string): Promise<boolean> {
  try {
    const response = await fetch(url);
    return response.ok;
  } catch {
    return false;
  }
}

test.beforeAll(async () => {
  if (await isReachable(DEMO_URL)) return;
  demoServer = spawn(process.execPath, ["scripts/verify/serve.mjs"], {
    cwd: REPO_ROOT,
    stdio: "ignore",
  });
  await expect.poll(() => isReachable(DEMO_URL), { timeout: 30000 }).toBe(true);
});

test.afterAll(() => {
  demoServer?.kill();
});

async function openPanel(page: Page): Promise<Locator> {
  await page.goto(DEMO_URL);
  const panel = page.locator("#event-inspector-container");
  await expect(panel.getByRole("heading", { name: "Event Inspector" })).toBeVisible();
  return panel;
}

test("mounts the inspector panel on the demo page", async ({ page }) => {
  const panel = await openPanel(page);
  await expect(panel.getByRole("heading", { name: "Event Inspector" })).toBeVisible();
  await expect(panel.getByText("Native", { exact: true })).toBeVisible();
  await expect(panel.getByText("Custom", { exact: true })).toBeVisible();
  await expect(panel.getByRole("button", { name: "Settings" })).toBeVisible();
});

test("opens the settings view and filters the native events by their DOM interface", async ({
  page,
}) => {
  const panel = await openPanel(page);

  await panel.getByRole("button", { name: "Settings" }).click();

  await expect(panel.getByRole("heading", { name: "Settings" })).toBeVisible();

  const search = panel.getByRole("searchbox", { name: "Search events" });
  await expect(search).toBeVisible();
  await search.fill("click");

  const interfaceRows = panel.locator("button[aria-expanded]");
  await expect(interfaceRows).toHaveCount(4);
  await expect(panel.getByText("MouseEvent", { exact: true })).toBeVisible();
  await expect(panel.getByText("PointerEvent", { exact: true })).toBeVisible();
  await expect(panel.getByText("click", { exact: true })).toBeVisible();
  await expect(panel.getByText("auxclick", { exact: true })).toBeVisible();
  await expect(panel.getByText("KeyboardEvent", { exact: true })).toHaveCount(0);
});

test("keeps every header action button at the same height", async ({ page }) => {
  const panel = await openPanel(page);

  const buttons = [
    panel.getByTitle("Clear events"),
    panel.getByRole("button", { name: "On" }),
    panel.getByTitle("Minimize"),
    panel.getByTitle("Settings"),
    panel.getByTitle("Close"),
  ];

  const heights: number[] = [];
  for (const button of buttons) {
    await expect(button).toBeVisible();
    const box = await button.boundingBox();
    heights.push(Math.round(box?.height ?? 0));
  }

  expect(new Set(heights).size).toBe(1);
});

test("renders the event detail payload behind an icon back control", async ({ page }) => {
  const panel = await openPanel(page);

  await page.getByRole("button", { name: /Con payload detail/ }).click();

  await panel.getByText("Custom", { exact: true }).click();
  await panel.getByText("esc-detail", { exact: true }).click();

  await expect(panel.getByRole("heading", { name: "Event Detail" })).toBeVisible();

  const payload = panel.locator("pre");
  await expect(payload).toBeVisible();
  await expect(payload).toContainText("checkout");
  expect(
    await payload.evaluate((element) => getComputedStyle(element).display),
  ).toBe("block");

  const back = panel.getByRole("button", { name: "Back" });
  await expect(back).toHaveCount(1);
  await expect(back).toHaveAttribute("aria-label", "Back");
  await expect(back.locator("svg")).toHaveCount(1);
  await expect(back).toHaveText("");

  await back.click();
  await expect(panel.getByRole("heading", { name: "Event Inspector" })).toBeVisible();
});
