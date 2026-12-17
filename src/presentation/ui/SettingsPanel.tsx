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
import type { EventCategory, EventCategoryDefinition } from "../../domain/entities/EventCategories";
import { BackButton } from "./shared/BackButton";
import { CollapsibleRow } from "./shared/CollapsibleRow";
import { useViewTransition } from "./hooks/useViewTransition";
import { useCategorySelection } from "./hooks/useCategorySelection";
import { settingsStyles, viewStyles } from "./styles/components";
import { THEME } from "./theme";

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

  const totalEvents = category.events.length;
  const selectedCount = category.events.filter((e) => selectedEvents.has(e)).length;
  const isFullSelected = selectedCount === totalEvents;
  const isPartialSelected = selectedCount > 0 && selectedCount < totalEvents;

  const countLabel = `${selectedCount}/${totalEvents}`;

  return (
    <CollapsibleRow
      id={`category-${category.id}`}
      expanded={isExpanded}
      onToggle={handleToggle}
      rowStyle={settingsStyles.categoryRow}
      headerStyle={{
        ...settingsStyles.categoryHeader,
        background: isFullSelected
          ? THEME.bgLight
          : isPartialSelected
            ? THEME.bgDark
            : "transparent",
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
          <input
            type="checkbox"
            aria-label={category.label}
            checked={isFullSelected}
            ref={(el) => {
              if (el) el.indeterminate = isPartialSelected;
            }}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => onToggleCategory(category.id, e.target.checked)}
            style={settingsStyles.categoryCheckbox}
          />

          <span
            style={{
              ...settingsStyles.categoryLabel,
              color:
                isFullSelected || isPartialSelected ? THEME.fg : THEME.fgDim,
              fontWeight: isFullSelected ? 600 : 400,
            }}
          >
            {category.label}
          </span>

          <span
            style={{
              ...settingsStyles.categoryCount,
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
      contentStyle={settingsStyles.categoryContent}
    >
      {visibleEvents.map((eventName) => {
        const isSelected = selectedEvents.has(eventName);
        return (
          <label
            key={eventName}
            style={settingsStyles.eventRow}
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
              style={settingsStyles.eventCheckbox}
            />
            <span
              style={{
                ...settingsStyles.eventName,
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
  const { selectedEvents, search, setSearch, filteredCategories, toggleCategory, toggleEvent } =
    useCategorySelection(enabledCategories, onSaveCategories);

  const [color, setColor] = useState(highlightColor);

  useEffect(() => {
    setColor(highlightColor);
  }, [highlightColor]);

  const handleSaveColor = useCallback(
    async (newColor: string) => {
      setColor(newColor);
      await onSaveHighlightColor(newColor);
    },
    [onSaveHighlightColor],
  );

  return (
    <div
      style={{
        ...settingsStyles.view,
        transition: viewStyles.transition,
        ...(visible && !isExiting ? viewStyles.visible : viewStyles.enter),
        ...(isExiting ? viewStyles.exiting : {}),
      }}
    >
      <div style={settingsStyles.toolbar}>
        <BackButton
          onClick={onBack}
          size="medium"
          inline
          style={{ alignSelf: "center" }}
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search..."
          title="Search events"
          aria-label="Search events"
          style={settingsStyles.searchInput}
        />
      </div>

      <div>
        <h4 style={settingsStyles.sectionTitle}>Event Categories</h4>
        <div style={settingsStyles.categoryList}>
          {filteredCategories.map(({ category, visibleEvents }) => (
            <CategoryRow
              key={category.id}
              category={category}
              visibleEvents={visibleEvents}
              selectedEvents={selectedEvents}
              searchQuery={search}
              onToggleCategory={toggleCategory}
              onToggleEvent={toggleEvent}
            />
          ))}

          {filteredCategories.length === 0 && (
            <div style={settingsStyles.emptyState}>
              No events match "{search.trim()}"
            </div>
          )}
        </div>
      </div>

      <div>
        <h4 style={settingsStyles.sectionTitle}>Highlight Color</h4>
        <div style={settingsStyles.colorRow}>
          <input
            type="color"
            value={color}
            onChange={(e) => handleSaveColor(e.target.value)}
            style={settingsStyles.colorPicker}
          />
          <input
            type="text"
            value={color}
            onChange={(e) => handleSaveColor(e.target.value)}
            style={settingsStyles.colorText}
          />
        </div>
      </div>
    </div>
  );
}
