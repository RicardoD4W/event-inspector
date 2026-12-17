import { test, expect, chromium, type BrowserContext, type Page, type Worker } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const E2E_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(E2E_DIR, "..", "..");
const DIST_DIR = path.join(REPO_ROOT, "dist");
const FIXTURE_FILE = path.join(E2E_DIR, "fixtures", "page.html");
const FIXTURE_URL = "https://event-inspector.test/fixture.html";

const temporaryDirs: string[] = [];

function createTemporaryDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  temporaryDirs.push(dir);
  return dir;
}

test.afterAll(() => {
  for (const dir of temporaryDirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

async function launchExtension(extensionDir: string): Promise<BrowserContext> {
  const userDataDir = createTemporaryDir("event-inspector-e2e-profile-");
  return chromium.launchPersistentContext(userDataDir, {
    channel: "chromium",
    args: [
      `--disable-extensions-except=${extensionDir}`,
      `--load-extension=${extensionDir}`,
    ],
  });
}

function copyExtensionWithHostPermissions(): string {
  const target = createTemporaryDir("event-inspector-e2e-extension-");
  for (const entry of fs.readdirSync(DIST_DIR)) {
    fs.cpSync(path.join(DIST_DIR, entry), path.join(target, entry), { recursive: true });
  }
  const manifestPath = path.join(target, "manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
    host_permissions?: string[];
  };
  manifest.host_permissions = ["<all_urls>"];
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  return target;
}

async function getServiceWorker(context: BrowserContext): Promise<Worker> {
  const [existing] = context.serviceWorkers();
  if (existing) return existing;
  return context.waitForEvent("serviceworker", { timeout: 30000 });
}

async function openFixturePage(context: BrowserContext): Promise<Page> {
  const fixture = fs.readFileSync(FIXTURE_FILE, "utf8");
  await context.route("https://event-inspector.test/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/html; charset=utf-8",
      body: fixture,
    }),
  );
  const page = await context.newPage();
  await page.goto(FIXTURE_URL);
  await page.bringToFront();
  return page;
}

async function triggerExtensionAction(worker: Worker): Promise<void> {
  const tabId = await worker.evaluate(async () => {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    return tabs[0]?.id ?? null;
  });
  expect(tabId).not.toBeNull();
  if (tabId === null) throw new Error("No active tab found in the extension context");
  await worker.evaluate(async (id) => {
    const tab = (await chrome.tabs.get(id)) as chrome.tabs.Tab;
    const onClicked = chrome.action.onClicked as unknown as {
      dispatch: (clickedTab: chrome.tabs.Tab) => void;
    };
    onClicked.dispatch(tab);
  }, tabId);
}

test("registers the MV3 background service worker of the built extension", async () => {
  const context = await launchExtension(DIST_DIR);
  try {
    const worker = await getServiceWorker(context);
    expect(worker.url()).toMatch(/^chrome-extension:\/\/[a-z]+\/background\.js$/);
    const manifest = await worker.evaluate(() => chrome.runtime.getManifest());
    expect(manifest.manifest_version).toBe(3);
    const background = manifest.background;
    const serviceWorker =
      background && "service_worker" in background ? background.service_worker : null;
    const backgroundType = background && "type" in background ? background.type : null;
    expect(serviceWorker).toBe("background.js");
    expect(backgroundType).toBe("module");
  } finally {
    await context.close();
  }
});

test("opens the panel in the fixture page through the extension message channel with host access granted", async () => {
  const extensionDir = copyExtensionWithHostPermissions();
  const context = await launchExtension(extensionDir);
  try {
    const worker = await getServiceWorker(context);
    const page = await openFixturePage(context);

    await triggerExtensionAction(worker);

    const panel = page.locator("#event-inspector-container");
    await expect(panel).toHaveCount(1);
    await expect(panel.getByRole("heading", { name: "Event Inspector" })).toBeVisible();

    await page.locator("#nested").click();

    const nativeGroup = panel.getByText("Native", { exact: true });
    await expect(nativeGroup).toBeVisible();
    await expect(
      panel.getByText("Native", { exact: true }).locator("xpath=following-sibling::span[1]"),
    ).not.toHaveText("0");

    await panel.getByText("Native", { exact: true }).click();
    await expect(panel.getByText("click", { exact: true })).toBeVisible();
    await expect(panel.getByText("#nested", { exact: true }).first()).toBeVisible();
  } finally {
    await context.close();
  }
});
