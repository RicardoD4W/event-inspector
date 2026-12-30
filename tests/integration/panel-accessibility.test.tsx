import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { Panel } from "../../src/features/panel/Panel";
import { EventDetail } from "../../src/features/panel/pages/EventDetail/EventDetail";
import { EventList } from "../../src/features/panel/pages/EventList/EventList";
import type { EventRecord } from "../../src/shared/EventRecord";
import { LAYOUT } from "../../src/features/panel/styles/layout";

vi.mock("../../src/features/configuration/ConfigStore", async (importOriginal) => {
  const actual = await importOriginal<
    typeof import("../../src/features/configuration/ConfigStore")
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

function liveRegion(container: Element): HTMLElement {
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

  it("announces the newest event when the capture list grows", async () => {
    const { container, rerender } = renderPanel([makeEvent()]);

    rerender(
      <Panel
        events={[
          makeEvent({
            id: "evt_2",
            name: "my-event",
            eventType: "custom",
            target: "div#root",
          }),
          makeEvent(),
        ]}
        onClear={vi.fn()}
        onPauseToggle={vi.fn()}
      />,
    );

    const region = liveRegion(container);

    await waitFor(() => {
      expect(region.textContent).toContain("my-event");
    });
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

  it("gives a name to every icon-only header action", () => {
    renderPanel([makeEvent()]);

    const clear = screen.getByRole("button", { name: "Clear events" });
    const minimize = screen.getByRole("button", { name: "Minimize" });
    const settings = screen.getByRole("button", { name: "Settings" });
    const close = screen.getByRole("button", { name: "Close" });

    expect(clear.getAttribute("aria-label")).toBe("Clear events");
    expect(minimize.getAttribute("aria-label")).toBe("Minimize");
    expect(settings.getAttribute("aria-label")).toBe("Settings");
    expect(close.getAttribute("aria-label")).toBe("Close");
  });

  it("exposes the capture toggle state", () => {
    renderPanel([makeEvent()]);

    expect(
      screen.getByRole("button", { name: "On" }).getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("moves the panel with the arrow keys from the header", () => {
    const { container } = renderPanel([makeEvent()]);

    const header = screen.getByRole("button", { name: /arrow keys/i });
    const host = container.firstElementChild as HTMLElement;
    const before = host.style.left;

    fireEvent.keyDown(header, { key: "ArrowLeft" });

    expect(host.style.left).not.toBe(before);
  });

  it("announces the keyboard move in a status region", () => {
    renderPanel([makeEvent()]);

    const header = screen.getByRole("button", { name: /arrow keys/i });

    fireEvent.keyDown(header, { key: "ArrowUp" });

    expect(screen.getByRole("status").textContent).toMatch(/moved/i);
  });

  it("renders the event summary as a native button", () => {
    render(
      <EventDetail
        event={makeEvent()}
        onBack={vi.fn()}
        onTargetClick={vi.fn()}
      />,
    );

    const summary = screen.getByRole("button", { name: /click/ });

    expect(summary.tagName).toBe("BUTTON");
  });

  it("exposes the event groups as lists", () => {
    render(
      <EventList
        nativeEvents={[makeEvent()]}
        customEvents={[]}
        nativeCollapsed={false}
        customCollapsed={false}
        onToggleNative={vi.fn()}
        onToggleCustom={vi.fn()}
        onEventClick={vi.fn()}
      />,
    );

    expect(screen.getByRole("list")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("exposes the panel as a named region", () => {
    renderPanel([makeEvent()]);

    expect(screen.getByRole("region", { name: "Event Inspector" })).toBeTruthy();
  });

  it("keeps the expanded panel inside the viewport", async () => {
    const originalWidth = window.innerWidth;
    const originalHeight = window.innerHeight;
    Object.defineProperty(window, "innerWidth", {
      value: 500,
      configurable: true,
    });
    Object.defineProperty(window, "innerHeight", {
      value: 420,
      configurable: true,
    });

    try {
      const { container } = renderPanel([
        makeEvent({
          id: "evt_custom",
          name: "custom-tap",
          eventType: "custom",
          target: "div#root",
        }),
      ]);
      const host = container.firstElementChild as HTMLElement;
      const panel = container.querySelector('[role="region"]') as HTMLElement;

      fireEvent.click(screen.getByRole("button", { name: /custom-tap/ }));

      await waitFor(() => {
        expect(
          parseFloat(host.style.left) + LAYOUT.panelExpandedWidth,
        ).toBeLessThanOrEqual(window.innerWidth - LAYOUT.rightMargin);
      });

      await waitFor(() => {
        expect(
          parseFloat(host.style.top) + parseFloat(panel.style.maxHeight),
        ).toBeLessThanOrEqual(window.innerHeight - LAYOUT.edgeMargin);
      });

      expect(parseFloat(panel.style.maxHeight)).toBeLessThanOrEqual(
        window.innerHeight - 2 * LAYOUT.edgeMargin,
      );
    } finally {
      Object.defineProperty(window, "innerWidth", {
        value: originalWidth,
        configurable: true,
      });
      Object.defineProperty(window, "innerHeight", {
        value: originalHeight,
        configurable: true,
      });
    }
  });

  it("restores the list position when the event detail is closed", async () => {
    const originalWidth = window.innerWidth;
    const originalHeight = window.innerHeight;
    Object.defineProperty(window, "innerWidth", {
      value: 500,
      configurable: true,
    });
    Object.defineProperty(window, "innerHeight", {
      value: 650,
      configurable: true,
    });

    try {
      const { container } = renderPanel([
        makeEvent({
          id: "evt_custom",
          name: "custom-tap",
          eventType: "custom",
          target: "div#root",
        }),
      ]);
      const host = container.firstElementChild as HTMLElement;
      const before = { left: host.style.left, top: host.style.top };

      fireEvent.click(screen.getByRole("button", { name: /custom-tap/ }));

      await waitFor(() => {
        expect(host.style.left).not.toBe(before.left);
      });

      fireEvent.click(screen.getByRole("button", { name: "Back" }));

      await waitFor(() => {
        expect(host.style.left).toBe(before.left);
        expect(host.style.top).toBe(before.top);
      });
    } finally {
      Object.defineProperty(window, "innerWidth", {
        value: originalWidth,
        configurable: true,
      });
      Object.defineProperty(window, "innerHeight", {
        value: originalHeight,
        configurable: true,
      });
    }
  });

  it("keeps the panel inside the viewport on narrow windows", () => {
    const originalWidth = window.innerWidth;
    Object.defineProperty(window, "innerWidth", {
      value: 320,
      configurable: true,
    });

    try {
      const { container } = renderPanel([makeEvent()]);
      const host = container.firstElementChild as HTMLElement;

      expect(parseInt(host.style.left)).toBeGreaterThanOrEqual(20);
    } finally {
      Object.defineProperty(window, "innerWidth", {
        value: originalWidth,
        configurable: true,
      });
    }
  });
});

describe("Panel header", () => {
  it("gives every header action the same box", () => {
    renderPanel([makeEvent()]);

    const iconButtons = [
      screen.getByRole("button", { name: "Clear events" }),
      screen.getByRole("button", { name: "Minimize" }),
      screen.getByRole("button", { name: "Close" }),
    ];

    for (const button of iconButtons) {
      expect(button.style.width).toBe(`${LAYOUT.headerActionSize}px`);
      expect(button.style.height).toBe(`${LAYOUT.headerActionSize}px`);
    }

    const toggle = screen.getByRole("button", { name: "On" });
    expect(toggle.style.height).toBe(`${LAYOUT.headerActionSize}px`);
    expect(toggle.style.width).toBe(`${LAYOUT.headerToggleWidth}px`);
  });

  it("gives the back button the same box as the header actions", () => {
    render(
      <EventDetail
        event={makeEvent()}
        onBack={vi.fn()}
        onTargetClick={vi.fn()}
      />,
    );

    const back = screen.getByRole("button", { name: "Back" });

    expect(back.style.width).toBe(`${LAYOUT.headerActionSize}px`);
    expect(back.style.height).toBe(`${LAYOUT.headerActionSize}px`);
  });
});

describe("Panel motion", () => {
  function renderCustomEvent() {
    return renderPanel([
      makeEvent({
        id: "evt_custom",
        name: "custom-tap",
        eventType: "custom",
        target: "div#root",
      }),
    ]);
  }

  it("transitions the panel position and stops transitioning it while dragging", async () => {
    const { container } = renderCustomEvent();
    const host = container.firstElementChild as HTMLElement;

    expect(host.style.transition).toContain("left");
    expect(host.style.transition).toContain("top");

    const headerTitle = container.querySelector("h3 button") as HTMLElement;

    fireEvent.mouseDown(headerTitle);

    await waitFor(() => {
      expect(host.style.transition).not.toContain("left");
      expect(host.style.transition).not.toContain("top");
    });
  });

  it("animates the event list into view", async () => {
    const { container } = renderCustomEvent();
    const list = container.querySelector(
      '[data-view="event-list"]',
    ) as HTMLElement;

    expect(list).not.toBeNull();
    expect(list.style.opacity).toBe("0");

    await waitFor(() => {
      expect(list.style.opacity).toBe("1");
    });
  });

  it("animates the settings view into view", async () => {
    const { container } = renderCustomEvent();

    fireEvent.click(screen.getByRole("button", { name: "Settings" }));

    const settings = container.querySelector(
      '[data-view="settings"]',
    ) as HTMLElement;

    expect(settings).not.toBeNull();
    expect(settings.style.opacity).toBe("0");

    await waitFor(() => {
      expect(settings.style.opacity).toBe("1");
    });
  });

  it("collapses the panel without scaling it down", async () => {
    const { container } = renderCustomEvent();
    const panel = container.querySelector('[role="region"]') as HTMLElement;

    fireEvent.click(screen.getByRole("button", { name: /custom-tap/ }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Back" })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Back" }));

    expect(panel.style.transform).not.toBe("scale(0.95)");
  });
});
