import { describe, it, expect, vi, beforeEach } from "vitest";
import { DEFAULT_HIGHLIGHT_COLOR } from "../../src/features/configuration/AppConfig";

const STORAGE_KEY = "event-inspector-config";

type ChangeListener = (
  changes: Record<string, { newValue?: unknown }>,
  areaName: string,
) => void;

function stubChrome() {
  const store: Record<string, unknown> = {};
  const getCalls: string[] = [];
  const listeners: ChangeListener[] = [];

  vi.stubGlobal("chrome", {
    storage: {
      local: {
        get(key: string, callback: (result: Record<string, unknown>) => void) {
          getCalls.push(key);
          callback(store);
        },
        set(
          values: Record<string, unknown>,
          callback?: () => void,
        ) {
          Object.assign(store, values);
          callback?.();
        },
      },
      onChanged: {
        addListener(listener: ChangeListener) {
          listeners.push(listener);
        },
      },
    },
  });

  return { store, getCalls, listeners };
}

describe("ConfigStore", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("reads the storage once per cold load", async () => {
    const { getCalls } = stubChrome();
    const { loadConfig } = await import(
      "../../src/features/configuration/ConfigStore"
    );

    const config = await loadConfig();
    const again = await loadConfig();

    expect(getCalls).toEqual([STORAGE_KEY]);
    expect(config.highlightColor).toBe(DEFAULT_HIGHLIGHT_COLOR);
    expect(again).toBe(config);
  });

  it("refreshes the memoised value when the config changes", async () => {
    const { listeners } = stubChrome();
    const { loadConfig, subscribeToConfigChanges } = await import(
      "../../src/features/configuration/ConfigStore"
    );

    await loadConfig();

    const seen: string[] = [];
    subscribeToConfigChanges((config) => seen.push(config.highlightColor));

    listeners[0](
      {
        [STORAGE_KEY]: {
          newValue: {
            panelPosition: null,
            enabledEvents: [],
            highlightColor: "#123456",
          },
        },
      },
      "local",
    );

    expect(seen).toEqual(["#123456"]);
    expect((await loadConfig()).highlightColor).toBe("#123456");
  });

  it("exposes the highlight colour of the current config", async () => {
    stubChrome();
    const { loadConfig, getHighlightColor } = await import(
      "../../src/features/configuration/ConfigStore"
    );

    expect(getHighlightColor()).toBe(DEFAULT_HIGHLIGHT_COLOR);

    await loadConfig();

    expect(getHighlightColor()).toBe(DEFAULT_HIGHLIGHT_COLOR);
  });

  it("migrates the legacy category ids into event names", async () => {
    const { store } = stubChrome();
    store[STORAGE_KEY] = {
      panelPosition: null,
      enabledCategories: ["keyboard_events"],
      highlightColor: "#ffcc00",
    };

    const { loadConfig } = await import(
      "../../src/features/configuration/ConfigStore"
    );

    const config = await loadConfig();

    expect(config.enabledEvents).toEqual(["keydown", "keypress", "keyup"]);
  });

  it("keeps the stored event names without migrating them", async () => {
    const { store } = stubChrome();
    store[STORAGE_KEY] = {
      panelPosition: null,
      enabledEvents: ["click"],
      enabledCategories: ["keyboard_events"],
      highlightColor: "#ffcc00",
    };

    const { loadConfig } = await import(
      "../../src/features/configuration/ConfigStore"
    );

    const config = await loadConfig();

    expect(config.enabledEvents).toEqual(["click"]);
  });

  it("keeps an empty selection instead of restoring the defaults", async () => {
    const { store } = stubChrome();
    store[STORAGE_KEY] = {
      panelPosition: null,
      enabledEvents: [],
      highlightColor: "#ffcc00",
    };

    const { loadConfig } = await import(
      "../../src/features/configuration/ConfigStore"
    );

    const config = await loadConfig();

    expect(config.enabledEvents).toEqual([]);
  });
});
