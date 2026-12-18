import { useCallback, useEffect, useState } from "react";
import type { NativeInterfaceTreeNode } from "../../../../application/nativeInterfaces";
import { collectSubtreeEvents } from "../../../../application/nativeInterfaces";
import { CollapsibleRow } from "../../shared/CollapsibleRow";
import { settingsStyles } from "../../styles/components";
import { THEME } from "../../theme";

const INTERFACE_INDENT_BASE = 20;
const INTERFACE_INDENT_STEP = 16;

interface InterfaceTreeProps {
  node: NativeInterfaceTreeNode;
  selectedEvents: Set<string>;
  searching: boolean;
  onToggleGroup: (eventNames: string[], checked: boolean) => Promise<void>;
  onToggleEvent: (eventName: string, checked: boolean) => Promise<void>;
}

interface InterfaceGroupProps {
  node: NativeInterfaceTreeNode;
  path: string;
  depth: number;
  selectedEvents: Set<string>;
  searching: boolean;
  onToggleGroup: (eventNames: string[], checked: boolean) => Promise<void>;
  onToggleEvent: (eventName: string, checked: boolean) => Promise<void>;
}

function InterfaceEventRow({
  eventName,
  selected,
  onToggleEvent,
}: {
  eventName: string;
  selected: boolean;
  onToggleEvent: (eventName: string, checked: boolean) => Promise<void>;
}) {
  const handleChange = useCallback(
    (checked: boolean) => {
      void onToggleEvent(eventName, checked);
    },
    [eventName, onToggleEvent],
  );

  return (
    <label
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
        checked={selected}
        onChange={(e) => handleChange(e.target.checked)}
        style={settingsStyles.eventCheckbox}
      />
      <span
        style={{
          ...settingsStyles.eventName,
          color: selected ? THEME.fgMuted : THEME.fgDim,
        }}
      >
        {eventName}
      </span>
    </label>
  );
}

function InterfaceGroup({
  node,
  path,
  depth,
  selectedEvents,
  searching,
  onToggleGroup,
  onToggleEvent,
}: InterfaceGroupProps) {
  const [expandedState, setExpandedState] = useState<boolean | null>(null);

  useEffect(() => {
    setExpandedState(null);
  }, [searching]);

  const isExpanded = expandedState ?? (searching || depth === 0);

  const subtreeEvents = collectSubtreeEvents(node);
  const selectedCount = subtreeEvents.filter((eventName) =>
    selectedEvents.has(eventName),
  ).length;
  const isFullSelected = selectedCount === subtreeEvents.length;
  const isPartialSelected = selectedCount > 0 && selectedCount < subtreeEvents.length;

  const handleToggle = useCallback(() => {
    setExpandedState(!isExpanded);
  }, [isExpanded]);

  const handleGroupChange = useCallback(
    (checked: boolean) => {
      void onToggleGroup(subtreeEvents, checked);
    },
    [subtreeEvents, onToggleGroup],
  );

  return (
    <CollapsibleRow
      id={`interface-${path}`}
      expanded={isExpanded}
      onToggle={handleToggle}
      rowStyle={settingsStyles.interfaceRow}
      headerStyle={{
        ...settingsStyles.interfaceHeader,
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
      headerControls={
        <input
          type="checkbox"
          aria-label={node.name}
          checked={isFullSelected}
          ref={(el) => {
            if (el) el.indeterminate = isPartialSelected;
          }}
          onChange={(e) => handleGroupChange(e.target.checked)}
          style={settingsStyles.categoryCheckbox}
        />
      }
      header={
        <>
          <span style={settingsStyles.interfaceLabel}>{node.name}</span>
          {node.parent && (
            <span
              style={settingsStyles.interfaceParent}
              title={`extends ${node.parent}`}
            >
              extends {node.parent}
            </span>
          )}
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
            {selectedCount}/{subtreeEvents.length}
          </span>
        </>
      }
      contentStyle={{
        ...settingsStyles.interfaceContent,
        paddingLeft: `${INTERFACE_INDENT_BASE + depth * INTERFACE_INDENT_STEP}px`,
      }}
    >
      {node.children.map((child) => (
        <InterfaceGroup
          key={child.name}
          node={child}
          path={`${path}-${child.name}`}
          depth={depth + 1}
          selectedEvents={selectedEvents}
          searching={searching}
          onToggleGroup={onToggleGroup}
          onToggleEvent={onToggleEvent}
        />
      ))}

      {node.events.map((eventName) => (
        <InterfaceEventRow
          key={eventName}
          eventName={eventName}
          selected={selectedEvents.has(eventName)}
          onToggleEvent={onToggleEvent}
        />
      ))}
    </CollapsibleRow>
  );
}

export function InterfaceTree({
  node,
  selectedEvents,
  searching,
  onToggleGroup,
  onToggleEvent,
}: InterfaceTreeProps) {
  return (
    <InterfaceGroup
      node={node}
      path={node.name}
      depth={0}
      selectedEvents={selectedEvents}
      searching={searching}
      onToggleGroup={onToggleGroup}
      onToggleEvent={onToggleEvent}
    />
  );
}
