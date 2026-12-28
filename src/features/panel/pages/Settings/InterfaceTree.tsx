import { useCallback, useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { NativeInterfaceTreeNode } from "../../../events";
import { collectSubtreeEvents } from "../../../events";
import { CollapsibleRow } from "../../shared/CollapsibleRow";
import { settingsStyles } from "../../styles/settingsStyles";
import { THEME } from "../../theme";

const INTERFACE_INDENT_STEP = 10;

function selectionColor(isFullSelected: boolean, isPartialSelected: boolean): string {
  if (isFullSelected) return THEME.accentGreen;
  if (isPartialSelected) return THEME.accentOrangeSoft;
  return THEME.fgDim;
}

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
  indent,
  onToggleEvent,
}: {
  eventName: string;
  selected: boolean;
  indent: number;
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
      style={{ ...settingsStyles.eventRow, marginLeft: indent }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = THEME.border;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = THEME.bgLight;
      }}
    >
      <input
        type="checkbox"
        checked={selected}
        onChange={(e) => handleChange(e.currentTarget.checked)}
        style={settingsStyles.eventCheckbox}
      />
      <span style={settingsStyles.eventName}>{eventName}</span>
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
  const previousSearching = useRef(searching);

  useEffect(() => {
    if (previousSearching.current === searching) return;
    previousSearching.current = searching;
    setExpandedState(null);
  }, [searching]);

  const isExpanded = expandedState ?? (searching || depth === 0);

  const subtreeEvents = useMemo(() => collectSubtreeEvents(node), [node]);
  const selectedCount = useMemo(
    () => subtreeEvents.filter((eventName) => selectedEvents.has(eventName)).length,
    [subtreeEvents, selectedEvents],
  );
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
      rowStyle={{
        ...settingsStyles.interfaceRow,
        marginLeft: depth > 0 ? INTERFACE_INDENT_STEP : 0,
      }}
      headerStyle={settingsStyles.interfaceHeader}
      onHeaderMouseEnter={(e) => {
        e.currentTarget.style.background = THEME.border;
      }}
      onHeaderMouseLeave={(e) => {
        e.currentTarget.style.background = THEME.bgLight;
      }}
      headerControls={
        <input
          type="checkbox"
          aria-label={node.name}
          checked={isFullSelected}
          ref={(el) => {
            if (el) el.indeterminate = isPartialSelected;
          }}
          onChange={(e) => handleGroupChange(e.currentTarget.checked)}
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
              color: selectionColor(isFullSelected, isPartialSelected),
              fontWeight: isFullSelected ? 600 : 400,
            }}
          >
            {selectedCount}/{subtreeEvents.length}
          </span>
        </>
      }
      contentStyle={{
        ...settingsStyles.interfaceContent,
        paddingLeft: 0,
        paddingRight: 0,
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
          indent={INTERFACE_INDENT_STEP}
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
