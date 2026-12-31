/**
 * Event Inspector Panel - Presentation Layer
 *
 * A distinctive DevTools-style panel with Nord-inspired palette
 * and JetBrains Mono typography.
 */

import { useState, useCallback, useEffect, useMemo } from "preact/hooks";
import type { EventRecord } from "../../shared";
import { SettingsPanel } from "./SettingsPanel";
import { EventList } from "./pages/EventList/EventList";
import { EventDetail } from "./pages/EventDetail/EventDetail";
import { Header } from "./shared/Header";
import { highlightTarget } from "./shared/highlightTarget";
import { useNavigation } from "./hooks/useNavigation";
import { usePanelPosition } from "./hooks/usePanelPosition";
import {
  DEFAULT_HIGHLIGHT_COLOR,
  loadConfig,
  saveHighlightColor,
  savePanelPosition,
} from "../configuration";
import { EXIT_DELAY_MS } from "./theme";
import { a11yStyles } from "./styles/a11yStyles";
import { hostStyles } from "./styles/hostStyles";
import { panelStyles } from "./styles/panelStyles";
import { LAYOUT } from "./styles/layout";
import { FOCUS_STYLE_TEXT } from "./styles/focus";
import { useEventAnnouncement } from "./hooks/useEventAnnouncement";

export interface PanelProps {
  events: EventRecord[];
  onClear: () => void;
  onPauseToggle: () => void;
  paused?: boolean;
}

function resolveViewSize(isDetail: boolean): {
  width: number;
  maxHeight: number;
} {
  if (isDetail) {
    return {
      width: LAYOUT.panelExpandedWidth,
      maxHeight: LAYOUT.panelExpandedMaxHeight,
    };
  }

  return { width: LAYOUT.panelWidth, maxHeight: LAYOUT.panelMaxHeight };
}

function resolveMaxHeight(isExiting: boolean, maxHeight: number): number {
  if (isExiting) return Math.min(LAYOUT.panelMaxHeight, maxHeight);
  return maxHeight;
}

export function Panel(props: PanelProps) {
  const { events, onClear, onPauseToggle, paused = false } = props;

  const { nativeEvents, customEvents } = useMemo(() => {
    const native: EventRecord[] = [];
    const custom: EventRecord[] = [];

    for (const event of events) {
      if (event.eventType === "native") native.push(event);
      else custom.push(event);
    }

    return { nativeEvents: native, customEvents: custom };
  }, [events]);

  const announcement = useEventAnnouncement(events);

  const [nativeCollapsed, setNativeCollapsed] = useState(true);
  const [customCollapsed, setCustomCollapsed] = useState(false);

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

  const viewSize = resolveViewSize(isDetail);

  const {
    position,
    basePosition,
    setPosition,
    isDragging,
    statusMessage,
    maxHeight,
    hostRef,
    handleMouseDown,
    handleMoveKeyDown,
  } = usePanelPosition(viewSize);

  const handleClose = useCallback(async () => {
    await savePanelPosition(basePosition);
    window.dispatchEvent(new CustomEvent("event-inspector-close"));
  }, [basePosition]);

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

  const handleToggleNative = useCallback(
    () => setNativeCollapsed((collapsed) => !collapsed),
    [],
  );

  const handleToggleCustom = useCallback(
    () => setCustomCollapsed((collapsed) => !collapsed),
    [],
  );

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
          onToggleNative={handleToggleNative}
          onToggleCustom={handleToggleCustom}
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
      ref={hostRef}
      style={{
        ...hostStyles.host,
        left: position.x,
        top: position.y,
        ...(isDetail ? hostStyles.hostExpanded : {}),
        ...(isDragging ? hostStyles.hostDragging : {}),
      }}
    >
      <div
        role="region"
        aria-label="Event Inspector"
        style={{
          ...panelStyles.panel,
          ...(isDetail && !isExiting ? panelStyles.panelExpanded : {}),
          ...(isExiting ? panelStyles.panelCollapsingResize : {}),
          maxHeight: `${resolveMaxHeight(isExiting, maxHeight)}px`,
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
