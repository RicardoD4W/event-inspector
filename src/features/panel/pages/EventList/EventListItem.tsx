import { useState } from "preact/hooks";
import type { EventRecord } from "../../../../shared";
import { eventStyles } from "../../styles/eventStyles";
import { formatTime } from "../../shared/formatTime";
import { pointerOutside } from "../../shared/hover";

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
      onMouseOver={(e) => {
        if (pointerOutside(e.currentTarget, e.relatedTarget)) {
          setHovered(true);
        }
      }}
      onMouseOut={(e) => {
        if (pointerOutside(e.currentTarget, e.relatedTarget)) {
          setHovered(false);
        }
      }}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <span style={eventStyles.eventName}>{event.name}</span>
      <span style={eventStyles.eventTarget}>{event.target}</span>
      <span style={eventStyles.eventTime}>{formatTime(event.timestamp)}</span>
    </button>
  );
}
