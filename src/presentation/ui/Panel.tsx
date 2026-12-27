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
import { usePanelPosition } from "./hooks/usePanelPosition";
import {
  loadConfig,
  saveHighlightColor,
  savePanelPosition,
} from "../../infrastructure/store/ConfigStore";
import { DEFAULT_HIGHLIGHT_COLOR } from "../../domain/entities/AppConfig";
import { EXIT_DELAY_MS } from "./theme";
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

  const {
    position,
    setPosition,
    isDragging,
    statusMessage,
    handleMouseDown,
    handleMoveKeyDown,
  } = usePanelPosition();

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
        role="region"
        aria-label="Event Inspector"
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
        <div
          style={a11yStyles.liveRegion}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {statusMessage}
        </div>
        <Header
          view={view}
          minimized={minimized}
          isPaused={paused}
          isDragging={isDragging}
          onMouseDown={handleMouseDown}
          onMoveKeyDown={handleMoveKeyDown}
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
