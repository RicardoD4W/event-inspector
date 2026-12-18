import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { EventList } from "../../src/presentation/ui/pages/EventList/EventList";
import type { EventRecord } from "../../src/domain/entities/EventRecord";

afterEach(() => {
  cleanup();
});

function makeEvent(overrides: Partial<EventRecord> = {}): EventRecord {
  return {
    id: "evt_1",
    name: "mousedown",
    eventType: "native",
    target: "button#save",
    targetElement: document.createElement("button"),
    timestamp: 1700000000000,
    composedPath: [],
    ...overrides,
  };
}

function groupHeader(type: "native" | "custom"): HTMLElement {
  const toggle = document.querySelector(
    `button[aria-controls="collapsible-group-${type}"]`
  );
  return toggle!.parentElement as HTMLElement;
}

function groupContent(type: "native" | "custom"): HTMLElement {
  return document.getElementById(`collapsible-group-${type}`) as HTMLElement;
}

describe("EventList", () => {
  it("renders the Native and Custom group headers with their badges", () => {
    render(
      <EventList
        nativeEvents={[makeEvent()]}
        customEvents={[makeEvent({ id: "evt_2", name: "my-event", eventType: "custom" })]}
        nativeCollapsed={false}
        customCollapsed={false}
        onToggleNative={vi.fn()}
        onToggleCustom={vi.fn()}
        onEventClick={vi.fn()}
      />
    );

    const nativeHeader = groupHeader("native");
    const customHeader = groupHeader("custom");

    expect(within(nativeHeader).getByText("Native")).toBeTruthy();
    expect(within(nativeHeader).getByText("1")).toBeTruthy();
    expect(within(customHeader).getByText("Custom")).toBeTruthy();
    expect(within(customHeader).getByText("1")).toBeTruthy();
  });

  it("renders each event row as a native button named after the event", () => {
    render(
      <EventList
        nativeEvents={[makeEvent()]}
        customEvents={[]}
        nativeCollapsed={false}
        customCollapsed={false}
        onToggleNative={vi.fn()}
        onToggleCustom={vi.fn()}
        onEventClick={vi.fn()}
      />
    );

    const row = screen.getByRole("button", { name: /mousedown/ });

    expect(row.tagName).toBe("BUTTON");
    expect(within(row).getByText("mousedown")).toBeTruthy();
  });

  it("leaves no gap under an expanded group without events", () => {
    render(
      <EventList
        nativeEvents={[]}
        customEvents={[makeEvent({ id: "evt_2", name: "my-event", eventType: "custom" })]}
        nativeCollapsed={false}
        customCollapsed={false}
        onToggleNative={vi.fn()}
        onToggleCustom={vi.fn()}
        onEventClick={vi.fn()}
      />
    );

    expect(groupContent("native").style.paddingTop).toBe("0px");
    expect(groupContent("native").textContent).toBe("");
  });
});
