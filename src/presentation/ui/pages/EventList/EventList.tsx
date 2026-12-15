import type { EventRecord } from "../../../../domain/entities/EventRecord";
import { badgeStyles, groupStyles, scrollStyles } from "../../styles/components";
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
    <div style={groupStyles.group}>
      <div style={groupStyles.groupHeader} onClick={onToggle}>
        <span
          style={{
            ...groupStyles.collapseIcon,
            transform: collapsed ? "rotate(0deg)" : "rotate(90deg)",
          }}
        >
          ▶
        </span>
        <span
          style={type === "native" ? badgeStyles.badgeNative : badgeStyles.badgeCustom}
        >
          {type === "native" ? "Native" : "Custom"}
        </span>
        <span style={groupStyles.groupCount}>{events.length}</span>
      </div>
      {!collapsed && events.length > 0 && (
        <div style={groupStyles.groupContent}>
          <VirtualScroll
            items={events}
            itemHeight={EVENT_ITEM_HEIGHT}
            maxHeight={120}
            renderItem={(event) => (
              <EventListItem event={event} onClick={onEventClick} />
            )}
            emptyMessage={`No ${type} events`}
          />
        </div>
      )}
    </div>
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
