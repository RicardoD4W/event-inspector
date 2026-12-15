import type { EventRecord } from "../../../../domain/entities/EventRecord";
import { badgeStyles, groupStyles, scrollStyles } from "../../styles/components";
import { CollapsibleRow } from "../../shared/CollapsibleRow";
import { VirtualScroll } from "../../shared/VirtualScroll";
import { EventListItem } from "./EventListItem";

const EVENT_ITEM_HEIGHT = 32;

interface EventGroupProps {
  events: EventRecord[];
  collapsed: boolean;
  onToggle: () => void;
  onEventClick: (event: EventRecord) => void;
  type: "native" | "custom";
}

function EventGroup({
  events,
  collapsed,
  onToggle,
  onEventClick,
  type,
}: EventGroupProps) {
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
        <VirtualScroll
          items={events}
          itemHeight={EVENT_ITEM_HEIGHT}
          maxHeight={120}
          renderItem={(event) => (
            <EventListItem event={event} onClick={onEventClick} />
          )}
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
  return (
    <div style={scrollStyles.eventList}>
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
