/**
 * App Configuration - Domain Layer
 *
 * Defines the configuration structure for Event Inspector
 */

export interface PanelPosition {
  x: number;
  y: number;
}

export interface AppConfig {
  panelPosition: PanelPosition | null;
  enabledCategories: EventCategory[];
  highlightColor: string;
}

export type EventCategory = 
  | "document_events"
  | "mouse_action_events"
  | "movement_events"
  | "pointer_action_events"
  | "touch_events"
  | "keyboard_events"
  | "form_events"
  | "focus_events"
  | "drag_and_drop_events"
  | "viewport_events"
  | "media_events"
  | "network_events"
  | "storage_events"
  | "animation_events"
  | "transition_events"
  | "clipboard_events"
  | "security_events"
  | "websocket_events"
  | "worker_events"
  | "gamepad_events"
  | "history_events"
  | "indexeddb_events"
  | "sensor_events"
  | "selection_events"
  | "print_events";

// Default categories enabled
export const DEFAULT_ENABLED_CATEGORIES: EventCategory[] = [
  "mouse_action_events",
  "keyboard_events",
  "form_events",
  "drag_and_drop_events",
  "focus_events",
];

// Default highlight color (Nord orange)
export const DEFAULT_HIGHLIGHT_COLOR = "#D08770";

// Default config
export const DEFAULT_CONFIG: AppConfig = {
  panelPosition: null,
  enabledCategories: DEFAULT_ENABLED_CATEGORIES,
  highlightColor: DEFAULT_HIGHLIGHT_COLOR,
};