/**
 * Event announcement - Panel feature
 *
 * Formats the text announced by the panel live region when an event is
 * captured.
 */

import type { EventRecord } from "../../../shared";

export function formatEventAnnouncement(events: EventRecord[]): string {
  if (events.length === 0) return "";

  const latest = events[0];

  return `${latest.name} ${latest.eventType} event captured on ${latest.target}. ${events.length} events captured.`;
}
