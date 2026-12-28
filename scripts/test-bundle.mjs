/**
 * Bundle tests for Event Inspector.
 *
 * Runs the real built bundle (dist/content-script.js + the real page hook)
 * inside jsdom with a stubbed chrome API and asserts the behavior the panel
 * promises: mount, native capture, custom capture (with bubbles/composed
 * metadata) and navigation between list, detail and settings.
 *
 * Usage: node scripts/test-bundle.mjs   (run `pnpm build` first)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM, VirtualConsole } from "jsdom";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");

const results = [];
let failures = 0;

function check(name, condition, detail = "") {
  results.push({ name, ok: !!condition, detail });
  if (!condition) failures++;
  console.log(`${condition ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(predicate, timeoutMs = 4000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    if (predicate()) return true;
    await wait(25);
  }

  return predicate();
}

function readDist(file) {
  const target = path.join(DIST, file);
  if (!fs.existsSync(target)) return null;
  return fs.readFileSync(target, "utf8");
}

async function run() {
  console.log("\nEvent Inspector — bundle tests\n");

  const manifestRaw = readDist("manifest.json");
  check("dist/manifest.json exists", manifestRaw !== null);
  const manifest = manifestRaw ? JSON.parse(manifestRaw) : {};
  check("manifest is v3", manifest.manifest_version === 3);
  check(
    "manifest declares scripting and storage permissions",
    Array.isArray(manifest.permissions) &&
      manifest.permissions.includes("scripting") &&
      manifest.permissions.includes("storage"),
    JSON.stringify(manifest.permissions),
  );
  check(
    "manifest background is a module service worker",
    manifest.background?.type === "module" && !!manifest.background?.service_worker,
  );

  for (const file of ["bootstrap.js", "content-script.js", "background.js", "page-hook.js"]) {
    const content = readDist(file);
    check(`dist/${file} exists and is not empty`, !!content && content.length > 0);
  }

  const bundle = readDist("content-script.js");
  const pageHook = readDist("page-hook.js");
  if (!bundle || !pageHook) {
    console.log("\nBuild the extension first: pnpm build\n");
    process.exit(1);
  }

  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", (e) => console.log("[JSDOM-ERR]", e.message, e.detail && e.detail.stack));
  virtualConsole.on("error", () => {});

  const dom = new JSDOM(
    `<!DOCTYPE html><html><body>
      <button id="target">target</button>
      <div id="nested"><span>deep</span></div>
    </body></html>`,
    {
      runScripts: "dangerously",
      pretendToBeVisual: true,
      url: "https://example.test/",
      virtualConsole,
    },
  );

  const { window } = dom;
  const store = {};
  const listeners = [];
  const storageListeners = [];

  window.chrome = {
    runtime: {
      onMessage: {
        addListener: (fn) => listeners.push(fn),
      },
    },
    storage: {
      local: {
        get: (_key, cb) => cb(store),
        set: (obj, cb) => {
          const changes = {};
          for (const [key, newValue] of Object.entries(obj)) {
            changes[key] = { oldValue: store[key], newValue };
          }
          Object.assign(store, obj);
          if (cb) cb();
          for (const listener of storageListeners) listener(changes, "local");
        },
      },
      onChanged: {
        addListener: (fn) => storageListeners.push(fn),
      },
    },
  };

  // The page hook owns dispatchEvent in the page context, exactly as the real
  // extension does with world: "MAIN"; the content context never hooks it.
  window.eval(pageHook);
  window.eval(bundle);

  await waitFor(() => listeners.length === 1);

  check("content script registered a runtime listener", listeners.length === 1);
  if (listeners.length !== 1) {
    console.log("\n1 failure(s)\n");
    process.exit(1);
  }

  listeners[0]({ action: "toggle" }, {}, () => {});
  await waitFor(() => {
    const mounted = window.document.getElementById("event-inspector-container");
    return !!mounted && !!mounted.firstChild;
  });

  const container = window.document.getElementById("event-inspector-container");
  check("panel container is mounted", !!container);
  check("panel renders a Preact root", !!container && !!container.firstChild);

  const panelText = () => (container ? container.textContent : "");
  const headerTitle = () =>
    container ? container.querySelector("h3")?.textContent ?? "" : "";
  const lastSpanText = (selector) => {
    const toggle = container.querySelector(selector);
    const spans = toggle ? Array.from(toggle.querySelectorAll("span")) : [];
    return spans.length ? spans[spans.length - 1].textContent ?? "" : "";
  };
  const interfaceCount = (path) =>
    lastSpanText(`button[aria-controls="collapsible-interface-${path}"]`);
  const interfaceCounts = () =>
    Array.from(
      container.querySelectorAll('button[aria-controls^="collapsible-interface-"]'),
    ).map((button) => {
      const spans = Array.from(button.querySelectorAll("span"));
      return spans.length ? spans[spans.length - 1].textContent ?? "" : "";
    });
  const selectionLoaded = () =>
    interfaceCounts().some((count) => /^[1-9]\d*\//.test(count));
  const waitForSelection = () => waitFor(() => selectionLoaded());

  check(
    "header shows the list title",
    headerTitle() === "Event Inspector",
    headerTitle(),
  );

  await waitFor(() => window.__eventInspectorCaptureReady__ === true);
  await waitFor(() => window.__eventInspectorPanelReady__ === true);
  window.document
    .getElementById("target")
    .dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => /Native\s*1/.test(panelText()));
  check("native click is captured", /Native\s*1/.test(panelText()), panelText().slice(0, 60));

  window.document.getElementById("nested").dispatchEvent(
    new window.CustomEvent("lab-quiet-composed", {
      bubbles: false,
      composed: true,
      detail: { a: 1 },
    }),
  );
  await waitFor(() => /Custom\s*1/.test(panelText()));
  check("custom event is captured", /Custom\s*1/.test(panelText()), panelText().slice(0, 80));

  const customBadge = Array.from(container.querySelectorAll("span")).find(
    (node) => node.textContent === "Custom",
  );
  check("custom group badge exists", !!customBadge);
  const groupToggle = container.querySelector('button[aria-controls="collapsible-group-custom"]');
  check("event group exposes an accessible disclosure button", !!groupToggle);
  check(
    "custom group is expanded by default",
    groupToggle?.getAttribute("aria-expanded") === "true",
    groupToggle?.getAttribute("aria-expanded"),
  );
  customBadge?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(
    () =>
      container
        .querySelector('button[aria-controls="collapsible-group-custom"]')
        ?.getAttribute("aria-expanded") === "false",
  );
  check(
    "collapsing the group updates aria-expanded",
    container
      .querySelector('button[aria-controls="collapsible-group-custom"]')
      ?.getAttribute("aria-expanded") === "false",
  );
  customBadge?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(
    () =>
      container
        .querySelector('button[aria-controls="collapsible-group-custom"]')
        ?.getAttribute("aria-expanded") === "true",
  );
  check(
    "expanding the group updates aria-expanded",
    container
      .querySelector('button[aria-controls="collapsible-group-custom"]')
      ?.getAttribute("aria-expanded") === "true",
  );
  check(
    "custom event name is rendered in the group",
    /lab-quiet-composed/.test(container.innerHTML),
  );

  const row = Array.from(container.querySelectorAll("span")).find(
    (node) => node.textContent === "lab-quiet-composed",
  );
  check("custom event row exists", !!row);
  row?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => headerTitle() === "Event Detail");

  check("detail view opens", headerTitle() === "Event Detail", headerTitle());
  const detailText = panelText();
  check("detail shows the event path section", /Event Path/.test(detailText));
  check(
    "detail keeps bubbles/composed metadata from the page hook",
    /Bubbles:\s*No/.test(detailText) && /Composed:\s*Yes/.test(detailText),
    detailText.replace(/\s+/g, " ").slice(0, 120),
  );

  const backButton = Array.from(container.querySelectorAll("button")).find(
    (button) => button.getAttribute("aria-label") === "Back",
  );
  check("detail view has a back button", !!backButton);
  check(
    "detail back button shows the back icon, not the text",
    !!backButton?.querySelector("svg") && !backButton?.textContent?.includes("Back"),
  );
  backButton?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => headerTitle() === "Event Inspector");
  check(
    "back returns to the list view",
    headerTitle() === "Event Inspector",
    headerTitle(),
  );

  const gear = Array.from(container.querySelectorAll("button")).find(
    (button) => button.title === "Settings",
  );
  check("settings button exists", !!gear);
  gear?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => headerTitle() === "Settings");
  check("settings view opens", headerTitle() === "Settings", headerTitle());
  const minimizeInSettings = Array.from(container.querySelectorAll("button")).find(
    (button) => button.title === "Minimize",
  );
  check("settings view keeps the minimize button", !!minimizeInSettings);

  await waitForSelection();

  await waitFor(
    () =>
      !!container.querySelector(
        'button[aria-controls="collapsible-interface-Event"]',
      ),
  );
  const rootToggle = container.querySelector(
    'button[aria-controls="collapsible-interface-Event"]',
  );
  check("settings exposes an accessible disclosure button", !!rootToggle);
  check(
    "the interface tree starts with the root interface expanded",
    rootToggle?.getAttribute("aria-expanded") === "true",
    rootToggle?.getAttribute("aria-expanded"),
  );
  const uiEventToggle = container.querySelector(
    'button[aria-controls="collapsible-interface-Event-UIEvent"]',
  );
  check(
    "a nested interface starts collapsed",
    uiEventToggle?.getAttribute("aria-expanded") === "false",
    uiEventToggle?.getAttribute("aria-expanded"),
  );
  const uiEventCheckbox = container.querySelector('input[aria-label="UIEvent"]');
  const uiEventCount = interfaceCount("Event-UIEvent");
  uiEventCheckbox?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(
    () =>
      interfaceCount("Event-UIEvent") !== uiEventCount &&
      container
        .querySelector('button[aria-controls="collapsible-interface-Event-UIEvent"]')
        ?.getAttribute("aria-expanded") === "false",
  );
  check(
    "checking an interface does not expand it",
    container
      .querySelector('button[aria-controls="collapsible-interface-Event-UIEvent"]')
      ?.getAttribute("aria-expanded") === "false",
  );
  uiEventToggle?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(
    () =>
      container
        .querySelector('button[aria-controls="collapsible-interface-Event-UIEvent"]')
        ?.getAttribute("aria-expanded") === "true",
  );
  check(
    "the disclosure button expands the interface",
    container
      .querySelector('button[aria-controls="collapsible-interface-Event-UIEvent"]')
      ?.getAttribute("aria-expanded") === "true",
  );

  // Search filter in settings: narrows the event list to matching events
  const searchInput = container.querySelector('input[type="search"]');
  check("settings exposes the event search input", !!searchInput);
  const interfaceHeaders = () =>
    Array.from(
      container.querySelectorAll('button[aria-controls^="collapsible-interface-"]'),
    ).map((button) => button.getAttribute("aria-controls"));
  const setSearchValue = (value) => {
    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    ).set;
    setter.call(searchInput, value);
    searchInput.dispatchEvent(new window.Event("input", { bubbles: true }));
  };
  setSearchValue("mousedown");
  await waitFor(
    () =>
      interfaceHeaders().length === 3 &&
      interfaceHeaders().some((id) => id.includes("Event-UIEvent-MouseEvent")),
  );
  check(
    "search keeps only the interfaces that lead to a matching event",
    interfaceHeaders().length === 3 &&
      interfaceHeaders().some((id) => id.includes("Event-UIEvent-MouseEvent")),
    interfaceHeaders().join(","),
  );
  await waitFor(
    () =>
      container
        .querySelector('button[aria-controls="collapsible-interface-Event-UIEvent-MouseEvent"]')
        ?.getAttribute("aria-expanded") === "true",
  );
  check(
    "search expands the matching interface",
    container
      .querySelector('button[aria-controls="collapsible-interface-Event-UIEvent-MouseEvent"]')
      ?.getAttribute("aria-expanded") === "true",
  );
  await waitFor(
    () => /mousedown/.test(panelText()) && !/dblclick/.test(panelText()),
  );
  check(
    "search narrows the events inside an interface",
    /mousedown/.test(panelText()) && !/dblclick/.test(panelText()),
    panelText().replace(/\s+/g, " ").slice(0, 160),
  );
  setSearchValue("play");
  await waitFor(
    () =>
      interfaceHeaders().length === 1 &&
      interfaceHeaders()[0].includes("collapsible-interface-Event"),
  );
  check(
    "search expands every interface with a match",
    interfaceHeaders().length === 1 &&
      interfaceHeaders()[0].includes("collapsible-interface-Event"),
    interfaceHeaders().join(","),
  );
  await waitFor(
    () => /playing/.test(panelText()) && !/dblclick/.test(panelText()),
  );
  check(
    "search reveals the matching events of the interface",
    /playing/.test(panelText()) && !/dblclick/.test(panelText()),
    panelText().replace(/\s+/g, " ").slice(0, 160),
  );
  setSearchValue("");
  await waitFor(
    () =>
      interfaceHeaders().length > 1 &&
      interfaceHeaders().some((id) => id.includes("Event-UIEvent")),
  );
  check(
    "clearing the search restores the full list",
    interfaceHeaders().length > 1 &&
      interfaceHeaders().some((id) => id.includes("Event-UIEvent")),
    interfaceHeaders().join(","),
  );

  const homeButton = Array.from(container.querySelectorAll("button")).find(
    (button) => button.title === "Back to events",
  );
  check("settings view shows the dashboard (home) button", !!homeButton);
  const panelRoot = container.querySelector("h3").parentElement.parentElement;
  const settingsRoot = panelRoot.lastElementChild;
  await waitFor(() => settingsRoot.style.opacity === "1");
  check("settings animates in", settingsRoot.style.opacity === "1", settingsRoot.style.opacity);

  const settingsBack = Array.from(container.querySelectorAll("button")).find(
    (button) => button.getAttribute("aria-label") === "Back",
  );
  settingsBack?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => settingsRoot.style.opacity === "0");
  check(
    "settings animates out before leaving",
    settingsRoot.style.opacity === "0",
    settingsRoot.style.opacity,
  );
  check(
    "the title stays on settings while it animates out",
    headerTitle() === "Settings",
    headerTitle(),
  );
  await waitFor(() => headerTitle() === "Event Inspector");
  check(
    "the animated exit returns to the list view",
    headerTitle() === "Event Inspector",
    headerTitle(),
  );
  check(
    "list view does not show the dashboard button",
    !Array.from(container.querySelectorAll("button")).some(
      (button) => button.title === "Back to events",
    ),
  );

  // Hover and active feedback on the header action buttons
  const settingsButton = Array.from(container.querySelectorAll("button")).find(
    (button) => button.title === "Settings",
  );
  check("list view shows the settings button", !!settingsButton);
  settingsButton?.dispatchEvent(new window.MouseEvent("mouseover", { bubbles: true }));
  await waitFor(() => settingsButton.style.transform === "scale(1.08)");
  check(
    "hover feedback scales the action icon",
    settingsButton.style.transform === "scale(1.08)",
    settingsButton.style.transform,
  );
  settingsButton?.dispatchEvent(new window.MouseEvent("mouseout", { bubbles: true }));
  await waitFor(() => settingsButton.style.transform === "scale(1)");
  check(
    "leaving resets the action icon",
    settingsButton.style.transform === "scale(1)",
    settingsButton.style.transform,
  );
  settingsButton?.dispatchEvent(new window.MouseEvent("mousedown", { bubbles: true }));
  await waitFor(() => settingsButton.style.transform === "scale(0.92)");
  check(
    "active feedback presses the action icon",
    settingsButton.style.transform === "scale(0.92)",
    settingsButton.style.transform,
  );
  settingsButton?.dispatchEvent(new window.MouseEvent("mouseup", { bubbles: true }));
  await wait(0);

  const clearButton = Array.from(container.querySelectorAll("button")).find(
    (button) => button.title === "Clear events",
  );
  check("clear button has a title", !!clearButton);
  clearButton?.dispatchEvent(new window.MouseEvent("mouseover", { bubbles: true }));
  await waitFor(() => clearButton.style.transform === "scale(1.08)");
  check(
    "clear button has hover feedback",
    clearButton.style.transform === "scale(1.08)",
    clearButton.style.transform,
  );
  clearButton?.dispatchEvent(new window.MouseEvent("mouseout", { bubbles: true }));
  await wait(0);

  const pauseButton = Array.from(container.querySelectorAll("button")).find(
    (button) => button.textContent === "On" || button.textContent === "Off",
  );
  pauseButton?.dispatchEvent(new window.MouseEvent("mouseover", { bubbles: true }));
  await waitFor(() => pauseButton.style.transform === "scale(1.04)");
  check(
    "pause toggle has hover feedback",
    pauseButton.style.transform === "scale(1.04)",
    pauseButton.style.transform,
  );
  pauseButton?.dispatchEvent(new window.MouseEvent("mouseout", { bubbles: true }));
  await wait(0);

  const closeButton = Array.from(container.querySelectorAll("button")).find(
    (button) => button.title === "Close",
  );
  closeButton?.dispatchEvent(new window.MouseEvent("mouseover", { bubbles: true }));
  await waitFor(() => closeButton.style.transform === "scale(1.06)");
  check(
    "close button has hover feedback",
    closeButton.style.transform === "scale(1.06)",
    closeButton.style.transform,
  );
  closeButton?.dispatchEvent(new window.MouseEvent("mouseout", { bubbles: true }));
  await wait(0);

  const minimize = Array.from(container.querySelectorAll("button")).find(
    (button) => button.title === "Minimize",
  );
  minimize?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => !container.querySelector("div")?.textContent?.includes("Native"));
  check(
    "minimize keeps the section title",
    headerTitle() === "Event Inspector",
    headerTitle(),
  );
  check(
    "minimized list hides the event list",
    !container.querySelector("div")?.textContent?.includes("Native"),
  );
  await waitFor(
    () =>
      window.getComputedStyle(container.querySelector("h3").parentElement).borderBottomWidth === "0px",
  );
  check(
    "minimized panel drops the header bottom border",
    window.getComputedStyle(container.querySelector("h3").parentElement).borderBottomWidth === "0px",
  );
  minimize?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => !!container.querySelector("div")?.textContent?.includes("Native"));
  check(
    "expanding restores the list view",
    headerTitle() === "Event Inspector",
    headerTitle(),
  );
  await waitFor(
    () =>
      window.getComputedStyle(container.querySelector("h3").parentElement).borderBottomWidth === "1px",
  );
  check(
    "expanded panel keeps the header bottom border",
    window.getComputedStyle(container.querySelector("h3").parentElement).borderBottomWidth === "1px",
  );

  // Minimize in the settings view: collapses the settings content too
  const gearForSettings = Array.from(container.querySelectorAll("button")).find(
    (button) => button.title === "Settings",
  );
  gearForSettings?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => headerTitle() === "Settings");
  const settingsMinimize = Array.from(container.querySelectorAll("button")).find(
    (button) => button.title === "Minimize",
  );
  check("settings view exposes the minimize button", !!settingsMinimize);
  settingsMinimize?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => !/EVENT CATEGORIES/.test(container.textContent));
  check(
    "minimize in settings keeps the section title",
    headerTitle() === "Settings",
    headerTitle(),
  );
  check(
    "minimized settings hides the settings content",
    !/EVENT CATEGORIES/.test(container.textContent),
  );
  settingsMinimize?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => /EVENT CATEGORIES/.test(container.textContent));
  check(
    "expanding restores the settings view",
    headerTitle() === "Settings",
    headerTitle(),
  );

  const leaveSettings = Array.from(container.querySelectorAll("button")).find(
    (button) => button.getAttribute("aria-label") === "Back",
  );
  leaveSettings?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => headerTitle() === "Event Inspector");
  check(
    "settings returns to the list view before the detail check",
    headerTitle() === "Event Inspector",
    headerTitle(),
  );

  // Minimize in the detail view
  const customGroupBadge = Array.from(container.querySelectorAll("span")).find(
    (node) => node.textContent === "Custom",
  );
  let detailRow = Array.from(container.querySelectorAll("span")).find(
    (node) => node.textContent === "lab-quiet-composed",
  );
  if (!detailRow) {
    customGroupBadge?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
    await waitFor(
      () =>
        !!Array.from(container.querySelectorAll("span")).find(
          (node) => node.textContent === "lab-quiet-composed",
        ),
    );
    detailRow = Array.from(container.querySelectorAll("span")).find(
      (node) => node.textContent === "lab-quiet-composed",
    );
  }
  check("detail row is available", !!detailRow);
  detailRow?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => headerTitle() === "Event Detail");
  check("detail view opens again", headerTitle() === "Event Detail", headerTitle());

  const detailMinimize = Array.from(container.querySelectorAll("button")).find(
    (button) => button.title === "Minimize",
  );
  check("detail view exposes the minimize button", !!detailMinimize);
  detailMinimize?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => !/Event Path/.test(container.textContent));
  check(
    "minimize in detail keeps the section title",
    headerTitle() === "Event Detail",
    headerTitle(),
  );
  check(
    "minimized detail hides the detail content",
    !/Event Path/.test(container.textContent),
  );

  // An expanded group without events must not leave a gap under its header
  detailMinimize?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => /Event Path/.test(container.textContent));
  const detailBack = Array.from(container.querySelectorAll("button")).find(
    (button) => button.getAttribute("aria-label") === "Back",
  );
  detailBack?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => headerTitle() === "Event Inspector");
  const clearAll = Array.from(container.querySelectorAll("button")).find(
    (button) => button.title === "Clear events",
  );
  clearAll?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(
    () => lastSpanText('button[aria-controls="collapsible-group-custom"]') === "0",
  );
  const customChevron = container.querySelector(
    'button[aria-controls="collapsible-group-custom"]',
  );
  customChevron?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitFor(() => {
    const groupContent = container.querySelector("#collapsible-group-custom");
    return (
      !!groupContent &&
      window.getComputedStyle(groupContent).paddingTop === "0px"
    );
  });
  const emptyGroupContent = container.querySelector("#collapsible-group-custom");
  check(
    "an empty expanded group leaves no gap under the header",
    !!emptyGroupContent &&
      window.getComputedStyle(emptyGroupContent).paddingTop === "0px",
    emptyGroupContent && window.getComputedStyle(emptyGroupContent).paddingTop,
  );

  // The category selection really filters what is captured
  const nativeBadgeCount = () => {
    const match = (container.textContent || "").match(/Native\s*(\d+)/);
    return match ? Number(match[1]) : 0;
  };
  const enabledEvents = () =>
    store["event-inspector-config"]?.enabledEvents ?? [];
  const waitForEvents = (predicate) => waitFor(() => predicate(enabledEvents()));
  const clickFirstButton = (predicate) => {
    const button = Array.from(container.querySelectorAll("button")).find(predicate);
    button?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
    return !!button;
  };
  const backToEvents = () =>
    clickFirstButton(
      (button) =>
        button.title === "Back to events" ||
        button.getAttribute("aria-label") === "Back",
    );
  const openSettings = async () => {
    clickFirstButton((button) => button.title === "Settings");
    await waitFor(() => headerTitle() === "Settings");
    await waitForSelection();
  };
  const expandInterface = async (path) => {
    const toggle = container.querySelector(
      `button[aria-controls="collapsible-interface-${path}"]`,
    );
    toggle?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
    await waitFor(
      () =>
        container
          .querySelector(`button[aria-controls="collapsible-interface-${path}"]`)
          ?.getAttribute("aria-expanded") === "true",
    );
  };
  const toggleKeyboardEvents = async () => {
    await openSettings();
    await expandInterface("Event-UIEvent");
    const checkbox = container.querySelector('input[aria-label="KeyboardEvent"]');
    checkbox?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
    await waitForEvents((events) => !events.includes("keydown"));
    backToEvents();
    await waitFor(() => headerTitle() === "Event Inspector");
  };

  await openSettings();
  check(
    "settings exposes the interface checkbox by label",
    !!container.querySelector('input[aria-label="UIEvent"]'),
  );
  await expandInterface("Event-UIEvent");
  const keyboardCheckbox = container.querySelector(
    'input[aria-label="KeyboardEvent"]',
  );
  check("settings exposes the nested interface checkbox", !!keyboardCheckbox);
  keyboardCheckbox?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await waitForEvents((events) => !events.includes("keydown"));
  backToEvents();
  await waitFor(() => headerTitle() === "Event Inspector");

  window.document
    .getElementById("target")
    .dispatchEvent(new window.KeyboardEvent("keydown", { bubbles: true }));
  await waitFor(() => nativeBadgeCount() === 0);
  check(
    "disabling an interface stops the capture of its events",
    nativeBadgeCount() === 0,
    `native count ${nativeBadgeCount()}`,
  );

  await toggleKeyboardEvents();
  window.document
    .getElementById("target")
    .dispatchEvent(new window.KeyboardEvent("keydown", { bubbles: true }));
  await waitFor(() => nativeBadgeCount() === 1);
  check(
    "re-enabling an interface restores the capture of its events",
    nativeBadgeCount() === 1,
    `native count ${nativeBadgeCount()}`,
  );

  dom.window.close();

  const passed = results.filter((r) => r.ok).length;
  console.log(`\n${passed}/${results.length} checks passed`);
  if (failures > 0) {
    console.log(`${failures} failure(s)\n`);
    process.exit(1);
  }
  console.log("All bundle tests passed\n");
}

run().catch((error) => {
  console.error("\nBundle tests crashed:", error);
  process.exit(1);
});
