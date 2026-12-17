/**
 * Categories - Application Layer
 *
 * Pure conversions between the set of selected event names and the
 * list of enabled event categories.
 */

import type { EventCategory } from "../domain/entities/AppConfig";
import {
  EVENT_CATEGORIES,
  type EventCategoryDefinition,
} from "../infrastructure/event-capture/EventCategories";

/**
 * Convert a set of selected event names into the categories whose events
 * are all selected. Partially selected categories are not included.
 */
export function eventsToCategories(
  events: Set<string>,
  definitions: readonly EventCategoryDefinition[] = EVENT_CATEGORIES
): EventCategory[] {
  const categories: EventCategory[] = [];

  for (const def of definitions) {
    const selectedInCategory = def.events.filter((e) => events.has(e));
    if (selectedInCategory.length === def.events.length) {
      categories.push(def.id);
    }
  }

  return categories;
}

/**
 * Convert category ids into the union of their event names.
 * Unknown category ids are ignored.
 */
export function categoriesToEvents(
  categoryIds: readonly string[],
  definitions: readonly EventCategoryDefinition[] = EVENT_CATEGORIES
): Set<string> {
  const events = new Set<string>();

  for (const id of categoryIds) {
    const def = definitions.find((c) => c.id === id);
    if (def) {
      def.events.forEach((e) => events.add(e));
    }
  }

  return events;
}
