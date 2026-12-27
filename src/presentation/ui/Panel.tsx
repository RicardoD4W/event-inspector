/**
 * Event Inspector Panel - Presentation Layer
 *
 * A distinctive DevTools-style panel with Nord-inspired palette
 * and JetBrains Mono typography.
 */

import { useState, useCallback, useEffect } from "react";
import type { EventRecord } from "../../domain/entities/EventRecord";
import { SettingsPanel } from "./SettingsPanel";
import { EventList } from "./pages/EventList/EventList";
import { EventDetail } from "./pages/EventDetail/EventDetail";
import { Header } from "./shared/Header";
import { highlightTarget } from "./shared/highlightTarget";
import { useNavigation } from "./hooks/useNavigation";
import {
  loadConfig,
  saveHighlightColor,
  savePanelPosition,
} from "../../infrastructure/store/ConfigStore";
import { DEFAULT_HIGHLIGHT_COLOR } from "../../domain/entities/AppConfig";
import { EXIT_DELAY_MS } from "./theme";
import { LAYOUT } from "./styles/layout";
import { a11yStyles, hostStyles, panelStyles } from "./styles/components";
import { FOCUS_STYLE_TEXT } from "./styles/focus";
import { formatEventAnnouncement } from "./shared/eventAnnouncement";

export interface PanelProps {
  events: EventRecord[];
  onClear: () => void;
  onPauseToggle: () => void;
  paused?: boolean;
}

export function Panel(props: PanelProps) {
  const { events, onClear, onPauseToggle, paused = false } = props;

  const nativeEvents = events.filter((e) => e.eventType === "native");
  const customEvents = events.filter((e) => e.eventType === "custom");

  const announcement = formatEventAnnouncement(events);

  const [nativeCollapsed, setNativeCollapsed] = useState(true);
  const [customCollapsed, setCustomCollapsed] = useState(true);

  const [isExiting, setIsExiting] = useState(false);

  const {
    view,
    selectedEvent,
    minimized,
    openDetail,
    openSettings,
    goBack,
    toggleMinimize,
  } = useNavigation();

  const isDetail = view === "detail";
  const isSettings = view === "settings";

  const [configLoaded, setConfigLoaded] = useState(false);
  const [enabledEvents, setEnabledEvents] = useState<string[]>([]);
  const [highlightColor, setHighlightColor] = useState(
    DEFAULT_HIGHLIGHT_COLOR,
  );

  const [position, setPosition] = useState({
    x: window.innerWidth - LAYOUT.panelInitialOffset - LAYOUT.rightMargin,
    y: LAYOUT.edgeMargin,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest("button")) return;
      setIsDragging(true);
      setDragOffset({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      });
    },
    [position],
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;

      const maxX = window.innerWidth - LAYOUT.panelWidth - LAYOUT.rightMargin;
      const maxY = window.innerHeight - LAYOUT.panelMinHeight - LAYOUT.edgeMargin;

      setPosition({
        x: Math.max(
          LAYOUT.edgeMargin,
          Math.min(maxX, e.clientX - dragOffset.x),
        ),
        y: Math.max(
          LAYOUT.edgeMargin,
          Math.min(maxY, e.clientY - dragOffset.y),
        ),
      });
    },
    [isDragging, dragOffset],
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const handleClose = useCallback(async () => {
    await savePanelPosition(position);
    window.dispatchEvent(new CustomEvent("event-inspector-close"));
  }, [position]);

  const handleToggleCapture = useCallback(() => {
    onPauseToggle();
  }, [onPauseToggle]);

  const handleEventClick = useCallback(
    (event: EventRecord) => {
      openDetail(event);
    },
    [openDetail],
  );

  const handleBack = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => {
      setIsExiting(false);
      goBack();
    }, EXIT_DELAY_MS);
  }, [goBack]);

  const handleSaveEnabledEvents = useCallback((events: string[]) => {
    setEnabledEvents(events);
  }, []);

  const handleSaveHighlightColor = useCallback(async (color: string) => {
    setHighlightColor(color);
    await saveHighlightColor(color);
  }, []);

  useEffect(() => {
    if (configLoaded) return;

    loadConfig().then((config) => {
      setEnabledEvents(config.enabledEvents);
      setHighlightColor(config.highlightColor);
      if (config.panelPosition) {
        setPosition(config.panelPosition);
      }
      setConfigLoaded(true);
    });
  }, [configLoaded]);

  const renderActiveView = () => {
    if (isSettings) {
      return (
        <SettingsPanel
          enabledEvents={enabledEvents}
          highlightColor={highlightColor}
          onSaveHighlightColor={handleSaveHighlightColor}
          onSaveEnabledEvents={handleSaveEnabledEvents}
          onBack={handleBack}
          isExiting={isExiting}
        />
      );
    }

    if (!isDetail) {
      return (
        <EventList
          nativeEvents={nativeEvents}
          customEvents={customEvents}
          nativeCollapsed={nativeCollapsed}
          customCollapsed={customCollapsed}
          onToggleNative={() => setNativeCollapsed(!nativeCollapsed)}
          onToggleCustom={() => setCustomCollapsed(!customCollapsed)}
          onEventClick={handleEventClick}
        />
      );
    }

    if (!selectedEvent) return null;

    return (
      <EventDetail
        event={selectedEvent}
        onBack={handleBack}
        onTargetClick={highlightTarget}
        isExiting={isExiting}
      />
    );
  };

  return (
    <div
      style={{
        ...hostStyles.host,
        left: position.x,
        top: position.y,
        ...(isDetail ? hostStyles.hostExpanded : {}),
      }}
    >
      <div
        style={{
          ...panelStyles.panel,
          ...(isDetail && !isExiting ? panelStyles.panelExpanded : {}),
          ...(isExiting ? panelStyles.panelCollapsingResize : {}),
        }}
      >
        <style>{FOCUS_STYLE_TEXT}</style>
        <div
          style={a11yStyles.liveRegion}
          aria-live="polite"
          aria-atomic="true"
        >
          {announcement}
        </div>
        <Header
          view={view}
          minimized={minimized}
          isPaused={paused}
          isDragging={isDragging}
          onMouseDown={handleMouseDown}
          onClear={onClear}
          onTogglePause={handleToggleCapture}
          onToggleMinimize={toggleMinimize}
          onOpenSettings={openSettings}
          onGoHome={handleBack}
          onClose={handleClose}
        />

        {!minimized && renderActiveView()}
      </div>
    </div>
  );
}
