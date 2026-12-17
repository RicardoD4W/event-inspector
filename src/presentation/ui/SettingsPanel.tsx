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
import {
  EVENT_CATEGORIES,
  type EventCategory,
  type EventCategoryDefinition,
} from "../../domain/entities/EventCategories";
import {
  categoriesToEvents,
  eventsToCategories,
} from "../../application/categories";
import { saveCategories } from "../../infrastructure/store/ConfigStore";
import { BackButton } from "./shared/BackButton";
import { CollapsibleRow } from "./shared/CollapsibleRow";
import { useViewTransition } from "./hooks/useViewTransition";
import { viewStyles } from "./styles/components";
import { THEME, TIMING } from "./theme";

interface SettingsPanelProps {
  enabledCategories: EventCategory[];
  highlightColor: string;
  onSaveHighlightColor: (color: string) => void;
  onSaveCategories: (categories: EventCategory[]) => void;
  onBack: () => void;
  isExiting?: boolean;
}

interface CategoryRowProps {
  category: EventCategoryDefinition;
  visibleEvents: string[];
  selectedEvents: Set<string>;
  searchQuery: string;
  onToggleCategory: (categoryId: EventCategory, checked: boolean) => void;
  onToggleEvent: (eventName: string, checked: boolean) => void;
}

function CategoryRow({
  category,
  visibleEvents,
  selectedEvents,
  searchQuery,
  onToggleCategory,
  onToggleEvent,
}: CategoryRowProps) {
  const [expandedState, setExpandedState] = useState<boolean | null>(null);
  const searching = searchQuery.trim().length > 0;

  useEffect(() => {
    setExpandedState(null);
  }, [searchQuery]);

  const isExpanded = expandedState ?? searching;

  const handleToggle = useCallback(() => {
    setExpandedState(!isExpanded);
  }, [isExpanded]);

  // Calculate selected count in this category
  const totalEvents = category.events.length;
  const selectedCount = category.events.filter((e) => selectedEvents.has(e)).length;
  const isFullSelected = selectedCount === totalEvents;
  const isPartialSelected = selectedCount > 0 && selectedCount < totalEvents;

  // Format: "X/Y"
  const countLabel = `${selectedCount}/${totalEvents}`;

  return (
    <CollapsibleRow
      id={`category-${category.id}`}
      expanded={isExpanded}
      onToggle={handleToggle}
      rowStyle={{ marginBottom: "2px" }}
      headerStyle={{
        padding: "8px 10px",
        borderRadius: "4px",
        cursor: "pointer",
        background: isFullSelected
          ? THEME.bgLight
          : isPartialSelected
            ? THEME.bgDark
            : "transparent",
        transition: `background ${TIMING.fast} ease`,
      }}
      onHeaderMouseEnter={(e) => {
        if (!isFullSelected && !isPartialSelected) {
          e.currentTarget.style.background = THEME.bgDark;
        }
      }}
      onHeaderMouseLeave={(e) => {
        if (!isFullSelected && !isPartialSelected) {
          e.currentTarget.style.background = "transparent";
        }
      }}
      header={
        <>
          {/* Category checkbox - indeterminate support */}
          <input
            type="checkbox"
            aria-label={category.label}
            checked={isFullSelected}
            ref={(el) => {
              if (el) el.indeterminate = isPartialSelected;
            }}
            onClick={(e) => e.stopPropagation()}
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
          >
            {category.label}
          </span>

          {/* Counter X/Y */}
          <span
            style={{
              fontSize: "11px",
              fontFamily: THEME.fontMono,
              color: isFullSelected
                ? THEME.accentGreen
                : isPartialSelected
                  ? THEME.accentOrange
                  : THEME.fgDim,
              fontWeight: isFullSelected ? 600 : 400,
            }}
          >
            {countLabel}
          </span>
        </>
      }
      contentStyle={{
        paddingLeft: "36px",
        paddingTop: "4px",
        paddingBottom: "8px",
        display: "flex",
        flexDirection: "column",
        gap: "4px",
      }}
    >
      {visibleEvents.map((eventName) => {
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
    </CollapsibleRow>
  );
}

export function SettingsPanel({
  enabledCategories,
  highlightColor,
  onSaveHighlightColor,
  onSaveCategories,
  onBack,
  isExiting = false,
}: SettingsPanelProps) {
  const visible = useViewTransition();
  // Build a set of all selected events based on enabled categories
  const [selectedEvents, setSelectedEvents] = useState<Set<string>>(new Set());
  const [color, setColor] = useState(highlightColor);
  const [search, setSearch] = useState("");

  // Initialize selected events from enabled categories
  useEffect(() => {
    setSelectedEvents(categoriesToEvents(enabledCategories));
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
      onSaveCategories(enabled);
    },
    [selectedEvents, onSaveCategories]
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
      onSaveCategories(enabled);
    },
    [selectedEvents, onSaveCategories]
  );

  const handleSaveColor = useCallback(
    async (newColor: string) => {
      setColor(newColor);
      await onSaveHighlightColor(newColor);
    },
    [onSaveHighlightColor]
  );

  const normalizedSearch = search.trim().toLowerCase();
  const filteredCategories = EVENT_CATEGORIES.map((category) => {
    if (!normalizedSearch) {
      return { category, visibleEvents: [...category.events] };
    }
    const categoryMatches = category.label.toLowerCase().includes(normalizedSearch);
    const visibleEvents = categoryMatches
      ? [...category.events]
      : category.events.filter((eventName) =>
          eventName.toLowerCase().includes(normalizedSearch)
        );
    return { category, visibleEvents };
  }).filter((entry) => entry.visibleEvents.length > 0);

  return (
    <div
      style={{
        padding: "12px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        transition: viewStyles.transition,
        ...(visible && !isExiting ? viewStyles.visible : viewStyles.enter),
        ...(isExiting ? viewStyles.exiting : {}),
      }}
    >
      {/* Back Button + Event Search */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
        }}
      >
        <BackButton onClick={onBack} size="medium" inline style={{ alignSelf: "center" }} />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search..."
          title="Search events"
          aria-label="Search events"
          style={{
            width: "45%",
            height: 36,
            flexShrink: 0,
            boxSizing: "border-box",
            background: THEME.bgDark,
            border: `1px solid ${THEME.border}`,
            borderRadius: "6px",
            padding: "0 10px",
            color: THEME.fg,
            fontFamily: THEME.fontUI,
            fontSize: "12px",
            outline: "none",
          }}
        />
      </div>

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
          {filteredCategories.map(({ category, visibleEvents }) => (
            <CategoryRow
              key={category.id}
              category={category}
              visibleEvents={visibleEvents}
              selectedEvents={selectedEvents}
              searchQuery={search}
              onToggleCategory={handleToggleCategory}
              onToggleEvent={handleToggleEvent}
            />
          ))}

          {filteredCategories.length === 0 && (
            <div
              style={{
                padding: "10px",
                color: THEME.fgDim,
                fontSize: "11px",
                textAlign: "center",
              }}
            >
              No events match "{search.trim()}"
            </div>
          )}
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
