/**
 * Content Script Entry Point - Presentation Layer
 *
 * Entry point for the Chrome extension content script.
 * - Hooks for event capture: initialized on every page load
 * - Panel: only created when user clicks the extension icon
 */

import { PANEL_CONTAINER_ID, mountPanel } from "../ui/PanelHost";
import {
  applyCaptureFilter,
  initCaptureBridge,
  resolveEnabledCategories,
} from "../ui/CaptureBridge";
import { stopCapture } from "../../infrastructure/event-capture/NativeEventCapture";
import { globalEventStore } from "../../infrastructure/store/StateStore";
import { subscribeToConfigChanges } from "../../infrastructure/store/ConfigStore";

const getPanelActive = () => (window as any).__eventInspectorActive__;
const setPanelActive = (val: boolean) => {
  (window as any).__eventInspectorActive__ = val;
};

let panelHost: ReturnType<typeof mountPanel> | null = null;

async function createPanel(): Promise<void> {
  const host = mountPanel();
  panelHost = host;

  const handleClose = () => {
    if (!panelHost) return;
    panelHost.unmount();
    globalEventStore.clearEvents();
    globalEventStore.setPaused(false);
    panelHost.container.remove();
    setPanelActive(false);
    stopCapture();
    window.removeEventListener("event-inspector-close", handleClose);
    panelHost = null;
  };
  window.addEventListener("event-inspector-close", handleClose);

  applyCaptureFilter(await resolveEnabledCategories());

  setPanelActive(true);
}

function togglePanel(): void {
  const container = document.getElementById(PANEL_CONTAINER_ID);

  if (getPanelActive() && container) {
    container.remove();
    setPanelActive(false);
    stopCapture();
  } else {
    void createPanel();
  }
}

function initHooks(): void {
  if ((window as any).__eventInspectorHooksReady__) {
    return;
  }
  (window as any).__eventInspectorHooksReady__ = true;

  initCaptureBridge({ panelContainerId: PANEL_CONTAINER_ID });
}

initHooks();

subscribeToConfigChanges((config) => {
  if (!getPanelActive()) return;
  applyCaptureFilter(config.enabledCategories);
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === "toggle") {
    togglePanel();
    sendResponse({ success: true });
  }
  return true;
});
