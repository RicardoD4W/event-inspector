import { useState } from "react";
import type { EventRecord } from "../../../../domain/entities/EventRecord";
import { eventStyles } from "../../styles/components";
import { formatTime } from "../../shared/formatTime";

interface EventListItemProps {
  event: EventRecord;
  onClick: (event: EventRecord) => void;
}

export function EventListItem({ event, onClick }: EventListItemProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      type="button"
      style={{
        ...eventStyles.eventItem,
        ...(hovered ? eventStyles.eventItemHover : {}),
      }}
      onClick={() => onClick(event)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span style={eventStyles.eventName}>{event.name}</span>
      <span style={eventStyles.eventTarget}>{event.target}</span>
      <span style={eventStyles.eventTime}>{formatTime(event.timestamp)}</span>
    </button>
  );
}
