/**
 * Panel feature - public API.
 *
 * The floating DevTools-style panel: the event list, the detail view and
 * the settings, with the header that owns the window controls.
 */

export type { PanelProps } from "./Panel";
export { Panel } from "./Panel";
export type { PanelHost, PanelActions } from "./PanelHost";
export { mountPanel, PANEL_CONTAINER_ID } from "./PanelHost";
export { SettingsPanel } from "./SettingsPanel";
