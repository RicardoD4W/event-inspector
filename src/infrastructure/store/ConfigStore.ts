/**
 * Config Store - Infrastructure Layer
 *
 * Persists app configuration using chrome.storage.local
 */

import type { AppConfig, PanelPosition } from "../../domain/entities/AppConfig";
import type { EventCategory } from "../../domain/entities/EventCategories";
import { DEFAULT_CONFIG, DEFAULT_ENABLED_CATEGORIES, DEFAULT_HIGHLIGHT_COLOR } from "../../domain/entities/AppConfig";

const STORAGE_KEY = "event-inspector-config";

let configPromise: Promise<AppConfig> | null = null;
let currentConfig: AppConfig = DEFAULT_CONFIG;

function normalizeConfig(stored?: Partial<AppConfig>): AppConfig {
  return {
    panelPosition: stored?.panelPosition ?? null,
    enabledCategories: stored?.enabledCategories ?? DEFAULT_ENABLED_CATEGORIES,
    highlightColor: stored?.highlightColor ?? DEFAULT_HIGHLIGHT_COLOR,
  };
}

/**
 * Read the config from the storage, seeding the defaults the first time
 */
function readConfigFromStorage(): Promise<AppConfig> {
  return new Promise((resolve) => {
    chrome.storage.local.get(STORAGE_KEY, (result) => {
      const stored = result[STORAGE_KEY] as AppConfig | undefined;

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
 * Update enabled categories
 */
export async function saveCategories(categories: EventCategory[]): Promise<void> {
  const config = await loadConfig();
  await saveConfig({ ...config, enabledCategories: categories });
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

    const stored = changes[STORAGE_KEY].newValue as AppConfig | undefined;
    const config = normalizeConfig(stored);
    currentConfig = config;
    configPromise = Promise.resolve(config);
    callback(config);
  });
}
