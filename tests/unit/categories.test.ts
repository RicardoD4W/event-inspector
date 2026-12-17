import { describe, it, expect } from "vitest";
import {
  categoriesToEvents,
  eventsToCategories,
} from "../../src/application/categories";
import { EVENT_CATEGORIES } from "../../src/domain/entities/EventCategories";

const touchEvents = EVENT_CATEGORIES.find((c) => c.id === "touch_events")!
  .events;
const viewportEvents = EVENT_CATEGORIES.find((c) => c.id === "viewport_events")!
  .events;

describe("eventsToCategories", () => {
  it("returns a category when all of its events are selected", () => {
    const selected = new Set<string>(touchEvents);

    expect(eventsToCategories(selected)).toContain("touch_events");
  });

  it("ignores partially selected categories", () => {
    const selected = new Set<string>(touchEvents.slice(0, 1));

    expect(eventsToCategories(selected)).not.toContain("touch_events");
  });

  it("returns an empty array for an empty set", () => {
    expect(eventsToCategories(new Set<string>())).toEqual([]);
  });

  it("returns every fully selected category", () => {
    const selected = new Set<string>([...touchEvents, ...viewportEvents]);

    expect(eventsToCategories(selected)).toEqual([
      "touch_events",
      "viewport_events",
    ]);
  });
});

describe("categoriesToEvents", () => {
  it("returns the union of the events of the given categories", () => {
    const events = categoriesToEvents(["touch_events", "viewport_events"]);

    expect(events).toEqual(
      new Set<string>([...touchEvents, ...viewportEvents])
    );
  });

  it("ignores unknown category ids", () => {
    const events = categoriesToEvents(["touch_events", "not_a_category"]);

    expect(events).toEqual(new Set<string>(touchEvents));
  });

  it("returns an empty set for an empty list", () => {
    expect(categoriesToEvents([])).toEqual(new Set<string>());
  });
});
