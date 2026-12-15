import { useCallback, useState } from "react";
import type { EventRecord } from "../../../domain/entities/EventRecord";

export type View = "list" | "detail" | "settings";

export interface NavigationState {
  view: View;
  selectedEvent: EventRecord | null;
  minimized: boolean;
}

export function useNavigation(initialView: View = "list") {
  const [view, setView] = useState<View>(initialView);
  const [selectedEvent, setSelectedEvent] = useState<EventRecord | null>(null);
  const [minimized, setMinimized] = useState(false);

  const openDetail = useCallback((event: EventRecord) => {
    setSelectedEvent(event);
    setView("detail");
    setMinimized(false);
  }, []);

  const openSettings = useCallback(() => {
    setView("settings");
    setMinimized(false);
  }, []);

  const goBack = useCallback(() => {
    setView("list");
    setSelectedEvent(null);
    setMinimized(false);
  }, []);

  const toggleMinimize = useCallback(() => {
    setMinimized((prev) => !prev);
  }, []);

  return {
    view,
    selectedEvent,
    minimized,
    openDetail,
    openSettings,
    goBack,
    toggleMinimize,
  };
}
