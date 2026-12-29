import { describe, it, expect, vi } from "vitest";
import { act, render } from "@testing-library/preact";
import { EventList } from "../../src/features/panel/pages/EventList/EventList";
import * as timeModule from "../../src/features/panel/shared/formatTime";
import type { EventRecord } from "../../src/shared";

const makeEvents = (count: number): EventRecord[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `evt_${i}`,
    name: "click",
    eventType: "native" as const,
    target: "#app > button",
    targetElement: document.body,
    timestamp: 1700000000000 + i,
  }));

const list = (nativeEvents: EventRecord[]) => (
  <EventList
    nativeEvents={nativeEvents}
    customEvents={[]}
    nativeCollapsed={false}
    customCollapsed
    onToggleNative={() => {}}
    onToggleCustom={() => {}}
    onEventClick={() => {}}
  />
);

const UPDATES = 50;

describe("presupuesto de render de la lista", () => {
  it("no vuelve a formatear la hora de las filas que no cambian", () => {
    const timeSpy = vi.spyOn(timeModule, "formatTime");

    let events = makeEvents(200);
    const rendered = render(list(events));
    timeSpy.mockClear();

    for (let i = 0; i < UPDATES; i += 1) {
      events = [makeEvents(1)[0], ...events];
      rendered.rerender(list(events));
    }

    const callsPerCapture = timeSpy.mock.calls.length / UPDATES;
    timeSpy.mockRestore();

    expect(callsPerCapture).toBeLessThan(6);
  });

  it("mantiene acotadas las filas del DOM cuando grows la lista", () => {
    let events = makeEvents(200);
    const rendered = render(list(events));

    for (let i = 0; i < UPDATES; i += 1) {
      events = [makeEvents(1)[0], ...events];
      rendered.rerender(list(events));
    }

    const rows = rendered.container.querySelectorAll("[role='listitem']");
    expect(rows.length).toBeLessThan(40);
    expect(events.length).toBe(250);
  });

  it("reutiliza las filas del DOM cuando entra un evento con la lista desplazada", () => {
    const timeSpy = vi.spyOn(timeModule, "formatTime");

    let events = makeEvents(200);
    const rendered = render(list(events));

    const scroll = rendered.container.querySelector(
      ".event-inspector-scroll",
    ) as HTMLElement;
    let scrollValue = 640;
    Object.defineProperty(scroll, "scrollTop", {
      configurable: true,
      get: () => scrollValue,
      set: (next: number) => {
        scrollValue = next;
      },
    });
    act(() => {
      scroll.dispatchEvent(new Event("scroll"));
    });
    timeSpy.mockClear();

    events = [{ ...makeEvents(1)[0], id: "evt_fresh" }, ...events];
    rendered.rerender(list(events));

    const callsPerCapture = timeSpy.mock.calls.length;
    timeSpy.mockRestore();

    expect(callsPerCapture).toBeLessThan(6);
  });
});
