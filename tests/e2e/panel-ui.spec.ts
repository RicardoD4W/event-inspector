import { test, expect, type Locator, type Page } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const E2E_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(E2E_DIR, "..", "..");
const PORT = Number(process.env.PORT || 8177);
const DEMO_URL = `http://127.0.0.1:${PORT}/demo/inspector-scenario.html`;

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

test("keeps the header the same size in the list and the event detail", async ({
  page,
}) => {
  const panel = await openPanel(page);
  const header = panel.locator('[role="presentation"]');

  const listBox = await header.boundingBox();
  expect(listBox).not.toBeNull();

  await page.getByRole("button", { name: /Con payload detail/ }).click();
  await panel.getByText("esc-detail", { exact: true }).click();
  await expect(panel.getByRole("heading", { name: "Event Detail" })).toBeVisible();
  await page.waitForTimeout(700);

  const detailBox = await header.boundingBox();
  expect(detailBox).not.toBeNull();
  expect(Math.round(detailBox!.height)).toBe(Math.round(listBox!.height));
});

test("renders the event detail payload behind an icon back control", async ({ page }) => {
  const panel = await openPanel(page);

  await page.getByRole("button", { name: /Con payload detail/ }).click();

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

test("glides the panel into the event detail instead of jumping", async ({
  page,
}) => {
  await page.setViewportSize({ width: 520, height: 430 });

  const panel = await openPanel(page);
  const host = page.locator("#event-inspector-container > div").first();

  await expect.poll(async () => (await host.boundingBox())?.x).toBeGreaterThan(0);

  const before = await host.boundingBox();
  expect(before).not.toBeNull();

  await page.evaluate(() => {
    const element = document.querySelector(
      "#event-inspector-container > div",
    ) as HTMLElement | null;
    const samples: number[] = [];
    (window as unknown as { __eventInspectorX?: number[] }).__eventInspectorX =
      samples;
    if (!element) return;
    const sample = () => {
      samples.push(element.getBoundingClientRect().x);
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });

  await page.getByRole("button", { name: /Con payload detail/ }).click();

  await panel.getByText("esc-detail", { exact: true }).click();

  await expect(panel.getByRole("heading", { name: "Event Detail" })).toBeVisible();

  const immediate = (await host.boundingBox())!.x;

  await page.waitForTimeout(800);

  const finalBox = (await host.boundingBox())!;
  const finalX = finalBox.x;
  const samples = await page.evaluate(
    () =>
      (window as unknown as { __eventInspectorX?: number[] }).__eventInspectorX ??
      [],
  );

  const lower = Math.min(before!.x, finalX);
  const upper = Math.max(before!.x, finalX);

  expect(upper - lower).toBeGreaterThan(1);
  expect(immediate).toBeGreaterThanOrEqual(lower - 0.5);
  expect(immediate).toBeLessThanOrEqual(upper + 0.5);
  expect(samples.some((x) => x > lower + 0.5 && x < upper - 0.5)).toBe(true);

  const viewport = page.viewportSize();
  expect(viewport).not.toBeNull();
  expect(finalBox.x).toBeGreaterThanOrEqual(0);
  expect(finalBox.y).toBeGreaterThanOrEqual(0);
  expect(finalBox.x + finalBox.width).toBeLessThanOrEqual(viewport!.width);
  expect(finalBox.y + finalBox.height).toBeLessThanOrEqual(viewport!.height);
});

test("keeps the panel inside the viewport when the event detail opens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 520, height: 430 });

  const panel = await openPanel(page);

  await page.getByRole("button", { name: /Con payload detail/ }).click();

  await panel.getByText("esc-detail", { exact: true }).click();

  await expect(panel.getByRole("heading", { name: "Event Detail" })).toBeVisible();

  await page.waitForTimeout(700);

  const host = page.locator("#event-inspector-container > div").first();
  const box = await host.boundingBox();
  const viewport = page.viewportSize();

  expect(box).not.toBeNull();
  expect(viewport).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport!.width);
  expect(box!.y + box!.height).toBeLessThanOrEqual(viewport!.height);
});

test("restores the panel position when the event detail is closed", async ({
  page,
}) => {
  await page.setViewportSize({ width: 520, height: 430 });

  const panel = await openPanel(page);
  const host = page.locator("#event-inspector-container > div").first();

  await expect
    .poll(async () => (await host.boundingBox())?.x)
    .toBeGreaterThan(0);

  const before = await host.boundingBox();
  expect(before).not.toBeNull();

  await page.getByRole("button", { name: /Con payload detail/ }).click();

  await panel.getByText("esc-detail", { exact: true }).click();

  await expect(panel.getByRole("heading", { name: "Event Detail" })).toBeVisible();

  await expect
    .poll(async () => (await host.boundingBox())?.x)
    .not.toBe(Math.round(before!.x));

  await panel.getByRole("button", { name: "Back" }).click();

  await expect(panel.getByRole("heading", { name: "Event Inspector" })).toBeVisible();

  await page.waitForTimeout(800);

  await expect
    .poll(async () => {
      const box = await host.boundingBox();
      return { x: Math.round(box?.x ?? -1), y: Math.round(box?.y ?? -1) };
    })
    .toEqual({ x: Math.round(before!.x), y: Math.round(before!.y) });
});

test("keeps the panel in place when the event detail opens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  const panel = await openPanel(page);
  const host = page.locator("#event-inspector-container > div").first();
  const handle = page.getByRole("button", { name: /Drag to move the panel/ });

  await handle.focus();
  for (let step = 0; step < 12; step += 1) {
    await handle.press("ArrowLeft");
  }
  for (let step = 0; step < 4; step += 1) {
    await handle.press("ArrowDown");
  }

  await page.waitForTimeout(400);

  const before = await host.boundingBox();
  expect(before).not.toBeNull();

  await page.getByRole("button", { name: /Con payload detail/ }).click();
  await panel.getByText("esc-detail", { exact: true }).click();
  await expect(panel.getByRole("heading", { name: "Event Detail" })).toBeVisible();

  await page.waitForTimeout(800);

  const after = await host.boundingBox();
  expect(after).not.toBeNull();

  expect(Math.abs(after!.x - before!.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(after!.y - before!.y)).toBeLessThanOrEqual(1);
  expect(after!.x + after!.width).toBeLessThanOrEqual(1280);
  expect(after!.y + after!.height).toBeLessThanOrEqual(800);
});

test("shifts the panel left only as much as the event detail needs", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  const panel = await openPanel(page);
  const host = page.locator("#event-inspector-container > div").first();
  const handle = page.getByRole("button", { name: /Drag to move the panel/ });

  await handle.focus();
  for (let step = 0; step < 20; step += 1) {
    await handle.press("ArrowRight");
  }

  await page.waitForTimeout(400);

  const before = await host.boundingBox();
  expect(before).not.toBeNull();

  await page.getByRole("button", { name: /Con payload detail/ }).click();
  await panel.getByText("esc-detail", { exact: true }).click();
  await expect(panel.getByRole("heading", { name: "Event Detail" })).toBeVisible();

  await page.waitForTimeout(800);

  const detail = await host.boundingBox();
  expect(detail).not.toBeNull();

  expect(Math.round(before!.x - detail!.x)).toBe(40);
  expect(detail!.x + detail!.width).toBeLessThanOrEqual(1280 - 30 + 1);

  await panel.getByRole("button", { name: "Back" }).click();
  await expect(panel.getByRole("heading", { name: "Event Inspector" })).toBeVisible();

  await page.waitForTimeout(800);

  const restored = await host.boundingBox();
  expect(restored).not.toBeNull();
  expect(Math.abs(restored!.x - before!.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(restored!.y - before!.y)).toBeLessThanOrEqual(1);
});

test("keeps the panel where the user moved it after a detail was opened", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  const panel = await openPanel(page);
  const host = page.locator("#event-inspector-container > div").first();

  await page.getByRole("button", { name: /Con payload detail/ }).click();
  await panel.getByText("esc-detail", { exact: true }).first().click();
  await expect(panel.getByRole("heading", { name: "Event Detail" })).toBeVisible();

  await panel.getByRole("button", { name: "Back" }).click();
  await expect(panel.getByRole("heading", { name: "Event Inspector" })).toBeVisible();
  await page.waitForTimeout(600);

  const handle = page.getByRole("button", { name: /Drag to move the panel/ });
  const handleBox = await handle.boundingBox();
  expect(handleBox).not.toBeNull();

  await page.mouse.move(
    handleBox!.x + handleBox!.width / 2,
    handleBox!.y + handleBox!.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(600, 160, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(600);

  const moved = await host.boundingBox();
  expect(moved).not.toBeNull();

  await page.getByRole("button", { name: /Con payload detail/ }).click();
  await panel.getByText("esc-detail", { exact: true }).first().click();
  await expect(panel.getByRole("heading", { name: "Event Detail" })).toBeVisible();

  await page.waitForTimeout(800);

  const detail = await host.boundingBox();
  expect(detail).not.toBeNull();

  expect(Math.abs(detail!.x - moved!.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(detail!.y - moved!.y)).toBeLessThanOrEqual(1);
});

test("keeps the event list still when new events arrive while it is scrolled", async ({
  page,
}) => {
  const panel = await openPanel(page);

  await page.evaluate(() => {
    for (let index = 0; index < 20; index += 1) {
      document.body.dispatchEvent(
        new CustomEvent(`esc-${index}`, { bubbles: true, composed: true }),
      );
    }
  });

  const list = panel.locator(".event-inspector-scroll").last();
  await list.waitFor({ state: "attached" });

  const readState = (target?: string) =>
    list.evaluate((element, name) => {
      const rows = Array.from(element.querySelectorAll('[role="listitem"]'));
      const box = element.getBoundingClientRect();
      const middle = rows[Math.floor(rows.length / 2)];
      const reference = name
        ? rows.find((node) => node.querySelector("span")?.textContent === name)
        : middle;
      return {
        scrollTop: element.scrollTop,
        scrollHeight: element.scrollHeight,
        name: middle?.querySelector("span")?.textContent ?? null,
        offset: reference ? reference.getBoundingClientRect().top - box.top : null,
      };
    }, target);

  await expect
    .poll(async () => {
      const height = (await readState()).scrollHeight;
      await page.waitForTimeout(150);
      return height === (await readState()).scrollHeight;
    })
    .toBe(true);

  await list.evaluate((element) => {
    element.scrollTop = element.scrollHeight / 2;
  });
  await page.waitForTimeout(200);

  const before = await readState();
  expect(before.name).not.toBeNull();
  const target = before.name;
  const offset = before.offset;
  expect(offset).not.toBeNull();

  for (const index of [1, 2, 3]) {
    const scrollBefore = before.scrollTop;

    await page.evaluate((eventIndex) => {
      document.body.dispatchEvent(
        new CustomEvent(`extra-${eventIndex}`, { bubbles: true, composed: true }),
      );
    }, index);

    await expect
      .poll(async () => (await readState()).scrollTop)
      .toBeGreaterThan(scrollBefore);

    const after = await readState(target ?? undefined);
    expect(after.offset).toBeCloseTo(offset!, 0);
  }
});
