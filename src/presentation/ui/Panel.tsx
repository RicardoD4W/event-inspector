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
import { SettingsPanel } from "./SettingsPanel";
import { EventList } from "./pages/EventList/EventList";
import { EventDetail } from "./pages/EventDetail/EventDetail";
import { highlightTarget } from "./shared/highlightTarget";
import {
  loadConfig,
  saveHighlightColor,
  savePanelPosition,
} from "../../infrastructure/store/ConfigStore";
import type { EventCategory } from "../../domain/entities/AppConfig";
import { THEME } from "./theme";
import {
  hostStyles,
  panelStyles,
  headerStyles,
  buttonStyles,
  iconStyles,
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

  const [minimized, setMinimized] = useState(false);
  const [nativeCollapsed, setNativeCollapsed] = useState(true);
  const [customCollapsed, setCustomCollapsed] = useState(true);

  const [selectedEvent, setSelectedEvent] = useState<EventRecord | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  // Settings view
  const [isSettings, setIsSettings] = useState(false);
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

  const handleMinimize = useCallback(() => {
    setMinimized((prev) => !prev);
  }, []);

  const handleClose = useCallback(async () => {
    // Save position before closing
    await savePanelPosition(position);
    window.dispatchEvent(new CustomEvent("event-inspector-close"));
  }, [position]);

  const handleToggleCapture = useCallback(() => {
    onPauseToggle();
  }, [onPauseToggle]);

  const handleEventClick = useCallback((event: EventRecord) => {
    setSelectedEvent(event);
    setIsExpanded(true);
  }, []);

  const handleBack = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => {
      setIsExpanded(false);
      setIsExiting(false);
      setSelectedEvent(null);
    }, 200);
  }, []);

  // Toggle minimize - same state for both views
  const handleDetailMinimize = useCallback(() => {
    setMinimized((prev) => !prev);
  }, []);

  // Settings handlers
  const handleOpenSettings = useCallback(() => {
    setIsSettings(true);
  }, []);

  const handleBackFromSettings = useCallback(() => {
    setIsSettings(false);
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

  return (
    <div
      style={{
        ...hostStyles.host,
        left: position.x,
        top: position.y,
        ...(isExpanded ? hostStyles.hostExpanded : {}),
      }}
    >
      <div
        style={{
          ...panelStyles.panel,
          ...(isExpanded && !isExiting ? panelStyles.panelExpanded : {}),
          ...(isExiting ? panelStyles.panelCollapsingResize : {}),
        }}
      >
        {/* Header - Draggable */}
        <div
          style={{
            ...headerStyles.header,
            cursor: isDragging ? "grabbing" : "grab",
          }}
          onMouseDown={handleMouseDown}
        >
          <h3 style={headerStyles.title}>
            {isSettings
              ? "⚙ Settings"
              : isExpanded
                ? "Event Detail 🔍"
                : minimized
                  ? "Event Inspector ⚡"
                  : "⚡ Event Inspector"}
          </h3>
          <div style={headerStyles.actions}>
            {!isExpanded && (
              <button style={buttonStyles.btn} onClick={onClear}>
                <ClearIcon style={iconStyles.icon} />
              </button>
            )}
            <button
              style={buttonStyles.btnToggle(!paused)}
              onClick={handleToggleCapture}
            >
              {paused ? "Off" : "On"}
            </button>
            {isExpanded && (
              <button
                style={buttonStyles.minimizeBtn}
                onClick={handleDetailMinimize}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.1)";
                  e.currentTarget.style.boxShadow = `0 2px 8px ${THEME.shadow}`;
                  e.currentTarget.style.background = THEME.border;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                  e.currentTarget.style.boxShadow = "none";
                  e.currentTarget.style.background = THEME.bgLight;
                }}
                title={minimized ? "Expand" : "Minimize"}
              >
                {minimized ? (
                  <ExpandIcon style={iconStyles.iconSmall} />
                ) : (
                  <ContractIcon style={iconStyles.iconSmall} />
                )}
              </button>
            )}
            {/* Botón minimize - visible cuando NO está expandido */}
            {!isExpanded && (
              <button
                style={buttonStyles.minimizeBtn}
                onClick={handleMinimize}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.1)";
                  e.currentTarget.style.boxShadow = `0 2px 8px ${THEME.shadow}`;
                  e.currentTarget.style.background = THEME.border;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                  e.currentTarget.style.boxShadow = "none";
                  e.currentTarget.style.background = THEME.bgLight;
                }}
                title={minimized ? "Expand" : "Minimize"}
              >
                {minimized ? (
                  <ExpandIcon style={iconStyles.iconSmall} />
                ) : (
                  <ContractIcon style={iconStyles.iconSmall} />
                )}
              </button>
            )}
            {/* Settings Button - solo cuando NO está en settings */}
            {!isExpanded && !isSettings && (
              <button
                style={buttonStyles.minimizeBtn}
                onClick={handleOpenSettings}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.1)";
                  e.currentTarget.style.boxShadow = `0 2px 8px ${THEME.shadow}`;
                  e.currentTarget.style.background = THEME.border;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                  e.currentTarget.style.boxShadow = "none";
                  e.currentTarget.style.background = THEME.bgLight;
                }}
                title="Settings"
              >
                <GearIcon style={iconStyles.iconSmall} />
              </button>
            )}
            <button style={buttonStyles.btnClose} onClick={handleClose}>
              <ExitIcon style={iconStyles.icon} />
            </button>
          </div>
        </div>

        {/* Content */}
        {isSettings ? (
          <SettingsPanel
            enabledCategories={enabledCategories}
            highlightColor={highlightColor}
            onSaveHighlightColor={handleSaveHighlightColor}
            onBack={handleBackFromSettings}
          />
        ) : !isExpanded ? (
          !minimized && (
            <EventList
              nativeEvents={nativeEvents}
              customEvents={customEvents}
              nativeCollapsed={nativeCollapsed}
              customCollapsed={customCollapsed}
              onToggleNative={() => setNativeCollapsed(!nativeCollapsed)}
              onToggleCustom={() => setCustomCollapsed(!customCollapsed)}
              onEventClick={handleEventClick}
            />
          )
        ) : selectedEvent ? (
          <EventDetail
            event={selectedEvent}
            onBack={handleBack}
            onTargetClick={highlightTarget}
            isExiting={isExiting}
            isMinimized={minimized}
          />
        ) : null}
      </div>
    </div>
  );
}
