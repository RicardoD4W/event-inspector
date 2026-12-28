/**
 * App Configuration - Domain Layer
 *
 * Defines the configuration structure for Event Inspector
 */

import {
  LEGACY_DEFAULT_CATEGORY_IDS,
  legacyCategoriesToEvents,
} from "../events/LegacyEventCategories";

export interface PanelPosition {
  x: number;
  y: number;
}

export interface AppConfig {
  panelPosition: PanelPosition | null;
  enabledEvents: string[];
  highlightColor: string;
}

export const DEFAULT_ENABLED_EVENTS: string[] = [
  ...legacyCategoriesToEvents(LEGACY_DEFAULT_CATEGORY_IDS),
].sort();

export const DEFAULT_HIGHLIGHT_COLOR = "#D08770";

export const DEFAULT_CONFIG: AppConfig = {
  panelPosition: null,
  enabledEvents: DEFAULT_ENABLED_EVENTS,
  highlightColor: DEFAULT_HIGHLIGHT_COLOR,
};
