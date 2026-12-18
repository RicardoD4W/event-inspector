/**
 * Config Store - Infrastructure Layer
 *
 * Persists app configuration using chrome.storage.local
 */

import type { AppConfig, PanelPosition } from "../../domain/entities/AppConfig";
import { DEFAULT_CONFIG, DEFAULT_ENABLED_EVENTS, DEFAULT_HIGHLIGHT_COLOR } from "../../domain/entities/AppConfig";
import { legacyCategoriesToEvents } from "../../domain/entities/LegacyEventCategories";

const STORAGE_KEY = "event-inspector-config";

interface StoredConfig extends Partial<AppConfig> {
  enabledCategories?: string[];
}

let configPromise: Promise<AppConfig> | null = null;
let currentConfig: AppConfig = DEFAULT_CONFIG;

function migrateLegacyCategories(categoryIds: readonly string[]): string[] {
  return [...legacyCategoriesToEvents(categoryIds)].sort();
}

function normalizeConfig(stored?: StoredConfig): AppConfig {
  const enabledEvents = stored?.enabledEvents ?? (
    stored?.enabledCategories
      ? migrateLegacyCategories(stored.enabledCategories)
      : DEFAULT_ENABLED_EVENTS
  );

  return {
    panelPosition: stored?.panelPosition ?? null,
    enabledEvents,
    highlightColor: stored?.highlightColor ?? DEFAULT_HIGHLIGHT_COLOR,
  };
}

/**
 * Read the config from the storage, seeding the defaults the first time
 */
function readConfigFromStorage(): Promise<AppConfig> {
  return new Promise((resolve) => {
    chrome.storage.local.get(STORAGE_KEY, (result) => {
      const stored = result[STORAGE_KEY] as StoredConfig | undefined;

      if (!stored) {
        chrome.storage.local.set({ [STORAGE_KEY]: DEFAULT_CONFIG }, () => {
          currentConfig = normalizeConfig(DEFAULT_CONFIG);
          resolve(currentConfig);
        });
        return;
      }

      currentConfig = normalizeConfig(stored);
      resolve(currentConfig);
    });
  });
}

/**
 * Load configuration from storage
 */
export function loadConfig(): Promise<AppConfig> {
  if (!configPromise) {
    configPromise = readConfigFromStorage();
  }

  return configPromise;
}

/**
 * Get the highlight color of the current config
 */
export function getHighlightColor(): string {
  return currentConfig.highlightColor;
}

/**
 * Save configuration to storage
 */
export async function saveConfig(config: AppConfig): Promise<void> {
  currentConfig = normalizeConfig(config);
  configPromise = Promise.resolve(currentConfig);

  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: currentConfig }, () => {
      resolve();
    });
  });
}

/**
 * Update panel position
 */
export async function savePanelPosition(position: PanelPosition): Promise<void> {
  const config = await loadConfig();
  await saveConfig({ ...config, panelPosition: position });
}

/**
 * Update the enabled native events
 */
export async function saveEnabledEvents(events: string[]): Promise<void> {
  const config = await loadConfig();
  await saveConfig({ ...config, enabledEvents: [...events].sort() });
}

/**
 * Update highlight color
 */
export async function saveHighlightColor(color: string): Promise<void> {
  const config = await loadConfig();
  await saveConfig({ ...config, highlightColor: color });
}

/**
 * Subscribe to configuration changes coming from any context
 */
export function subscribeToConfigChanges(callback: (config: AppConfig) => void): void {
  chrome.storage?.onChanged?.addListener((changes, areaName) => {
    if (areaName !== "local" || !changes[STORAGE_KEY]) return;

    const stored = changes[STORAGE_KEY].newValue as StoredConfig | undefined;
    const config = normalizeConfig(stored);
    currentConfig = config;
    configPromise = Promise.resolve(config);
    callback(config);
  });
}
