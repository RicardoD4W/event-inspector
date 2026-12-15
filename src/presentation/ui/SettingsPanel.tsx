/**
 * Settings Panel - Presentation Layer
 *
 * Configuration view for Event Inspector
 * - Collapsible categories
 * - Individual event selection
 * - X/Y counter
 * - Auto-save on change
 */

import { useState, useEffect, useCallback } from "react";
import type { EventCategory } from "../../domain/entities/AppConfig";
import { EVENT_CATEGORIES } from "../../infrastructure/event-capture/EventCategories";
import type { EventCategoryDefinition } from "../../infrastructure/event-capture/EventCategories";
import { saveCategories } from "../../infrastructure/store/ConfigStore";
import { BackButton } from "./shared/BackButton";

// Theme
const THEME = {
  bg: "#2E3440",
  bgLight: "#3B4252",
  bgDark: "#1D2430",
  fg: "#ECEFF4",
  fgMuted: "#D8DEE9",
  fgDim: "#8899A6",
  accent: "#88C0D0",
  accentGreen: "#A3BE8C",
  accentBlue: "#81A1C1",
  accentOrange: "#D08770",
  accentRed: "#BF616A",
  border: "#4C566A",
  borderLight: "#5E6578",
  shadow: "rgba(0, 0, 0, 0.4)",
  fontMono: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
  fontUI: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
};

const TIMING = {
  fast: "150ms",
  normal: "250ms",
};

// Chevron icons
function ChevronRightIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={THEME.fgDim} strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="m9 18 6-6-6-6" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={THEME.fgDim} strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
    </svg>
  );
}

interface SettingsPanelProps {
  enabledCategories: EventCategory[];
  highlightColor: string;
  onSaveHighlightColor: (color: string) => void;
  onBack: () => void;
}

interface CategoryRowProps {
  category: EventCategoryDefinition;
  selectedEvents: Set<string>;
  onToggleCategory: (categoryId: EventCategory, checked: boolean) => void;
  onToggleEvent: (eventName: string, checked: boolean) => void;
}

function CategoryRow({
  category,
  selectedEvents,
  onToggleCategory,
  onToggleEvent,
}: CategoryRowProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Calculate selected count in this category
  const totalEvents = category.events.length;
  const selectedCount = category.events.filter((e) => selectedEvents.has(e)).length;
  const isFullSelected = selectedCount === totalEvents;
  const isPartialSelected = selectedCount > 0 && selectedCount < totalEvents;

  // Format: "X/Y"
  const countLabel = `${selectedCount}/${totalEvents}`;

  return (
    <div style={{ marginBottom: "2px" }}>
      {/* Main row - always visible */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "8px 10px",
          borderRadius: "4px",
          cursor: "pointer",
          background: isFullSelected ? THEME.bgLight : isPartialSelected ? THEME.bgDark : "transparent",
          transition: `background ${TIMING.fast} ease`,
        }}
        onMouseEnter={(e) => {
          if (!isFullSelected && !isPartialSelected) {
            e.currentTarget.style.background = THEME.bgDark;
          }
        }}
        onMouseLeave={(e) => {
          if (!isFullSelected && !isPartialSelected) {
            e.currentTarget.style.background = "transparent";
          }
        }}
      >
        {/* Chevron */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
          style={{ cursor: "pointer", display: "flex", alignItems: "center" }}
        >
          {isExpanded ? <ChevronDownIcon /> : <ChevronRightIcon />}
        </div>

        {/* Category checkbox - indeterminate support */}
        <input
          type="checkbox"
          checked={isFullSelected}
          ref={(el) => {
            if (el) el.indeterminate = isPartialSelected;
          }}
          onChange={(e) => onToggleCategory(category.id, e.target.checked)}
          style={{
            width: "16px",
            height: "16px",
            accentColor: THEME.accentGreen,
            cursor: "pointer",
          }}
        />

        {/* Category label */}
        <span
          style={{
            flex: 1,
            color: isFullSelected || isPartialSelected ? THEME.fg : THEME.fgDim,
            fontSize: "12px",
            fontWeight: isFullSelected ? 600 : 400,
          }}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {category.label}
        </span>

        {/* Counter X/Y */}
        <span
          style={{
            fontSize: "11px",
            fontFamily: THEME.fontMono,
            color: isFullSelected ? THEME.accentGreen : isPartialSelected ? THEME.accentOrange : THEME.fgDim,
            fontWeight: isFullSelected ? 600 : 400,
          }}
        >
          {countLabel}
        </span>
      </div>

      {/* Individual events - shown when expanded */}
      {isExpanded && (
        <div
          style={{
            paddingLeft: "36px",
            paddingTop: "4px",
            paddingBottom: "8px",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          {category.events.map((eventName) => {
            const isSelected = selectedEvents.has(eventName);
            return (
              <label
                key={eventName}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "4px 8px",
                  borderRadius: "4px",
                  cursor: "pointer",
                  transition: `background ${TIMING.fast} ease`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = THEME.bgDark;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                }}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={(e) => onToggleEvent(eventName, e.target.checked)}
                  style={{
                    width: "14px",
                    height: "14px",
                    accentColor: THEME.accentGreen,
                    cursor: "pointer",
                  }}
                />
                <span
                  style={{
                    fontSize: "11px",
                    fontFamily: THEME.fontMono,
                    color: isSelected ? THEME.fgMuted : THEME.fgDim,
                  }}
                >
                  {eventName}
                </span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function SettingsPanel({
  enabledCategories,
  highlightColor,
  onSaveHighlightColor,
  onBack,
}: SettingsPanelProps) {
  // Build a set of all selected events based on enabled categories
  const [selectedEvents, setSelectedEvents] = useState<Set<string>>(new Set());
  const [color, setColor] = useState(highlightColor);

  // Initialize selected events from enabled categories
  useEffect(() => {
    const events = new Set<string>();
    enabledCategories.forEach((catId) => {
      const def = EVENT_CATEGORIES.find((c) => c.id === catId);
      if (def) {
        def.events.forEach((e) => events.add(e));
      }
    });
    setSelectedEvents(events);
  }, [enabledCategories]);

  // Sync color
  useEffect(() => {
    setColor(highlightColor);
  }, [highlightColor]);

  // Toggle entire category
  const handleToggleCategory = useCallback(
    async (categoryId: EventCategory, checked: boolean) => {
      const category = EVENT_CATEGORIES.find((c) => c.id === categoryId);
      if (!category) return;

      const newSelected = new Set(selectedEvents);

      if (checked) {
        // Mark all events in category
        category.events.forEach((e) => newSelected.add(e));
      } else {
        // Unmark all events in category
        category.events.forEach((e) => newSelected.delete(e));
      }

      setSelectedEvents(newSelected);

      // Convert to categories for storage
      const enabled = eventsToCategories(newSelected);
      await saveCategories(enabled);
    },
    [selectedEvents]
  );

  // Toggle single event
  const handleToggleEvent = useCallback(
    async (eventName: string, checked: boolean) => {
      const newSelected = new Set(selectedEvents);

      if (checked) {
        newSelected.add(eventName);
      } else {
        newSelected.delete(eventName);
      }

      setSelectedEvents(newSelected);

      // Convert to categories for storage
      const enabled = eventsToCategories(newSelected);
      await saveCategories(enabled);
    },
    [selectedEvents]
  );

  const handleSaveColor = useCallback(
    async (newColor: string) => {
      setColor(newColor);
      await onSaveHighlightColor(newColor);
    },
    [onSaveHighlightColor]
  );

  return (
    <div style={{ padding: "12px", display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Back Button */}
      <BackButton onClick={onBack} size="medium" inline />

      {/* Events Section */}
      <div>
        <h4
          style={{
            margin: "0 0 10px 0",
            fontSize: "11px",
            fontWeight: 600,
            color: THEME.fgDim,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          Event Categories
        </h4>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            maxHeight: "280px",
            overflowY: "auto",
            paddingRight: "4px",
            scrollbarWidth: "thin",
            scrollbarColor: `${THEME.border} transparent`,
          }}
        >
          {EVENT_CATEGORIES.map((category) => (
            <CategoryRow
              key={category.id}
              category={category}
              selectedEvents={selectedEvents}
              onToggleCategory={handleToggleCategory}
              onToggleEvent={handleToggleEvent}
            />
          ))}
        </div>
      </div>

      {/* Highlight Color */}
      <div>
        <h4
          style={{
            margin: "0 0 10px 0",
            fontSize: "11px",
            fontWeight: 600,
            color: THEME.fgDim,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          Highlight Color
        </h4>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <input
            type="color"
            value={color}
            onChange={(e) => handleSaveColor(e.target.value)}
            style={{
              width: "40px",
              height: "30px",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              padding: 0,
            }}
          />
          <input
            type="text"
            value={color}
            onChange={(e) => handleSaveColor(e.target.value)}
            style={{
              flex: 1,
              background: THEME.bgDark,
              border: `1px solid ${THEME.border}`,
              borderRadius: "4px",
              padding: "6px 10px",
              color: THEME.fg,
              fontFamily: THEME.fontMono,
              fontSize: "12px",
            }}
          />
        </div>
      </div>
    </div>
  );
}

// Helper: Convert set of events to categories
function eventsToCategories(events: Set<string>): EventCategory[] {
  const categories: EventCategory[] = [];

  for (const def of EVENT_CATEGORIES) {
    const selectedInCategory = def.events.filter((e) => events.has(e));
    if (selectedInCategory.length === def.events.length) {
      // All selected - add category
      categories.push(def.id);
    } else if (selectedInCategory.length > 0) {
      // Partial - not supported in current schema
      // Could add support for granular in future
    }
  }

  return categories;
}