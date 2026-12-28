/**
 * Configuration feature - public API.
 *
 * The persisted settings of the extension: which native events are
 * captured, the highlight colour and the position of the panel.
 */

export type { AppConfig, PanelPosition } from "./AppConfig";
export {
  DEFAULT_CONFIG,
  DEFAULT_ENABLED_EVENTS,
  DEFAULT_HIGHLIGHT_COLOR,
} from "./AppConfig";
export {
  getHighlightColor,
  loadConfig,
  saveConfig,
  saveEnabledEvents,
  saveHighlightColor,
  savePanelPosition,
  subscribeToConfigChanges,
} from "./ConfigStore";
