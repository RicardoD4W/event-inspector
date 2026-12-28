/**
 * Composition Root - Content Script Entry Point
 *
 * The only place that knows every feature: it wires the capture, the
 * configuration and the panel together, and owns the lifecycle of the
 * extension inside the page.
 *
 * - Capture hooks: initialized on every page load
 * - Panel: only created when the user clicks the extension icon
 */

import { mountPanel, PANEL_CONTAINER_ID } from "../features/panel";
import {
  applyCaptureFilter,
  clearCapturedEvents,
  initCaptureBridge,
  resolveEnabledEvents,
  setPanelRoot,
  stopCapture,
  toggleCaptureState,
} from "../features/capture";
import { subscribeToConfigChanges } from "../features/configuration";
import { globalEventStore } from "../shared";

const getPanelActive = () => (window as any).__eventInspectorActive__;
const setPanelActive = (val: boolean) => {
  (window as any).__eventInspectorActive__ = val;
};

let panelHost: ReturnType<typeof mountPanel> | null = null;

async function createPanel(): Promise<void> {
  const host = mountPanel({
    onClear: clearCapturedEvents,
    onPauseToggle: toggleCaptureState,
  });
  panelHost = host;

  setPanelRoot(host.container);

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

  applyCaptureFilter(await resolveEnabledEvents());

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

  initCaptureBridge();
}

initHooks();

subscribeToConfigChanges((config) => {
  if (!getPanelActive()) return;
  applyCaptureFilter(config.enabledEvents);
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === "toggle") {
    togglePanel();
    sendResponse({ success: true });
  }
  return true;
});
