/**
 * Event announcement - Presentation Layer
 *
 * Formats the text announced by the panel live region when an event is
 * captured.
 */

import type { EventRecord } from "../../../domain/entities/EventRecord";

export function formatEventAnnouncement(events: EventRecord[]): string {
  if (events.length === 0) return "";

  const latest = events[events.length - 1];

  return `${latest.name} ${latest.eventType} event captured on ${latest.target}. ${events.length} events captured.`;
}
