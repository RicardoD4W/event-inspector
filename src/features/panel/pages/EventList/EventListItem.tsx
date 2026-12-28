import { useMemo, useState } from "preact/hooks";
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

  const time = useMemo(() => formatTime(event.timestamp), [event.timestamp]);
  const style = useMemo(
    () => ({
      ...eventStyles.eventItem,
      ...(hovered ? eventStyles.eventItemHover : {}),
    }),
    [hovered],
  );

  return (
    <button
      type="button"
      style={style}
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
      <span style={eventStyles.eventTime}>{time}</span>
    </button>
  );
}
