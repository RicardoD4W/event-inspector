/**
 * Panel Host - Panel feature
 *
 * Owns the DOM container of the panel and the lifecycle of the Preact root
 * that renders it.
 */

import { createRoot, type Root } from "react-dom/client";
import { useEffect, useState } from "react";
import { Panel } from "./Panel";
import { getState, subscribe } from "../../shared";
import { scheduleFrame } from "./shared/frame";
import type { AppState } from "../../shared";

export const PANEL_CONTAINER_ID = "event-inspector-container";

export interface PanelActions {
  onClear: () => void;
  onPauseToggle: () => void;
}

export interface PanelHost {
  container: HTMLElement;
  unmount: () => void;
}

function PanelView({ actions }: { actions: PanelActions }) {
  const [state, setLocalState] = useState<AppState>(getState());

  useEffect(() => {
    let scheduled = false;
    let cancelScheduled = () => {};

    const unsubscribe = subscribe(() => {
      if (scheduled) return;
      scheduled = true;
      cancelScheduled = scheduleFrame(() => {
        scheduled = false;
        setLocalState(getState());
      });
    });

    (window as any).__eventInspectorPanelReady__ = true;

    return () => {
      unsubscribe();
      cancelScheduled();
    };
  }, []);

  return (
    <Panel
      events={state.events}
      paused={state.paused}
      onClear={actions.onClear}
      onPauseToggle={actions.onPauseToggle}
    />
  );
}

export function mountPanel(actions: PanelActions): PanelHost {
  const container = document.createElement("div");
  container.id = PANEL_CONTAINER_ID;
  container.style.cssText =
    "position:fixed;top:0;left:0;width:0;height:0;z-index:99999;pointer-events:none;";
  document.body.appendChild(container);

  const root: Root = createRoot(container);
  root.render(<PanelView actions={actions} />);

  return {
    container,
    unmount: () => root.unmount(),
  };
}
