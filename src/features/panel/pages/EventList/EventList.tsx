import { useCallback } from "preact/hooks";
import type { EventRecord } from "../../../../shared";
import { badgeStyles, groupStyles } from "../../styles/eventStyles";
import { scrollStyles } from "../../styles/scrollStyles";
import { viewStyles } from "../../styles/viewStyles";
import { LAYOUT } from "../../styles/layout";
import { CollapsibleRow } from "../../shared/CollapsibleRow";
import { ScrollList } from "../../shared/ScrollList";
import { useViewTransition } from "../../hooks/useViewTransition";
import { EventListItem } from "./EventListItem";

interface EventGroupProps {
  events: EventRecord[];
  collapsed: boolean;
  onToggle: () => void;
  onEventClick: (event: EventRecord) => void;
  type: "native" | "custom";
}

const eventKey = (event: EventRecord): string => event.id;

function EventGroup({
  events,
  collapsed,
  onToggle,
  onEventClick,
  type,
}: EventGroupProps) {
  const renderItem = useCallback(
    (event: EventRecord) => <EventListItem event={event} onClick={onEventClick} />,
    [onEventClick],
  );

  return (
    <CollapsibleRow
      id={`group-${type}`}
      expanded={!collapsed}
      onToggle={onToggle}
      rowStyle={groupStyles.group}
      headerStyle={groupStyles.groupHeader}
      contentStyle={groupStyles.groupContent}
      header={
        <>
          <span
            style={type === "native" ? badgeStyles.badgeNative : badgeStyles.badgeCustom}
          >
            {type === "native" ? "Native" : "Custom"}
          </span>
          <span style={groupStyles.groupCount}>{events.length}</span>
        </>
      }
    >
      {events.length > 0 ? (
        <ScrollList
          items={events}
          maxHeight={LAYOUT.groupScrollMaxHeight}
          rowHeight={LAYOUT.eventRowHeight}
          renderItem={renderItem}
          getKey={eventKey}
          emptyMessage={`No ${type} events`}
        />
      ) : null}
    </CollapsibleRow>
  );
}

export interface EventListProps {
  nativeEvents: EventRecord[];
  customEvents: EventRecord[];
  nativeCollapsed: boolean;
  customCollapsed: boolean;
  onToggleNative: () => void;
  onToggleCustom: () => void;
  onEventClick: (event: EventRecord) => void;
}

export function EventList({
  nativeEvents,
  customEvents,
  nativeCollapsed,
  customCollapsed,
  onToggleNative,
  onToggleCustom,
  onEventClick,
}: EventListProps) {
  const visible = useViewTransition();

  return (
    <div
      data-view="event-list"
      style={{
        ...scrollStyles.eventList,
        transition: viewStyles.transition,
        ...(visible ? viewStyles.visible : viewStyles.enter),
      }}
    >
      <EventGroup
        events={nativeEvents}
        collapsed={nativeCollapsed}
        onToggle={onToggleNative}
        onEventClick={onEventClick}
        type="native"
      />
      <EventGroup
        events={customEvents}
        collapsed={customCollapsed}
        onToggle={onToggleCustom}
        onEventClick={onEventClick}
        type="custom"
      />
    </div>
  );
}
