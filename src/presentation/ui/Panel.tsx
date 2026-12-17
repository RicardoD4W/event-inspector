/**
 * Event Inspector Panel - Presentation Layer
 *
 * A distinctive DevTools-style panel with Nord-inspired palette
 * and JetBrains Mono typography.
 */

import { useState, useCallback, useEffect } from "react";
import type { EventRecord } from "../../domain/entities/EventRecord";
import { ClearIcon } from "../../icons/clear.icon";
import { ExitIcon } from "../../icons/exit.icon";
import { ExpandIcon } from "../../icons/expand.icon";
import { ContractIcon } from "../../icons/contract.icon";
import { GearIcon } from "../../icons/gear.icon";
import { HomeIcon } from "../../icons/home.icon";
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
import type { EventCategory } from "../../domain/entities/EventCategories";
import {
  hostStyles,
  panelStyles,
} from "./styles/components";

export interface PanelProps {
  events: EventRecord[];
  onClear: () => void;
  onPauseToggle: () => void;
  onEventClick?: (record: EventRecord) => void;
  paused?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Constants & Theme
// ─────────────────────────────────────────────────────────────────────────────


// ─────────────────────────────────────────────────────────────────────────────
// Main Panel Component
// ─────────────────────────────────────────────────────────────────────────────

export function Panel(props: PanelProps) {
  const { events, onClear, onPauseToggle, paused = false } = props;

  const nativeEvents = events.filter((e) => e.eventType === "native");
  const customEvents = events.filter((e) => e.eventType === "custom");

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
  const [enabledCategories, setEnabledCategories] = useState<EventCategory[]>(
    [],
  );
  const [highlightColor, setHighlightColor] = useState("#D08770");

  // Dragging state
  const [position, setPosition] = useState({
    x: window.innerWidth - 420 - 30,
    y: 20,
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

      // Margen mínimo desde los bordes
      const margin = 20;
      const rightMargin = 30;

      // Get panel dimensions (approximate)
      const panelWidth = 400;
      const panelMinHeight = 60;

      // Calculate boundaries to keep panel on screen with margin
      const maxX = window.innerWidth - panelWidth - rightMargin;
      const maxY = window.innerHeight - panelMinHeight - margin;

      setPosition({
        x: Math.max(margin, Math.min(maxX, e.clientX - dragOffset.x)),
        y: Math.max(margin, Math.min(maxY, e.clientY - dragOffset.y)),
      });
    },
    [isDragging, dragOffset],
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Add global mouse event listeners when dragging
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
    // Save position before closing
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
    }, 200);
  }, [goBack]);

  const handleSaveCategories = useCallback((categories: EventCategory[]) => {
    setEnabledCategories(categories);
  }, []);

  const handleSaveHighlightColor = useCallback(async (color: string) => {
    setHighlightColor(color);
    await saveHighlightColor(color);
  }, []);

  // Load config on mount
  useEffect(() => {
    if (configLoaded) return;

    loadConfig().then((config) => {
      setEnabledCategories(config.enabledCategories);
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
          enabledCategories={enabledCategories}
          highlightColor={highlightColor}
          onSaveHighlightColor={handleSaveHighlightColor}
          onSaveCategories={handleSaveCategories}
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
        {/* Header - Draggable */}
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
          ClearIcon={ClearIcon}
          ExitIcon={ExitIcon}
          ExpandIcon={ExpandIcon}
          ContractIcon={ContractIcon}
          GearIcon={GearIcon}
          HomeIcon={HomeIcon}
        />

        {/* Content — el botón de la cabecera contrae la vista completa en las tres vistas */}
        {!minimized && renderActiveView()}
      </div>
    </div>
  );
}
