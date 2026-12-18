/**
 * Panel Host - Presentation Layer
 *
 * Owns the DOM container of the panel and the lifecycle of the React root
 * that renders it.
 */

import { createRoot, type Root } from "react-dom/client";
import { useEffect, useState } from "react";
import { Panel } from "./Panel";
import { getState, subscribe } from "../../infrastructure/store/StateStore";
import { setPanelRoot } from "../../infrastructure/event-capture/NativeEventCapture";
import { clearCapturedEvents, toggleCaptureState } from "./CaptureBridge";
import type { AppState } from "../../domain/entities/EventRecord";

export const PANEL_CONTAINER_ID = "event-inspector-container";

export interface PanelHost {
  container: HTMLElement;
  unmount: () => void;
}

function PanelView() {
  const [state, setLocalState] = useState<AppState>(getState());

  useEffect(() => {
    const unsubscribe = subscribe(setLocalState);
    (window as any).__eventInspectorPanelReady__ = true;
    return unsubscribe;
  }, []);

  return (
    <Panel
      events={state.events}
      paused={state.paused}
      onClear={clearCapturedEvents}
      onPauseToggle={toggleCaptureState}
    />
  );
}

export function mountPanel(): PanelHost {
  const container = document.createElement("div");
  container.id = PANEL_CONTAINER_ID;
  container.style.cssText =
    "position:fixed;top:0;left:0;width:0;height:0;z-index:99999;pointer-events:none;";
  document.body.appendChild(container);

  setPanelRoot(container);

  const root: Root = createRoot(container);
  root.render(<PanelView />);

  return {
    container,
    unmount: () => root.unmount(),
  };
}
