import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { EventDetail } from "../../src/presentation/ui/pages/EventDetail/EventDetail";
import type { EventRecord } from "../../src/domain/entities/EventRecord";

afterEach(() => {
  cleanup();
});

function makeEvent(overrides: Partial<EventRecord> = {}): EventRecord {
  return {
    id: "evt_1",
    name: "mousedown",
    eventType: "custom",
    target: "button#save",
    targetElement: document.createElement("button"),
    timestamp: 1700000000000,
    bubbles: true,
    composed: true,
    composedPath: [],
    ...overrides,
  };
}

describe("EventDetail", () => {
  it("renders the event name", () => {
    render(
      <EventDetail
        event={makeEvent()}
        onBack={vi.fn()}
        onTargetClick={vi.fn()}
      />
    );

    expect(screen.getByText("mousedown")).toBeTruthy();
  });

  it("renders the back button as an icon button", () => {
    render(
      <EventDetail
        event={makeEvent()}
        onBack={vi.fn()}
        onTargetClick={vi.fn()}
      />
    );

    const back = screen.getByRole("button", { name: "Back" });

    expect(back.querySelector("svg")).not.toBeNull();
    expect(back.textContent).toBe("");
  });

  it("renders a custom event payload as a pretty printed block", () => {
    const detail = { user: "ada", count: 3 };

    const { container } = render(
      <EventDetail
        event={makeEvent({ detail })}
        onBack={vi.fn()}
        onTargetClick={vi.fn()}
      />
    );

    const payload = container.querySelector("pre");

    expect(payload).not.toBeNull();
    expect(payload!.tagName).toBe("PRE");
    expect(payload!.style.display).toBe("block");
    expect(payload!.textContent).toBe(JSON.stringify(detail, null, 2));
    expect(payload!.textContent!.split("\n").length).toBeGreaterThan(1);
  });

  it("calls onTargetClick when the summary is clicked", () => {
    const target = document.createElement("button");
    const onTargetClick = vi.fn();

    render(
      <EventDetail
        event={makeEvent({ targetElement: target })}
        onBack={vi.fn()}
        onTargetClick={onTargetClick}
      />
    );

    const summary = screen.getByRole("button", { name: /mousedown/ });
    fireEvent.click(summary);

    expect(onTargetClick).toHaveBeenCalledTimes(1);
    expect(onTargetClick).toHaveBeenCalledWith(target);
  });

  it("calls onTargetClick when the summary is activated", () => {
    const target = document.createElement("button");
    const onTargetClick = vi.fn();

    render(
      <EventDetail
        event={makeEvent({ targetElement: target })}
        onBack={vi.fn()}
        onTargetClick={onTargetClick}
      />
    );

    const summary = screen.getByRole("button", { name: /mousedown/ });
    expect(summary.tagName).toBe("BUTTON");

    fireEvent.click(summary);

    expect(onTargetClick).toHaveBeenCalledTimes(1);
    expect(onTargetClick).toHaveBeenCalledWith(target);
  });
});
