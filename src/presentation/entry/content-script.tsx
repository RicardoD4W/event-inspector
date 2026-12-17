/**
 * Content Script Entry Point - Presentation Layer
 *
 * Entry point for the Chrome extension content script.
 * - Hooks for event capture: initialized on every page load
 * - Panel: only created when user clicks the extension icon
 */

import { createRoot } from "react-dom/client";
import { useEffect, useState, useCallback } from "react";
import { Panel } from "../ui/Panel";
import {
  getState,
  setState,
  subscribe,
} from "../../infrastructure/store/StateStore";
import type { AppState } from "../../domain/entities/EventRecord";
import {
  startCapture,
  stopCapture,
  toggleCapture,
  clearEvents,
  addCustomEvent,
  setPanelRoot,
  getEvents,
} from "../../infrastructure/event-capture/NativeEventCapture";
import { initInterceptor } from "../../infrastructure/event-capture/CustomEventInterceptor";
import type { EventRecord } from "../../domain/entities/EventRecord";
import {
  loadConfig,
  subscribeToConfigChanges,
} from "../../infrastructure/store/ConfigStore";
import { categoriesToEvents } from "../../application/categories";
import { DEFAULT_CONFIG } from "../../domain/entities/AppConfig";
import type { AppConfig } from "../../domain/entities/AppConfig";

const PANEL_CONTAINER_ID = "event-inspector-container";

async function resolveEnabledCategories(): Promise<AppConfig["enabledCategories"]> {
  try {
    const config = await loadConfig();
    return config.enabledCategories;
  } catch {
    return DEFAULT_CONFIG.enabledCategories;
  }
}

function applyCaptureFilter(categories: AppConfig["enabledCategories"]): void {
  startCapture(categoriesToEvents(categories));
}

// Use window to persist state across injections
const getPanelActive = () => (window as any).__eventInspectorActive__;
const setPanelActive = (val: boolean) => {
  (window as any).__eventInspectorActive__ = val;
};

/**
 * React Panel - connected to store via subscription
 */
function ReactPanel({
  onClear,
  onPauseToggle,
}: {
  onClear: () => void;
  onPauseToggle: () => void;
}) {
  const [state, setLocalState] = useState<AppState>(getState());

  useEffect(() => {
    const unsubscribe = subscribe(setLocalState);
    return unsubscribe;
  }, []);

  const handleEventClick = useCallback((record: EventRecord) => {
    const event = new CustomEvent("event-inspector-event-click", {
      detail: record,
    });
    window.dispatchEvent(event);
  }, []);

  return (
    <Panel
      events={state.events}
      paused={state.paused}
      onClear={onClear}
      onPauseToggle={onPauseToggle}
      onEventClick={handleEventClick}
    />
  );
}

/**
 * Create the panel container and mount React
 */
async function createPanel(): Promise<void> {
  const container = document.createElement("div");
  container.id = PANEL_CONTAINER_ID;
  container.style.cssText =
    "position:fixed;top:0;left:0;width:0;height:0;z-index:99999;pointer-events:none;";
  document.body.appendChild(container);

  setPanelRoot(container);

  let root: any;

  // Listen for close event from panel button
  const handleClose = () => {
    if (container && root) {
      root.unmount();
      clearEvents();
      setState({ events: [], paused: false });
      container.remove();
      setPanelActive(false);
      stopCapture();
      window.removeEventListener("event-inspector-close", handleClose);
      window.removeEventListener("event-inspector-event-click", handleEventClick);
    }
  };
  window.addEventListener("event-inspector-close", handleClose);

  const handleEventClick = ((e: CustomEvent) => {
    if (e.detail?.targetElement) {
      e.detail.targetElement.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      const element = e.detail.targetElement as HTMLElement;
      element.style.outline = "2px solid #FF9800";
      element.style.outlineOffset = "2px";
      setTimeout(() => {
        element.style.outline = "";
        element.style.outlineOffset = "";
      }, 2000);
    }
  }) as EventListener;
  window.addEventListener("event-inspector-event-click", handleEventClick);

  root = createRoot(container);

  const panelProps = {
    onClear: () => {
      clearEvents();
      setState({ events: getEvents() });
    },
    onPauseToggle: () => {
      const newCaptureState = toggleCapture();
      setState({ paused: !newCaptureState });
      // Also notify page hook to pause/resume custom event capture
      window.postMessage(
        {
          type: "__EVENT_INSPECTOR_SET_CAPTURE__",
          enabled: newCaptureState,
        },
        "*",
      );
    },
  } as any;

  root.render(<ReactPanel {...panelProps} />);

  // Start capture
  applyCaptureFilter(await resolveEnabledCategories());

  setPanelActive(true);
}

/**
 * Toggle panel visibility (called from extension icon click)
 */
function togglePanel(): void {
  const container = document.getElementById(PANEL_CONTAINER_ID);

  if (getPanelActive() && container) {
    // Panel exists - destroy it
    container.remove();
    setPanelActive(false);
    stopCapture();
  } else {
    // Create new panel
    void createPanel();
  }
}

/**
 * Initialize event capture hooks (runs once per page)
 * This runs automatically on every page load
 */
function initHooks(): void {
  // Only initialize once per page
  if ((window as any).__eventInspectorHooksReady__) {
    return;
  }
  (window as any).__eventInspectorHooksReady__ = true;

  initInterceptor((event: CustomEvent, target: EventTarget) => {
    const element = target as Element;
    if (element instanceof Element) {
      // Skip if it's from our panel
      if (element.id !== PANEL_CONTAINER_ID) {
        addCustomEvent(event.type, element, event.detail);
      }
    }
  });

  console.log("[EventInspector] Hooks initialized");
}

// Initialize hooks immediately (before DOM ready)
initHooks();

subscribeToConfigChanges((config) => {
  if (!getPanelActive()) return;
  applyCaptureFilter(config.enabledCategories);
});

// Listen for postMessage from page hook (page context → content context)
window.addEventListener("message", (event: MessageEvent) => {
  if (event.data?.type === '__EVENT_INSPECTOR_CUSTOM_EVENT__') {
    const { eventType, targetPath, pathFull, detail, bubbles, composed } = event.data;

    // Use the composed path directly as display string
    // Elements in Shadow DOM aren't accessible, so we use path[0] as target display
    let displayTarget = 'body';
    let targetElement: Element = document.body;
    
    if (targetPath && targetPath.length > 0) {
      displayTarget = targetPath[0];
      // For targetElement, we try to find in accessible DOM
      for (const sel of targetPath as string[]) {
        try {
          const el = document.querySelector(sel);
          if (el && el.isConnected) {
            targetElement = el as Element;
            break;
          }
        } catch {
          // Ignore
        }
      }
    }

    // Add via addCustomEvent - pass all fields for the event detail view
    const pathSelectors = pathFull || targetPath;
    addCustomEvent(eventType, targetElement, detail, displayTarget, pathSelectors, composed, bubbles);
  }
});

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === "toggle") {
    togglePanel();
    sendResponse({ success: true });
  }
  return true;
});

// Listen for event-click from React panel
window.addEventListener("event-inspector-event-click", ((e: CustomEvent) => {
  if (e.detail?.targetElement) {
    e.detail.targetElement.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    const element = e.detail.targetElement as HTMLElement;
    element.style.outline = "2px solid #FF9800";
    element.style.outlineOffset = "2px";
    setTimeout(() => {
      element.style.outline = "";
      element.style.outlineOffset = "";
    }, 2000);
  }
}) as EventListener);
