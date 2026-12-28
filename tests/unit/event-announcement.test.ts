import { describe, expect, it } from "vitest";
import { formatEventAnnouncement } from "../../src/features/panel/shared/eventAnnouncement";
import type { EventRecord } from "../../src/shared";

function makeEvent(overrides: Partial<EventRecord> = {}): EventRecord {
  return {
    id: "evt_1",
    name: "click",
    eventType: "native",
    target: "button#save",
    targetElement: document.createElement("button"),
    timestamp: 0,
    ...overrides,
  };
}

describe("formatEventAnnouncement", () => {
  it("announces the newest event, which the store keeps first", () => {
    const announcement = formatEventAnnouncement([
      makeEvent({ name: "my-event", eventType: "custom", target: "div#root" }),
      makeEvent(),
    ]);

    expect(announcement).toContain("my-event");
    expect(announcement).toContain("custom");
    expect(announcement).toContain("2 events captured");
  });

  it("announces the oldest event when the list is not ordered", () => {
    const announcement = formatEventAnnouncement([
      makeEvent(),
      makeEvent({ name: "my-event", eventType: "custom" }),
    ]);

    expect(announcement).toContain("click");
  });

  it("says nothing when no event has been captured", () => {
    expect(formatEventAnnouncement([])).toBe("");
  });
});
