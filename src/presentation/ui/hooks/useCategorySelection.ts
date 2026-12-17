import { useCallback, useEffect, useMemo, useState } from "react";
import {
  EVENT_CATEGORIES,
  type EventCategory,
  type EventCategoryDefinition,
} from "../../../domain/entities/EventCategories";
import {
  categoriesToEvents,
  eventsToCategories,
} from "../../../application/categories";
import { saveCategories } from "../../../infrastructure/store/ConfigStore";

export interface CategoryEntry {
  category: EventCategoryDefinition;
  visibleEvents: string[];
}

export interface CategorySelection {
  selectedEvents: Set<string>;
  search: string;
  setSearch: (value: string) => void;
  filteredCategories: CategoryEntry[];
  toggleCategory: (categoryId: EventCategory, checked: boolean) => Promise<void>;
  toggleEvent: (eventName: string, checked: boolean) => Promise<void>;
}

export function useCategorySelection(
  enabledCategories: EventCategory[],
  onSaveCategories: (categories: EventCategory[]) => void,
): CategorySelection {
  const [selectedEvents, setSelectedEvents] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");

  useEffect(() => {
    setSelectedEvents(categoriesToEvents(enabledCategories));
  }, [enabledCategories]);

  const persist = useCallback(
    async (nextSelected: Set<string>) => {
      setSelectedEvents(nextSelected);
      const enabled = eventsToCategories(nextSelected);
      await saveCategories(enabled);
      onSaveCategories(enabled);
    },
    [onSaveCategories],
  );

  const toggleCategory = useCallback(
    async (categoryId: EventCategory, checked: boolean) => {
      const category = EVENT_CATEGORIES.find((c) => c.id === categoryId);
      if (!category) return;

      const nextSelected = new Set(selectedEvents);

      if (checked) {
        for (const eventName of category.events) {
          nextSelected.add(eventName);
        }
      } else {
        for (const eventName of category.events) {
          nextSelected.delete(eventName);
        }
      }

      await persist(nextSelected);
    },
    [selectedEvents, persist],
  );

  const toggleEvent = useCallback(
    async (eventName: string, checked: boolean) => {
      const nextSelected = new Set(selectedEvents);

      if (checked) {
        nextSelected.add(eventName);
      } else {
        nextSelected.delete(eventName);
      }

      await persist(nextSelected);
    },
    [selectedEvents, persist],
  );

  const filteredCategories = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return EVENT_CATEGORIES.map((category) => {
      if (!normalizedSearch) {
        return { category, visibleEvents: [...category.events] };
      }
      const categoryMatches = category.label
        .toLowerCase()
        .includes(normalizedSearch);
      const visibleEvents = categoryMatches
        ? [...category.events]
        : category.events.filter((eventName) =>
            eventName.toLowerCase().includes(normalizedSearch),
          );
      return { category, visibleEvents };
    }).filter((entry) => entry.visibleEvents.length > 0);
  }, [search]);

  return {
    selectedEvents,
    search,
    setSearch,
    filteredCategories,
    toggleCategory,
    toggleEvent,
  };
}
