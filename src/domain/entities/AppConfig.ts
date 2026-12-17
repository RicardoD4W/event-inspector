/**
 * App Configuration - Domain Layer
 *
 * Defines the configuration structure for Event Inspector
 */

import type { EventCategory } from "./EventCategories";

export interface PanelPosition {
  x: number;
  y: number;
}

export interface AppConfig {
  panelPosition: PanelPosition | null;
  enabledCategories: EventCategory[];
  highlightColor: string;
}

// Default categories enabled
export const DEFAULT_ENABLED_CATEGORIES: EventCategory[] = [
  "document_events",
  "mouse_action_events",
  "keyboard_events",
  "form_events",
  "focus_events",
  "drag_and_drop_events",
  "hover_events",
  "scroll_events",
  "error_events",
];

// Default highlight color (Nord orange)
export const DEFAULT_HIGHLIGHT_COLOR = "#D08770";

// Default config
export const DEFAULT_CONFIG: AppConfig = {
  panelPosition: null,
  enabledCategories: DEFAULT_ENABLED_CATEGORIES,
  highlightColor: DEFAULT_HIGHLIGHT_COLOR,
};