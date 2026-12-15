/**
 * Config Store - Infrastructure Layer
 *
 * Persists app configuration using chrome.storage.local
 */

import type { AppConfig, EventCategory, PanelPosition } from "../../domain/entities/AppConfig";
import { DEFAULT_CONFIG, DEFAULT_ENABLED_CATEGORIES, DEFAULT_HIGHLIGHT_COLOR } from "../../domain/entities/AppConfig";

const STORAGE_KEY = "event-inspector-config";

let cachedConfig: AppConfig | null = null;
let initPromise: Promise<AppConfig> | null = null;

/**
 * Initialize config storage if empty
 */
async function ensureStorage(): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.get(STORAGE_KEY, (result) => {
      if (!result[STORAGE_KEY]) {
        chrome.storage.local.set({ [STORAGE_KEY]: DEFAULT_CONFIG }, () => {
          resolve();
        });
      } else {
        resolve();
      }
    });
  });
}

/**
 * Load configuration from storage
 */
export async function loadConfig(): Promise<AppConfig> {
  if (cachedConfig) {
    return cachedConfig;
  }

  // Prevent multiple concurrent loads
  if (initPromise) {
    return initPromise;
  }

  initPromise = new Promise(async (resolve) => {
    await ensureStorage();
    
    chrome.storage.local.get(STORAGE_KEY, (result) => {
      const stored = result[STORAGE_KEY] as AppConfig | undefined;
      cachedConfig = {
        panelPosition: stored?.panelPosition ?? null,
        enabledCategories: stored?.enabledCategories ?? DEFAULT_ENABLED_CATEGORIES,
        highlightColor: stored?.highlightColor ?? DEFAULT_HIGHLIGHT_COLOR,
      };
      initPromise = null;
      resolve(cachedConfig!);
    });
  });

  return initPromise;
}

/**
 * Save configuration to storage
 */
export async function saveConfig(config: AppConfig): Promise<void> {
  cachedConfig = config;
  
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: config }, () => {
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
 * Get cached config (同步) - returns default if not loaded yet
 */
export function getConfig(): AppConfig {
  return cachedConfig ?? DEFAULT_CONFIG;
}