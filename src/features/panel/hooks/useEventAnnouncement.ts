/**
 * Event announcement hook - Panel feature
 *
 * Announces the captured events in the live region without announcing every
 * single capture: during a burst only the last event of the window is
 * announced, and the region stays quiet between announcements.
 */

import { useEffect, useRef, useState } from "preact/hooks";
import type { EventRecord } from "../../../shared";
import { formatEventAnnouncement } from "../shared/eventAnnouncement";

const ANNOUNCEMENT_INTERVAL_MS = 700;

export function useEventAnnouncement(events: EventRecord[]): string {
  const [announcement, setAnnouncement] = useState("");
  const eventsRef = useRef(events);
  const lastAnnouncedAt = useRef(0);
  const pendingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  eventsRef.current = events;

  useEffect(() => {
    if (events.length === 0) {
      setAnnouncement("");
      return;
    }

    const elapsed = Date.now() - lastAnnouncedAt.current;

    if (elapsed >= ANNOUNCEMENT_INTERVAL_MS) {
      lastAnnouncedAt.current = Date.now();
      setAnnouncement(formatEventAnnouncement(events));
      return;
    }

    if (pendingTimer.current !== null) return;

    pendingTimer.current = setTimeout(() => {
      pendingTimer.current = null;
      lastAnnouncedAt.current = Date.now();
      setAnnouncement(formatEventAnnouncement(eventsRef.current));
    }, ANNOUNCEMENT_INTERVAL_MS - elapsed);
  }, [events]);

  useEffect(
    () => () => {
      if (pendingTimer.current !== null) {
        clearTimeout(pendingTimer.current);
      }
    },
    [],
  );

  return announcement;
}
