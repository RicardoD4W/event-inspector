/**
 * Settings Panel - Presentation Layer
 *
 * Configuration view for Event Inspector
 * - Native events grouped by DOM interface
 * - X/Y counter
 * - Auto-save on change
 */

import { useState, useEffect, useCallback } from "preact/hooks";
import { BackButton } from "./shared/BackButton";
import { InterfaceTree } from "./pages/Settings/InterfaceTree";
import { useViewTransition } from "./hooks/useViewTransition";
import { useEventSelection } from "./hooks/useEventSelection";
import { settingsStyles } from "./styles/settingsStyles";
import { viewStyles } from "./styles/viewStyles";

interface SettingsPanelProps {
  enabledEvents: string[];
  highlightColor: string;
  onSaveHighlightColor: (color: string) => void;
  onSaveEnabledEvents: (events: string[]) => void;
  onBack: () => void;
  isExiting?: boolean;
}

export function SettingsPanel({
  enabledEvents,
  highlightColor,
  onSaveHighlightColor,
  onSaveEnabledEvents,
  onBack,
  isExiting = false,
}: SettingsPanelProps) {
  const visible = useViewTransition();
  const { selectedEvents, search, setSearch, tree, toggleGroup, toggleEvent } =
    useEventSelection(enabledEvents, onSaveEnabledEvents);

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
      data-view="settings"
      style={{
        ...settingsStyles.view,
        transition: isExiting ? viewStyles.exitTransition : viewStyles.transition,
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
          onInput={(e) => setSearch(e.currentTarget.value)}
          placeholder="Search..."
          title="Search events"
          aria-label="Search events"
          style={settingsStyles.searchInput}
        />
      </div>

      <div>
        <h4 style={settingsStyles.sectionTitle}>Native Events</h4>
        <div style={settingsStyles.categoryList}>
          {tree && (
            <InterfaceTree
              node={tree}
              selectedEvents={selectedEvents}
              searching={search.trim().length > 0}
              onToggleGroup={toggleGroup}
              onToggleEvent={toggleEvent}
            />
          )}

          {!tree && (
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
            onInput={(e) => handleSaveColor(e.currentTarget.value)}
            style={settingsStyles.colorPicker}
          />
          <input
            type="text"
            value={color}
            onInput={(e) => handleSaveColor(e.currentTarget.value)}
            style={settingsStyles.colorText}
          />
        </div>
      </div>
    </div>
  );
}
