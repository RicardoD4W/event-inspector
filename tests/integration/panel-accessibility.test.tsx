import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { Panel } from "../../src/presentation/ui/Panel";
import type { EventRecord } from "../../src/domain/entities/EventRecord";

vi.mock("../../src/infrastructure/store/ConfigStore", async (importOriginal) => {
  const actual = await importOriginal<
    typeof import("../../src/infrastructure/store/ConfigStore")
  >();
  return {
    ...actual,
    loadConfig: vi.fn(async () => ({
      panelPosition: null,
      enabledEvents: [],
      highlightColor: "#ffcc00",
    })),
    savePanelPosition: vi.fn(async () => undefined),
    saveHighlightColor: vi.fn(async () => undefined),
  };
});

afterEach(() => {
  cleanup();
});

function makeEvent(overrides: Partial<EventRecord> = {}): EventRecord {
  return {
    id: "evt_1",
    name: "click",
    eventType: "native",
    target: "button#save",
    targetElement: document.createElement("button"),
    timestamp: 1700000000000,
    composedPath: [],
    ...overrides,
  };
}

function renderPanel(events: EventRecord[]) {
  return render(
    <Panel events={events} onClear={vi.fn()} onPauseToggle={vi.fn()} />,
  );
}

function liveRegion(container: HTMLElement): HTMLElement {
  const region = container.querySelector('[aria-live="polite"]');
  expect(region).not.toBeNull();
  return region as HTMLElement;
}

describe("Panel accessibility", () => {
  it("announces the captured events in a polite live region", () => {
    const { container } = renderPanel([makeEvent()]);

    const region = liveRegion(container);

    expect(region.getAttribute("aria-atomic")).toBe("true");
    expect(region.textContent).toContain("click");
    expect(region.textContent).toContain("button#save");
  });

  it("announces the newest event when the capture list grows", () => {
    const { container, rerender } = renderPanel([makeEvent()]);

    rerender(
      <Panel
        events={[
          makeEvent(),
          makeEvent({
            id: "evt_2",
            name: "my-event",
            eventType: "custom",
            target: "div#root",
          }),
        ]}
        onClear={vi.fn()}
        onPauseToggle={vi.fn()}
      />,
    );

    const region = liveRegion(container);

    expect(region.textContent).toContain("my-event");
    expect(region.textContent).toContain("custom");
  });

  it("keeps the live region empty while no event has been captured", () => {
    const { container } = renderPanel([]);

    expect(liveRegion(container).textContent).toBe("");
  });

  it("ships a focus indicator for keyboard users scoped to the panel", () => {
    const { container } = renderPanel([makeEvent()]);

    const style = container.querySelector("style");
    const css = style?.textContent ?? "";

    expect(css).toContain(":focus-visible");
    expect(css).toContain("outline");
    expect(css).toContain("#event-inspector-container");
  });
});
