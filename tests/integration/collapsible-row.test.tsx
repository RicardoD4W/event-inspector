import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { EventList } from "../../src/presentation/ui/pages/EventList/EventList";
import { SettingsPanel } from "../../src/presentation/ui/SettingsPanel";
import type { EventRecord } from "../../src/domain/entities/EventRecord";

vi.mock("../../src/infrastructure/store/ConfigStore", async (importOriginal) => {
  const actual = await importOriginal<
    typeof import("../../src/infrastructure/store/ConfigStore")
  >();
  return {
    ...actual,
    saveCategories: vi.fn(async () => undefined),
  };
});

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

function renderEventList(onToggleNative = vi.fn()) {
  render(
    <EventList
      nativeEvents={[makeEvent()]}
      customEvents={[]}
      nativeCollapsed={false}
      customCollapsed={false}
      onToggleNative={onToggleNative}
      onToggleCustom={vi.fn()}
      onEventClick={vi.fn()}
    />
  );

  return { onToggleNative };
}

function renderSettings() {
  render(
    <SettingsPanel
      enabledCategories={["mouse_action_events"]}
      highlightColor="#ffcc00"
      onSaveHighlightColor={vi.fn()}
      onSaveCategories={vi.fn()}
      onBack={vi.fn()}
    />
  );
}

describe("CollapsibleRow", () => {
  it("exposes the event group toggle as a native button named after the group", () => {
    renderEventList();

    const toggle = screen.getByRole("button", { name: /Native/ });

    expect(toggle.tagName).toBe("BUTTON");
    expect(toggle.getAttribute("aria-controls")).toBe("collapsible-group-native");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
  });

  it("toggles the event group when the disclosure button is activated", () => {
    const { onToggleNative } = renderEventList();

    fireEvent.click(screen.getByRole("button", { name: /Native/ }));

    expect(onToggleNative).toHaveBeenCalledTimes(1);
  });

  it("toggles the event group once when the badge is clicked", () => {
    const { onToggleNative } = renderEventList();

    fireEvent.click(screen.getByText("Native"));

    expect(onToggleNative).toHaveBeenCalledTimes(1);
  });

  it("exposes a focusable disclosure button without nested controls", () => {
    renderEventList();

    const toggle = screen.getByRole("button", { name: /Native/ });
    toggle.focus();

    expect(document.activeElement).toBe(toggle);
    expect(
      toggle.querySelectorAll('input, button, a, [role="button"]').length
    ).toBe(0);
  });

  it("keeps the category checkbox outside the disclosure button", () => {
    renderSettings();

    const toggle = screen.getByRole("button", { name: /Mouse Actions/ });
    const checkbox = screen.getByRole("checkbox", { name: "Mouse Actions" });

    expect(toggle.contains(checkbox)).toBe(false);
    expect(toggle.getAttribute("aria-controls")).toBe(
      "collapsible-category-mouse_action_events"
    );
  });

  it("toggles the category without expanding it when its checkbox is clicked", () => {
    renderSettings();

    const checkbox = screen.getByRole("checkbox", { name: "Mouse Actions" });
    fireEvent.click(checkbox);

    expect((checkbox as HTMLInputElement).checked).toBe(false);
    expect(
      screen
        .getByRole("button", { name: /Mouse Actions/ })
        .getAttribute("aria-expanded")
    ).toBe("false");
  });
});
